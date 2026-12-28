/* P5. The existing social owner supplies directed records, permissions and
 * contact cooldowns. rate() returns a CAS patch for that record only. Never
 * persist this coordinator or treat its rosters as achievements or rewards.
 * All identifiers are stable IDs (never names), times are active-world ticks.
 */
var LWGroups = (function () {
    "use strict";
    var kinds = ["fishing", "cooking", "castle-wars", "fishing-trawler",
                 "pest-novice", "pest-intermediate", "pest-veteran"];
    var contexts = ["trade", "attendance", "mentoring", "rivalry"];
    function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function id(s) { return typeof s === "string" && /^[A-Za-z0-9_.:-]{1,64}$/.test(s); }
    function nat(n) { return typeof n === "number" && n >= 0 && n < 9007199254740991 && n % 1 === 0; }
    function clamp(n) { return Math.max(-4, Math.min(4, n)); }
    function validRecord(r, a, b) {
        return r && r.owner === a && r.peer === b && nat(r.rev) && !r.retired &&
            (!own(r, "seq") || nat(r.seq));
    }
    function field(r, k) {
        var v = r && r[k];
        return typeof v === "number" && nat(Math.abs(v)) ? clamp(v) : 0;
    }

    // seq is the social owner's ordered event watermark, scoped to this pair.
    // Going offline is neutral. Retirement invalidates this ID at the owner.
    function rate(r, e) {
        if (!e || e.verified !== true || !id(e.owner) || !id(e.peer) ||
            e.owner === e.peer || !validRecord(r, e.owner, e.peer) || e.rev !== r.rev ||
            !nat(e.seq) || e.seq <= (r.seq || 0)) { return null; }
        var k, d = 1;
        switch (e.kind) {
        case "trade": case "attendance": case "rivalry": case "mentoring": k = e.kind; break;
        case "trade-failed": k = "trade"; d = -1; break;
        case "no-show": k = "attendance"; d = -1; break;
        case "help": k = "partnership"; break;
        case "disagreement": k = "partnership"; d = -1; break;
        case "absent": case "return": case "retire": break;
        default: return null;
        }
        var changes = {seq: e.seq};
        if (k) {
            changes[k] = clamp(field(r, k) + d);
            changes.familiarity = Math.min(4, Math.max(0, field(r, "familiarity")) + 1);
        }
        if (e.kind === "retire") { changes.retired = true; }
        return {owner: e.owner, peer: e.peer, expectedRev: r.rev, changes: changes};
    }
    function permitted(p) {
        return p && id(p.id) && p.eligible === true && p.consent === true &&
               !p.muted && !p.blocked && !p.optOut && !p.retired && !p.busy;
    }
    // Candidate records come only from the owner's view. Draw is a supplied
    // independent integer 0..9999. Stable ordering removes proximity effects.
    function rank(owner, context, candidates, draw) {
        if (!id(owner) || contexts.indexOf(context) < 0 || !Array.isArray(candidates) ||
            candidates.length > 128 || !nat(draw) || draw >= 10000) { return null; }
        var i, p, r, weight, total = 0, choices = [], seen = Object.create(null);
        for (i = 0; i < candidates.length; i++) {
            p = candidates[i];
            if (!permitted(p) || p.id === owner) { continue; }
            if (seen[p.id]) { return null; }
            seen[p.id] = true;
            r = p.record;
            if (r && !validRecord(r, owner, p.id)) { continue; }
            // Context-specific reliability estimates are an optional bounded
            // input from this resident's own learning, never a friend's data.
            weight = 12 + 3 * field(r, context) + field(r, "partnership") +
                Math.max(0, field(r, "familiarity"));
            if (p.estimate && p.estimate.owner === owner && p.estimate.peer === p.id &&
                p.estimate.context === context) { weight += field(p.estimate, "score"); }
            weight = Math.max(3, weight);
            choices.push({id: p.id, weight: weight});
            total += weight;
        }
        choices.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
        draw *= total;
        for (i = 0; i < choices.length; i++) {
            draw -= choices[i].weight * 10000;
            if (draw < 0) { return choices[i].id; }
        }
        return null;
    }

    /* One transient coordinator per disposable world. open() follows an
     * authorized organizer decision. spec = {id: increasing positive nonce,
     * leader, kind, min, cap, meetBy, endBy, open: public recruitment}.
     * Each event supplies a fresh complete snapshot for this proposal:
     * {schema:1, group, rev, tick, draw, available, people:[...]}. The host
     * folds access, time left, route safety, reserves and goals into eligible,
     * and existing social rules (including decline cooldown) into consent and
     * contactAfter. 'willing' is required to commit, never inferred from trust.
     * private lists use allowlisted:true. canLead authorizes leadership.
     *
     * At decision boundaries call step(id,snapshot[,receipt]). Just before
     * executing a returned request, call dispatch(request,freshSnapshot) once.
     * A null result cancels it. Host receipts carry {group,seq,verified:true,
     * type,id} for accept/decline, arrive, leave or {group,seq,verified:true,
     * type,participants:[ids]} for started/finished. 'failed' aborts the group.
     * Host owns navigation, starts, invitations, claims and payment. Schedule
     * reviews by the indicated active deadline, including when no one replies.
     */
    function create() {
        var parties = Object.create(null), holds = Object.create(null), serial = 0, count = 0;
        function snapshot(g, s) {
            if (!s || s.schema !== 1 || !nat(s.tick) || !nat(s.rev) || s.group !== g.id ||
                s.rev < g.rev || s.tick < g.tick || !Array.isArray(s.people) ||
                s.people.length > 128 || !nat(s.draw) || s.draw >= 10000) { return null; }
            var peers = Object.create(null), i, p;
            for (i = 0; i < s.people.length; i++) {
                p = s.people[i];
                if (!p || !id(p.id) || peers[p.id]) { return null; }
                peers[p.id] = p;
            }
            return peers;
        }
        function allowed(g, p) {
            return permitted(p) && (g.open || p.allowlisted === true || p.id === g.founder) &&
                (!holds[p.id] || holds[p.id] === g.id);
        }
        function willing(g, p) { return allowed(g, p) && p.willing === true; }
        function contact(g, p, now) {
            return allowed(g, p) && (!own(p, "contactAfter") ||
                (nat(p.contactAfter) && p.contactAfter <= now)) && !holds[p.id];
        }
        function join(g, who, tick) {
            g.attempted[who] = true;
            g.roster.push(who);
            g.members[who] = {arrived: false, sent: false, by: Math.min(tick + 12, g.meetBy)};
            holds[who] = g.id;
        }
        function open(spec, s) {
            if (!spec || !nat(spec.id) || spec.id <= serial || !id(spec.leader) ||
                kinds.indexOf(spec.kind) < 0 || !nat(spec.min) || !nat(spec.cap) ||
                spec.min < 2 || spec.cap < spec.min || spec.cap > 32 || count >= 64 ||
                !nat(spec.meetBy) || !nat(spec.endBy) || spec.meetBy >= spec.endBy ||
                typeof spec.open !== "boolean") { return false; }
            var g = {id: spec.id, founder: spec.leader, leader: spec.leader, kind: spec.kind,
                min: spec.min, cap: spec.cap, meetBy: spec.meetBy, endBy: spec.endBy,
                open: spec.open, state: "forming", roster: [], members: Object.create(null),
                invites: Object.create(null), attempted: Object.create(null), tries: 0,
                tick: 0, rev: 0, seq: 0, nonce: 0, pending: null};
            var peers = snapshot(g, s);
            if (!peers || s.available !== true || s.tick >= g.meetBy || g.endBy - s.tick > 10000 ||
                !willing(g, peers[g.leader]) || peers[g.leader].canLead !== true) { return false; }
            serial = g.id;
            count++;
            parties[g.id] = g;
            g.tick = s.tick;
            g.rev = s.rev;
            join(g, g.leader, s.tick);
            return true;
        }
        function view(group) {
            var g = nat(group) && parties[group];
            return !g ? null : {id: group, leader: g.leader, state: g.state, kind: g.kind,
                roster: g.roster.slice(), invited: Object.keys(g.invites).sort(), attempts: g.tries,
                arrived: g.roster.filter(function (who) { return g.members[who].arrived; })};
        }
        function drop(g, who, peers, out, reason) {
            if (!g.members[who]) { return; }
            var p = peers[who];
            out.released.push({id: who, next: p && p.goalValid === true ? "resume" : "replan", reason: reason});
            delete holds[who];
            delete g.members[who];
            g.roster.splice(g.roster.indexOf(who), 1);
        }
        function close(g, peers, out, reason) {
            while (g.roster.length) { drop(g, g.roster[0], peers, out, reason); }
            delete parties[g.id];
            count--;
            out.state = "ended";
            out.reason = reason;
            return out;
        }
        function subset(g, list) {
            if (!Array.isArray(list) || list.length > g.roster.length) { return false; }
            for (var i = 0; i < list.length; i++) {
                if (!id(list[i]) || !g.members[list[i]] || list.indexOf(list[i]) !== i) { return false; }
            }
            return true;
        }
        function step(group, s, e) {
            var g = nat(group) && parties[group], out = {released: []};
            var peers = g && snapshot(g, s);
            if (!peers) { return {state: "ignored", released: []}; }
            var now = s.tick, i, who, p, usable, ready, pool, other, invited;
            g.tick = now;
            g.rev = s.rev;
            g.pending = null;
            if (s.available !== true || now >= g.endBy) {
                return close(g, peers, out, s.available !== true ? "blocked" : "expired");
            }
            usable = e && e.group === group && e.verified === true && nat(e.seq) && e.seq > g.seq;
            if (usable) {
                g.seq = e.seq;
                if (e.type === "failed") { return close(g, peers, out, "failed"); }
            }
            for (i = g.roster.length - 1; i >= 0; i--) {
                who = g.roster[i];
                if (!willing(g, peers[who]) || (usable && e.type === "leave" && e.id === who)) {
                    drop(g, who, peers, out, "withdrawn");
                } else if (!g.members[who].arrived && now >= g.members[who].by) {
                    drop(g, who, peers, out, "late");
                }
            }
            if (!g.members[g.leader] || peers[g.leader].canLead !== true) {
                other = g.roster.filter(function (x) { return peers[x].canLead === true; })[0];
                if (!other) { return close(g, peers, out, "no-leader"); }
                g.leader = other;
                // Outstanding invitations were authorized for the old leader.
                g.invites = Object.create(null);
                out.newLeader = other;
            }
            if (g.state !== "forming" && g.roster.length < g.min) {
                return close(g, peers, out, "below-minimum");
            }
            if (usable && e.type === "started" && g.state === "queued") {
                if (!subset(g, e.participants) || e.participants.length !== g.roster.length) {
                    return close(g, peers, out, "roster-changed");
                }
                g.state = "running";
            } else if (usable && e.type === "finished" && g.state === "running") {
                if (!subset(g, e.participants)) { return close(g, peers, out, "invalid-result"); }
                out.participants = e.participants.slice();
                return close(g, peers, out, "finished");
            }
            out.state = g.state;
            out.reviewBy = g.endBy;
            if (g.state !== "forming") { return out; }
            out.reviewBy = g.meetBy;
            invited = Object.keys(g.invites);
            for (i = 0; i < invited.length; i++) {
                who = invited[i];
                if (!contact(g, peers[who], now) || now >= g.invites[who]) {
                    delete g.invites[who];
                } else if (usable && e.id === who && (e.type === "decline" || e.type === "accept")) {
                    delete g.invites[who];
                    if (e.type === "accept" && willing(g, peers[who]) && g.roster.length < g.cap) {
                        join(g, who, now);
                    }
                } else { out.reviewBy = Math.min(out.reviewBy, g.invites[who]); }
            }
            if (usable && e.type === "arrive" && id(e.id) && g.members[e.id] && g.members[e.id].sent) {
                g.members[e.id].arrived = true;
            }
            if (now >= g.meetBy && g.roster.length < g.min) { return close(g, peers, out, "deadline"); }
            function suggest(type, subject, by) {
                g.pending = {type: type, id: subject, group: group, rev: s.rev, nonce: ++g.nonce, by: by};
                out.request = {type: type, id: subject, group: group, rev: s.rev, nonce: g.nonce, by: by};
                out.reviewBy = Math.min(out.reviewBy, by);
                return out;
            }
            ready = true;
            for (i = 0; i < g.roster.length; i++) {
                who = g.roster[i];
                if (!g.members[who].arrived) {
                    ready = false;
                    out.reviewBy = Math.min(out.reviewBy, g.members[who].by);
                    if (!g.members[who].sent) { return suggest("travel", who, g.members[who].by); }
                }
            }
            invited = Object.keys(g.invites).length;
            if (now < g.meetBy && g.roster.length + invited < g.cap && g.tries < 2 * g.cap) {
                pool = [];
                for (i = 0; i < s.people.length; i++) {
                    p = s.people[i];
                    if (!g.attempted[p.id] && contact(g, p, now)) { pool.push(p); }
                }
                other = rank(g.leader, "attendance", pool, s.draw);
                if (other) { return suggest("invite", other, Math.min(g.meetBy, now + 5)); }
            }
            if (ready && !invited && g.roster.length >= g.min) {
                out.reviewBy = g.endBy;
                return suggest("start", g.leader, g.endBy);
            }
            return out;
        }
        function dispatch(req, s) {
            var g = req && nat(req.group) && parties[req.group], pending = g && g.pending;
            if (!pending || pending.type !== req.type || pending.id !== req.id || pending.nonce !== req.nonce ||
                pending.rev !== req.rev || pending.by !== req.by) { return null; }
            g.pending = null;
            var peers = snapshot(g, s), who = req.id, i, member;
            if (!peers || req.rev !== s.rev || s.available !== true || s.tick >= req.by ||
                !willing(g, peers[g.leader]) || peers[g.leader].canLead !== true) { return null; }
            g.tick = s.tick;
            for (i = 0; i < g.roster.length; i++) {
                member = g.roster[i];
                if (!willing(g, peers[member]) ||
                    (!g.members[member].arrived && s.tick >= g.members[member].by)) { return null; }
            }
            if (req.type === "invite") {
                if (!contact(g, peers[who], s.tick)) { return null; }
                g.tries++;
                g.attempted[who] = true;
                g.invites[who] = req.by;
            } else if (req.type === "travel") {
                g.members[who].sent = true;
            } else { g.state = "queued"; }
            // A social request contains no trust, preference, goals or memories.
            var msg = {group: g.id, type: req.type, id: who, leader: g.leader, kind: g.kind,
                       rev: req.rev, by: req.by, nonce: req.nonce};
            if (req.type === "start") { msg.roster = g.roster.slice(); }
            return msg;
        }
        return {open: open, step: step, dispatch: dispatch, view: view,
                count: function () { return count; },
                commitment: function (who) { return id(who) && holds[who] || null; }};
    }
    return {rate: rate, rank: rank, create: create, kinds: kinds.slice()};
}());
