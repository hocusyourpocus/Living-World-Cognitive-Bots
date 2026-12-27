// SPDX-License-Identifier: MIT
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { LWMind: M, LWHistory: H, LWGP: GP } = require('./living-world.js');
const R = require('./relay.js');

test('same station, three different priorities, identical replay', () => {
  for (const [id, expected] of Object.entries({sol:'repair', ivo:'survey', nia:'assist'})) {
    const s = R.start(id);
    const frozen = JSON.stringify(s);
    const p = R.plan(s);
    assert.equal(p.action, expected);
    assert.deepEqual(p, R.plan(R.start(id)));
    assert.equal(JSON.stringify(s), frozen);
    assert.equal(p.options.find(o => o.id === expected).score,
      Object.values(p.factors).reduce((a,b) => a+b, 0));
  }
});
test('emergency invalidates a proposal before any energy is spent', () => {
  const s = R.start(), p = R.plan(s);
  R.change(s, 'storm', true);
  assert.equal(R.resolve(s, p), null);
  assert.equal(s.energy, 80);
  assert.equal(R.plan(s).action, 'shelter');
  const safe = R.resolve(s, R.plan(s));
  assert.equal(safe.storm, false);
  assert.equal(R.plan(safe).action, 'repair');
});
test('cannot use a closed route or withdrawn invitation', () => {
  const s = R.start('nia'), p = R.plan(s);
  R.change(s, 'consent', false);
  R.change(s, 'hatch', false);
  assert.equal(R.resolve(s,p), null);
  assert.deepEqual(R.plan(s).rejected, [['repair','route'],['assist','consent']]);
});
test('failed jobs leave history, temporary avoidance and decaying knowledge', () => {
  const s = R.start(), next = R.resolve(s, R.plan(s), false);
  assert.equal(next.energy, 80);
  assert.equal(H.latest(next.mind.history,'repair').stage,'failed');
  assert.deepEqual(R.plan(next).rejected, [['repair','cooldown']]);
  assert.ok(M.estimate(next.mind, 'repair', 'yield', 5).confidence > 0);
  assert.equal(M.estimate(next.mind, 'repair', 'yield', 605).confidence, 0);
  next.tick = 50;
  M.advance(next.mind, 50);
  assert.equal(R.plan(next).rejected.length, 0);
});
test('reserve protected and duplicate action refused', () => {
  const s = R.start(), p = R.plan(s), next = R.resolve(s, p);
  assert.equal(next.energy, 65);
  assert.equal(next.repairs, 1);
  assert.equal(R.resolve(next, p), null);
  next.energy = 10;
  assert.equal(R.plan(next).action, 'shelter');
  assert.equal(GP.canSpend(20, 11, 10), false);
  assert.equal(GP.canSpend(20, 10, 10), true);
});
test('trusted save keeps social and historical records but drops old requests', () => {
  const s = R.start('nia'), p = R.plan(s);
  const done = R.resolve(s,p);
  assert.equal(done.peer.partnership, 1);
  const pending = R.plan(done);
  const copy = R.reload(done);
  assert.deepEqual(copy.mind,done.mind);
  assert.deepEqual(copy.peer,done.peer);
  assert.equal(R.resolve(copy,pending), null);
  assert.throws(() => M.restore(copy.mind, 'another', 'nia'));
  assert.throws(() => M.restore(copy.mind, 'relay9', 'sol'));
});
test('wrong actor, expired plan and malformed input all fail closed', () => {
  const s = R.start(), p = R.plan(s), snapshot = R.snapshot(s);
  assert.equal(R.resolve(R.start('ivo'),p),null);
  assert.equal(M.check(s.mind,p,{...snapshot,tick:p.expires},true),false);
  assert.equal(M.rank(s.mind,{...snapshot,options:[snapshot.options[0],snapshot.options[0]]}),null);
});
test('goal progress requires one verified, ordered receipt from the host', () => {
  const m = M.create('relay9', 'pilot', 3);
  assert.ok(M.assign(m, {type:'skill',id:'apprentice',target:'repair',amount:2,done:0}));
  const e = {world:m.world,owner:m.id,seq:1,tick:1,id:'event1',action:'progress',
    goal:'apprentice',target:'repair',total:1,verified:true};
  assert.equal(M.receipt(m,{...e,verified:false}), false);
  assert.ok(M.receipt(m,e));
  assert.equal(M.receipt(m,e),false);
  assert.ok(M.receipt(m,{...e, seq:2, tick:2, id:'event2', total:2}));
  assert.deepEqual(m.finished,['apprentice']);
});
