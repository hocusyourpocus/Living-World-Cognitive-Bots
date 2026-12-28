// Active world only. State is stored in the existing profile, never a sidecar.
// Observation may change diagnostic counters, never a resident or a host choice.
var lw16Mode='on';
if(typeof java!=='undefined'&&java.lang&&java.lang.System&&java.lang.System.getProperty){
 var lw16Opt=String(java.lang.System.getProperty('livingworld.individuality',''));
 if(/^(off|observe|on)$/.test(lw16Opt))lw16Mode=lw16Opt;
}
function lw16On(){return lw16Mode==='on'&&lw15Enabled()}
var lw16=(function(){
 'use strict';
 var checked={},owner=null,groupNo=0,groups=LWGroups.create(),nextParty=0,cursor=0;
 var stats={decisions:0,changed:0,events:0,groups:0,invited:0,rejected:0,answers:0,errors:0,invalid:0,observed:0};
 var skillMot=[4,0,6,4,6,10,5,10,11,8,1,7,8,2,11,2,5,7,4,7,0,5,8,9];
 var names=['finishing things','skilling','trading','meeting people','competing','exploring','pvp','taking it easy','collecting stuff','minigames','helping out','making gp'];
 var games={cw:'castle-wars',trawl:'fishing-trawler',pc:'pest-novice',pci:'pest-intermediate',pcv:'pest-veteran'};
 function hash16(s){return LWMind.hash(String(s))}
 function code(s){return 'k'+hash16(s).toString(36)+'.'+hash16(String(s).split('').reverse().join('')).toString(36)}
 function now(){return Math.max(0,Math.floor(Number(last.seconds)||0))}
 function primary(m){return m.weights.indexOf(Math.max.apply(Math,m.weights))}
 function world(){
  var a=last.ai11;if(!a)return null;
  if(owner!==a){owner=a;checked={};groups=LWGroups.create();groupNo=0;nextParty=0;cursor=0}
  if(!a.world16&&lw16On()){
   var id=typeof java!=='undefined'&&java.util&&java.util.UUID?String(java.util.UUID.randomUUID()).replace(/-/g,''):code('fixture:'+String(last.seed||0));
   a.world16='w'+id;
  }
  return a.world16||'observation'
 }
 function identity(r){return code('resident:'+String(r.name).toLowerCase()+':'+String(r.birth16||0))}
 function get(r,create){
  if(!r||!r.name||r.role!=='resident'||!last||!last.ai11||lw16Mode==='off'||!lw15Enabled())return null;
  var w=world(),id=identity(r),t=now(),x=r.individual16,i;
  if(!x){
   if(!create)return null;
   var m=LWMind.create(w,id,hash16('world:'+w));
   x={schema:1,mind:m,serial:0,turn:0,ties:[],count:{social:0,minigame:0,collection:0,equipment:0},fail:0,lastPick:-1};
   m.history.gear.color=['red','blue','green','black','white','gold'][m.stream%6];
   if(lw16On()){r.individual16=x;checked[id]=x;mark11(r)}
  }else if(checked[id]!==x){
   if(x.schema!==1||!x.mind||!x.mind.history||!x.mind.history.gear||!/^(red|blue|green|black|white|gold)$/.test(x.mind.history.gear.color)||x.mind.id!==id||x.mind.world!==w||!Array.isArray(x.ties)||x.ties.length>16||!x.count||
    !(x.serial>=0&&x.serial<=9007199254740000&&Math.floor(x.serial)===x.serial)||!(x.turn>=0&&x.turn<=9007199254740000&&Math.floor(x.turn)===x.turn)||
    x.ties.some(function(q){return !q||q.owner!==id||typeof q.peer!=='string'||q.peer===id||!(q.rev>=0)||!(q.seq>=0)})){
    stats.invalid++;return null
   }
   try{var saved=LWMind.restore(x.mind,w,id);
    if(x.serial<Math.max(saved.history.high,saved.seq,saved.learnSeq,saved.habitSeq,saved.moodSeq)){stats.invalid++;return null}
   }catch(ex){stats.invalid++;return null}
   if(lw16On())checked[id]=x
  }
  if(x.mind.now>t)return null;
  if(!lw16On()){x=JSON.parse(JSON.stringify(x))}
  if(create)LWMind.advance(x.mind,t);
  return x
 }
 function event(x,kind,topic,stage,important){
  var m=x.mind,e={seq:++x.serial,id:'e'+x.serial,owner:m.id,world:m.world,tick:now(),verified:true,kind:kind,topic:topic,scope:'public',stage:stage,milestone:!!important};
  if(LWHistory.record(m.history,e)!=='recorded')throw Error('unconfirmed event');
  stats.events++;return e
 }
 function signal(x,kind,field,key,value,habit,ok){
  var m=x.mind,e={seq:++x.serial,id:'s'+x.serial,owner:m.id,world:m.world,tick:now(),verified:true,source:'self',kind:kind,key:key,field:field,value:value,ok:!!ok};
  if(kind)LWMind.feel(m,e);
  if(field)LWMind.observe(m,e);
  if(habit){e.field=habit;LWMind.rehearse(m,e)}
 }
 function progress(x,lv,cash){
  var m=x.mind,g=m.goals[0];if(!g)return;
  var total=g.type==='skill'?lv[Number(g.target.slice(1))]:g.type==='wealth'?cash:x.count[g.type];
  if(!(total>=0&&Math.floor(total)===total))return;
  var finished=total>=g.amount,abandon=!finished&&((x.fail>=6&&x.turn-(x.goalAt||0)>12)||(total<=g.done&&x.turn-(x.goalAt||0)>96+(m.stream%49)));
  if(total<=g.done&&!abandon)return;
  var e=event(x,'goal',g.target,abandon?'cancelled':finished?'settled':'changed',finished);
  e.action=abandon?'abandon':'progress';e.goal=g.id;e.reason='blocked';e.target=g.target;e.total=Math.min(g.amount,total);
  if(!LWMind.receipt(m,e))throw Error('goal receipt');
  x.goalAt=x.turn;if(finished||abandon){x.fail=0;if(finished)x.lastDone=g.target}
 }
 function goals(x,r,lv,ids,cash,base){
  var m=x.mind,top=primary(m);
  progress(x,lv,cash);
  var next=ids.filter(function(k){return lv[k]<99});
  if(!next.length)return;
  var focus=r.intention19&&r.intention19.focus;
  var preferred=next.filter(function(k){return skillMot[k]===top});
  var s=preferred.length?preferred[(m.stream+x.turn)%preferred.length]:next.indexOf(focus)>=0?focus:next.indexOf(base)>=0?base:next[m.stream%next.length];
  var kind=['skill','skill','wealth','social','skill','skill','equipment','skill','collection','minigame','social','wealth'][top];
  function add(type){
   if(m.goals.length>=4||m.goals.some(function(g){return g.type===type}))return;
   var key=type==='skill'?'s'+s:type==='wealth'?'savings':type==='social'?'company':type==='collection'?'supplies':type==='equipment'?'outfit':'match';
   var initial=type==='skill'?lv[s]:type==='wealth'?cash:x.count[type];
   var aim=type==='skill'?Math.min(99,initial+2+m.stream%6):type==='wealth'?Math.min(LWGP.CAP,initial+500+(m.stream%10)*500):initial+(type==='collection'?20:1);
   var g={id:'g'+(x.serial+1),type:type,target:key,amount:aim,done:initial};
   if(LWMind.assign(m,g)){event(x,'goal',key,'planned',false);if(m.goals.length===1){x.goalAt=x.turn;x.fail=0}}
  }
  add(kind);add('skill');add(m.weights[9]>m.weights[3]?'minigame':'social');add(m.weights[8]>m.weights[6]?'collection':'equipment')
 }
 function wallet(v){var n=Number(v&&v.w&&v.w.cash);return n>=0&&n<=LWGP.CAP&&Math.floor(n)===n?n:0}
 function expiry(v,x,t){
  var end=t+1800;
  var a=v.w&&v.w.life13;
  if(a&&typeof lifeEnabled13==='function'&&lifeEnabled13()&&typeof presenceLW14==='function'){
   var c=presenceLW14({name:v.w.name,life13:JSON.parse(JSON.stringify(a))});
   if(!c.online)return t;
   if(c.until>t)end=Math.min(end,Math.floor(c.until))
  }
  return end
 }
 function opt(id,mot,u,route){
  return {id:id,motive:mot,utility:u,allowed:true,access:true,routeOpen:true,safe:true,food:0,ammo:0,cost:0,duration:30,route:route||id,topic:id}
 }
 function snap(x,options,hp,cash,end){
  return {schema:1,world:x.mind.world,id:x.mind.id,tick:now(),revision:x.turn,sessionEnd:end,hp:hp,available:cash,reserve:Math.min(cash,100),food:0,ammo:0,foodMin:0,ammoMin:0,safeBoundary:true,options:options}
 }
 function decide(x,s){
  var p=LWMind.rank(x.mind,s,{trace:false});if(!p||!p.action)return null;
  if(!LWMind.check(x.mind,p,s,true)){stats.rejected++;return null}
  return p
 }
 function pick(v,ids,lv,base,info,mat,safe){
  if(!v||!v.r11||!ids.length||base<0||info.teamSkill22!==undefined||info.raceSkill!==undefined)return base;
  var x=get(v.r11,true);if(!x)return base;
  var m=x.mind,t=now(),end=expiry(v,x,t),cash=wallet(v),hp=v.b.getSkills();
  var pct=Math.floor(100*Number(hp.getLifepoints())/Math.max(1,Number(hp.getMaximumLifepoints())));
  if(pct<20||end<=t||LWMind.session(m,{tick:t,sessionEnd:end},30)!=='continue')return base;
  x.turn++;goals(x,v.r11,lv,ids,cash,base);
  var opts=[],graph={},g=m.goals[0];
  for(var i=0;i<ids.length;i++){
   var k=ids[i],id='s'+k,combat=[0,1,2,3,4,6,18].indexOf(k)>=0;
   if(!safe&&combat||lv[k]>=99)continue;
   var o=opt(id,skillMot[k],(base===k?12:0)+(mat[k]?10:0)+(v.r11.targetSkill===k?2:0));
   // Reserve pressure favours gathering. Keep all eligible skills and host fairness floors.
   if(cash<150+m.stream%81&&[8,10,14,21].indexOf(k)>=0)o.utility+=Math.min(56,Math.max(0,150+m.stream%81-cash)*.78);
   if(x.quote&&x.quote.k===k&&!mat[k]&&t>=x.quote.at&&t-x.quote.at<=300)o.cost=x.quote.amount;
   o.gearReady=!!mat[k];o.repeat=x.lastPick===k;o.novel=!o.repeat;o.risky=combat;
   var dep={7:10,9:8,11:8,13:14,20:14}[k];
   graph[id]={access:true,present:true,stock:true,verified:!!mat[k]};
   if(dep!==undefined&&!mat[k]&&ids.indexOf(dep)>=0)graph[id].needs='s'+dep;
   opts.push(o)
  }
  if(!opts.length)return base;
  if(g&&g.type!=='skill')graph[g.target]={access:true,present:true,stock:true};
  var step=LWMind.nextStep(m,graph);
  for(i=0;i<opts.length;i++){
   o=opts[i];k=Number(o.id.slice(1));
   if(g&&(o.id===step.step||(g.type==='wealth'||g.type==='collection')&&[8,10,14,21].indexOf(k)>=0||
        g.type==='equipment'&&[13,14,8].indexOf(k)>=0))o.goal=g.id;
   else for(var j=1;j<m.goals.length;j++)if(m.goals[j].target===o.id)o.goal=m.goals[j].id;
  }
  var s=snap(x,opts,pct,cash,end),cur=v.r11.curriculum12;
  if(cur&&cur.until>age&&cur.skill>=0){s.current='s'+cur.skill;s.commitUntil=t+Math.min(60,Math.ceil((cur.until-age)*.6))}
  var p=decide(x,s);stats.decisions++;
  if(!lw16On()){stats.observed++;return base}
  if(!p)return base;
  k=Number(p.action.slice(1));if(ids.indexOf(k)<0||!canPick20(v.r11,k,t)||!questAllows20(v.b,k)||v.b.getSkills().getStaticLevel(k)>=99)return base;
  if(k!==base)stats.changed++;
  x.reason=p.factors.ambition>0?'goal':p.factors.learning>4?'experience':p.factors.routine>4?'routine':'preference';
  x.proposed=k;mark11(v.r11);return k
 }
 function chosen(v,k){
  if(k<0||!lw16On())return;
  var r=v.r11,x=get(r,true);if(!x)return;
  if(x.proposed!==k)x.reason='host';
  if(x.lastPick!==k){event(x,'activity','s'+k,'planned',false);x.repeat=0}
  else if((x.repeat=(x.repeat||0)+1)>1)signal(x,'repeat',null,'s'+k,0,null,false);
  x.lastPick=k;mark11(r)
 }
 function action(r,b,kind,value){
  var x=get(r,true);if(!x)return;
  var k=Number(value),a=k>=0&&k<24&&Math.floor(k)===k?k:-1,s='s'+a,t=now(),lastSeen=x.seen;
  if(kind==='xp'||kind==='level'){
   if(a<0)return;
   if(kind==='xp'&&lastSeen&&lastSeen.k===k&&t-lastSeen.at<12)return;
   var observed=b&&b.getSkills&&Number(b.getSkills().getStaticLevel(k));
   x.levels=x.levels||{};
   if(observed>0&&observed<=99){if(x.levels[s]&&observed>x.levels[s]){kind='level';x.levelUp={k:k,lv:observed}}x.levels[s]=observed}
   x.seen={k:k,at:t};signal(x,'success','yield',s,1,'spot',true);
   event(x,'activity',s,'settled',kind==='level');
   if(x.mind.goals.length&&x.mind.goals[0].target===s&&b&&b.getSkills){
    var lv=[];lv[k]=Number(b.getSkills().getStaticLevel(k));progress(x,lv,0)
   }
   if(x.lastPick===k)x.fail=0
  }else if(kind==='blocked'&&a>=0){
   signal(x,'failure','supplies',s,-1,'route',false);event(x,'activity',s,'failed',false);
   x.lastFail={k:a,at:t};if(x.mind.goals.length&&x.mind.goals[0].target===s)x.fail=Math.min(30,x.fail+1)
  }else if(kind==='death'||kind==='damage'){
   signal(x,kind==='death'?'death':'danger','risk','s'+x.lastPick,1,null,false);
   if(kind==='death')event(x,'activity','death','settled',false)
  }else if(kind==='resource'){
   x.count.collection++;signal(x,'success','supplies','s'+x.lastPick,0.6,null,false)
  }
  mark11(r)
 }
 function peerReceipt(r,kind,id,n){
  var x=get(r,true);if(!x||!(n>0)||!(id>0))return;
  event(x,kind,'i'+id,'settled',false);
  if(kind==='purchase')x.lastBuy='i'+id;else x.lastSale='i'+id;
  mark11(r)
 }
 // This hook runs only after settleSocial20 checks the exact net item deltas.
 function settlement(t){
  if(!t||t.settled16||!t.p||t.p.isArtificial()||!t.b||!t.b.isArtificial()||!t.b.isActive())return;
  var r=last.ai11.profiles['p_'+nick(t.b)],d=t.expected20;
  if(!r||!d||!d[995]||!isFinite(d[995]))return;
  var keys=Object.keys(d).filter(function(k){return k!=='995'&&d[k]!==0});
  if(!keys.length)return;
  var x=get(r,true);if(!x)return;
  var sale=d[995]>0;
  t.settled16=true;
  if(keys.length===1&&+keys[0]>0&&d[keys[0]]*d[995]<0){
   peerReceipt(r,sale?'sale':'purchase',+keys[0],Math.abs(d[keys[0]]))
  }else{
   // Never pick an arbitrary item or infer a unit price from a mixed basket.
   if(sale)x.lastSale=null;else x.lastBuy=null;
   mark11(r)
  }
 }
 function receipt(v,kind,id,n,amount){
  var r=v.r11,x=get(r,true);if(!x||!(n>0))return;
  var k=kind==='activity'?String(id):'i'+id;
  event(x,kind,k,'settled',kind==='activity');
  var selected=r.curriculum12&&r.curriculum12.skill>=0?r.curriculum12.skill:x.lastPick;
  var verified=amount>0&&amount<=LWGP.CAP&&Math.floor(amount)===amount&&selected>=0&&selected<24;
  var signalValue=verified?Math.min(1,amount/Math.max(100,wallet(v)+amount)):0;
  signal(x,'success',verified?(kind==='purchase'?'cost':'income'):null,'s'+selected,signalValue,null,false);
  if(verified&&kind==='purchase')x.quote={k:selected,amount:amount,at:now()};
  if(kind==='activity')x.count.minigame++;
  else if(kind==='purchase'){x.lastBuy=k;if(v.b.getInventory().getAmount(+id)>0)LWHistory.prefer(x.mind.history,{owned:[k]},k,true)}
  else x.lastSale=k;
  mark11(r)
 }
 function route(r,k,place,ok,b,started){
  var x=get(r,true);if(!x)return;
  var key=code(place);signal(x,ok?'success':'failure','travel','s'+k,ok?1:-1,'route',ok);
  signal(x,null,null,key,0,'spot',ok);if(ok)x.place=key;
  if(typeof started==='number'&&age>=started)signal(x,null,'effort','s'+k,Math.min(1,(age-started)/600),null,ok);
  if(b&&typeof RM!=='undefined'&&typeof RM.getLocalPlayers==='function'){
   var it=RM.getLocalPlayers(b,6).iterator(),n=0;
   while(n<12&&it.hasNext()){var near=it.next();if(near&&near!==b&&near.isActive())n++}
   signal(x,null,'crowding','s'+k,n/12,null,ok)
  }
  mark11(r)
 }
 function bankChoice(v,rows,nearestBank){
  if(!nearestBank||nearestBank.d<=2||nearestBank.d>20)return nearestBank;
  var x=get(v.r11,false),h=x&&x.bankSpot;
  if(!h||h.z!==v.b.getLocation().getZ()||!rows.length)return nearestBank;
  var a=rows.filter(function(q){return q.id===h.id&&q.x===h.x&&q.y===h.y&&q.z===h.z});
  if(!a.length)return nearestBank;
  // A familiar but blocked booth must never monopolise route retries.
  if(v.bankAttempt16&&age-v.bankAttempt16<35)return nearestBank;
  var match=nearest(v.b,a,99,Math.min(20,nearestBank.d+2));
  if(!match)return nearestBank;
  v.bankAttempt16=age;return match
 }
 function bank(v,node){
  var r=v.r11,x=get(r,true);if(!x)return;
  var at=place20(v.b);
  if(node&&node.d<=2&&node.data){var n=node.data;x.bankSpot={id:n.id,x:n.x,y:n.y,z:n.z}}
  signal(x,null,null,code('bank'+at),0,'bank',true);event(x,'activity','bank','settled',false);
  if(at&&/^[a-zA-Z ]{2,24}$/.test(at))x.bank=at;
  mark11(r)
 }
