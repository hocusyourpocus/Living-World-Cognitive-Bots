'use strict';

// Synthetic host only. Each scene provides the social and activity owners,
// an active-world clock and the host's ordered, verified event stream.
module.exports = function (h) {
    const {api, assert, pass} = h;
    const G = api.LWGroups;
    const seeds = require('../fixtures/plan.json').seeds;
    const counts = () => Object.fromEntries(seeds.map(seed => [seed,0]));
    const person = (id, extra = {}) => ({
        id, eligible: true, consent: true, willing: true, canLead: true, goalValid: true, ...extra
    });
    const event = (r, kind, seq = (r.seq || 0) + 1) =>
        ({owner: r.owner, peer: r.peer, rev: r.rev, seq, kind, verified: true});
    function commit(r, kind) {
        const before = r.rev;
        const patch = G.rate(r, event(r, kind));
        assert.ok(patch && patch.owner === r.owner && patch.peer === r.peer);
        assert.equal(patch.expectedRev, before);
        assert.equal(r.rev, before);
        Object.assign(r, patch.changes);
        r.rev++;
    }
    const names = a => Array.from(a).join(',');
    const chance = (success, trials) => {
        const p = success / trials, z = 1.96, d = 1 + z * z / trials;
        const center = (p + z * z / (2 * trials)) / d;
        const margin = z * Math.sqrt((p * (1-p) + z*z/(4*trials))/trials) / d;
        return {success, trials, rate: p, wilson95: [Math.max(0,center-margin),Math.min(1,center+margin)]};
    };

    {
        const total = 100000;
        const bySeed = counts();
        let audited = 0, retired = 0, staleRejected = 0, selfRejected = 0;
        for (let i = 0; i < total; i++) {
            if (i % 1000 === 0) h.guard();
            const seed = seeds[i % seeds.length];
            const owner = 'r' + i, peer = 'r' + ((i + seed) % total);
            bySeed[seed]++;
            const r = {owner, peer, rev: 0, name: 'Mira'};
            const help = event(r, 'help');
            assert.equal(G.rate(r, {...help, verified: false}), null);
            assert.equal(G.rate(r, {...help, owner: peer, peer: owner}), null);
            assert.equal(G.rate({...r, peer: owner}, {...help, peer: owner}), null);
            selfRejected++;
            commit(r, 'help');
            assert.equal(r.partnership, 1);
            assert.equal(G.rate(r, help), null);
            assert.equal(G.rate(r, {...help, rev: r.rev}), null);
            staleRejected++;
            commit(r, 'disagreement');
            assert.equal(r.partnership, 0);
            commit(r, 'absent');
            r.name = 'Renamed';
            commit(r, 'return');
            assert.equal(r.familiarity, 2);
            assert.equal(r.seq, 4);
            audited++;
            commit(r, 'retire');
            assert.equal(G.rate(r, event(r, 'help')), null);
            const fresh = {owner, peer: 'new' + i, rev: 0, name: 'Mira'};
            assert.equal(G.rate(fresh, help), null);
            assert.equal(G.rate(fresh, event(fresh, 'help')).changes.familiarity, 1);
            retired++;
        }
        assert.equal(audited, total);
        pass('P5.01', {directedPairs: audited, bySeed, verifiedUpdates: audited * 5,
            staleRejected, selfRejected, retiredAndNameReused: retired});
    }
    {
        const known = person('B', {record: {owner: 'A', peer: 'B', rev: 8, attendance: 4, familiarity: 4}});
        const neutral = person('B'), stranger = person('C');
        const trials = 10000;
        let trusted = 0, baseline = 0, gained = 0, lost = 0;
        const state = seeds.slice(), bySeed = counts(), preferred = counts(), neutralWins = counts();
        for (let i = 0; i < trials; i++) {
            if (i % 1000 === 0) h.guard();
            const k = i % seeds.length, seed = seeds[k];
            state[k] = state[k] * 48271 % 2147483647;
            const draw = Math.floor(state[k] * 10000 / 2147483647);
            bySeed[seed]++;
            const pick = (x, y) => G.rank('A', 'attendance', [x, y], draw);
            const chosen = pick(known, stranger), control = pick(neutral, stranger);
            assert.equal(chosen, pick(stranger, known));
            assert.equal(control, pick(stranger, neutral));
            assert.ok(chosen === 'B' || chosen === 'C');
            if (chosen === 'B') {trusted++; preferred[seed]++;}
            if (control === 'B') {baseline++; neutralWins[seed]++;}
            if (chosen === 'B' && control !== 'B') gained++;
            if (chosen !== 'B' && control === 'B') lost++;
        }
        const uplift = chance(gained, trials);
        assert.equal(lost, 0);
        assert.ok(uplift.wilson95[0] > 0.15 && trusted < trials);
        pass('P5.02', {bySeed,preferred,neutralWins,trusted: chance(trusted,trials), neutral: chance(baseline,trials),
            pairedGain: uplift, pairedLosses: lost, orderSwaps: 2 * trials});
    }
    {
        const r = {owner: 'A', peer: 'B', rev: 0};
        const select = (context, estimate) =>
            G.rank('A', context, [person('B', {record: r, estimate}), person('C')], 5500);
        for (let i = 0; i < 4; i++) commit(r, 'trade');
        for (let i = 0; i < 4; i++) commit(r, 'no-show');
        assert.equal(select('trade'), 'B');
        assert.equal(select('attendance'), 'C');
        const before = {trade:r.trade, attendance:r.attendance};
        for (let i = 0; i < 7; i++) commit(r, 'attendance');
        assert.equal(select('attendance'), 'B');
        assert.equal(r.trade, 4);
        commit(r, 'no-show');
        assert.equal(r.attendance, 2);
        commit(r, 'mentoring');
        commit(r, 'rivalry');
        assert.equal(r.mentoring, 1);
        assert.equal(r.rivalry, 1);
        assert.equal(select('mentoring'), 'B');
        assert.equal(select('rivalry'), 'B');
        const estimate = {owner:'A', peer:'B', context:'rivalry', score:-4};
        const choose = est => G.rank('A','rivalry',[person('B',{record:r,estimate:est}),person('C')],5800);
        assert.equal(choose(estimate), 'C');
        assert.equal(choose({...estimate, owner:'X'}), 'B');
        assert.equal(choose({...estimate, context:'trade'}), 'B');
        pass('P5.03', {before, afterRepairThenOneMiss:{trade:r.trade,attendance:r.attendance},
            mentoring:r.mentoring, rivalry:r.rivalry, privateEstimateIsolated:true});
    }

    const specDefaults = {id:1, kind:'fishing', leader:'A', open:true, min:2, cap:2, meetBy:20, endBy:60};
    function scene(extra = {}, people = [person('A'), person('B')], m = G.create(), audit = false) {
        const spec = {...specDefaults, ...extra}, group = spec.id;
        const s = {schema:1, group, tick:0, rev:0, draw:0, available:true, people};
        const trace = [], releases = [], accepted = new Set([spec.leader]);
        let seq = 0, starts = 0;
        const view = () => m.view(group);
        const at = id => s.people.find(p => p.id === id);
        assert.equal(m.open(spec, s), true);
        function step(type, id, add = {}) {
            s.rev++;
            const e = type && {type, id, seq:++seq, group, verified:true, ...add};
            if (e && e.type === 'accept' && e.verified && at(id)?.willing) accepted.add(id);
            const out = m.step(group, s, e);
            if (type) trace.push(type + (id ? '/' + id : ''));
            for (const rw of out.released) {
                releases.push(rw);
                assert.notEqual(m.commitment(rw.id), group);
            }
            if (audit) {
                const v = view();
                if (v) {
                    assert.ok(v.roster.length + v.invited.length <= spec.cap);
                    assert.equal(new Set(v.roster).size, v.roster.length);
                    assert.ok(v.attempts <= 2 * spec.cap);
                    for (const member of v.roster) {
                        assert.equal(m.commitment(member), group);
                        assert.ok(accepted.has(member) && at(member).willing && at(member).consent);
                    }
                }
            }
            return out;
        }
        function send(out, type, who) {
            const a = m.dispatch(out.request, s);
            assert.equal(a?.type, type);
            if (who) assert.equal(a.id, who);
            assert.equal(m.dispatch(out.request, s), null);
            if (type === 'start') {
                starts++;
                assert.equal(starts, 1);
                assert.ok(a.roster.length >= spec.min);
                assert.equal(names(a.roster), names(view().arrived));
            }
            trace.push(type + '/' + a.id);
            return a;
        }
        function first(deliver = true) {
            send(step(), 'travel', spec.leader);
            const out = step('arrive', spec.leader);
            if (deliver) send(out, 'invite');
            return out;
        }
        function accept(who) { send(step('accept', who), 'travel', who); }
        function queue() {
            first();
            accept('B');
            send(step('arrive','B'), 'start');
        }
        function run(list = [spec.leader, 'B']) {
            assert.equal(step('started', null, {participants:list}).state, 'running');
        }
        function finish(list = [spec.leader, 'B']) {
            const out = step('finished', null, {participants:list});
            assert.equal(out.reason, 'finished');
            assert.equal(names(out.participants), names(list));
            return out;
        }
        return {m, spec, s, trace, releases, view, at, step, send, first, accept, queue, run, finish};
    }
    const trio = () => [person('A'),person('B'),person('C')];
    function queueThree(c) {
        c.first();
        c.accept('B');
        c.send(c.step('arrive','B'), 'invite', 'C');
        c.accept('C');
        c.send(c.step('arrive','C'), 'start');
    }

    {
        const restrictions = [{muted:true},{blocked:true},{optOut:true},{consent:false}];
        const stages = ['before','typing','sent','accepted','queued','running'];
        let suppressed = 0;
        for (const flag of restrictions) for (const stage of stages) {
            const c = scene();
            const b = c.at('B');
            b.record = {owner:'A',peer:'B',rev:0,private:'secret',trade:2};
            if (stage === 'before') {
                Object.assign(b,flag);
                assert.equal(c.first(false).request, undefined);
            } else {
                const out = c.first(false);
                assert.ok(!JSON.stringify(out).includes('secret'));
                if (stage === 'typing') {
                    Object.assign(b,flag);
                    assert.equal(c.m.dispatch(out.request,c.s), null);
                } else {
                    const a = c.send(out, 'invite','B');
                    assert.ok(!JSON.stringify(a).includes('secret'));
                    if (stage !== 'sent') c.accept('B');
                    if (stage === 'queued' || stage === 'running') c.send(c.step('arrive','B'), 'start');
                    if (stage === 'running') c.run();
                    Object.assign(b,flag);
                }
            }
            const next = c.step('accept','B');
            assert.equal(next.request, undefined);
            assert.equal(c.m.commitment('B'), null);
            assert.equal(c.view()?.invited.length || 0, 0);
            c.s.tick = 60;
            c.step();
            assert.equal(c.m.count(),0);
            suppressed++;
        }
        const c = scene();
        c.first();
        assert.equal(c.step('decline','B').request, undefined);
        assert.equal(c.step('accept','B').request, undefined);
        assert.equal(c.m.commitment('B'),null);
        pass('P5.04', {stages, restrictions:restrictions.map(v=>Object.keys(v)[0]), suppressed,
            declineTrace:c.trace, privateRecordExcluded:true});
    }
    {
        const people = [person('A'),person('B',{eligible:false, record:{owner:'A',peer:'B',rev:4,attendance:4}}),person('C')];
        const open = scene({}, people);
        assert.equal(open.first().request.id,'C');
        open.accept('C');
        assert.equal(open.view().roster.length,2);
        people[1].eligible = true;
        assert.equal(open.step().request,undefined);
        const closed = scene({open:false},people);
        assert.equal(closed.first(false).request,undefined);
        people[1].allowlisted = true;
        closed.send(closed.step(),'invite','B');
        assert.equal(closed.step('decline','B').request,undefined);
        assert.equal(closed.view().invited.length,0);
        pass('P5.05', {openRoster:Array.from(open.view().roster), unavailableFriend:'B',
            privateInvites:closed.view().attempts, privateNewcomerInvites:0, capacity:2});
    }
    {
        const c = scene();
        const early = c.step();
        assert.equal(early.request.type,'travel');
        assert.equal(c.m.dispatch(early.request, {...c.s,rev:c.s.rev+1}),null);
        c.first();
        const fake = c.step('accept','B',{verified:false});
        assert.equal(fake.request,undefined);
        assert.equal(c.m.commitment('B'),null);
        c.accept('B');
        assert.equal(c.step('arrive','B',{verified:false}).request,undefined);
        assert.equal(c.step('arrive','B',{group:2}).request,undefined);
        assert.equal(c.view().arrived.length,1);
        c.send(c.step('arrive','B'),'start');
        assert.equal(c.view().state,'queued');
        c.run();
        const arrived = Array.from(c.view().arrived);
        c.finish();
        assert.equal(c.m.count(),0);
        pass('P5.06',{kind:c.spec.kind, humans:0, arrived, timeline:c.trace, invalidReceiptsRejected:3});
    }
    {
        const c = scene({},trio());
        c.first();
        c.send(c.step('decline','B'),'invite','C');
        c.accept('C');
        c.send(c.step('arrive','C'),'start');
        c.run(['A','C']);
        c.finish(['A','C']);
        const cooling = scene({},[person('A'),person('B',{contactAfter:6})]);
        assert.equal(cooling.first(false).request,undefined);
        cooling.s.tick = 6;
        cooling.send(cooling.step(),'invite','B');
        cooling.s.tick = 11;
        assert.equal(cooling.step('accept','B').request,undefined);
        assert.equal(cooling.view().attempts,1);
        cooling.s.tick = 20;
        assert.equal(cooling.step().reason,'deadline');
        const late = scene({},trio());
        late.first();
        late.accept('B');
        late.s.tick = 12;
        late.send(late.step('arrive','B'),'invite','C');
        assert.equal(late.m.commitment('B'),null);
        assert.equal(late.releases[0].reason,'late');
        late.accept('C');
        late.send(late.step('arrive','C'),'start');
        late.run(['A','C']);
        late.finish(['A','C']);
        const smaller = scene({cap:3},trio());
        smaller.first();
        smaller.accept('B');
        smaller.send(smaller.step('arrive','B'),'invite','C');
        smaller.accept('C');
        smaller.send(smaller.step('leave','C'),'start');
        smaller.run();
        smaller.finish();
        pass('P5.07',{declineReplacement:c.trace, lateRelease:late.releases[0],
            downsized:smaller.trace, cooldownUntil:6, noReplacementCancelledAt:cooling.s.tick});
    }
    {
        const a = scene(), d = scene({id:2,leader:'D',kind:'cooking'},[person('D'),person('B')],a.m);
        a.first();
        d.first();
        a.accept('B');
        assert.equal(a.step('accept','B',{seq:2}).request,undefined);
        assert.equal(d.step('accept','B').request,undefined);
        assert.equal(a.m.commitment('B'),1);
        assert.equal(d.view().roster.length,1);
        assert.equal(d.view().invited.length,0);
        const roster = names(a.view().roster);
        assert.equal(roster,'A,B');
        a.send(a.step('arrive','B'),'start');
        a.run();
        a.finish();
        assert.equal(a.step('finished',null,{participants:['A','B']}).state,'ignored');
        assert.equal(d.step('accept','B').request,undefined);
        d.s.tick = 20;
        d.step();
        assert.equal(a.m.count(),0);
        assert.equal(a.m.open(a.spec,a.s), false);
        pass('P5.08',{winningGroup:1, rejectedGroup:2, roster, capacity:2, replayedAccepts:2,
            finalCommitment:a.m.commitment('B')});
    }
    {
        const c = scene({cap:3},trio());
        c.first();
        c.accept('B');
        c.send(c.step('arrive','B'),'invite','C');
        c.accept('C');
        c.at('A').eligible = false;
        const takeover = c.step('arrive','C');
        assert.equal(takeover.newLeader,'B');
        c.send(takeover,'start','B');
        c.run(['B','C']);
        c.s.available = false;
        assert.equal(c.step().reason,'blocked');
        const d = scene();
        d.first();
        d.accept('B');
        d.at('B').canLead = false;
        assert.equal(d.step('leave','A').reason,'no-leader');
        const e = scene({min:3,cap:3},trio());
        e.first();
        e.accept('B');
        e.send(e.step('arrive','B'),'invite','C');
        e.s.tick = 20;
        assert.equal(e.step().reason,'deadline');
        for (const x of [c,d,e]) {
            assert.equal(x.m.count(),0);
            for (const p of x.s.people) assert.equal(x.m.commitment(p.id),null);
        }
        pass('P5.09',{handover:takeover.newLeader, blocked:c.releases, noLeader:d.releases, belowMin:e.releases});
    }
    {
        const games = ['castle-wars','fishing-trawler','pest-novice','pest-intermediate','pest-veteran'];
        const ledger = [];
        for (const kind of games) {
            const c = scene({kind,cap:3},trio());
            queueThree(c);
            c.run(['A','B','C']);
            assert.equal(c.step('started',null,{participants:['A','B','C']}).request,undefined);
            const complete = c.finish(['A','B','C']);
            assert.equal(c.step('finished',null,{participants:['A','B','C']}).participants,undefined);
            const d = scene({kind,cap:3},trio());
            queueThree(d);
            d.run(['A','B','C']);
            d.step('leave','B');
            const early = d.finish(['A','C']);
            const e = scene({kind});
            e.queue();
            const failed = e.step('failed');
            assert.equal(failed.reason,'failed');
            assert.equal(failed.participants,undefined);
            const f = scene({kind});
            f.queue();
            assert.equal(f.step('started',null,{participants:['A','B','X']}).reason,'roster-changed');
            const g = scene({kind});
            g.queue();
            g.run();
            const invalid = g.step('finished',null,{participants:['A','A']});
            assert.equal(invalid.reason,'invalid-result');
            assert.equal(invalid.participants,undefined);
            for (const out of [complete,early,failed,invalid]) {
                assert.equal(out.reward,undefined);
                assert.equal(out.bonus,undefined);
            }
            ledger.push({kind, completed:names(complete.participants), afterExit:names(early.participants),
                failedQueue:failed.reason, corruptRosterRejected:true});
        }
        pass('P5.10',{ledger, rewardAuthority:'host only'});
    }
    {
        const c = scene({kind:'cooking',cap:3},trio());
        queueThree(c);
        c.run(['A','B','C']);
        c.at('B').goalValid = false;
        c.finish(['A','B','C']);
        assert.equal(c.m.count(),0);
        assert.equal(c.releases.map(r=>r.next).join(','),'resume,replan,resume');
        for (const id of ['A','B','C']) assert.equal(c.m.commitment(id),null);
        pass('P5.11',{individualPlans:c.releases, activeAfterFinish:c.m.count()});
    }

    {
        // 1,000 blocks of 24 organizers plus one rival each. Bound both
        // simultaneous commitments and temporary storage to a single block.
        let encounters = 0, longest = 0, rivalInvites = 0, completed = 0, failedQueues = 0,
            maxAttempts = 0, declines = 0, expired = 0, crowdSize = 0;
        const events = {}, bySeed = counts();
        const finishAudit = (c, out) => {
            assert.equal(out.state,'ended');
            assert.equal(c.view(), null);
            for (const p of c.s.people) assert.notEqual(c.m.commitment(p.id), c.spec.id);
            assert.ok(c.s.tick <= c.spec.endBy);
            longest = Math.max(longest,c.s.tick);
            encounters++;
            bySeed[c.seed]++;
            events[out.reason] = (events[out.reason] || 0) + 1;
            if (out.reason === 'finished') completed++;
            if (out.reason === 'expired') expired++;
        };
        for (let block = 0; block < 1000; block++) {
            if (block % 10 === 0) h.guard();
            const m = G.create();
            for (let n = 0; n < 24; n++) {
                const v = n % 12;
                const spec = {id:n===0 ? 1 : n+2, kind:G.kinds[(block+n)%G.kinds.length]};
                const people = [person('A'),person('B')];
                if (v === 5) {
                    for (let k = 0; k < 32; k++) people.push(person('P'+k));
                    crowdSize = Math.max(crowdSize, people.length);
                }
                const c = scene(spec,people,m,true);
                c.seed = seeds[(block+n)%seeds.length];
                c.s.draw = (block * 673 + n * 251 + c.seed) % 10000;
                let end;
                switch (v) {
                case 0:
                    c.first();
                    if (n === 0) {
                        const rival = scene({id:2,leader:'D'},[person('D'), person('B')],m,true);
                        rival.seed = c.seed;
                        rival.first();
                        c.accept('B');
                        assert.equal(rival.step('accept','B').request, undefined);
                        assert.equal(m.commitment('B'),spec.id);
                        rival.s.tick = 20;
                        finishAudit(rival,rival.step());
                        rivalInvites++;
                    } else {
                        c.accept('B');
                    }
                    c.send(c.step('arrive','B'),'start');
                    c.run();
                    end = c.finish();
                    break;
                case 1:
                    c.queue();
                    c.run();
                    c.s.tick = 1 + block % 59;
                    end = c.finish();
                    break;
                case 2:
                    c.queue();
                    end = c.step('failed',null,{reason:'full-queue'});
                    failedQueues++;
                    break;
                case 3:
                    c.queue();
                    c.s.tick = 60;
                    end = c.step();
                    break;
                case 4:
                    c.first();
                    assert.equal(c.step().request,undefined);
                    c.s.tick = 20;
                    end = c.step();
                    break;
                case 5: {
                    let out = c.first(false);
                    while (out.request) {
                        const invite = c.send(out,'invite');
                        out = c.step('decline',invite.id);
                        declines++;
                    }
                    const attempts = c.view().attempts;
                    maxAttempts = Math.max(maxAttempts, attempts);
                    assert.equal(attempts,4);
                    c.s.tick = 20;
                    end = c.step();
                    break;
                }
                case 6:
                    c.first();
                    end = c.step('leave','A');
                    break;
                case 7:
                    c.first();
                    c.s.available = false;
                    end = c.step('accept','B');
                    break;
                case 8:
                    c.first();
                    c.accept('B');
                    assert.equal(c.step('accept','B',{seq:2}).request,undefined);
                    assert.equal(c.step('accept','B').request,undefined);
                    c.send(c.step('arrive','B'),'start');
                    c.run();
                    end = c.step('leave','B');
                    break;
                case 9: {
                    const out = c.first(false);
                    c.at('B').consent = false;
                    assert.equal(m.dispatch(out.request,c.s),null);
                    assert.equal(c.step('accept','B').request,undefined);
                    c.s.tick = 20;
                    end = c.step();
                    break;
                }
                case 10:
                    c.first();
                    c.accept('B');
                    c.s.tick = 13;
                    assert.equal(c.step('arrive','B').request,undefined);
                    c.s.tick = 20;
                    end = c.step();
                    break;
                case 11:
                    c.queue();
                    end = c.step('started',null,{participants:['A','stranger']});
                    break;
                }
                finishAudit(c,end);
                assert.equal(m.count(),0);
            }
        }
        assert.equal(encounters,25000);
        assert.ok(completed && expired && rivalInvites && failedQueues);
        pass('P5.12',{encounters,events,bySeed,longestTicks:longest,rivalInvites,failedQueues,crowdSize,
            declines,maxAttempts,unresolved:0,forcedOrDuplicateJoins:0});
    }
};
