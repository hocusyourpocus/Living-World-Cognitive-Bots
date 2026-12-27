'use strict';

/* Static, deterministic replay. Both timelines come from the same pilot as P2. */
module.exports = function replay(api) {
  const {pilot} = require('./scenes.cjs');
  const blocked = pilot(api,19,0,false,false), completed = pilot(api,19,0,false,true);
  const labels = {'bank-sell':'Sell the catch',range:'Keep cooking',lobby:'Join the team'};
  const goals = {whip:'Save for a whip',cooking:'Reach the next Cooking level',friends:'Play a match with friends'};
  const fmt = n => n.toLocaleString('en-US');
  const fixed = n => n.toFixed(2).replace(/^-0\.00$/,'0.00');
  const esc = text => String(text).replace(/[&<>"']/g,c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const note = (a,b) => a===b ? fmt(a)+' <small>unchanged</small>' : fmt(a)+' &rarr; '+fmt(b);
  function scores(r) {
    const rows = [...r.trace.options].sort((a,b)=>b.score-a.score);
    const factors = Object.keys(r.trace.factors).filter(k=>rows.some(o=>o.factors[k]!==0));
    return '<section class="scores"><h3>Eligible actions <span>'+r.trace.legal+'</span></h3>'+
      rows.map((o,i)=>'<div class="score'+(o.id===r.trace.action?' chosen':'')+'"><span>'+labels[o.id]+
        '</span><div class="track"><i style="width:'+Math.max(0,o.score/rows[0].score*100).toFixed(3)+
        '%"></i></div><b>'+fixed(o.score)+'</b></div>').join('')+
      '<details><summary>Compare score details</summary><div class="scroll"><table><thead><tr><th>Factor</th>'+
      rows.map(o=>'<th>'+({'bank-sell':'Sale',range:'Cook',lobby:'Team'}[o.id])+'</th>').join('')+
      '</tr></thead><tbody>'+factors.map(k=>'<tr><th>'+esc(k)+'</th>'+rows.map(o=>'<td>'+
        fixed(o.factors[k])+'</td>').join('')+'</tr>').join('')+
      '<tr><th>Total</th>'+rows.map(o=>'<td>'+fixed(o.score)+'</td>').join('')+'</tr></tbody></table></div>'+
      '<p class="caption">These scores rank the available choices. Factors at zero for all three are hidden.</p>'+
      '</details></section>';
  }
  function profile(r,base) {
    const target = base.goals[0], current = r.goals.find(g=>g.id===target.id);
    const progress = current ? current.done : target.amount;
    const metric = target.target==='whip'?' GP after reserve':target.target==='cooking'?' XP':' match';
    const weights = Object.entries(r.profile).sort((a,b)=>b[1]-a[1]);
    return '<section class="profiles"><h3>Goal <span>'+(current?'Open':'Met')+'</span></h3><b>'+
      esc(goals[target.target])+'</b><div class="caption">'+fmt(target.done)+' &rarr; '+fmt(progress)+
      ' of '+fmt(target.amount)+metric+'</div><div class="track"><i style="width:'+
      Math.min(100,100*progress/target.amount).toFixed(2)+'%"></i></div>'+
      '<h3>Motivations</h3><dl class="weights">'+weights.map(([key,val])=>
      '<div><dt>'+(key==='pvp'?'PvP':esc(key))+'</dt><dd>'+(val*100).toFixed(1)+'%</dd></div>').join('')+
      '</dl></section>';
  }
  function result(r) {
    const ok = r.fact.stage==='settled', action = r.trace.action;
    const title = action==='bank-sell' ? (ok?'Sold seven fish':'Sale and purchase fell through') :
      action==='range' ? (ok?'Reached the level':'Burned the last fish') :
      ok?'Played a round':'The match was cancelled';
    const rows = [['cash','Cash in GP'],['fish','Fish left'],['xp','Cooking XP'],['attendance','Matches played']];
    const same = JSON.stringify(r.fact)===JSON.stringify(r.reloaded);
    const history = [r.aim,r.tried,r.reloaded,r.whip].filter(Boolean);
    return '<section class="outcome"><h3>Confirmed result</h3><strong>'+esc(title)+'</strong>'+
      (r.next==='fish'?'<div class="caption">Next plan &middot; Return to fishing</div>':'')+
      '<dl class="results">'+rows.map(([k,label])=>'<div><dt>'+label+'</dt><dd>'+
        note(r.before[k],r.after[k])+'</dd></div>').join('')+'</dl>'+
      '<details><summary>Inspect the saved facts</summary><ol>'+
      history.map(e=>'<li><code>'+esc(e.id)+'</code> '+esc(e.topic)+' &middot; '+esc(e.kind)+' &middot; '+
        esc(e.claim)+'</li>').join('')+'</ol><p class="caption">'+(same?'The same answer is supported after reload.':
        'The answer changed after reload.')+' '+(r.unknown===null?'Without a subject, no claim is offered.':'')+
      '</p></details></section>'+
      '<aside class="identified"><h3>Sample reply</h3><blockquote>“'+esc(r.sample)+
      '”</blockquote><div class="caption">Supported by '+esc(r.fact.id)+(r.whip?' and '+esc(r.whip.id):'')+
      ' &middot; '+esc(r.fact.channel)+' channel</div></aside>';
  }
  function panel(r,i) {
    const letter = 'ABC'[i], name = esc(r.name);
    return '<article><div class="who"><span class="seal">'+letter+'</span><span class="anonymous">Resident '+
      letter+'</span><span class="identified">'+name+'</span></div><h2>'+labels[r.trace.action]+
      '</h2><p class="attempt">'+esc(r.attempt)+'.</p>'+result(r)+scores(r)+profile(r,blocked[i])+'</article>';
  }
  const start = blocked[0].start;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>The Catherby invitation · Living World v1.6</title>
<style>
:root{color-scheme:light;--ink:#163732;--muted:#526860;--line:#d1dcd2;--sea:#075d54;--sand:#f8f7ef;--paper:#fffefa;--accent:#9a4824;--tint:#fff3e8}
*{box-sizing:border-box}body{margin:0;background:var(--sand);color:var(--ink);font:15px/1.5 "Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums}
body[data-case=success]{--accent:#106353;--tint:#edf8f2}main,header>div,footer{max-width:1216px;margin:auto;padding:0 32px}
header{background:#123d38;color:#f9f6e8}header>div{padding-block:26px 30px}
.strap,.who,h3,.sub{font:600 12px/1.4 "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.12em}
.strap{display:flex;justify-content:space-between;align-items:center;gap:18px;color:#bce0ce}
.strap span:first-child{display:flex;align-items:center;gap:10px}.mark{display:inline-block;width:18px;height:18px;border:2px solid;border-radius:50%;box-shadow:inset 0 -5px #bce0ce}
h1,h2,blockquote{font-family:Georgia,serif;font-weight:normal;line-height:1.13;margin:0;letter-spacing:-.025em}
h1{margin-top:22px;font-size:clamp(34px,4.8vw,56px)}header p{margin:10px 0 0;font-size:17px;max-width:780px;color:#e4eee5}
.conditions{display:flex;flex-wrap:wrap;gap:6px 22px;padding:18px 0;color:var(--muted);font-size:14px;border-bottom:1px solid var(--line)}
.conditions b{color:var(--ink)}.tools,.group{display:flex;flex-wrap:wrap;align-items:center;gap:9px}
.tools{justify-content:space-between;margin:20px 0}.group:first-child{gap:3px;padding:4px;background:#e3eae2;border-radius:11px}
button,summary{cursor:pointer;color:var(--sea);font:600 14px/1.2 "Segoe UI",system-ui,sans-serif}
button{padding:11px 15px;min-height:42px;border-radius:8px;border:1px solid #afc4ba;background:transparent}
button:hover,summary:hover{background:#eaf3ec}button:focus-visible,summary:focus-visible{outline:3px solid #ae602e;outline-offset:3px}
.group:first-child button{border:none}.group:first-child button[aria-pressed=true]{background:var(--paper);box-shadow:0 1px 4px #102f2926}
#reveal,button[aria-pressed=true]#profile{color:white;background:var(--sea);border-color:var(--sea)}#reveal:hover{background:#12473f}
.deck{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:start}
body[data-case=interrupted] #finished,body[data-case=success] #stopped,body[data-revealed=false] .identified,
body[data-revealed=true] .anonymous,body[data-profile=false] .profiles{display:none}
article{background:var(--paper);border:1px solid var(--line);border-radius:16px;overflow:hidden;padding:21px 22px 0}
.who{display:flex;align-items:center;gap:10px;color:var(--sea)}.seal{display:grid;place-items:center;width:29px;height:29px;border-radius:50%;background:#e2eee8;font-weight:700}
h2{font-size:clamp(26px,2.5vw,32px);margin:13px 0 6px}.attempt{min-height:3em;margin:0 0 18px;color:var(--muted)}
h3{margin:0 0 10px;color:var(--muted);display:flex;justify-content:space-between;gap:10px}
section,aside{padding:18px 0;border-top:1px solid var(--line)}.outcome{background:var(--tint);border:0;border-radius:10px;padding:15px}
.outcome h3{color:var(--accent);margin-bottom:5px}.outcome strong{font-size:16px}.caption,small{color:var(--muted);font-size:13px}
dl{margin:10px 0 0}dl>div{display:flex;align-items:baseline;justify-content:space-between;gap:6px}dt{color:var(--muted)}dd{margin:0;font-weight:600;text-align:right}small{font-weight:400}
.results{font-size:14px;line-height:1.7}details{margin-top:10px}summary{padding:5px 0;width:fit-content}summary::marker{color:var(--sea)}
.scores,aside{border:0}aside{background:#f0f5ee;padding:15px;border-left:3px solid var(--sea);margin-top:16px}
blockquote{font-size:21px;line-height:1.35;margin:0 0 8px}
ol{list-style:none;padding:0;margin:8px 0;font-size:13px}li{padding:2px 0}code{font:600 12px monospace;color:var(--accent)}
.score{display:grid;grid-template-columns:104px 1fr 48px;gap:6px;align-items:center;color:var(--muted);margin:6px 0;font-size:14px}
.score b{text-align:right}.score.chosen{color:var(--sea);font-weight:700}.track{height:7px;background:#e5eae3;border-radius:5px;overflow:hidden}
.track i{display:block;height:100%;background:#8faea2;border-radius:inherit}.chosen i,.profiles i{background:var(--sea)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0}
th,td{text-align:right;border-bottom:1px solid var(--line);padding:6px 2px}th:first-child{text-align:left}
tbody th,dt::first-letter{text-transform:capitalize}tbody th{font-weight:400}tr:last-child td{font-weight:700}
.profiles .track{margin:10px 0 20px}.weights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 14px;font-size:13px}
.weights>div:first-child dt{color:var(--sea);font-weight:700}
footer{color:var(--muted);font-size:13px;margin-top:24px;padding-bottom:28px}footer p{margin:5px 0}
@media(max-width:1100px){article{padding:16px 15px 0}.deck{gap:11px}.weights{grid-template-columns:auto}.outcome{padding:12px}}
@media(max-width:925px){.deck{grid-template-columns:1fr;gap:18px}main,header>div,footer{max-width:680px;padding-inline:20px}.weights{grid-template-columns:repeat(2,minmax(0,1fr))}.attempt{min-height:0}.tools{gap:12px}article{padding:20px 20px 0}.group{flex:1 0 100%}.group button{flex:1 1 auto}}
@media(max-width:480px){main,header>div,footer{padding-inline:14px}.strap{font-size:10px}.conditions{gap:5px 14px}.weights{grid-template-columns:auto}button{padding:10px 9px;font-size:13px}.results small{display:none}}
@media print{.tools{display:none}body,header,header p,.strap{background:white;color:black}.deck{display:block}article{break-inside:avoid;margin-bottom:16px}}
</style></head>
<body data-case="interrupted" data-revealed="false" data-profile="false">
<header><div><div class="strap"><span><i class="mark" aria-hidden="true"></i>Living World · v1.6</span><span>Independent replay · P2</span></div>
<h1>The Catherby invitation</h1>
<p>Three residents are fishing when they receive the same invitation to Castle Wars. Can you tell what matters to each one before seeing their replies?</p></div></header>
<main>
<div class="conditions"><b>Shared start</b><span>${fmt(start.fish)} fish</span><span>Level ${fmt(start.skill)} Fishing</span><span>${fmt(start.available)} GP</span><span>${fmt(start.reserve)} GP reserved</span><span>Team slot available</span></div>
<div class="tools">
<div class="group" role="group" aria-label="Select outcome">
<button id="interrupted" aria-pressed="true">Interrupted</button>
<button id="success" aria-pressed="false">Successful</button></div>
<div class="group" role="group" aria-label="Reveal more detail">
<button id="profile" aria-pressed="false">Show profiles</button>
<button id="reveal" aria-pressed="false">Reveal names and replies</button></div></div>
<noscript>Enable local JavaScript to switch outcomes and reveal profiles. The interrupted decisions are visible below.</noscript>
<div id="stopped" class="deck" role="region" aria-label="Interrupted outcomes">${blocked.map(panel).join('')}</div>
<div id="finished" class="deck" role="region" aria-label="Successful outcomes">${completed.map(panel).join('')}</div>
</main>
<footer><p><b>How to read this replay</b> &middot; Both outcomes use the same starting conditions and decisions. Each resident has a separate event history. Scores and motivation percentages are rounded for display.</p>
<p>Offline fixture · Seed 19 · Sample replies illustrate permitted facts. The game’s conversation system still chooses when and how to speak.</p></footer>
<script>
(function(){
  const state=document.body.dataset;
  const button=id=>document.getElementById(id);
  ['interrupted','success'].forEach(id=>button(id).addEventListener('click',function(){
    state.case=id;
    button('interrupted').setAttribute('aria-pressed',String(id==='interrupted'));
    button('success').setAttribute('aria-pressed',String(id==='success'));
  }));
  function toggle(id,prop,show,hide){
    const b=button(id);
    b.addEventListener('click',function(){
      const on=state[prop]!=='true';
      state[prop]=String(on);
      b.setAttribute('aria-pressed',String(on));
      b.textContent=on?hide:show;
    });
  }
  toggle('reveal','revealed','Reveal names and replies','Hide names and replies');
  toggle('profile','profile','Show profiles','Hide profiles');
}());
</script></body></html>\n`;
};
