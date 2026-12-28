/* Living World 1.4. Social commitments stay with v1.3. The town scheduler owns
 * roster creation, identity, limits and capture. The game owns match results.
 * ES5, world seconds. No timers, player creation, inventory or GP writes. */
var LW14Community = (function () {
    'use strict';
    var DAY = 86400;
    function integer(x) { return typeof x === 'number' && isFinite(x) && x === Math.floor(x); }
    function clip(x, hi) { return Math.min(hi, Math.max(0, Number(x) || 0)); }
    function mix(key) {
        var h = 5381, i;
        for (i = 0; i < key.length; i++) h = ((h * 33) ^ key.charCodeAt(i)) >>> 0;
        h = ((h ^ (h >>> 16)) * 40503) >>> 0;
        return (h ^ (h >>> 11)) >>> 0;
    }

    // Keep the native lifecycle and its retirement/absence probabilities.
    // A session may cross midnight. No mass departures at the end of a day.
    function windowFor(a, day, seed) {
        if (day < a.createdDay || day < (a.returned14 || 0)) return null;
        var key = seed + '/' + a.id + '/' + day, casual = a.cadence === 'casual';
        var dedicated = a.cadence === 'dedicated';
        if (mix(key + '/on') % 100 >= (casual ? 44 : dedicated ? 95 : 78)) return null;
        var start = day * DAY + a.preferredHour * 3600 + mix(key + '/at') % 3600;
        var duration = (casual ? 60 : dedicated ? 300 : 180) * 60 + mix(key + '/span') % 7200;
        var rest = start + Math.floor(duration * 0.45) + mix(key + '/rest') % 600;
        return {start:start, end:start + duration, pause:rest,
            resume:rest + (duration < 9000 ? 0 : 300 + mix(key + '/away') % 600)};
    }
    function presence(a, now, engine, seed) {
        var d = Math.floor(now / DAY);
        if (!a || !a.id || !isFinite(now) || now < 0 || !integer(a.createdDay) ||
            !integer(a.lastDay) || !integer(a.preferredHour) || a.preferredHour < 0 ||
            a.preferredHour > 23 || d < a.createdDay || d < a.lastDay) {
            return {online:false, reason:'timeline'};
        }
        if (a.lastDay < d) {
            // Catch up to yesterday separately. A long jump can span the
            // entire absence, and yesterday's shift must not carry over
            // into a return day if the resident was away yesterday.
            if (a.lastDay < d - 1) engine.update(a, d - 1, seed);
            var returnDay = a.status === 'inactive' ? a.until : 0;
            engine.update(a, d, seed);
            if (returnDay && a.status === 'active') a.returned14 = returnDay;
        }
        if (a.status !== 'active') return {online:false, reason:a.status};
        var w = windowFor(a, d, seed);
        if (!w || now < w.start) w = windowFor(a, d - 1, seed);
        if (!w || now < w.start || now >= w.end) return {online:false, reason:'scheduled'};
        if (now >= w.pause && now < w.resume) return {online:false, reason:'break', until:w.resume};
        return {online:true, reason:'available', until:now < w.pause && w.resume > w.pause ? w.pause : w.end};
    }

    // Scan a bounded slice per scheduler call. Keep the cursor rotating so
    // the first accounts in the save do not monopolize vacant slots.
    function entry(list, cursor, available, ready) {
        var n = list.length, i = n ? cursor % n : 0, size = Math.min(256, n);
        for (var j = 0; j < size; j++) {
            var slot = i;
            i = (i + 1) % n;
            if (available(slot) && ready(list[slot])) return {index:slot, next:i};
        }
        return {index:-1, next:i};
    }
    function radius(key) { return key === 'cw' ? 120 : key === 'trawl' ? 96 : 60; }
    function viable(x) {
        // Native waiting players can also be in the nearby population.
        // Taking the maximum avoids double-counting the same residents.
        return x && x.supported === true && x.minimum > 0 &&
            Math.max(Number(x.eligible) || 0, Number(x.waiting) || 0) >= x.minimum;
    }
    function daily(s, day) {
        if (s.daily.day === day) return;
        // A 48-hour rotation that starts mid-day spans three calendar
        // dates. Preserve replay protection even across a skipped day.
        s.older14 = s.daily.day === day - 2 ? s.daily :
            s.previous14 && s.previous14.day === day - 2 ? s.previous14 : null;
        s.previous14 = s.daily.day === day - 1 ? s.daily : null;
        s.daily = {day:day, used:0, by:{}};
    }
    function rotate(s, now, options) {
        if (!s || s.version !== 1 || !isFinite(now) || now < 0 || s.daily.day > Math.floor(now / DAY)) return null;
        daily(s, Math.floor(now / DAY));
        var running = s.active, i, x, score, best = null, top = -Infinity;
        if (running && now < running.from) return null;
        if (running && now < running.until) {
            for (i = 0; i < options.length; i++) {
                if (options[i] && options[i].key === running.key && options[i].supported === true) return running;
            }
        }
        if (running) { s.history[running.key] = now; s.active = null; }
        var waiting = s.waiting14 || {}, pending = {};
        for (i = 0; i < options.length; i++) {
            x = options[i];
            if (!viable(x)) continue;
            pending[x.key] = typeof waiting[x.key] === 'number' ? Math.min(waiting[x.key],now) : now;
            var stats = s.stats[x.key] || {}, recent = s.history[x.key];
            var quiet = 1 - clip(x.online / x.minimum, 1);
            var age = recent === undefined ? 14 : clip((now - recent) / DAY, 14);
            score = 4 * age + 25 * quiet + 2 * clip(x.waiting, 10) +
                clip(stats.wait, 20) - clip(stats.finished, 15);
            if (recent !== undefined && now - recent < DAY) score -= 200;
            // Persistent demand can outweigh the whole capped age score.
            // After two weeks of viable bids, serve the oldest first.
            var overdue = (now - pending[x.key]) / DAY;
            if (overdue >= 14) score = 1000 + overdue;
            if (score > top || (score === top && x.key < best.key)) { top = score; best = x; }
        }
        if (best) delete pending[best.key];
        s.waiting14 = pending;
        if (best) s.active = {key:best.key, from:now, until:now + 2 * DAY, multiplier:2};
        return s.active;
    }
    function ready(r, now, availableUntil) {
        var q = r.community14;
        return (!q || !q.next || q.next <= now || q.next - now > 3600) &&
            (availableUntil === undefined || availableUntil > now + 300);
    }
    function interest(r, key, input, nativeScore, minimum, candidates) {
        if (Math.max(candidates || 0, input.waiting || 0) < minimum) return 0;
        var q = r.community14 || {}, familiarity = q.last === key;
        var bonus = input.waiting > 0 && input.waiting < minimum ? 12 : 0;
        var penalty = familiarity ? (q.result === 'earned' ? 8 : 22) : 0;
        return clip(nativeScore + bonus - penalty, 98);
    }
    function begin(r, key, now) {
        var q = r.community14 || (r.community14 = {});
        if (q.pending) return false;
        // Save the high-level objective only. Saved paths, stale skill timers
        // and inventory operations cannot be replayed after the match.
        q.pending = {key:key, since:now, plan:r.plan || 'train', goal:r.goal || 'Resume training',
            previous:r.gameGoal12 || '', until:Number(r.planUntil) || 0};
        return true;
    }
    function finish(r, outcome, now) {
        var q = r.community14, prev = q && q.pending;
        if (!prev) return false;
        q.last = prev.key; q.result = outcome; delete q.pending;
        if (outcome === 'earned') q.misses = 0;
        else q.misses = Math.min(4, (q.misses || 0) + 1);
        q.next = now + (q.misses ? 180 * Math.pow(2, q.misses - 1) : 180) +
            mix(r.name + '/' + now) % 120;
        r.goal = prev.goal;
        r.plan = prev.plan;
        r.planUntil = Math.max(now + 30, Math.min(prev.until, now + 180));
        if (prev.previous) r.gameGoal12 = prev.previous;
        else delete r.gameGoal12;
        r.curriculum12 = null;
        return true;
    }
    function earned(x, delta, account) {
        return !!(x && x.account14 === account && (x.moves >= 2 || x.combat === true) &&
            integer(delta) && delta > 0 && (x.key === 'trawl' || delta <= 20));
    }

    // A positive verified game reward is mandatory. Reserve through the
    // existing cap ledger, then reconcile the observed native balance. A
    // failed/partial native grant must not become a fictitious reward.
    function bonus(s, engine, claim, balance, grant) {
        var active = s.active, day = Math.floor(claim.now / DAY);
        if (!active || active.key !== claim.key || active.multiplier !== 2 ||
            !isFinite(claim.now) || !isFinite(claim.started) || claim.started < active.from ||
            claim.started > claim.now || claim.now >= active.until || day < s.daily.day ||
            typeof claim.account !== 'string' || !claim.account || !claim.match ||
            claim.verified !== true || claim.active !== true ||
            !integer(claim.base) || claim.base <= 0 || claim.base > 20) return 0;
        daily(s, day);
        var key = 'p:' + claim.account.toLowerCase(), match = 'm:' + claim.key + ':' + String(claim.match).slice(0,96);
        var prior = s.previous14 && s.previous14.by[key], older = s.older14 && s.older14.by[key];
        if ((prior && prior.last && prior.last[match]) || (older && older.last && older.last[match])) return 0;
        var before = Number(balance());
        if (!integer(before) || before < 0) return 0;
        var requested = engine.award(s, claim);
        if (!requested) return 0;
        var actual = 0;
        // If the callback throws, the reservation remains: a repeat payment
        // is unsafe when the underlying result is unknown.
        grant(requested);
        actual = Number(balance()) - before;
        if (!integer(actual) || actual < 0 || actual > requested) throw Error('Unexpected native spotlight delta');
        var a = s.daily.by[key];
        if (requested !== actual) {
            s.daily.used -= requested - actual;
            a.used -= requested - actual;
            s.short14 = (s.short14 || 0) + 1;
        }
        // Retain the receipt on a failed or partial grant to prevent replay.
        return actual;
    }
    return {presence:presence, entry:entry, radius:radius, rotate:rotate, ready:ready,
        interest:interest, begin:begin, finish:finish, earned:earned, bonus:bonus};
})();
