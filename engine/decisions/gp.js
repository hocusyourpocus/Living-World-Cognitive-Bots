/*
 * Independent GP model. Every argument comes from a trusted synthetic world.
 * A host adapter must enforce identity, permissions, shop limits and item rules.
 * One serialization point per world. Invoke apply(current, event) with a unique
 * id and expected rev (current.rev). Retain result.state only on success. Save
 * it atomically with receipts before emitting result.fact. Replay the same id
 * after an interruption. A duplicate or stale attempt emits no fact.
 *
 * Actor: {id,kind:"bot"|"player",pouch,bank,loose,pending,slots,items:{cod:2}}.
 * Only the pouch funds purchases. Bank and loose coins must first be moved.
 * Pending sale proceeds can only be collected into the pouch. Offer escrow is
 * the sum of remaining quantities times their locked prices. Items, resale
 * values and other currencies are outside GP. The single loose stack occupies
 * a slot, as does each positive item stack in this synthetic inventory.
 *
 * Each event has {id,rev,type,actor}. Additional fields by type:
 *   credit/debit: amount (authorized source/sink only)
 *   move: from, to, amount
 *   pay: to, amount                trade: to (seller), item, qty, price
 *   offer: item, qty, price         fill: offer (id), to (seller), qty
 *   cancel: offer                   reward: amount (id is unique source id)
 *   claim: source (id of a deferred reward)
 * pay/trade/offer take an optional savings floor (reserve). pay/trade/fill
 * allow explicit fees withheld from the recipient's gross proceeds.
 *
 * Checked integer subset of signed 64-bit GP. All intermediates are bounded
 * before arithmetic and fit exactly in both ES5 engines. No bitwise values,
 * BigInt or rounded conversions. Wider totals use decimal addition. Native
 * integration must keep checked long balances and the host's own price ceiling.
 * save(s) encodes GP fields as decimal strings. save(s,1) validates the narrow
 * synthetic legacy format. restore(wire) validates without writing to source.
 */
var LWGP = (function () {
    "use strict";
    var CAP = 100000000000000, STACK = 2147483647;
    var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    function id(k) {
        return typeof k === "string" && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(k) &&
            !has(Object.prototype, k);
    }
    function integer(v, max) {
        return typeof v === "number" && v >= 0 && v <= max &&
            Math.floor(v) === v && (v !== 0 || 1 / v > 0);
    }
    function parse(v) {
        if (typeof v === "string") {
            if (!/^(0|[1-9][0-9]{0,14})$/.test(v) ||
                (v.length === 15 && v > "100000000000000")) { return null; }
            v = Number(v);
        }
        return integer(v, CAP) ? v : null;
    }
    function canSpend(available, cost, reserve) {
        return integer(available, CAP) && integer(cost, CAP) &&
            integer(reserve, CAP) && reserve <= available && cost <= available - reserve;
    }
    function product(unit, qty, fee) {
        unit = parse(unit);
        fee = parse(fee);
        if (unit === null || !integer(qty, STACK) || !qty || fee === null) { return null; }
        // Bounded repeated doubling also handles products larger than 2^63.
        while (qty > 0) {
            if (qty % 2 === 1) {
                if (unit > CAP - fee) { return null; }
                fee += unit;
            }
            qty = Math.floor(qty / 2);
            if (qty > 0) {
                if (unit > CAP - unit) { return null; }
                unit += unit;
            }
        }
        return fee;
    }
    function checkedCost(price, qty, fee) {
        var amount = parse(price);
        return amount && amount <= STACK ? product(amount, qty, fee) : null;
    }
    function aggregate(values) {
        if (!Array.isArray(values)) { return null; }
        // Little-endian groups of seven decimal digits. Each addition is
        // bounded by 19,999,999, independent of the number of characters.
        var parts = [0], i, j, end, n, v, carry, sum;
        for (i = 0; i < values.length; i++) {
            v = parse(values[i]);
            if (v === null) { return null; }
            v = String(v);
            end = v.length; j = 0; carry = 0;
            while (end > 0 || carry) {
                n = (parts[j] || 0) + carry;
                if (end > 0) { n += Number(v.slice(end > 7 ? end - 7 : 0, end)); }
                carry = n >= 10000000 ? 1 : 0;
                parts[j++] = carry ? n - 10000000 : n;
                end -= 7;
            }
        }
        sum = String(parts.pop());
        while (parts.length) { sum += ("0000000" + parts.pop()).slice(-7); }
        return sum;
    }
    function format(v, compact) {
        v = parse(v);
        if (v === null) { return null; }
        var s = String(v), groups = Math.floor((s.length - 1) / 3), split, tenths;
        if (!compact || !groups) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
        split = s.length - 3 * groups;
        tenths = s.charAt(split);
        return s.slice(0, split) + (tenths === "0" ? "" : "." + tenths) + " KMBT".charAt(groups);
    }

    function check(valid, reason) { if (!valid) { throw new Error(reason); } }
    function record(o) {
        return o && typeof o === "object" && !Array.isArray(o);
    }
    function fields(o, keys) {
        var names = keys.split(",");
        check(record(o) && Object.keys(o).length === names.length &&
            names.every(function (k) { return has(o, k); }), "schema");
    }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function each(map, visit) {
        check(record(map), "map");
        Object.keys(map).forEach(function (key) {
            check(id(key), "bad-id");
            visit(map[key], key);
        });
    }
    function used(a) { return Object.keys(a.items).length + (a.loose ? 1 : 0); }
    function escrow(a) {
        var sum = 0;
        each(a.offers, function (o) {
            fields(o, "item,price,qty");
            var cost = checkedCost(o.price, o.qty, 0);
            check(id(o.item) && cost !== null && cost <= CAP - sum, "bad-offer");
            sum += cost;
        });
        return sum;
    }
    function total(a) {
        var sum = escrow(a);
        ["pouch", "loose", "bank", "pending"].forEach(function (key) {
            check(integer(a[key], CAP) && a[key] <= CAP - sum, "capacity");
            sum += a[key];
        });
        return sum;
    }
    function validate(s, max) {
        fields(s, "actors,claims,receipts,rev,version");
        check(s.version === 2 && integer(s.rev, CAP), "version");
        var seen = {}, links = {};
        each(s.receipts, function (ordinal) {
            check(integer(ordinal, s.rev) && ordinal && !has(seen, ordinal), "receipt");
            seen[ordinal] = true;
        });
        check(Object.keys(s.receipts).length === s.rev, "incomplete-receipts");
        function link(key) {
            check(has(s.receipts, key) && !has(links, key), "missing-or-reused-receipt");
            links[key] = true;
        }
        each(s.actors, function (a) {
            fields(a, "bank,items,kind,loose,offers,pending,pouch,slots");
            check(a.kind === "bot" || a.kind === "player", "actor-kind");
            check(integer(a.loose, STACK) && integer(a.slots, STACK), "stack");
            each(a.items, function (count) { check(integer(count, STACK) && count, "quantity"); });
            check(used(a) <= a.slots, "inventory-full");
            each(a.offers, function (o, key) {
                link(key);
                check(record(o) && integer(o.price, STACK), "price");
            });
            check(total(a) <= max, "incompatible-downgrade");
        });
        check(Object.keys(s.actors).length, "empty-world");
        each(s.claims, function (c, key) {
            link(key);
            fields(c, "actor,amount");
            check(id(c.actor) && has(s.actors, c.actor) && integer(c.amount, max) && c.amount, "claim");
        });
        return s;
    }
    function create(list) {
        var s = {version:2, rev:0, actors:{}, claims:{}, receipts:{}};
        check(Array.isArray(list) && list.length > 0, "actors");
        list.forEach(function (a) {
            check(record(a) && id(a.id) && !has(s.actors, a.id), "identity");
            // create seeds new accounts. Restoring reservations or awards
            // always requires a complete checkpoint with matching receipts.
            check(!has(a, "offers") && !has(a, "escrow") && !has(a, "claims"), "use-restore");
            var b = {kind:a.kind, items:{}, offers:{}, slots:has(a, "slots") ? a.slots : 28};
            if (has(a, "items")) {
                each(a.items, function (n, item) { b.items[item] = n; });
            }
            ["pouch", "loose", "bank", "pending"].forEach(function (key) {
                b[key] = has(a, key) ? parse(a[key]) : 0;
            });
            s.actors[a.id] = b;
        });
        return validate(s, CAP);
    }

    function apply(current, e) {
        function refused(reason) { return {ok:false, reason:reason, state:current, fact:null}; }
        if (!record(e) || !id(e.id) || !id(e.actor) || !has(current.actors, e.actor)) {
            return refused("identity");
        }
        if (has(current.receipts, e.id)) { return refused("duplicate"); }
        if (e.rev !== current.rev) { return refused("stale"); }
        if (current.rev === CAP) { return refused("revision-limit"); }
        // No mutations of the published snapshot. Discard this copy on any failure.
        var s = clone(current), a = s.actors[e.actor], b, amount = parse(e.amount);
        var fee = has(e, "fee") ? parse(e.fee) : 0;
        var reserve = has(e, "reserve") ? parse(e.reserve) : 0;
        var item = e.item, offer, dest, claim, fact = null, reason = "committed";
        function store(k) { return k === "pouch" || k === "loose" || k === "bank"; }
        function debit(n) {
            check(canSpend(a.pouch, n, reserve), "funds-or-reserve");
            a.pouch -= n;
        }
        function credit(recipient, key, n) {
            check(n <= CAP - total(recipient), "capacity");
            recipient[key] += n;
        }
        try {
            switch (e.type) {
            case "credit":
            case "debit":
                check(amount, "amount");
                if (e.type === "credit") { credit(a, "pouch", amount); }
                else { debit(amount); }
                break;
            case "reward":
                check(amount, "amount");
                if (amount > CAP - total(a)) {
                    s.claims[e.id] = {actor:e.actor, amount:amount};
                    reason = "deferred-at-source";
                } else { credit(a, "pouch", amount); }
                break;
            case "claim":
                check(id(e.source) && has(s.claims, e.source), "no-claim");
                claim = s.claims[e.source];
                check(claim.actor === e.actor, "owner");
                credit(a, "pouch", claim.amount);
                delete s.claims[e.source];
                break;
            case "move":
                check(amount && e.from !== e.to && store(e.to) &&
                    (store(e.from) || (e.from === "pending" && e.to === "pouch")), "route");
                check(amount <= a[e.from], "funds");
                if (e.to === "loose") {
                    check(amount <= STACK - a.loose, "stack");
                    check(a.loose || used(a) < a.slots, "inventory-full");
                }
                a[e.from] -= amount;
                a[e.to] += amount;
                break;
            case "offer":
                amount = checkedCost(e.price, e.qty, 0);
                check(id(item) && amount, "price-or-quantity");
                debit(amount);
                a.offers[e.id] = {item:item, price:parse(e.price), qty:e.qty};
                break;
            case "cancel":
                check(id(e.offer) && has(a.offers, e.offer), "no-offer");
                offer = a.offers[e.offer];
                amount = checkedCost(offer.price, offer.qty, 0);
                delete a.offers[e.offer];
                credit(a, "pouch", amount);
                break;
            case "pay":
            case "trade":
            case "fill":
                check(id(e.to) && e.to !== e.actor && has(s.actors, e.to), "recipient");
                b = s.actors[e.to];
                dest = "pouch";
                if (e.type === "fill") {
                    check(id(e.offer) && has(a.offers, e.offer), "no-offer");
                    offer = a.offers[e.offer];
                    amount = checkedCost(offer.price, e.qty, 0);
                    check(amount && e.qty <= offer.qty, "fill-quantity");
                    item = offer.item;
                    dest = "pending";
                } else if (e.type === "trade") {
                    amount = checkedCost(e.price, e.qty, 0);
                }
                check(amount && fee !== null && fee <= amount, "amount-or-fee");
                if (e.type !== "pay") {
                    check(id(item) && has(b.items, item) && b.items[item] >= e.qty, "stock");
                    check(has(a.items, item) || used(a) < a.slots, "inventory-full");
                    check(e.qty <= STACK - (a.items[item] || 0), "stack");
                }
                credit(b, dest, amount - fee);
                if (offer) {
                    offer.qty -= e.qty;
                    if (!offer.qty) { delete a.offers[e.offer]; }
                } else { debit(amount); }
                if (e.type !== "pay") {
                    a.items[item] = (a.items[item] || 0) + e.qty;
                    b.items[item] -= e.qty;
                    if (!b.items[item]) { delete b.items[item]; }
                    fact = {type:"purchase", item:item, qty:e.qty};
                }
                break;
            default:
                return refused("type");
            }
            s.rev += 1;
            s.receipts[e.id] = s.rev;
            validate(s, CAP);
            return {ok:true, state:s, reason:reason, fact:fact};
        } catch (error) {
            return refused(error.message);
        }
    }

    function convert(s, mapper) {
        each(s.actors, function (a) {
            ["pouch", "loose", "bank", "pending"].forEach(function (k) { a[k] = mapper(a[k]); });
            each(a.offers, function (o) { o.price = mapper(o.price); });
        });
        each(s.claims, function (c) { c.amount = mapper(c.amount); });
        return s;
    }
    function save(s, version) {
        check(version === undefined || version === 1 || version === 2, "version");
        var copy = clone(validate(s, version === 1 ? STACK : CAP));
        if (version === 1) { copy.version = 1; }
        else { convert(copy, String); }
        return JSON.stringify(copy);
    }
    function restore(wire) {
        check(typeof wire === "string", "wire");
        var s = JSON.parse(wire);
        // The fixture codec uses canonical JSON. This also rejects duplicate
        // fields and malformed numeric spellings before they can become money.
        check(JSON.stringify(s) === wire && record(s) && (s.version === 1 || s.version === 2), "wire");
        var legacy = s.version === 1;
        s.version = 2;
        convert(s, function (v) {
            check((legacy ? integer(v, STACK) : typeof v === "string") && parse(v) !== null, "wire-amount");
            return parse(v);
        });
        return validate(s, legacy ? STACK : CAP);
    }
    return {
        CAP:CAP, STACK:STACK, parse:parse, product:product, checkedCost:checkedCost,
        format:format, aggregate:aggregate, canSpend:canSpend, create:create,
        total:total, escrow:escrow, apply:apply, save:save, restore:restore
    };
}());
