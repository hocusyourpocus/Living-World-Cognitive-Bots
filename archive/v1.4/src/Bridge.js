/* Adapter to the resident closure. Composition supplies the default switch.
 * Only transient workers hold meeting and pending pulse references. */
var lw14Counts={plans:0,meetings:0,cooked:0,burnt:0,unverified:0,deferred:0,locked:0};
function lw14Enabled(){return lw14Configured && cognitiveEnabled13()}
function lw14Committed(v){
 if(!lw14Enabled()||!v||!v.b)return false;
 var p=v.outing14,now=last.seconds;
 function active(x){return x&&x.until>now&&(x.at===undefined||x.at<=now)}
 return !!(active(p)&&p.phase!=='ended'&&p.checked<=now||active(teamFor22(v.b))||active(raceOf20(v.b)));
}
function lw14Quest(b,name){
 var q=J('content.data.Quests')[name];
 return !!q&&!!api12.isQuestComplete(b,q);
}
function lw14Skill(v,lv,ids,base,info){
 var b=v.b,r=v.r11,bag=b.getInventory(),m={};
 function has(id){return bag.getAmount(id)>0}
 m[5]=has(526);m[7]=LW14Outing.recipes.some(function(f){return lv[7]>=f[2]&&has(f[0])});
 var logs=has(1511)||has(1521)||has(1519)||has(1517)||has(1515)||has(1513);
 m[9]=logs&&has(946);m[11]=logs&&has(590);m[12]=has(1741)&&has(1733)&&has(1734);
 m[13]=has(436)&&has(438)||lv[13]>=15&&has(440);
 m[20]=has(1436)||has(7936);
 var choice=LW14Skills.pick(r,last.seconds,ids,lv,base,{
   safe:safeFight20(b,r),focus:r.intention19?r.intention19.focus:-1,
   agreed:info.teamSkill22!==undefined?info.teamSkill22:info.raceSkill,
   material:m,hasQuest:function(name){return lw14Quest(b,name)}
 });
 if(choice>=0&&r.intention19&&choice!==base){
  r.intention19.pick=choice;r.intention19.step=choice===r.intention19.focus?'focus':'vary';
 }
 lw14Counts.plans++;return choice;
}
function lw14Position(b){
 var l=b.getLocation();return {x:Number(l.getX()),y:Number(l.getY()),z:Number(l.getZ())};
}
function lw14Near(b,x){
 var l=lw14Position(b);
 return l.z===0&&Math.max(Math.abs(l.x-x.x),Math.abs(l.y-x.y))<=8;
}
function lw14Meeting(q,near){
 if(!q||q.s!==7)return null;
 if(q.site14)return q.site14;
 var a=lw14Position(q.a),b=lw14Position(q.b);
 var nodes=Object.keys(studySites16).filter(function(k){return k.indexOf('cook:')===0}).map(function(k){return studySites16[k]});
 if(near&&near.node){
  var l=near.node.getLocation(),siteHere={x:Number(l.getX()),y:Number(l.getY())};
  siteHere.name='cook:'+siteHere.x+':'+siteHere.y;
  if(l.getZ()===0&&lw14Near(q.a,siteHere)&&lw14Near(q.b,siteHere))nodes.unshift(siteHere);
 }
 // The player controls where to meet. Never auto-move a human or assume consent to travel.
 if(!q.x)nodes=nodes.filter(function(n){return lw14Near(q.b,n)});
 var site=LW14Outing.chooseSite(a,b,nodes,q.until,last.seconds);
 if(site){q.site14={name:site.name,x:site.x,y:site.y};lw14Counts.meetings++}
 return q.site14||null;
}
function lw14Cancel(v,why){
 var p=v.outing14,r=v.r11;
 if(!p)return;
 if(p.order&&r.want12===p.order)r.want12=null;
 v.outing14=null;v.outingTeam14=null;v.next=age+4;
 if(why){
  r.goal='Reconsider Cooking';lw14Counts.deferred++;
  r.curriculum12=null;
  LW14Skills.blocked(r,7,last.seconds,why);
 }
 mark11(r);
}
function lw14Travel(v,s,site){
 // Only use the game's existing travel and collision handlers.
 v.site14=site;
 try{return studyStart16(v,s)}finally{v.site14=null}
}
function lw14FishSupplies(v,need){
 var buy={},bag=v.b.getInventory();
 Object.keys(need).forEach(function(k){
  var total=need[k]-lw14Held(v,+k);
  if(total>bag.getAmount(+k))buy[k]=total;
 });
 return !Object.keys(buy).length||supplyPossible126(v,buy);
}
function lw14FishStock(v,cook){
 var b=v.b,bag=b.getInventory(),a={},k={};
 LW14Outing.recipes.forEach(function(f){
  if(cook>=f[2]){
   var id=f[0],n=Number(bag.getAmount(id));
   if(n)a[id]=n;
   else {n=lw14Held(v,id);if(n)k[id]=n}
  }
 });
 return {bag:a,bank:k};
}
function lw14Offer(v,cook,free,canFish){
 var b=v.b,sc=scene(b),bank=sc&&nearest(b,sc.bank,99,35);
 if(!bank||!finiteEnabled13()||free<=0)return null;
 var best=null;
 // No importer calls. Quote a small batch of existing stock only.
 LW14Outing.recipes.forEach(function(f){
  if(cook<f[2])return;
  var id=f[0],n=Number(stock(id));
  if(!(n>0)||!spec[id])return;
  var p=Number(price(id).p),x=LW14Market.acquire({id:id,need:Math.min(free,3),free:free,
   bag:0,bank:0,cash:Math.floor(v.w.cash),reserve:100,gather:canFish?35:null,
   offers:[{kind:'ge',price:p,qty:n,seconds:bank.d+4}]});
  if(x.kind==='ge'&&(!best||x.price<best.price))best=x;
 });
 return best;
}
function lw14CountsFor(b,row){
 var bag=b.getInventory();
 return {raw:Number(bag.getAmount(row[0])),cooked:Number(bag.getAmount(row[1])),
         burnt:Number(bag.getAmount(row[4])),xp:Number(b.getSkills().getExperience(7))};
}
function lw14Cook(v,row,n){
 var b=v.b;
 if(!n||!n.node||!has12(b,row[0],1))return false;
 if(!goto12(v,n.node))return b.getWalkingQueue().hasPath();
 var before=lw14CountsFor(b,row);
 var ok=start12(v,7,row[1],function(){
  runPulse12(b,new (J('content.global.skill.cooking.StandardCookingPulse'))(b,n.node,row[0],row[1],1))
 },8);
 if(ok){v.pending12.input14={row:row,before:before}}
 return ok;
}
function lw14Result(v,p){
 var input=p.input14;if(!input)return '';
 var after=lw14CountsFor(v.b,input.row);
 var kind=LW14Outing.result(input.row[0],input.before,after);
 lw14Counts[kind]++;
 var r=v.r11,pid=input.row[0];
 // Remove consumed inputs from saleable production even when they burned.
 if(input.before.raw===after.raw+1&&r.produced&&r.produced[pid])
  r.produced[pid]=Math.max(0,r.produced[pid]-1);
 if(v.outing14){
  if(kind==='cooked'){v.outing14.gained=true;v.outing14.earned14=true}
  if(kind==='unverified')v.outing14.problem='no-confirmation';
 }
 mark11(r);return kind;
}
function lw14Cooking(v){
 var b=v.b,r=v.r11,sk=b.getSkills(),now=last.seconds,q=teamFor22(b),p=v.outing14;
 if(p&&v.outingTeam14!==q){lw14Cancel(v);p=null}
 if(q&&q.s!==7)return false;
 if(!p){
  p=v.outing14=LW14Outing.start(now,q?q.until:now+420);
  v.outingTeam14=q;
 }
 if(v.nativeTrade14||v.activity14||v.pending12||b.inCombat()||b.getPulseManager().hasPulseRunning())return true;
 // Give a slower partner time to finish. A completed share is not a failed
 // sourcing attempt, and waiting must never dispatch another purchase.
 if(q&&now>=p.checked&&now<p.until&&sk.getLifepoints()>0&&
    (q.a===b?q.gainA:q.gainB)>=q.goal/2&&(q.a===b?q.gainB:q.gainA)===0){
  p.checked=now;p.progress=now;r.goal='Wait for Cooking partner';v.next=age+5;return true;
 }
 var cook=Math.min(sk.getStaticLevel(7),sk.getLevel(7)),fish=Math.min(sk.getStaticLevel(10),sk.getLevel(10));
 var stock14=lw14FishStock(v,cook),free=Number(b.getInventory().freeSlots()),raw=LW14Outing.best(stock14.bag,cook);
 var range=stationOf12(v,'cook'),site=lw14Meeting(q,range),here=site&&lw14Near(b,site);
 if(site&&here&&range){
  var a=range.node.getLocation();
  // A rendezvous is at an actual range, not merely the nearest town.
  if('cook:'+a.getX()+':'+a.getY()!==site.name){
   var sc=scene(b);
   range=sc&&nearest(b,sc.cook.filter(function(n){return 'cook:'+n.x+':'+n.y===site.name}),99,20);
  }
 }
 var together=!!(site&&here&&lw14Near(q.a,site)&&lw14Near(q.b,site)&&
    dist(q.a.getLocation(),q.b.getLocation())<=8);
 var busyOrder=!!(r.want12&&Object.keys(r.want12).length);
 if(p.order&&p.order!==r.want12)p.order=null;
 if(p.order&&p.order===r.want12&&(raw||now-p.ordered>=45)){
  r.want12=null;p.order=null;if(!raw&&busyOrder)p.problem='out-of-stock';
  busyOrder=false;mark11(r);
 }
 var canFish=canPick20(r,10,now)&&fish>0;
 var offer=!raw&&!busyOrder&&!LW14Outing.best(stock14.bank,cook)&&now>=p.buyAfter?
   lw14Offer(v,cook,free,canFish):null;
 var next=LW14Outing.decide(p,{now:now,cook:cook,fish:fish,canFish:canFish,
  safe:sk.getLifepoints()>0,cancel:q&&now>=q.until,meet:!!q,here:here,together:together,
  range:!!range,free:free,bag:stock14.bag,bank:stock14.bank,pending:busyOrder,
  offer:offer,progress:p.gained||raw&&!p.hadRaw,failure:p.problem});
 p.hadRaw=!!raw;p.problem='';p.gained=false;
 var need={},kind=next.kind,oldBudget=budgetMiss19;
 if(kind==='end'){
  if(!q&&p.earned14&&(next.reason==='timeout'||next.reason==='too-late')){
   r.curriculum12=null;r.goal='Choose next training';lw14Cancel(v);return true;
  }
  lw14Cancel(v,next.reason);
  if(q&&teamFor22(b)===q)finishTeam22(q,'unavailable');
  return true;
 }
 r.goal=kind==='meet'?'Wait at the range':kind==='fish'?'Catch fish for Cooking':
   kind==='withdraw'||kind==='deposit'?'Visit the bank for Cooking':kind==='buy'?'Buy fish for Cooking':
   kind==='travel'?'Travel to cook fish':kind==='cook'?'Train Cooking':'Wait for supplies';
 if(kind==='wait'||kind==='meet'){
  v.next=age+5;
  // need12 initiated the walk. On arrival renew the bank check without
  // issuing another order or subtracting the owned quantity a second time.
  if(next.reason==='order'&&p.order&&p.order===r.want12&&age-v.created11>=120){
   var scOrder=scene(b),bankOrder=scOrder&&nearest(b,scOrder.bank,99,35);
   if(bankOrder&&bankOrder.d<=2){r.bankReady=true;r.atBank=age;mark11(r)}
   else if(bankOrder)bankHandle(v,bankOrder);
  }
  return true;
 }
 if(kind==='withdraw'){
  need[next.id]=next.qty;
  var result=lw14Bank(v,need);
  if(result==='ready'){p.gained=true;v.next=age+2}
  else if(result==='unreachable'&&oldBudget===budgetMiss19){
   if(!lw14Travel(v,7,{bank:true}))p.problem='bank-unreachable';
  }else if(result==='missing'||result==='full')p.problem=result;
 }else if(kind==='deposit'){
  var sc14=scene(b),k=sc14&&nearest(b,sc14.bank,99,35);
  if(k)bankHandle(v,k);else if(!lw14Travel(v,7,{bank:true}))p.problem='full';
 }else if(kind==='fish'){
  // Keep the cooking curriculum. Native fishing handles bait, tools and XP.
  if(!tierGather17(v,10)&&oldBudget===budgetMiss19&&!lw14Travel(v,10,null))p.problem='no-spot';
  if(!busyOrder&&r.want12&&Object.keys(r.want12).length){p.order=r.want12;p.ordered=now}
 }else if(kind==='buy'){
  need[next.id]=next.qty;
  if(!need12(v,need)&&r.want12){p.order=r.want12;p.ordered=now}
  else if(!r.want12&&!has12(b,next.id,1))p.problem='no-supplier';
 }else if(kind==='travel'){
  if(q&&!q.x&&!site){v.next=age+6;p.problem='no-shared-range'}
  else if(site&&here&&!range){p.problem='range-closed';q.site14=null}
  else if(!lw14Travel(v,7,site))p.problem='no-route';
 }else if(kind==='cook'){
  if(!lw14Cook(v,raw,range))p.problem='could-not-start';
 }
 if(oldBudget!==budgetMiss19){p.problem='';return retryLocal19(v)}
 if(v.next<=age)v.next=age+3;
 return true;
}
function lw14ResolvedSkill(v,s){
 if(!lw14Enabled())return s;
 if(v.outing14&&s!==7)lw14Cancel(v);
 if(s>=0&&!questAllows20(v.b,s)){
  lw14Counts.locked++;v.r11.curriculum12=null;v.r11.goal='Choose unlocked training';
  LW14Skills.blocked(v.r11,s,last.seconds,'quest');mark11(v.r11);return -1;
 }
 return s;
}
