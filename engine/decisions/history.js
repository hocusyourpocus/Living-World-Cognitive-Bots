/*
 * S9 and S10. All IDs are stable ASCII keys, never display names or chat text.
 * The host supplies a world-qualified resident ID, verified, ordered receipts and
 * fresh permission, owned-item and slot snapshots. Sequence numbers, ticks and
 * revisions are exact non-negative integers. A sequence identifies one receipt
 * permanently, even after evictions. An out-of-order older receipt is stale.
 *
 * create(owner[,world]), restore(saved, owner[,world]) -> detached JSON record.
 * With a world, each receipt must include matching owner and world keys.
 * record(r, {id,seq,tick,kind,topic,stage,verified:true,scope:'public',
 *   milestone?}) -> status. Private facts also require peer, bond and expires.
 * Use a distinct ID/sequence for each plan, attempt and result. On conflict,
 * suppress testimony until the adapter reconciles against an authoritative
 * snapshot. This module does not verify or settle transactions on its own.
 * latest(r,topic[,filter]) -> recent visible event. forget(r,peer) erases
 * private memories. propose(r,s) / revalidate(r,draft,s) supply only facts to
 * v1.5. The snapshot s includes message, revision, tick, topic, owned, equipped,
 * goal and optional filters kind and stage. Restricted questions require a
 * direct channel, viewer ID, current bond revision and permission. The caller
 * discards drafts on disconnect and owns interpretation, selection and delivery.
 *
 * prefer(r,s,item,valued) remembers an owned signature item or a valued reward.
 * chooseGear(r,s) ranks complete sets {id,items:{slot:item},color,allowed,safe,
 * compatible} supplied by the host. s includes tick, revision, slots, required,
 * equipped, owned (including worn items), sets. No proposal survives a reload.
 * confirmGear(r,draft,after) uses a successful host receipt and actual slots.
 * offer(r,s) checks a proposed optional purchase with the shared GP contract.
 */
var LWHistory = (function () {
    "use strict";
    var RECENT = 32, MILES = 12, ITEMS = 8, COOLDOWN = 12, TTL = 5;
    var KINDS = ["purchase", "sale", "loss", "earn", "goal", "activity", "invite", "relationship"];
    var STAGES = ["attempt", "failed", "settled", "planned", "changed", "cancelled", "accepted"];
    var RESULTS = ["purchased", "sold", "lost", "earned", "completed", "completed", "accepted", "confirmed"];

    function token(x) {
        return typeof x === "string" && /^[A-Za-z0-9][A-Za-z0-9:._-]{0,35}$/.test(x);
    }
    function nat(n) {
        return typeof n === "number" && n >= 0 && n <= 9007199254740991 && Math.floor(n) === n;
    }
    function map(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
    function own(x, k) { return Object.prototype.hasOwnProperty.call(x, k); }
    function exact(x, keys) {
        return map(x) && Object.keys(x).length === keys.length && keys.every(function (k) { return own(x, k); });
    }
    function create(owner, world) {
        if (!token(owner) || (world !== undefined && !token(world))) { throw new Error("history owner"); }
        return {v:1, owner:owner, world:world || null, high:0, time:0, reconcile:false, recent:[], milestones:[],
            gear:{signature:null, color:null, valued:[], last:null}};
    }

    // Compact receipts store no free text. Private receipts add a three-field
    // permission suffix. Milestones are disjoint from the recent-event ring.
    function encode(r, e) {
        if (!map(e) || e.verified !== true || !token(e.id) || !token(e.topic) ||
            !nat(e.seq) || !e.seq || !nat(e.tick) ||
            (e.resident !== undefined && e.resident !== r.owner) ||
            (e.subject !== undefined && e.subject !== r.owner) ||
            (e.milestone !== undefined && typeof e.milestone !== "boolean")) { return null; }
        var k = KINDS.indexOf(e.kind), s = STAGES.indexOf(e.stage);
        if (k < 0 || s < 0 || (e.milestone && e.stage !== "settled") ||
            (e.stage === "accepted" && e.kind !== "invite")) { return null; }
        var row = [e.id,e.seq,e.tick,k,e.topic,s];
        if (e.scope === "private") {
            if (!token(e.peer) || e.peer === r.owner || !nat(e.bond) ||
                !nat(e.expires) || e.expires <= e.tick) { return null; }
            row.push(e.peer,e.bond,e.expires);
        } else if (e.scope !== "public" || e.peer !== undefined || e.bond !== undefined ||
                   e.expires !== undefined) { return null; }
        return row;
    }
    function decode(a, important) {
        var e = {id:a[0], seq:a[1], tick:a[2], kind:KINDS[a[3]], topic:a[4],
            stage:STAGES[a[5]], verified:true, milestone:important, scope:"public"};
        if (a.length === 9) {
            e.scope = "private"; e.peer = a[6]; e.bond = a[7]; e.expires = a[8];
        }
        return e;
    }
    function record(r, e) {
        var a = encode(r, e), groups = [r.recent, r.milestones], i, j, list, prev;
        if (!a || (e.owner !== undefined && e.owner !== r.owner) ||
            (r.world !== null && (e.world !== r.world || e.owner !== r.owner))) { return "invalid"; }
        if (r.reconcile) { return "conflict"; }
        for (i = 0; i < groups.length; i++) {
            list = groups[i];
            for (j = list.length - 1; j >= 0; j--) {
                prev = list[j];
                if (prev[0] === e.id || prev[1] === e.seq) {
                    if (Boolean(i) === Boolean(e.milestone) &&
                        JSON.stringify(prev) === JSON.stringify(a)) { return "duplicate"; }
                    r.reconcile = true;
                    return "conflict";
                }
            }
        }
        if (e.seq <= r.high || e.tick < r.time) { return "stale"; }
        list = e.milestone ? r.milestones : r.recent;
        if (list.length === (e.milestone ? MILES : RECENT)) {
            // Pin the earliest milestone. Retain the newest eleven others.
            list.splice(e.milestone ? 1 : 0, 1);
        }
        list.push(a); r.high = e.seq; r.time = e.tick;
        return "recorded";
    }

    // The outer save adapter verifies integrity before schema validation here.
    function restore(src, owner, world) {
        var r = create(owner, world), g = src && src.gear, invalid = new Error("history snapshot");
        if (!exact(src,Object.keys(r)) || src.v !== 1 || src.owner !== owner || src.world !== r.world ||
            !nat(src.high) || !nat(src.time) || typeof src.reconcile !== "boolean" ||
            (!src.high && src.time) ||
            !Array.isArray(src.recent) || src.recent.length > RECENT ||
            !Array.isArray(src.milestones) || src.milestones.length > MILES ||
            !exact(g,Object.keys(r.gear)) || !(g.last === null || nat(g.last)) ||
            !(g.signature === null || token(g.signature)) || !(g.color === null || token(g.color)) ||
            !Array.isArray(g.valued) || g.valued.length > ITEMS - 1) { throw invalid; }
        var i, j, list, a, row, ids = Object.create(null), seqs = Object.create(null), rows = [];
        for (i = 0; i < g.valued.length; i++) {
            if (!token(g.valued[i]) || g.valued.indexOf(g.valued[i]) !== i) { throw invalid; }
        }
        for (i = 0; i < 2; i++) {
            list = i ? src.milestones : src.recent;
            for (j = 0; j < list.length; j++) {
                a = list[j];
                if (!Array.isArray(a) || (a.length !== 6 && a.length !== 9) ||
                    !nat(a[3]) || !nat(a[5])) { throw invalid; }
                row = encode(r, decode(a,Boolean(i)));
                if (!row || ids[a[0]] || seqs[a[1]] || a[1] > src.high || a[2] > src.time ||
                    (a[1] === src.high && a[2] !== src.time) ||
                    (j && a[1] <= list[j - 1][1])) { throw invalid; }
                ids[a[0]] = true; seqs[a[1]] = true; rows.push(row);
                (i ? r.milestones : r.recent).push(row);
            }
        }
        rows.sort(function (x,y) { return x[1] - y[1]; });
        for (j = 1; j < rows.length; j++) {
            if (rows[j][2] < rows[j-1][2]) { throw invalid; }
        }
        r.high = src.high; r.time = src.time; r.reconcile = src.reconcile;
        r.gear = {signature:g.signature, color:g.color, valued:g.valued.slice(), last:g.last};
        return r;
    }
    function stats(r) {
        return {recent:r.recent.length, milestones:r.milestones.length,
            items:r.gear.valued.length + (r.gear.signature ? 1 : 0),
            bytes:JSON.stringify(r).length};
    }

    function forget(r, peer) {
        if (!token(peer)) { return 0; }
        var n = r.recent.length + r.milestones.length;
        function keep(a) { return a[6] !== peer; }
        r.recent = r.recent.filter(keep); r.milestones = r.milestones.filter(keep);
        return n - r.recent.length - r.milestones.length;
    }
    function visible(a, s) {
        return a.length === 6 || (s.channel === "direct" && s.viewer === a[6] &&
            s.allowed === true && s.bond === a[7] && nat(s.tick) && s.tick < a[8]);
    }
    function latest(r, topic, s) {
        s = s || {};
        if (!token(topic) || r.reconcile || s.allowed === false || s.blocked === true ||
            (s.tick !== undefined && (!nat(s.tick) || s.tick < r.time))) { return null; }
        var best = null, i, j, a, list;
        for (i = 0; i < 2; i++) {
            list = i ? r.milestones : r.recent;
            for (j = list.length - 1; j >= 0; j--) {
                a = list[j];
                if (best && best.seq > a[1]) { break; }
                if (a[4] !== topic || (s.kind !== undefined && s.kind !== KINDS[a[3]]) ||
                    (s.stage !== undefined && s.stage !== STAGES[a[5]]) || !visible(a,s)) { continue; }
                best = decode(a,Boolean(i)); break;
            }
        }
        return best;
    }
    function includes(list, item) { return Array.isArray(list) && list.indexOf(item) >= 0; }
    function wearing(eq, item) {
        return includes(eq,item) || (map(eq) && Object.keys(eq).some(function (k) { return eq[k] === item; }));
    }
    function propose(r, s) {
        if (!map(s) || !token(s.message) || !nat(s.revision) || !nat(s.tick) || !nat(s.tick + TTL) ||
            s.quiet === true || s.cancelled === true || (s.viewer !== undefined && !token(s.viewer)) ||
            (s.channel !== undefined && ["direct","public","clan"].indexOf(s.channel) < 0)) { return null; }
        var e = latest(r,s.topic,s);
        if (!e) { return null; }
        var current = "unknown", intent = "unknown", claim = e.stage, expiry = s.tick + TTL;
        if (e.stage === "settled") {
            claim = RESULTS[KINDS.indexOf(e.kind)];
            if (["purchase","sale","earn","loss"].indexOf(e.kind) >= 0 && Array.isArray(s.owned)) {
                if (includes(s.owned,e.topic)) { current = wearing(s.equipped,e.topic) ? "equipped" : "owned"; }
                else if (!wearing(s.equipped,e.topic)) { current = "former"; }
                else { return null; } // An inconsistent equipment snapshot needs a refresh.
            }
        }
        if (s.goal === e.topic) { intent = "current"; }
        else if (e.kind === "goal" && (token(s.goal) || s.goal === null)) { intent = "former"; }
        if (e.scope === "private") { expiry = Math.min(expiry,e.expires); }
        return {owner:"v1.5", resident:r.owner, world:r.world, message:s.message, revision:s.revision,
            viewer:s.viewer || null, channel:s.channel || "public", id:e.id, seq:e.seq,
            topic:e.topic, kind:e.kind, stage:e.stage, claim:claim, possession:current,
            intent:intent, issued:s.tick, expires:expiry};
    }
    function revalidate(r, draft, s) {
        if (!map(draft) || !map(s) || !nat(draft.issued) || !nat(s.tick) ||
            s.tick < draft.issued || s.tick >= draft.expires) { return false; }
        var now = propose(r,s);
        if (!now || !exact(draft,Object.keys(now))) { return false; }
        now.issued = draft.issued; now.expires = Math.min(now.expires,draft.issued + TTL);
        return Object.keys(now).every(function (k) { return draft[k] === now[k]; });
    }

    function prefer(r, s, item, valued) {
        if (!token(item) || !map(s) || !includes(s.owned,item) || r.reconcile) { return false; }
        var g = r.gear;
        if (valued === true) {
            var evidence = latest(r,item,{stage:"settled"});
            if (!evidence || ["purchase","earn"].indexOf(evidence.kind) < 0) { return false; }
            if (!includes(g.valued,item)) {
                if (g.valued.length >= ITEMS - 1) { return false; }
                g.valued.push(item);
            }
        } else { g.signature = item; }
        return true;
    }
    function retain(r, s, item) {
        return map(s) && includes(s.owned,item) &&
            (item === r.gear.signature || includes(r.gear.valued,item));
    }
    function matches(items, required) {
        return Object.keys(required).every(function (k) {
            return own(items,k) && items[k] === required[k];
        });
    }
    function same(a,b) { return matches(a,b) && matches(b,a); }
    function validItems(s, items) {
        var seen = [];
        return map(items) && Object.keys(items).every(function (k) {
            var item = items[k];
            if (!token(k) || !includes(s.slots,k) || !token(item) ||
                !includes(s.owned,item) || includes(seen,item)) { return false; }
            seen.push(item); return true;
        });
    }
    function outfit(s) {
        return map(s) && nat(s.tick) && nat(s.revision) && Array.isArray(s.sets) &&
            validItems(s,s.equipped) && validItems(s,s.required);
    }
    function legal(s, a) {
        return map(a) && token(a.id) && a.allowed === true && a.safe === true &&
            a.compatible === true && validItems(s,a.items) && Object.keys(a.items).length > 0 &&
            matches(a.items,s.required);
    }
    function chooseGear(r, s) {
        if (!outfit(s) || !nat(s.tick + TTL)) { return null; }
        var g = r.gear, required = s.mandatory === true || !matches(s.equipped,s.required);
        if (!required && (s.optional === false || r.reconcile ||
            (g.last !== null && s.tick - g.last < COOLDOWN))) { return null; }
        var best = null, score = -1;
        s.sets.forEach(function (a) {
            if (!legal(s,a)) { return; }
            var n = same(s.equipped,a.items) ? 1 : 0;
            if (s.preferences !== false) {
                if (g.signature && wearing(a.items,g.signature)) { n += 32; }
                if (g.color && a.color === g.color) { n += 2; }
                g.valued.forEach(function (id) { if (wearing(a.items,id)) { n += 4; } });
            }
            if (n > score) { best = a; score = n; }
        });
        if (!best || same(best.items,s.equipped)) { return null; }
        return {id:best.id, resident:r.owner, world:r.world, revision:s.revision, expires:s.tick+TTL,
            required:required, items:JSON.parse(JSON.stringify(best.items))};
    }
    function confirmGear(r, d, after) {
        if (!map(d) || !outfit(after) || after.success !== true || d.resident !== r.owner || d.world !== r.world ||
            !nat(d.revision) || after.revision !== d.revision + 1 || !nat(d.expires) ||
            after.tick >= d.expires || after.tick < d.expires - TTL || !map(d.items) ||
            !same(after.equipped,d.items) || !after.sets.some(function (a) {
                return legal(after,a) && a.id === d.id && same(a.items,d.items);
            })) { return false; }
        if (!d.required) { r.gear.last = after.tick; }
        return true;
    }
    // One optional item per request. Prices use the owner's physical unit limit.
    function offer(r, s) {
        if (r.reconcile || !map(s) || !nat(s.tick) || !nat(s.tick + TTL) || !nat(s.revision) ||
            !token(s.item) || !Array.isArray(s.owned) || includes(s.owned,s.item) ||
            s.allowed !== true || s.safe !== true || s.compatible !== true ||
            !s.cost || s.cost > LWGP.STACK || !LWGP.canSpend(s.available,s.cost,s.reserve)) { return null; }
        return {resident:r.owner, world:r.world, item:s.item, price:s.cost, qty:1, reserve:s.reserve,
            revision:s.revision, expires:s.tick+TTL};
    }

    return {create:create, restore:restore, record:record, latest:latest, forget:forget, stats:stats,
        propose:propose, revalidate:revalidate, prefer:prefer, retain:retain, chooseGear:chooseGear,
        confirmGear:confirmGear, offer:offer};
}());
