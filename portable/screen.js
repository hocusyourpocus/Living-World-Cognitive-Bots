// SPDX-License-Identifier: MIT
'use strict';
(function (R) {
  const el = id => document.getElementById(id);
  const ids = Object.keys(R.roles);
  const switches = ['hatch', 'consent', 'storm'];
  const blocked = {route:'Hatch closed', consent:'No invitation', safety:'Storm',
    funds:'Energy reserve', cooldown:'Retry later'};
  let crew, proposal;
  const id = () => el('who').value;
  const current = () => crew[id()];
  function note(text) {
    const log = el('log');
    const li = document.createElement('li');
    li.textContent = text;
    log.prepend(li);
    if (log.children.length > 5) log.lastElementChild.remove();
  }
  function show() {
    const s = current();
    proposal = R.plan(s);
    el('energy').textContent = s.energy + ' / 80';
    el('clock').textContent = s.tick + ' s';
    el('pick').textContent = R.names[proposal.action] || 'Wait';
    el('why').textContent = proposal.action ?
      proposal.legal + ' eligible · ' + proposal.reason + ' · 10 energy held in reserve' :
      'No safe choice. Advance the clock to try again.';
    el('ok').textContent = proposal.action ? 'Report success' : 'Wait 30 seconds';
    el('fail').disabled = !proposal.action;
    const board = el('board');
    board.replaceChildren();
    for (const key of Object.keys(R.names)) {
      const choice = proposal.options.find(o => o.id === key);
      const div = document.createElement('div');
      div.className = !choice ? 'blocked' : key === proposal.action ? 'chosen' : '';
      const line = document.createElement('div');
      line.className = 'row';
      const label = document.createElement('strong');
      label.textContent = R.names[key];
      const number = document.createElement('code');
      const reason = proposal.rejected.find(([k]) => k === key);
      number.textContent = choice ? choice.score.toFixed(2) : blocked[reason[1]] || reason[1];
      line.append(label, number);
      const track = document.createElement('div');
      track.className = 'track';
      const fill = document.createElement('div');
      fill.className = 'fill';
      fill.style.width = (choice ? Math.max(0, Math.min(100, choice.score)) : 0) + '%';
      track.append(fill);
      div.append(line, track);
      board.append(div);
    }
    el('factors').textContent = proposal.factors ? Object.entries(proposal.factors)
      .filter(([,v]) => v !== 0).map(([k,v]) => k + ' ' + (v > 0 ? '+' : '') + v.toFixed(2))
      .join('  ·  ') : 'All options blocked';
  }
  function reset() {
    crew = Object.fromEntries(ids.map(k => [k, R.start(k)]));
    el('who').value = 'sol';
    switches.forEach(k => { el(k).checked = current()[k]; });
    el('log').replaceChildren();
    note('Shift started. Try reporting a failure, then inspect the cooldown.');
    show();
  }
  function resolve(success) {
    const s = current();
    if (!proposal.action) {
      s.tick += 30;
      s.revision++;
      LivingWorld.LWMind.advance(s.mind, s.tick);
      note('Waited 30 seconds.');
    } else {
      const next = R.resolve(s, proposal, success);
      if (!next) { note('Conditions changed. The proposal expired.'); show(); return; }
      crew[id()] = next;
      if (next.storm !== s.storm) {
        ids.forEach(k => R.change(crew[k], 'storm', next.storm));
        el('storm').checked = next.storm;
      }
      note(s.mind.id.toUpperCase() + ' · ' + R.names[proposal.action] + (success ? ' succeeded.' : ' failed. Route closed for 45 seconds.'));
    }
    show();
  }
  switches.forEach(k => {
    el(k).onchange = () => {
      ids.forEach(person => R.change(crew[person], k, el(k).checked));
      note(el(k).parentElement.textContent.trim() + (el(k).checked ? ' · yes' : ' · no'));
      show();
    };
  });
  el('who').onchange = show;
  el('ok').onclick = () => resolve(true);
  el('fail').onclick = () => resolve(false);
  el('reload').onclick = () => {
    crew[id()] = R.reload(current());
    note('Restored ' + id().toUpperCase() + ' from JSON in memory. Previous proposals expired.');
    show();
  };
  el('reset').onclick = reset;
  reset();
}(Relay));
