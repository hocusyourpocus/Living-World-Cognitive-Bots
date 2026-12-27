"use strict";

module.exports = function (h) {
    const {api, assert, pass} = h;
    const G = api.LWGP;
    const hash = wire => require("node:crypto").createHash("sha256").update(wire).digest("hex");
    const C = 100000000000000, I = 2147483647;
    const kinds = ["player", "bot"];
    const edges = [0, 1, I, I + 1, C - 1, C];
    const actor = (kind, pouch, extra = {}, id = "A") => ({id, kind, pouch, ...extra});
    const ev = (type, id, fields = {}, who = "A") => ({type, id, actor:who, ...fields});
    const plain = x => JSON.parse(JSON.stringify(x));

    // Cost, availability, settlement and audit are checked separately. Rejected
    // attempts must preserve every original property, including outstanding claims.
    function attempt(s, e, expected = "committed") {
        const before = G.save(s);
        const result = G.apply(s, {rev:s.rev, ...e});
        assert.equal(G.save(s), before, "published snapshot mutated");
        assert.equal(result.reason, expected, JSON.stringify(e));
        if (expected === "committed" || expected === "deferred-at-source") {
            assert.equal(result.ok, true);
            assert.notEqual(result.state, s);
            assert.equal(result.state.rev, s.rev + 1);
            assert.equal(result.state.receipts[e.id], s.rev + 1);
            assert.equal(G.save(G.restore(G.save(result.state))), G.save(result.state));
        } else {
            assert.equal(result.ok, false);
            assert.equal(result.fact, null);
            assert.equal(result.state, s);
            assert.equal(G.save(result.state), before);
        }
        return result;
    }
    function step(s, e, expected) { return attempt(s, e, expected).state; }
    function stores(a) {
        return {pouch:a.pouch, loose:a.loose, bank:a.bank, escrow:G.escrow(a),
            pending:a.pending, total:G.total(a)};
    }
    function owned(s) {
        return Object.values(s.actors).reduce((sum, a) => sum + BigInt(G.total(a)), 0n);
    }

    assert.equal(G.CAP, C);
    assert.equal(G.STACK, I);
    const boundary = [];
    for (const kind of kinds) {
        for (const before of edges) {
            for (const [type, delta] of [["credit", 1], ["debit", -1]]) {
                const state = G.create([actor(kind, before)]);
                const reason = before + delta > C ? "capacity" :
                    before + delta < 0 ? "funds-or-reserve" : "committed";
                const result = attempt(state, ev(type, "unit", {amount:1}), reason);
                const after = result.state.actors.A.pouch;
                assert.equal(after, reason === "committed" ? before + delta : before);
                assert.equal(G.total(result.state.actors.A), after);
                boundary.push({kind, before, type, after, reason:result.reason});
            }
        }
        for (const value of [-1, C + 1, String(C + 1)]) {
            assert.throws(() => G.create([actor(kind, value)]));
        }
        let s = G.create([actor(kind, C)]);
        s = step(s, ev("debit", "spend", {amount:String(C)}));
        assert.equal(s.actors.A.pouch, 0);
        s = step(s, ev("credit", "earn", {amount:String(C)}));
        assert.equal(s.actors.A.pouch, C);
    }
    pass("GP.01", {cap:G.CAP, fullSpendAndReturn:kinds, boundary});

    const snapshots = [];
    for (const kind of kinds) {
        let s = G.create([actor(kind, C - 600, {loose:100, bank:200, pending:300,
            items:{rare:I}, resaleValue:C, otherCurrency:C})]);
        const record = stage => {
            const balances = stores(s.actors.A);
            assert.equal(balances.total, C);
            snapshots.push({kind, stage, ...balances});
        };
        record("initial");
        s = step(s, ev("offer", "bid", {item:"fish", price:100, qty:4}));
        assert.deepEqual(stores(s.actors.A), {pouch:C - 1000, loose:100, bank:200,
            escrow:400, pending:300, total:C});
        record("funded");
        step(s, ev("debit", "blocked", {amount:C - 999}), "funds-or-reserve");
        step(s, ev("credit", "extra", {amount:1}), "capacity");
        step(s, ev("move", "held", {from:"escrow", to:"pouch", amount:1}), "route");
        step(s, ev("move", "fake", {from:"pouch", to:"pending", amount:1}), "route");
        const moves = [["bank","loose",200], ["loose","pouch",300], ["pending","pouch",300]];
        for (const [from, to, amount] of moves) {
            s = step(s, ev("move", "from_" + from, {from, to, amount}));
            record(from + " to " + to);
        }
        assert.equal(s.actors.A.pouch, C - 400);
        step(s, ev("offer", "overspend", {item:"fish", price:1000000000, qty:100000}),
            "funds-or-reserve");
        const cancel = ev("cancel", "refund", {offer:"bid"});
        s = step(s, cancel);
        assert.equal(s.actors.A.pouch, C);
        assert.equal(G.escrow(s.actors.A), 0);
        record("cancelled");
        step(s, cancel, "duplicate");
        step(s, {...cancel, id:"again"}, "no-offer");
        step(s, ev("credit", "extra", {amount:1}), "capacity");
        const withdraw = ev("move", "withdraw", {from:"pouch", to:"loose", amount:1});
        step(G.create([actor(kind, C, {items:{hat:1}, slots:1})]), withdraw, "inventory-full");
        s = step(s, {...withdraw, amount:I});
        assert.equal(s.actors.A.loose, I);
        step(s, {...withdraw, id:"excess"}, "stack");
        const deposited = step(G.create([actor(kind,C-100,{loose:100})]),
            ev("move","deposit",{from:"loose",to:"pouch",amount:100}));
        assert.equal(deposited.actors.A.pouch,C);
        assert.equal(deposited.actors.A.loose,0);
        step(deposited, ev("credit","noRoom",{amount:1}),"capacity");
        assert.throws(() => G.create([actor(kind, C, {bank:1})]));
        assert.throws(() => G.create([actor(kind, 1, {escrow:10})]), /use-restore/);
        assert.throws(() => G.create([actor(kind, 0, {loose:I + 1})]));
    }
    pass("GP.02", {snapshots, spendableField:"pouch", looseStackLimit:G.STACK});

    const invalid = [-0, -1, C + 1, Infinity, -Infinity, NaN, null, true, false, undefined,
        {}, [], [1], "", " ", "0 ", "01", "+1", "-0", "-1", ".5", 0.5, "0.0", "1e3",
        "0xff", "1,000", "5\n", "100000000000001", "0".repeat(1000), "9".repeat(1000)];
    const products = [], roundTrips = [];
    for (const kind of kinds) {
        for (const v of edges) {
            assert.equal(G.parse(String(v)), v);
            assert.equal(G.parse(v), v);
            const wire = G.save(G.create([actor(kind, String(v))]));
            assert.equal(JSON.parse(wire).actors.A.pouch, String(v));
            assert.equal(G.restore(wire).actors.A.pouch, v);
            const exact = G.format(v, false), compact = G.format(v, true);
            assert.equal(exact, v.toLocaleString("en-US"));
            assert.equal(compact === "100T", v === C);
            roundTrips.push({kind, v, exact, compact});
        }
        const s = G.create([actor(kind, C)]);
        for (const v of invalid) {
            assert.equal(G.parse(v), null);
            assert.equal(G.aggregate([1, v]), null);
            step(s, ev("debit", "invalid", {amount:v}), "amount");
        }
        assert.throws(() => G.create([actor(kind, 0, {items:{fish:I + 1}})]));
        step(s, ev("offer", "over", {item:"fish", qty:1, price:I + 1}), "price-or-quantity");
        step(s, ev("offer", "big", {item:"fish", qty:I + 1, price:1}), "price-or-quantity");
    }
    for (const [unit, qty, fee] of [[1,1,0],[I,1,1],[1,I,0],[I,I,0],[I + 1,1,0],
            [1000000000,100000,0],[1000000000,100000,1],[C - 1,1,1],[C,1,1],[C,I,I]]) {
        const raw = BigInt(unit) * BigInt(qty) + BigInt(fee);
        const expected = raw <= BigInt(C) ? Number(raw) : null;
        const exact = G.product(String(unit), qty, fee), cost = G.checkedCost(unit, qty, fee);
        assert.equal(exact, expected);
        assert.equal(cost, unit > I ? null : expected);
        products.push({unit, qty, fee, expected:raw.toString(), boundedProduct:exact, cost});
    }
    for (const [unit, qty, fee] of [[-1,1,0],[1,1,-1],[0,1,0],[1,0,0],[1,-1,0],
            [1,0.5,0],[1,1.5,0],[1,1,"+1"],[1,I+1,0],[1,"2",0]]) {
        assert.equal(G.checkedCost(unit, qty, fee), null);
    }
    for (const sample of [[], [0], [9999999,1], [C-1,1], [C-1,C-1,2],
            ["99999999999999", 1, 1, 1234567, 9999999, "99999999999999"]]) {
        assert.equal(G.aggregate(sample), sample.reduce((sum,v)=>sum+BigInt(v),0n).toString());
    }
    const balances = Array.from({length:100000}, (_, i) => C - (i % 13));
    const oracle = balances.reduce((sum, v) => sum + BigInt(v), 0n);
    assert(oracle > 2n ** 63n - 1n);
    const audit = G.aggregate(balances);
    assert.equal(audit, String(oracle));
    pass("GP.03", {roundTrips, malformedPerKind:invalid.length, products,
        accounts:balances.length, audit, independentBigInt:String(oracle)});

    const races = [], fills = [];
    for (const buyer of kinds) for (const seller of kinds) {
        for (const [first, second] of [["A","B"], ["B","A"]]) {
            let s = G.create([actor(buyer, 1), actor(buyer, 1, {}, "B"), actor(seller, C - 1, {}, "R")]);
            const initial = owned(s);
            const pay = who => ev("pay", "pay" + who, {to:"R", amount:1, rev:0}, who);
            const accepted = pay(first), rejected = pay(second);
            s = step(s, accepted);
            step(s, rejected, "stale");
            step(s, {...rejected, rev:s.rev}, "capacity");
            step(s, accepted, "duplicate");
            assert.equal(owned(s), initial);
            assert.equal(s.actors[first].pouch, 0);
            assert.equal(s.actors[second].pouch, 1);
            assert.equal(s.actors.R.pouch, C);
            races.push({buyer, seller, winner:first, receipts:plain(s.receipts),
                balances:Object.fromEntries(Object.entries(s.actors).map(([k,a])=>[k,a.pouch]))});
        }
        let s = G.create([actor(buyer, 100), actor(seller, C - 45, {items:{fish:10}}, "B")]);
        s = step(s, ev("reward", "pendingAward", {amount:46}, "B"), "deferred-at-source");
        const initial = owned(s);
        s = step(s, ev("offer", "order", {item:"fish", price:10, qty:10}));
        step(s, ev("pay", "broke", {to:"B", amount:1}), "funds-or-reserve");
        const fill = (id, qty, fee) => ev("fill", id, {to:"B", offer:"order", qty, fee});
        const firstFill = fill("trade1",3,2);
        step(s, fill("badFee",1,11), "amount-or-fee");
        step(s, fill("negativeFee",1,-1), "amount-or-fee");
        step(s, fill("tooMany",11,0), "fill-quantity");
        s = step(s, firstFill);
        assert.equal(owned(s), initial - 2n);
        assert.equal(s.actors.B.pending, 28);
        assert.equal(G.escrow(s.actors.A), 70);
        assert.equal(s.actors.B.items.fish, 7);
        assert.equal(s.actors.A.items.fish, 3);
        step(s, firstFill, "duplicate");
        step(s, fill("overCap",2,2), "capacity");
        s = step(s, fill("trade2",2,3));
        assert.equal(G.escrow(s.actors.A), 50);
        assert.equal(s.actors.B.pending, 45);
        assert.equal(G.total(s.actors.B), C);
        step(s, fill("atCap",1,0), "capacity");
        s = step(s, ev("cancel", "refund", {offer:"order"}));
        step(s, fill("afterCancel",1,0), "no-offer");
        assert.equal(s.actors.A.pouch, 50);
        assert.equal(s.actors.A.items.fish, 5);
        assert.equal(s.actors.B.items.fish, 5);
        assert.equal(owned(s), initial - 5n);
        assert.equal(s.claims.pendingAward.amount, 46);
        const purchase = ev("trade", "buy", {item:"fish", price:1, qty:1, to:"B"});
        step(s, purchase, "capacity");
        const items = {items:{fish:1}};
        step(G.create([actor(buyer, 0),actor(seller, 0, items,"B")]), purchase, "funds-or-reserve");
        step(G.create([actor(buyer, 1),actor(seller, 0, {},"B")]), purchase, "stock");
        step(G.create([actor(buyer, 1, {slots:0}),actor(seller, 0, items,"B")]), purchase, "inventory-full");
        step(G.create([actor(buyer, 1, {items:{fish:I}}),actor(seller, 0, items,"B")]), purchase, "stack");
        let complete = G.create([actor(buyer, 10),actor(seller, 0, items,"B")]);
        complete = step(complete, ev("offer","order",{item:"fish",price:10,qty:1}));
        complete = step(complete, fill("all",1,0));
        assert.equal(complete.actors.A.items.fish,1);
        assert.equal(complete.actors.B.pending,10);
        assert.equal(G.escrow(complete.actors.A),0);
        assert.equal(owned(complete),10n);
        step(complete, fill("all",1,0), "duplicate");
        step(complete, ev("cancel","refund",{offer:"order"}), "no-offer");
        fills.push({buyer,seller,receipts:plain(s.receipts),buyerLedger:stores(s.actors.A),
            sellerLedger:stores(s.actors.B), outstanding:plain(s.claims), fees:String(initial - owned(s))});
    }
    pass("GP.04", {method:"Both serial commit orders with stale read and fresh retry", races, fills});

    const decisions = [];
    for (const kind of kinds) {
        for (const [pouch, reserve, price, qty] of [[300,200,100,1],[I+1,I,1,1],
                [I+1001,1000,1073741824,2],[C,C-100,100,1]]) {
            const s = G.create([actor(kind,pouch),actor("bot",0,{items:{hat:qty + 1}},"shop")]);
            const cost = G.checkedCost(price,qty,0);
            assert.equal(cost, pouch - reserve);
            const purchase = ev("trade", "hat", {to:"shop", item:"hat", price, qty, reserve});
            assert.equal(G.canSpend(pouch,cost,reserve), true);
            assert.equal(G.canSpend(pouch,cost+1,reserve), false);
            assert.equal(G.canSpend(pouch,cost,reserve+1), false);
            assert.equal(G.canSpend(pouch,-1,reserve), false);
            assert.equal(G.canSpend(pouch,0,-1), false);
            assert.equal(G.canSpend(C+1,0,0), false);
            assert.equal(G.canSpend(pouch,C,0), pouch === C);
            const blocked = attempt(s, {...purchase, reserve:reserve+1}, "funds-or-reserve");
            assert.equal(blocked.fact, null);
            const accepted = attempt(s, purchase);
            assert.deepEqual(plain(accepted.fact), {type:"purchase",item:"hat",qty});
            assert.equal(accepted.state.actors.A.pouch, reserve);
            assert.equal(accepted.state.actors.shop.pouch, cost);
            assert.equal(accepted.state.actors.A.items.hat, qty);
            assert.equal(owned(s), owned(accepted.state));
            step(accepted.state, purchase, "duplicate");
            decisions.push({kind, pouch, reserve, cost, after:accepted.state.actors.A.pouch,
                permitted:plain(accepted.fact), oneShort:blocked.reason, blockedFact:blocked.fact});
        }
    }
    pass("GP.05", {decisions, exposedPurchaseFields:Object.keys(decisions[0].permitted)});

    const recoveries = [];
    for (const kind of kinds) {
        let s = G.create([actor(kind, I - 3, {loose:1,bank:1,pending:1}), actor(kind,0,{},"B")]);
        s = step(s, ev("offer", "oldOrder", {item:"fish", price:10, qty:3}));
        const original = G.save(s,1), originalHash = hash(original);
        const migrated = G.save(G.restore(original));
        assert.equal(G.save(G.restore(migrated)), migrated);
        assert.equal(G.save(G.restore(original)), migrated);
        assert.equal(G.save(G.restore(migrated),1), original);
        assert.equal(G.total(G.restore(migrated).actors.A), I);
        assert.equal(G.escrow(G.restore(migrated).actors.A), 30);
        s = step(G.restore(migrated), ev("credit", "reward", {amount:C - I}));
        s = step(s, ev("reward", "prize", {amount:1}), "deferred-at-source");
        step(s, ev("reward", "prize", {amount:1}), "duplicate");
        step(s, ev("claim", "blocked", {source:"prize"}), "capacity");
        step(s, ev("claim", "steal", {source:"prize"}, "B"), "owner");
        const checkpoint = G.save(s), digest = hash(checkpoint);
        const restored = G.restore(checkpoint);
        assert.equal(G.total(restored.actors.A), C);
        assert.equal(G.escrow(restored.actors.A), 30);
        assert.equal(restored.claims.prize.amount, 1);
        assert.throws(() => G.save(restored,1), /incompatible-downgrade/);
        const payment = ev("pay", "outgoing", {amount:1,to:"B",rev:restored.rev});
        const prepared = G.save(step(restored,payment));
        // Interruption before snapshot publication. A partial file cannot be loaded.
        const cuts = [0, 1, Math.floor(prepared.length/2), prepared.length-1];
        for (const cut of cuts) { assert.throws(() => G.restore(prepared.slice(0,cut))); }
        const replay = step(G.restore(checkpoint), payment);
        assert.equal(G.save(replay), prepared);
        // Interruption after publication but before acknowledgement.
        s = step(G.restore(prepared), payment, "duplicate");
        assert.equal(s.actors.B.pouch, 1);
        assert.equal(G.total(s.actors.A), C-1);
        s = step(s, ev("claim", "claimOnce", {source:"prize"}));
        assert.equal(G.total(s.actors.A), C);
        s = G.restore(G.save(s));
        step(s, ev("claim", "claimOnce", {source:"prize"}), "duplicate");
        step(s, ev("claim", "newId", {source:"prize"}), "no-claim");
        assert.equal(Object.keys(s.claims).length, 0);
        assert.equal(s.actors.B.pouch, 1);
        const invalidEdits = [
            bad => { bad.actors.A.pouch = String(C+1); },
            bad => { bad.actors.A.bank = "2"; },
            bad => { bad.actors.A.pouch = C; },
            bad => { bad.actors.A.offers.oldOrder.qty = 0; },
            bad => { bad.actors.A.offers.oldOrder.qty = I; bad.actors.A.offers.oldOrder.price = String(I); },
            bad => { delete bad.receipts.oldOrder; },
            bad => { bad.actors = {}; },
            bad => { bad.actors.A.surplus = "1"; },
            bad => { bad.claims.prize.actor = "absent"; },
            bad => { bad.version = 99; }
        ];
        for (const edit of invalidEdits) {
            const bad = JSON.parse(checkpoint);
            edit(bad);
            assert.throws(() => G.restore(JSON.stringify(bad)));
        }
        assert.throws(() => G.restore(original.replace('"bank":1', '"bank":1.00000000000000001')));
        assert.throws(() => G.restore(original.replace('"bank":1', '"bank":1,"bank":1')));
        assert.equal(hash(G.save(restored)), digest);
        assert.equal(hash(original), originalHash);
        recoveries.push({kind, originalHash, migratedHash:hash(migrated), checkpointHash:digest,
            preparedHash:hash(prepared), replayHash:hash(G.save(replay)), cuts,
            rejectedCorruptImports:invalidEdits.length+2, recoveredReceipts:plain(s.receipts),
            stores:stores(s.actors.A), recipient:s.actors.B.pouch, unpaid:Object.keys(s.claims).length});
    }
    pass("GP.06", {recoveries, mode:"synthetic serialized snapshots"});
};
