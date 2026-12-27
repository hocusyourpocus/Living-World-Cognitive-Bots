/* Standalone resident model. One second per tick of OPEN world time. All effects belong to the caller. */
var LWMind = (function () {
 'use strict';
 var motives='completion skilling trading socializing competition exploration pvp casual collecting minigames helping wealth'.split(' ');
 var dimensions='boredom frustration excitement caution confidence curiosity satisfaction disappointment motivation company'.split(' ');
 var impacts={
  failure:[4,24,-5,5,-8,3,-6,14,-5,1],success:[-5,-8,9,-4,12,0,16,-9,8,-1],
  rare:[-20,-16,40,0,18,12,25,-15,20,3],danger:[-2,3,1,32,-8,0,-1,3,-3,4],
  death:[-2,18,-10,41,-20,-2,-8,23,-8,10],repeat:[14,1,0,0,1,6,0,0,-1,4],
  company:[-8,-6,9,-3,3,4,4,0,6,-18],quiet:[0,0,0,0,0,0,0,0,0,0]
 };
 var fields='supplies travel income risk crowding cooperation effort yield cost'.split(' ');
 var types='skill equipment wealth social collection minigame'.split(' ');
 var copy=function(x){return JSON.parse(JSON.stringify(x));};
 function num(n){return typeof n==='number'&&isFinite(n);}
 function nat(n){return num(n)&&n>=0&&n<=9007199254740991&&Math.floor(n)===n;}
 function key(x){return typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,35}$/.test(x)&&!(x in Object.prototype);}
 function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
 function hash(s){var v=5381,i;for(i=0;i<s.length;i++)v=((v<<5)+v)^s.charCodeAt(i);return v>>>0;}
 function mix(n){n=(n^(n>>>16))*40503>>>0;n=(n^(n>>>9))*32771>>>0;return (n^(n>>>16))>>>0;}
 function draw(seed,index,salt){return mix(seed^mix(index)^salt)/4294967296;}
 function weights(seed){
  var w=[],i,s=0,top=seed%12,second=(top+1+mix(seed)%11)%12;
  for(i=0;i<12;i++){w[i]=2+Math.floor(5*draw(seed,i,419))+(top===i?32:second===i?16:0);s+=w[i];}
  for(i=0;i<12;i++)w[i]/=s;return w;
 }
 function create(world,id,seed){
  if(!key(world)||!key(id)||!nat(seed)||seed>4294967295)throw Error('invalid identity');
  var stream=mix(hash(world+'|'+id)^seed);
  return {schema:1,world:world,id:id,seed:seed,stream:stream,weights:weights(stream),now:0,seq:0,
   goals:[],finished:[],mood:[0,0,0,0,0,0,0,0,0,0],moodSeq:0,learnSeq:0,habitSeq:0,
   history:LWHistory.create(id,world),knowledge:[],habits:[],learning:true,stop:30+stream%151};
 }
 function validWeights(w){
  if(!Array.isArray(w)||w.length!==12)return false;
  var s=0,i;for(i=0;i<12;i++){if(!num(w[i])||w[i]<0)return false;s+=w[i];}return Math.abs(s-1)<1e-8;
 }
 function reweight(w,i,value){
  if(!validWeights(w)||!nat(i)||i>11||!num(value)||value<0||value>1)throw Error('weights');
  return w.map(function(x,j){return j===i?value:(w[i]===1?1/11:x/(1-w[i]))*(1-value);});
 }
 function goal(g){
  return g&&types.indexOf(g.type)>=0&&key(g.id)&&key(g.target)&&nat(g.amount)&&g.amount>0&&g.amount<=LWGP.CAP&&nat(g.done)&&g.done<g.amount;
 }
 function assign(r,g){
  if(!goal(g)||r.goals.length>=4||r.finished.indexOf(g.id)>=0||r.goals.some(function(x){return x.id===g.id;}))return false;
  r.goals.push({id:g.id,type:g.type,target:g.target,amount:g.amount,done:g.done});return true;
 }
 function nextStep(r,graph){
  if(!r.goals.length)return {wait:'idle'};
  var g=r.goals[0],k=g.target,seen=[],n;
  while(true){
   if(!key(k)||seen.indexOf(k)>=0||seen.length>=16)return {wait:'invalid-chain',path:seen};
   seen.push(k);n=graph[k];
   if(!n||!n.access||!n.stock||!n.present)return {wait:!n?'missing':!n.access?'access':!n.stock?'stock':'target',path:seen,alternative:r.goals[1]?r.goals[1].id:'rest'};
   if(!n.needs||graph[n.needs]&&graph[n.needs].verified===true)return {step:k,path:seen,remaining:g.amount-g.done};
   k=n.needs;
  }
 }
 function receipt(r,e){
  if(!e||!key(e.id)||e.owner!==r.id||e.world!==r.world||!nat(e.seq)||e.seq<=r.seq||!nat(e.tick)||e.tick<r.now||e.verified!==true)return false;
  var g=r.goals[0],a=e.action;
  if(a==='progress'){
   if(!g||e.goal!==g.id||e.target!==g.target||!nat(e.total)||e.total<g.done||e.total>g.amount)return false;
   g.done=e.total;
   if(g.done===g.amount){r.finished.push(g.id);if(r.finished.length>12)r.finished.shift();r.goals.shift();}
  }else if(a==='abandon'){
   if(!g||e.goal!==g.id||!key(e.reason))return false;r.goals.shift();
  }else if(a!=='declined'&&a!=='accepted')return false;
  advance(r,e.tick);r.seq=e.seq;return true;
 }
 function advance(r,tick){
  if(!nat(tick)||tick<r.now)throw Error('invalid clock');
  var dt=tick-r.now,i,v;
  if(dt){for(i=0;i<10;i++){v=r.mood[i];r.mood[i]=(v<0?-1:1)*Math.max(0,Math.abs(v)-dt);}r.now=tick;}
 }
 function verified(r,e,seq){
  return !!e&&e.owner===r.id&&e.world===r.world&&e.verified===true&&nat(e.seq)&&e.seq>seq&&key(e.id)&&nat(e.tick)&&e.tick>=r.now;
 }
 function feel(r,e){
  if(!verified(r,e,r.moodSeq)||!key(e.kind)||!impacts[e.kind])return null;
  advance(r,e.tick);r.moodSeq=e.seq;
  var a=impacts[e.kind],i;for(i=0;i<10;i++)r.mood[i]=clamp(r.mood[i]+a[i],-100,100);
  // Read-only hint for the one voice owner. No adapter can apply it back to this model.
  return {owner:'v1.5',id:e.id,seq:e.seq,resident:r.id,tone:clamp((a[2]-a[1])/100,-0.4,0.4),expires:r.now+20};
 }
 function find(list,k,field){
  for(var i=0;i<list.length;i++)if(list[i].key===k&&(!field||list[i].field===field))return i;
  return -1;
 }
 function rehearse(r,e){
  if(!verified(r,e,r.habitSeq)||!key(e.key)||['bank','spot','route','company','stop'].indexOf(e.field)<0||typeof e.ok!=='boolean')return false;
  advance(r,e.tick);r.habitSeq=e.seq;
  var i=find(r.habits,e.key,e.field),h=i<0?{key:e.key,field:e.field,count:0,until:0}:r.habits.splice(i,1)[0];
  h.count=clamp(h.count+(e.ok?1:-2),0,8);h.until=e.ok?0:e.tick+45;
  r.habits.unshift(h);if(r.habits.length>16)r.habits.pop();
  if(e.field==='stop')r.stop=clamp(r.stop+(e.ok?5:-10),30,200);
  return true;
 }
 function observe(r,e){
  if(!r.learning||!verified(r,e,r.learnSeq)||fields.indexOf(e.field)<0||!key(e.key)||!num(e.value)||Math.abs(e.value)>1)return false;
  var tip=e.source==='tip';
  if(tip?(!key(e.by)||e.scope!=='public'||e.by===r.id):e.source!=='self')return false;
  var i=find(r.knowledge,e.key,e.field),old=i<0?null:r.knowledge[i],n;
  if(old&&tip&&!old.tip)return false;
  advance(r,e.tick);r.learnSeq=e.seq;
  n=old&&!tip&&!old.tip?Math.min(5,old.n*Math.max(0,1-(r.now-old.tick)/600)):0;
  if(old)r.knowledge.splice(i,1);
  r.knowledge.unshift({key:e.key,field:e.field,tick:r.now,n:n+1,value:(e.value+(old?old.value:0)*n)/(n+1),tip:tip?e.by:null});
  if(r.knowledge.length>32)r.knowledge.pop();return true;
 }
 function estimate(r,k,f,t){
  var i=find(r.knowledge,k,f);if(i<0||!nat(t))return null;
  var x=r.knowledge[i];if(t<x.tick)return null;
  return {value:x.value,confidence:(x.tip?0.08:Math.min(1,x.n/5))*Math.max(0,1-(t-x.tick)/600),source:x.tip?'advice':'self',by:x.tip};
 }
 function session(r,s,duration){
  if(!nat(s.sessionEnd)||!nat(s.tick)||!nat(duration)||s.tick+duration>s.sessionEnd)return 'limit';
  return s.tick+duration+r.stop>s.sessionEnd?'finish':'continue';
 }
 function schedule(r,window,span,sessionId){
  if(!nat(window)||!nat(span)||!span||!nat(sessionId))throw Error('bad session');
  return window+Math.floor(draw(r.stream,sessionId,7399)*span);
 }
 function reason(r,s,o){
  if(!o||!key(o.id)||o.allowed!==true||o.access!==true||o.restricted===true)return 'access';
  if((o.retreat!==undefined&&typeof o.retreat!=='boolean')||(o.group!==undefined&&typeof o.group!=='boolean'))return 'invalid';
  var escape=o.retreat===true&&(s.hp<20||s.danger===true);
  if(o.safe!==true||o.lethal===true||((s.hp<20||s.danger)&&!escape))return 'safety';
  if(o.routeOpen!==true||o.crowded||o.queueFull)return 'route';
  if(o.group&&(o.consent!==true||o.slot!==true||o.blocked||s.optOut))return 'consent';
  var window=session(r,s,o.duration);
  if(window==='limit'||window==='finish'&&!escape)return 'session';
  if(!nat(o.food)||!nat(o.ammo)||((s.food-o.food<s.foodMin||s.ammo-o.ammo<s.ammoMin)&&!(escape&&o.food===0&&o.ammo===0)))return 'supplies';
  if(!LWGP.canSpend(s.available,o.cost,s.reserve)&&!(escape&&o.cost===0))return 'funds';
  if(!nat(o.motive)||o.motive>=12||!num(o.utility)||Math.abs(o.utility)>100)return 'invalid';
  if(!s.safeBoundary&&s.current!==o.id&&!escape)return 'busy';
  if(r.habits.length){var j=find(r.habits,o.route||o.id,'route');if(j>=0&&r.habits[j].until>s.tick)return 'cooldown';}
  return null;
 }
 function snapshot(r,s){
  return s&&s.schema===1&&s.world===r.world&&s.id===r.id&&nat(s.tick)&&s.tick>=r.now&&s.tick<9007199254740000&&nat(s.revision)&&nat(s.sessionEnd)&&s.tick<s.sessionEnd&&
   nat(s.hp)&&s.hp>0&&nat(s.food)&&nat(s.foodMin)&&nat(s.ammo)&&nat(s.ammoMin)&&nat(s.available)&&nat(s.reserve)&&typeof s.safeBoundary==='boolean'&&Array.isArray(s.options)&&s.options.length<=64;
 }
 function factors(r,s,o,off,policy,noise){
  var g=r.goals[0],m=r.mood,j,x,h=0,l=0,u=0,a=0,v=0,mem=null,i;
  if(off!=='learning'&&r.learning){
   for(i=0;i<r.knowledge.length;i++){
    x=r.knowledge[i];if(x.key===o.id){
     j=estimate(r,x.key,x.field,s.tick);
     l+=j.confidence*j.value*(['risk','crowding','effort','cost'].indexOf(x.field)>=0?-1:1);
    }
   }
   l=clamp(l*31,-38,38);
  }
  if(off!=='routine'){
   for(i=0;i<r.habits.length;i++){
    x=r.habits[i];if(x.key===(o[x.field]||o.id))h+=x.count*2;
   }
  }
  if(off!=='memory'&&o.topic){
   mem=LWHistory.latest(r.history,o.topic);
   if(mem&&mem.tick<=s.tick&&s.tick-mem.tick<=900)v=mem.stage==='settled'?12:mem.stage==='failed'||mem.stage==='cancelled'?-19:0;
  }
  if(off!=='mood'){
   u=((o.repeat?-m[0]-m[1]-m[7]:0)+(o.novel?m[5]+m[2]:0)+(o.risky?m[4]-m[3]:0)+(o.group?m[9]:0)+(o.goal?m[8]+m[6]:0))*0.19;
   u=clamp(u,-32,32);
  }
  if(g&&off!=='ambition')a=o.goal===g.id?28:r.goals.slice(1).some(function(z){return o.goal===z.id;})?7:0;
  return {base:o.utility,cost:-Math.min(12,o.cost/Math.max(1,s.available-s.reserve)*12),
   preference:off==='preference'||policy==='uniform'?0:80*(r.weights[o.motive]+(o.group&&o.motive!==3?r.weights[3]*0.6:0)),
   ambition:a,mood:u,routine:Math.min(24,h),learning:l,memory:v,
   relationship:off!=='relationship'&&o.group&&num(o.trust)?clamp(o.trust,-1,1)*14:0,
   group:off!=='group'&&o.group&&o.organized===true?8:0,
   gear:off!=='gear'&&o.gearReady===true?7:0,continuity:s.current===o.id?4:0,variation:noise};
 }
 function rank(r,s,config){
  if(!snapshot(r,s))return null;
  var cfg=config||{},policy=cfg.policy||'personal',off=cfg.off||'',trace=cfg.trace!==false;
  var best=null,second=null,locked=null,why,o,i,j,f,score,item,chosen,critical=s.hp<20||s.danger,legal=0,seen={},reject=[],options=[];
  var salt=nat(s.draw)?s.draw:r.stream,roll;
  for(i=0;i<s.options.length;i++){
   o=s.options[i];
   if(!o||!key(o.id)||seen[o.id])return null;
   seen[o.id]=true;why=reason(r,s,o);
   if(why){if(trace)reject.push([o&&o.id,why]);continue;}
   legal++;
   roll=draw(salt,s.revision,hash(o.id));
   f=policy==='random'?{draw:roll}:factors(r,s,o,off,policy,(roll-0.5)*8);
   score=0;for(j in f)if(Object.prototype.hasOwnProperty.call(f,j))score+=f[j];
   item={id:o.id,score:score,factors:f};if(trace)options.push(item);
   if(s.current===o.id&&nat(s.commitUntil)&&s.tick<s.commitUntil&&!critical)locked=item;
   if(!best||score>best.score||(score===best.score&&o.id<best.id)){second=best;best=item;}
   else if(!second||score>second.score)second=item;
  }
  chosen=locked||best;
  return {schema:1,world:r.world,id:r.id,revision:s.revision,issued:s.tick,expires:Math.min(s.sessionEnd,s.tick+(chosen?10:30)),
   action:chosen?chosen.id:null,legal:legal,reason:!chosen?'retry':critical?'survival':locked?'committed':legal===1?'forced':'ranked',
   cancelOn:'revision, eligibility, consent or session change',retryAt:chosen?null:Math.min(s.sessionEnd,s.tick+30),
   factors:chosen?chosen.factors:null,alternative:chosen===best?second:best,options:trace?options:null,rejected:trace?reject:null};
 }
 function check(r,p,s,accepted){
  if(accepted!==true||!p||p.schema!==1||p.id!==r.id||p.world!==r.world||!snapshot(r,s)||!key(p.action)||
    !nat(p.issued)||!nat(p.expires)||p.expires<=p.issued||p.expires>p.issued+10||
    s.tick<p.issued||s.tick>=p.expires||s.revision!==p.revision)return false;
  var fresh=rank(r,s,{trace:false});return !!fresh&&fresh.action===p.action;
 }
 function outing(r,p,s){
  if(!check(r,p,s,true)||!s.options.some(function(o){return o.id===p.action&&o.group;}))return null;
  return {id:r.id,world:r.world,prior:r.goals[0]?r.goals[0].id:null,until:s.sessionEnd,revision:s.revision};
 }
 function resume(r,ticket,end,s){
  if(!ticket||ticket.id!==r.id||ticket.world!==r.world||!snapshot(r,s)||s.revision<=ticket.revision||
   ['completed','cancelled','queue-failed'].indexOf(end)<0||s.tick>=ticket.until)return null;
  if(!r.goals[0]||r.goals[0].id!==ticket.prior)return {reason:'superseded'};
  return rank(r,s);
 }
 function restore(raw,world,id){
  var r=copy(raw),i,x,b;
  if(!r||r.schema!==1||r.world!==world||r.id!==id||!key(id)||!key(world))throw Error('identity or schema');
  b=create(world,id,r.seed);
  if(Object.keys(b).sort().join('|')!==Object.keys(r).sort().join('|')||r.stream!==b.stream||!validWeights(r.weights)||
    ![r.now,r.seq,r.moodSeq,r.learnSeq,r.habitSeq,r.stop].every(nat)||r.stop<30||r.stop>200||typeof r.learning!=='boolean'||
    !Array.isArray(r.goals)||r.goals.length>4||!r.goals.every(goal)||!Array.isArray(r.finished)||r.finished.length>12||!r.finished.every(key)||
    !Array.isArray(r.mood)||r.mood.length!==10||r.mood.some(function(v){return !num(v)||Math.abs(v)>100;})||
    !Array.isArray(r.habits)||r.habits.length>16||!Array.isArray(r.knowledge)||r.knowledge.length>32)throw Error('invalid resident');
  for(i=0;i<r.knowledge.length;i++){
   x=r.knowledge[i];if(!key(x.key)||fields.indexOf(x.field)<0||!nat(x.tick)||x.tick>r.now||!num(x.value)||Math.abs(x.value)>1||
    !num(x.n)||x.n<1||x.n>6||x.tip!==null&&!key(x.tip))throw Error('bad observation');
  }
  for(i=0;i<r.habits.length;i++){
   x=r.habits[i];if(!key(x.key)||!nat(x.count)||x.count>8||!nat(x.until)||['bank','route','spot','company','stop'].indexOf(x.field)<0)throw Error('bad habit');
  }
  function unique(list){return list.every(function(v,j){return list.indexOf(v)===j;});}
  function index(x){return x.key+'|'+x.field;}
  if(!unique(r.finished.concat(r.goals.map(function(g){return g.id;})))||!unique(r.habits.map(index))||!unique(r.knowledge.map(index)))throw Error('duplicate resident records');
  r.history=LWHistory.restore(r.history,id,world);return r;
 }
 return {motives:motives,dimensions:dimensions,fields:fields,types:types,create:create,restore:restore,draw:draw,hash:hash,reweight:reweight,assign:assign,nextStep:nextStep,
  advance:advance,receipt:receipt,feel:feel,observe:observe,estimate:estimate,rehearse:rehearse,schedule:schedule,session:session,
  reason:reason,rank:rank,check:check,outing:outing,resume:resume};
}());
