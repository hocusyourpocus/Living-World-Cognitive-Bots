/* Living World 1.4. Travel, loadout and survival policy. ES5 / Nashorn.
 * Only observations and cooldowns go into the resident profile. All movement,
 * equipment, food and purchases use server interactions and are checked again. */
var LW14Journey = (function () {
 'use strict';
 function n(x) { x = Number(x); return isFinite(x) && x > 0 ? x : 0; }
 function clean(s) { return typeof s === 'string' && s.length > 0 && s.length <= 80 && s.indexOf('>') < 0; }
 function state(r,now) {
  var p = r.journey14;
  if (!p || p.version !== 1 || p.at > now || !Array.isArray(p.edges)) {
   p = r.journey14 = {version:1,at:now,edges:[],deaths:0,retreats:0};
  }
  p.at = now;
  return p;
 }
 function sector(x,y) { return '#' + Math.floor(x/32) + ',' + Math.floor(y/32); }
 // A corridor can fail from one side only. Retain a bounded list and allow
 // re-exploration when the cooldown expires. A successful crossing clears it.
 function fail(r,from,to,now) {
  if (!clean(from) || !clean(to) || from === to) return;
  var p = state(r,now), a = p.edges, count = 1;
  for (var i = a.length-1; i>=0; i--) {
   var e = a[i];
   if (e.from !== from || e.to !== to) continue;
   if (now-e.at < 8) return;
   if (now-e.at < 3600) count = Math.min(5,e.count+1);
   a.splice(i,1);
  }
  if (a.length >= 16) a.shift();
  a.push({from:from,to:to,count:count,at:now,until:now+Math.min(1800,90*Math.pow(2,count-1))});
 }
 function arrive(r,from,to,now) {
  if (!r.journey14) return;
  var a = state(r,now).edges;
  for (var i=a.length-1;i>=0;i--) if (a[i].from===from && a[i].to===to) a.splice(i,1);
 }
 function blocked(r,now,from,nodes) {
  var out = {};
  if (!r.journey14) return out;
  var p = state(r,now), origin = from && sector(from.x,from.y);
  p.edges.forEach(function(e){
   if (e.until > now) out[(origin===e.from?'@':e.from)+'>'+e.to] = true;
  });
  if (nodes) nodes.forEach(function(q){
   if (risk(p,Math.floor(q.x/16)+'/'+Math.floor(q.y/16)+'/0')>now) out['!>'+q.name] = true;
  });
  return out;
 }
 function alternatives(r,s,known,now) {
  // Reconsider a different eligible station but never undo an active denial.
  var p = r.spatial19;
  if (!p || p.at>now || !p.trips) return known;
  return known.filter(function(name) {
   return !p.trips.some(function(t){return t.name===name && t.s===s && t.until>now;});
  });
 }
 function leg(v,t,ok) {
  var r = v.r11, now = last.seconds, nav = v.studyNav17, l=v.b.getLocation();
  if (!t || !t.route || !t.route[t.i] || l.getZ()!==0) return;
  var to = t.route[t.i].name, from = t.i>0 && t.route[t.i-1].name;
  if (ok) {
   if(from) arrive(r,from,to,now);
   if(t.origin14) arrive(r,t.origin14,to,now);
   t.origin14 = null;
  } else if (nav && nav.attempts14 > 0) {
   // A missing scheduler budget, unexpected plane or combat interruption
   // is not proof that the edge itself failed.
   if (v.b.inCombat() || v.b.isTeleporting() || v.b.getWalkingQueue().hasPath()) return;
   if(from) fail(r,from,to,now);
   if(t.origin14) fail(r,t.origin14,to,now);
   fail(r,sector(l.getX(),l.getY()),to,now);
  }
  mark11(r);
 }
 function beginLeg(v,l) {
  var t=v.studyTrip16;
  if(t && !t.origin14) t.origin14=sector(l.getX(),l.getY());
 }
 // Release the native trip slot without denying a station when the trip
 // was interrupted or the path scheduler never granted any work.
 function interrupted(v,t) {
  var b=v.b,nav=v.studyNav17;
  return b.getLocation().getZ()!==0 || b.inCombat() || b.isTeleporting() ||
   b.getWalkingQueue().hasPath() || (!nav && (age-t.legAt>450 || age-t.at>1600)) ||
   !!(nav && nav.wait14 && !nav.attempts14);
 }
 // Opening a door never certifies a leg. Wait for the game to update
 // clipping and then use the original native pathfinder again.
 function doorway(v,dest,nav) {
  if (!(nav.attempts14>=3) || age-nav.progress<15 || nav.doorAt14>age || nav.doorTries14>=2) return false;
  var b=v.b, l=b.getLocation();
  if (l.getZ()!==dest.getZ() || b.inCombat() || b.isTeleporting() || b.getLocks().isInteractionLocked() ||
      b.getPulseManager().hasPulseRunning() || b.getWalkingQueue().hasPath()) return false;
  nav.doorAt14=age+25;
  var offsets=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
  for (var i=0;i<offsets.length;i++) {
   var tile=l.transform(offsets[i][0],offsets[i][1],0);
   if(dist(tile,dest)>dist(l,dest)) continue;
   var o=RM.getObject(tile);
   if(!o || !o.isActive() || !o.isRenderable() || !/^(door|gate|wooden door|wooden gate)$/i.test(String(o.getDefinition().getName()))) continue;
   if(!defOption(o,'open') || !option(o,'open') || !plunderTouch127(l,o)) continue;
   nav.doorTries14=(nav.doorTries14||0)+1;
   nav.tiles=[]; nav.cursor=0;
   new ScriptAPI(b).interact(b,o,'open');
   v.next=age+8; return true;
  }
  return false;
 }
 // Count only actions actually requested at the surveyed object. A successful
 // transition is detected by the existing link selection on the new plane.
 function permitLink(r,a,actualPlane,now) {
  if (!a || actualPlane!==a[3]) return false;
  var key=a[0]+':'+a[1]+':'+a[2]+':'+a[3], h=r.link14;
  if(!h || h.key!==key || now<h.at || now-h.at>120) h=r.link14={key:key,at:now,tries:0};
  if(h.tries>=3) return false;
  h.tries++; h.at=now; return true;
 }
 // Rows are already ordered by native weapon/armour preference. All checks
 // are independent of local prices for goods already owned.
 function chooseGear(c) {
  var rows=c.rows||[], owned=null, upgrade=null, cash=n(c.cash);
  var spare=Math.max(0,cash-Math.max(100,n(c.reserve))), frugal=Math.min(n(c.frugality),100);
  for(var i=0;i<rows.length;i++){
   var x=rows[i];
   if(!x || !x.eligible || !x.usable || !(x.id>0) || n(x.supportCost)>spare) continue;
   if(x.held || x.banked && c.atBank) {
    owned={id:x.id,source:x.held?'held':'bank',rank:i}; break;
   }
  }
  if(c.upgrade || !owned){
   for(i=0;i<(owned?owned.rank:rows.length);i++){
    x=rows[i];
    if(!x || !x.eligible || !x.usable || x.held || x.banked || !x.stock || !(x.id>0) || !n(x.price)) continue;
    var cost=Math.ceil(n(x.price))+Math.ceil(n(x.supportCost));
    var cap=owned?Math.floor(spare*(0.16-frugal*0.001)):Math.floor(spare*0.5);
    if(cost<=cap && (!owned || c.atBank)){
     upgrade={id:x.id,source:'request',rank:i}; break;
    }
   }
  }
  // Use a better weapon already in the bank before buying anything.
  return owned && owned.source==='bank' ? owned : upgrade||owned;
 }
 function nearBank(v) {
  var b=v.b, sc=scene(b), q=sc && nearest(b,sc.bank,99,2);
  return !!(q && metal20.touch(b.getLocation(),q.node));
 }
 function reserve(v,id) {
  if(typeof lw14Held==='function') return n(lw14Held(v,id));
  var r=v.r11;
  return Math.min(n(v.b.getBank().getAmount(id)),n((r.reserve15||{})[id])+n((r.activityLocker14||{})[id]));
 }
 function affordable(v,req) {
  var need={}, cost=0, b=v.b, ok=true;
  Object.keys(req).forEach(function(k){
   var miss=Math.max(0,req[k]-b.getInventory().getAmount(+k));
   if(!miss) return;
   var saved=Math.min(miss,reserve(v,+k));
   if(saved && !nearBank(v))saved=0;
   if(saved && !b.getInventory().hasSpaceFor(new Item(+k,miss)))ok=false;
   if(saved===miss)return;
   need[k]=req[k]-saved;cost+=Math.max(1,Math.ceil(n(price(+k).p)))*(miss-saved);
  });
  return ok && (!Object.keys(need).length || supplyPossible126(v,need)) ? cost : -1;
 }
 function bankAmmo(v,ids) {
  for(var i=0;i<ids.length;i++){
   var id=ids[i],bag=v.b.getInventory().getAmount(id),stored=reserve(v,id);
   var eq=v.b.getEquipment().getAmount(id);
   if(eq+bag+stored>=4 && stored>0 && nearBank(v)){
    var req={}; req[id]=Math.min(24-eq,bag+stored);
    if(affordable(v,req)>=0) return {id:id,req:req};
   }
  }
  return null;
 }
 function gear(v,ids,style,armour) {
  var b=v.b, ready=nearBank(v), allow=ready && age>=(v.gearUpgrade127||0), rows=[], spellCost=0;
  if(!armour && style==='mage'){
   // Spellbook, levels and rune substitutions remain under native checks.
   // Reserve the estimated rune cost before offering to buy a staff.
   var magic=combatMagic127(v);
   if(!magic || (spellCost=affordable(v,magic.req))<0)return 0;
  }
  for(var i=0;i<ids.length;i++){
   var id=ids[i], req={}, support=spellCost, held=owned(b,[id]), banked=reserve(v,id)>0;
   if(armour && !combatReq127(b,id)) continue;
   if(wearBlocked(v,id))continue;
   if(!armour && style==='range'){
    var ammo=combatAmmo127(v,id);
    if(!ammo)continue;
    support=affordable(v,ammo.req); if(support<0)continue;
   }
   req[id]=1;
   var money=held||banked ? 0 : n(price(id).p);
   rows.push({id:id,eligible:true,usable:true,held:held,banked:banked,
    stock:!held && !banked && (!armour || allow) && supplyPossible126(v,req),
    price:money,supportCost:support});
   if(held || banked && ready)break;
  }
  var choice=chooseGear({rows:rows,cash:v.w.cash,reserve:100,atBank:ready,upgrade:allow,
   frugality:v.r11.traits&&v.r11.traits.frugality});
  return choice ? choice.id : 0;
 }
 function armour(v,style,task) {
  var eq=v.b.getEquipment(), slots=combatArmor127[style], protect=task&&slayerGear126[String(task.name())];
  for(var k in slots){
   var slot=+k, cur=eq.get(slot), ids=slots[k];
   if(protect&&protect[1]===slot)continue;
   // Do not displace unknown or specialist gear.
   if(cur && ids.indexOf(cur.getId())<0)continue;
   var id=gear(v,ids,style,true);
   if(!id || cur && ids.indexOf(cur.getId())<=ids.indexOf(id))continue;
   if(!has12(v.b,id,1)){
    var req={};req[id]=1;
    if(!nearBank(v) || !combatSupply127(v,req))continue;
    v.gearUpgrade127=age+150;return true;
   }
   combatWear127(v,id,slot);return true;
  }
  return false;
 }
 // Different slots (and alternative weapons in the same slot) can alternate.
 // Keep short-lived retry records on the active job, never in saved gear.
 function wearBlocked(v,id) {
  var a=v.wear14;
  if(!a)return false;
  for(var i=a.length-1;i>=0;i--){
   var t=a[i];
   if(age<t.at || age-t.at>=100){a.splice(i,1);continue;}
   if(t.id!==id)continue;
   if(v.b && v.b.getEquipment && v.b.getEquipment().getAmount(id)>=(t.slot===13?4:1)){
    a.splice(i,1);return false;
   }
   return t.blockedUntil>age;
  }
  return false;
 }
 function requestWear(v,id,slot,valid) {
  if(wearBlocked(v,id))return false;
  var a=v.wear14 || (v.wear14=[]),t;
  for(var i=0;i<a.length;i++)if(a[i].id===id){t=a[i];break;}
  if(!t){
   if(a.length>=16)a.shift();
   a.push(t={id:id,slot:slot,tries:0});
  }
  t.at=age;
  if(valid===false || t.tries>=3){t.blockedUntil=age+100;v.next=age+8;return false;}
  t.tries++;return true;
 }
 function safety(c) {
  var hp=n(c.hp), max=n(c.max), floor=Math.max(.4, Math.min(.8,n(c.threshold)));
  if(hp===0 || max===0 || c.dying)return 'wait';
  if(c.busy)return 'busy';
  if(hp>=Math.max(2,Math.ceil(max*floor)))return 'continue';
  if(c.food && !c.foodFailed)return 'eat';
  return c.inCombat?'retreat':'recover';
 }
 // Retain the longest warning for each recent incident, including the
 // single warning recorded by earlier 1.4 profiles.
 function risk(p,key) {
  if(p.hazard===key)return n(p.riskUntil);
  var a=p.risks||[];
  for(var i=0;i<a.length;i++)if(a[i].key===key)return a[i].until;
  return 0;
 }
 function warn(p,now,hazard,duration,rest) {
  var key=String(hazard).slice(0,40),until=Math.max(now+duration,risk(p,key));
  var a=(p.risks||[]).filter(function(x){return x.until>now && x.key!==key;});
  if(p.hazard && p.hazard!==key && p.riskUntil>now)a.push({key:p.hazard,until:p.riskUntil});
  if(a.length>7){a.sort(function(x,y){return x.until-y.until;});a.shift();}
  p.risks=a;p.hazard=key;p.riskUntil=until;
  p.restUntil=Math.max(n(p.restUntil),now+rest);
 }
 function death(r,now,hazard) {
  var p=state(r,now);
  if(p.deadAt!==undefined && now-p.deadAt<5)return;
  p.deadAt=now;p.deaths++;warn(p,now,hazard,600,120);p.phase='respawn';
  p.before=[];p.absent=[];
  // The last save is a comparison only, never an instruction to restore it.
  (r.gear||[]).slice(0,14).forEach(function(a){
   if(a && a[0]>=0 && a[0]<14 && a[1]>0)p.before.push([+a[0],+a[1]]);
  });
 }
 function safeUntil(r,now,key) {
  var p=r.journey14;
  if(!p)return 0;
  if(p.at>now){state(r,now);return 0;}
  var until=Math.max(n(p.restUntil),risk(p,key));
  return until>now?until:0;
 }
 function recovery(r,now,c) {
  if(!r.journey14)return 'ready';
  var p=state(r,now);
  if(!p.phase || p.phase==='ready')return 'ready';
  if(c.busy || c.dying || !(c.hp>0))return 'wait';
  if(p.phase==='respawn'){
   if(now-p.deadAt<5)return 'wait';
   p.absent=p.before.filter(function(a){return !c.has(a[1]);});
   p.phase='rest';
  }
  if(c.hp<Math.max(2,Math.ceil(c.max*.6)))return c.food?'eat':'rest';
  if(now<p.restUntil)return 'rest';
  if(p.phase==='rest'){
   p.phase='refit';
   if(c.weapon && c.canWear && !c.equipped)return 'equip';
  }
  p.phase='ready';
  return c.equipped?'ready':'replan';
 }
 function recover(v) {
  var b=v.b,r=v.r11,p=r.journey14;
  if(!p || !p.phase || p.phase==='ready' || activityBusy14(v) || v.pending12 || v.before11 ||
     b.getPulseManager().hasPulseRunning() || b.isTeleporting() || b.getInterfaceManager().isOpened())return false;
  var sk=b.getSkills(), eq=b.getEquipment(), bag=b.getInventory(), prior=0;
  (p.before||[]).forEach(function(a){if(a[0]===3)prior=a[1];});
  var action=recovery(r,last.seconds,{hp:sk.getLifepoints(),max:sk.getMaximumLifepoints(),
   dying:!!b.getAttribute('state:death'),food:food11.some(function(id){return bag.getAmount(id)>0;}),
   has:function(id){return owned(b,[id]) || reserve(v,id)>0;},
   weapon:prior,canWear:prior>0 && has12(b,prior,1) && combatReq127(b,prior),equipped:!!eq.get(3)});
  mark11(r);
  if(action==='wait'){v.next=age+8;return true;}
  if(action==='eat' && battleConsume128(v,food11,'eat')){v.next=age+8;return true;}
  if(action==='equip'){combatWear127(v,prior,3);return true;}
  if(action==='replan' || action==='rest' || action==='eat'){
   // Permit gathering and normal banking. The next safe combat choice will
   // select a legal replacement from real holdings or affordable stock.
   r.goal=action==='replan'?'Review my gear':'Recover and gather supplies';
   if(r.curriculum12 && [0,1,2,3,4,6,18].indexOf(r.curriculum12.skill)>=0)r.curriculum12=null;
   r.planUntil=0;
  }
  return false;
 }
 function retreat(v,r,b) {
  var l=b.getLocation(),cp=b.getProperties().getCombatPulse(),victim=cp.getVictim();
  var enemy=victim && victim.isActive() && victim.getLocation(), choices=[], p=state(r,last.seconds);
  if(enemy && enemy.getZ()!==l.getZ())enemy=null;
  warn(p,last.seconds,hazardKey13(b),120,45);
  if(p.phase!=='respawn')p.phase='rest';
  if(p.retreatAt===undefined || last.seconds-p.retreatAt>20)p.retreats++;
  p.retreatAt=last.seconds;
  cp.stop();r.goal='Retreat and recover';mark11(r);v.next=age+10;
  if(b.getLocks().isMovementLocked() || b.getWalkingQueue().hasPath())return;
  var dx=[1,1,0,-1,-1,-1,0,1],dy=[0,1,1,1,0,-1,-1,-1],wild=FarmWild25.isInZone(l);
  // In a confined room there may be no legal landing eight tiles away.
  // Probe nearer ground too, keeping the native three-path limit.
  for(var step=8;step>=1;step/=2){
   for(var i=0;i<8;i++){
    var q=l.transform(dx[i]*step,dy[i]*step,0);
    if(!ground(q) || !wild && FarmWild25.isInZone(q))continue;
    var advantage=enemy?dist(q,enemy)-dist(l,enemy):step;
    if(enemy && advantage<=0)continue;
    var key=Math.floor(q.getX()/16)+'/'+Math.floor(q.getY()/16)+'/'+q.getZ();
    choices.push({to:q,step:step,score:advantage-(cognition13.shouldAvoid(r,last.seconds,key)?4:0)});
   }
   if(choices.length>=3 && step<=2)break;
  }
  choices.sort(function(a,b){return b.score-a.score;});
  for(i=3;i<choices.length;i++)if(choices[i].step<choices[2].step){
   choices[2]=choices[i];break;
  }
  for(i=0;i<Math.min(3,choices.length);i++){
   if(!path())return;
   var t=choices[i].to,w=PF.find(l,t),end=w&&w.getPoints().peekLast();
   if(w && w.isSuccessful() && end && end.getX()===t.getX() && end.getY()===t.getY() &&
      (!end.getZ || end.getZ()===l.getZ())){
    w.walk(b);return;
   }
  }
 }
 function defend(v) {
  var r=v.r11,b=v.b,sk=b.getSkills();
  var c={hp:sk.getLifepoints(),max:sk.getMaximumLifepoints(),inCombat:true,
   threshold:cognition13.retreatThreshold(r,last.seconds,hazardKey13(b)),dying:!!b.getAttribute('state:death'),
   busy:b.isTeleporting() || b.getLocks().isInteractionLocked() || activityBusy14(v) || counter18.waiting(v),
   food:food11.some(function(id){return has12(b,id,1);})};
  var act=safety(c);
  if(act==='eat'){
   if(battleConsume128(v,food11,'eat')){v.next=age+8;return true;}
   c.foodFailed=true;act=safety(c);
  }
  if(act==='retreat')retreat(v,r,b);
  return true;
 }
 return {sector:sector,blocked:blocked,fail:fail,arrive:arrive,alternatives:alternatives,beginLeg:beginLeg,leg:leg,
  interrupted:interrupted,doorway:doorway,permitLink:permitLink,chooseGear:chooseGear,gear:gear,armour:armour,bankAmmo:bankAmmo,
  affordable:affordable,requestWear:requestWear,safety:safety,safeUntil:safeUntil,death:death,recovery:recovery,
  wearBlocked:wearBlocked,recover:recover,defend:defend};
})();
