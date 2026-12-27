/* SPDX-License-Identifier: MIT
 * A small host for a space station. Use node relay.js or open index.html.
 * The simulation owns the facts. The decision engine only proposes actions.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./living-world.js'));
  } else root.Relay = factory(root.LivingWorld);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (api) {
  'use strict';
  const { LWMind: M, LWHistory: H, LWGroups: G } = api;
  const world = 'relay9';
  const names = { repair: 'Repair the array', survey: 'Survey the ice ring',
    assist: 'Help the crew', shelter: 'Return to shelter' };
  const roles = { sol: 'completion', ivo: 'exploration', nia: 'helping' };

  function start(id = 'sol', seed = 19) {
    if (!Object.hasOwn(roles, id)) throw Error('Unknown crew member');
    const mind = M.create(world, id, seed);
    // Make the three roles easy to contrast. Remove this line for seeded personalities.
    mind.weights = M.reweight(mind.weights, M.motives.indexOf(roles[id]), 0.72);
    return { mind, tick: 0, revision: 1, seq: 0, energy: 80, repairs: 0,
      hatch: true, consent: true, storm: false, peer: {owner:id, peer:'crew', rev:0} };
  }

  function change(s, field, value) {
    if (!['hatch', 'consent', 'storm'].includes(field) || typeof value !== 'boolean')
      throw Error('Invalid station switch');
    if (s[field] !== value) { s[field] = value; s.revision++; }
  }

  function snapshot(s) {
    function task(id, motive, cost, extra) {
      return { id, topic:id, motive:M.motives.indexOf(motive), utility:10, duration:5,
        allowed:true, access:true, safe:true, routeOpen:true, food:0, ammo:0, cost, ...extra };
    }
    return { schema:1, world, id:s.mind.id, tick:s.tick, revision:s.revision,
      sessionEnd:s.tick + 600, hp:100, danger:s.storm, safeBoundary:true,
      food:0, foodMin:0, ammo:0, ammoMin:0, available:s.energy, reserve:10,
      options:[
        task('repair', 'completion', 15, {routeOpen:s.hatch, repeat:s.repairs > 0}),
        task('survey', 'exploration', 10, {novel:true, risky:true}),
        task('assist', 'helping', 5, {group:true, consent:s.consent, slot:true,
          trust:(s.peer.partnership || 0) / 4}),
        task('shelter', 'casual', 0, {retreat:true, utility:-20})
      ] };
  }

  function plan(s) { return M.rank(s.mind, snapshot(s)); }

  // One synchronous transaction in this example. A real host should use its
  // own durable transaction or event log and verify completion independently.
  function resolve(s, proposal, success = true) {
    const now = snapshot(s);
    if (typeof success !== 'boolean' || !M.check(s.mind, proposal, now, true)) return null;
    const task = now.options.find(o => o.id === proposal.action);
    const next = JSON.parse(JSON.stringify(s));
    next.mind = M.restore(next.mind, world, s.mind.id);
    next.tick += task.duration;
    next.seq++;
    next.revision++;
    if (success) {
      next.energy = task.id === 'shelter' ? 80 : next.energy - task.cost;
      if (task.id === 'repair') next.repairs++;
      if (task.id === 'shelter') next.storm = false;
    }
    const e = {world, owner:next.mind.id, id:'work.' + next.seq,
      seq:next.seq, tick:next.tick, verified:true};
    const status = H.record(next.mind.history, {...e, kind:'activity', topic:task.id,
      scope:'public', stage:success ? 'settled' : 'failed'});
    if (status !== 'recorded' ||
        !M.feel(next.mind, {...e, kind:success ? 'success' : 'failure'}) ||
        !M.observe(next.mind, {...e, key:task.id, field:'yield', source:'self', value:success ? 1 : -1}) ||
        !M.rehearse(next.mind, {...e, key:task.id, field:'route', ok:success}))
      throw Error('Inconsistent station event');
    if (task.id === 'assist' && success) {
      const patch = G.rate(next.peer, {...e, kind:'help', peer:'crew', rev:next.peer.rev});
      if (!patch || patch.expectedRev !== next.peer.rev) throw Error('Stale social record');
      Object.assign(next.peer, patch.changes);
      next.peer.rev++;
    }
    return next;
  }

  // Round-trip a trusted local save. Never load untrusted state as a game event.
  function reload(s) {
    const copy = JSON.parse(JSON.stringify(s));
    copy.mind = M.restore(copy.mind, world, s.mind.id);
    copy.revision++; // discard proposals made before the reload
    return copy;
  }
  return {names, roles, start, change, snapshot, plan, resolve, reload};
}));

if (typeof module === 'object' && require.main === module) {
  const station = module.exports;
  for (const id of Object.keys(station.roles)) {
    let state = station.start(id);
    const first = station.plan(state);
    console.log(id, 'prefers', first.action, '| score', first.options.find(o => o.id === first.action).score.toFixed(2));
    station.change(state, 'storm', true);
    console.log('  prior proposal accepted?', Boolean(station.resolve(state, first)));
    const emergency = station.plan(state);
    state = station.reload(station.resolve(state, emergency));
    console.log('  during storm:', emergency.action, '| after shelter and reload:', station.plan(state).action);
  }
}
