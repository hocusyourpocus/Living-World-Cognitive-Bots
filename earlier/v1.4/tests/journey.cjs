'use strict';
// Decision tests, simulated native observations and optional extracted JS
// reference hooks. No client, server, account, save, or network access.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('src/Journey.js','utf8');
vm.runInThisContext(source,{filename:'Journey.js'});
const J=globalThis.LW14Journey;
let checks=0,hookChecks=0,recoveryRuns=0,retreatRuns=0;
function eq(a,b){assert.deepEqual(a,b);checks++;}
function clone(r){return JSON.parse(JSON.stringify(r));}
function tile(x,y,z=0){return {getX:()=>x,getY:()=>y,getZ:()=>z,toString:()=>[x,y,z].join(','),transform:(dx,dy,dz)=>tile(x+dx,y+dy,z+dz)};}
const p={name:'test'},o={x:175,y:144}, origin=J.sector(o.x,o.y);
J.fail(p,origin,'range',100);
eq(J.blocked(p,103,o),{'@>range':true});
eq(J.blocked(p,103,{x:500,y:600}),{[origin+'>range']:true});
J.fail(p,origin,'range',104);
eq(p.journey14.edges[0].count,1);
eq(J.blocked(clone(p),191,o),{});
J.fail(p,origin,'range',200);
eq(J.blocked(clone(p),306,o),{'@>range':true});
J.arrive(p,origin,'range',307);
eq(J.blocked(p,308,o),{});
for(let i=0;i<1500;i++)J.fail(p,'area'+i,'bank',309+i);
eq(p.journey14.edges.length,16);
eq(J.blocked(p,100,o),{});
eq(J.alternatives({spatial19:{trips:[{s:7,name:'hot',until:14}]}},7,['hot','cool'],10),['cool']);
eq(J.alternatives({spatial19:{trips:[{s:7,name:'hot',until:14}]}},10,['hot','cool'],10),['hot','cool']);
const secondFloor=[4495,3413,3540,1,'climb-up'], stairs={};
eq(J.permitLink(stairs,secondFloor,0,1),false);
for(let i=0;i<3;i++)eq(J.permitLink(stairs,secondFloor,1,2+i*20),true);
eq(J.permitLink(stairs,secondFloor,1,70),false);
eq(J.permitLink(stairs,secondFloor,1,300),true);
const gear=(id,x={})=>Object.assign({id,usable:true,eligible:true,stock:true,price:10},x);
function choose(rows,c={}){return J.chooseGear(Object.assign({cash:1100,frugality:60,atBank:true,upgrade:true,rows},c));}
eq(choose([gear(1,{eligible:false}),gear(2,{usable:false}),gear(3,{stock:false})]),null);
eq(choose([gear(1,{price:101}),gear(2,{held:true})]).id,2);
eq(choose([gear(1,{price:10}),gear(2,{banked:true}),gear(3,{held:true})]).source,'bank');
eq(choose([gear(1,{banked:true}),gear(2,{held:true})],{atBank:false}).id,2);
eq(choose([gear(1,{price:50}),gear(2,{held:true})],{atBank:false}).id,2);
eq(choose([gear(1,{price:50}),gear(2,{held:true})]).source,'request');
eq(choose([gear(1,{price:50}),gear(2,{held:true})],{upgrade:false}).source,'held');
eq(choose([gear(1,{price:150,supportCost:400})]),null);
eq(choose([gear(1,{price:250,supportCost:250})]).source,'request');
eq(choose([gear(1,{price:0})]),null);
eq(choose([gear(1)],{cash:100}),null);
eq(choose([gear(2,{held:true})],{cash:0}).id,2);
eq(choose([gear(2,{held:true,supportCost:1})],{cash:0}),null);
const normal={max:100,hp:20,threshold:.6,inCombat:true,food:true};
eq(J.safety(normal),'eat');
for(let [x,act] of [[{busy:true},'busy'],[{hp:0},'wait'],[{dying:true},'wait'],[{hp:60},'continue'],
 [{hp:40,foodFailed:true},'retreat'],[{food:false},'retreat'],[{food:false,inCombat:false},'recover']])eq(J.safety({...normal,...x}),act);
const r={gear:[[3,1327,1],[4,1105,1],[7,1095,1]],bag:[[0,317,1]]}, unchanged=clone(r);
J.death(r,100,'8/8/0');J.death(r,101,'8/8/0');
eq(r.journey14.deaths,1);
eq(J.safeUntil(r,155,'9/8/0'),220);
eq(J.safeUntil(r,250,'8/8/0'),700);
eq(J.safeUntil(r,250,'9/8/0'),0);
eq(J.blocked(r,250,o,[{name:'grave',x:130,y:130}]),{'!>grave':true});
let dead=clone(r);J.death(dead,304,'9/8/0');
const observed={hp:5,max:20,has:id=>id===1105};
eq(J.recovery(dead,305,observed),'wait');
eq(J.recovery(dead,310,{...observed,busy:true}),'wait');
eq(J.recovery(dead,311,observed),'rest');
eq(dead.journey14.absent,[[3,1327],[7,1095]]);
eq(J.recovery(dead,312,{...observed,food:true}),'eat');
eq(J.recovery(dead,320,{...observed,hp:20}),'rest');
eq(J.recovery(dead,430,{...observed,hp:20}),'replan');
eq(J.recovery(dead,431,{...observed,hp:20}),'ready');
eq(dead.gear,unchanged.gear);eq(dead.bag,unchanged.bag);
eq(J.recovery(r,450,{...observed,hp:20,weapon:1327,canWear:true,has:id=>id===1327}),'equip');
eq(J.recovery(clone(r),451,{...observed,hp:20,weapon:1327,canWear:true}),'replan');
eq(r.gear,unchanged.gear);
eq(J.safeUntil(r,1234,'8/8/0'),0);
eq(J.safeUntil(r,64,'8/8/0'),0);
eq(J.safeUntil(r,101,'8/8/0'),0);
// Model only the public observations and calls needed for the interaction.
let walked=[],foods=0,stopped=0,paths=0,opened=0,hasFood=true,canEat=true,successful=false,busy=false;
const loc=tile(3200,3200),target=tile(3200,3201);
const b={
 getLocation:()=>loc,getLocks:()=>({isInteractionLocked:()=>busy,isMovementLocked:()=>false}),
 getWalkingQueue:()=>({hasPath:()=>false}),getPulseManager:()=>({hasPulseRunning:()=>false}),
 getSkills:()=>({getLifepoints:()=>3,getMaximumLifepoints:()=>30}),getAttribute:()=>false,
 getProperties:()=>({getCombatPulse:()=>({getVictim:()=>({isActive:()=>true,getLocation:()=>target}),stop:()=>stopped++})}),
 isTeleporting:()=>false,inCombat:()=>false
};
const v={r11:{name:'case'},b};
Object.assign(globalThis,{
 age:300,last:{seconds:260},mark11:()=>{},hazardKey13:()=> '200/200/0',activityBusy14:()=>false,
 food11:[315],counter18:{waiting:()=>false},has12:()=>hasFood,battleConsume128:()=>{foods++;return canEat;},
 cognition13:{retreatThreshold:()=>.5,shouldAvoid:()=>false},ground:()=>true,FarmWild25:{isInZone:()=>false},
 dist:(a,b)=>Math.max(Math.abs(a.getX()-b.getX()),Math.abs(a.getY()-b.getY())),
 path:()=>{paths++;return true;},PF:{find:(a,z)=>({isSuccessful:()=>successful,getPoints:()=>({peekLast:()=>z}),walk:()=>walked.push(z)})},
 option:()=>true,defOption:()=>true,plunderTouch127:()=>true,
 RM:{getObject:()=>({isActive:()=>true,isRenderable:()=>true,getDefinition:()=>({getName:()=> 'Door'})})},
 ScriptAPI:function(){return {interact:(b,o,op)=>{assert.equal(op,'open');opened++;}}}
});
J.defend(v); eq(foods,1);eq(stopped,0);
busy=true; J.defend(v);eq(foods,1);eq(stopped,0);
busy=false;canEat=false;J.defend(v);eq(stopped,1);eq(walked.length,0);eq(paths,3);
hasFood=false;successful=true;J.defend(v);eq(stopped,2);eq(walked.length,1);
eq(dist(walked[0],target)>dist(loc,target),true);
eq(walked[0].getZ(),0);eq(v.r11.journey14.retreats,1);
let nav={progress:270,attempts14:3};
eq(J.doorway(v,tile(3210,3200,1),nav),false);
eq(J.doorway(v,tile(3210,3200),nav),true);
eq(J.doorway(v,tile(3210,3200),nav),false);
age+=30;eq(J.doorway(v,tile(3210,3200),nav),true);
age+=30;eq(J.doorway(v,tile(3210,3200),nav),false);
eq(opened,2);
for(let i=0;i<3;i++)eq(J.requestWear(v,1327,3),true);
eq(J.requestWear(v,1327,3),false);age+=10;eq(J.requestWear(v,1327,3),false);
age+=105;eq(J.requestWear(v,1327,3),true);
let t={i:1,route:[{name:'a'},{name:'b'}]};
v.studyTrip16=t;J.beginLeg(v,loc);J.leg(v,t,false);eq(v.r11.journey14.edges.length,0);
v.studyNav17={attempts14:4};J.leg(v,t,false);eq(v.r11.journey14.edges.length,2);
J.leg(v,t,true);eq(v.r11.journey14.edges.length,0);
// Native adapter inputs are observed holdings only. Plans never grant stock.
const liveBag={882:1,1381:1,1323:1},liveBank={882:10,1327:1};
const nativeCounts=clone({liveBag,liveBank});
let atBank=true,eligibleSpell=true,protectedSlot=0;
Object.assign(globalThis,{
 scene:()=>({bank:[]}),nearest:()=>atBank?{node:{}}:null,metal20:{touch:()=>true},
 owned:(b,ids)=>ids.some(id=>liveBag[id]>0),lw14Held:(v,id)=>liveBank[id]||0,
 price:id=>({p:id===9185?2000:40}),supplyPossible126:()=>false,
 Item:function(id,n){return {id,n}},combatReq127:(b,id)=>id!==1127,
 combatMagic127:()=>eligibleSpell?{spell:{},req:{}}:null,
 combatAmmo127:(v,id)=>id===841?J.bankAmmo(v,[882]):null,
 combatArmor127:{melee:{0:[1163],4:[1127]}},slayerGear126:{BANSHEE:[4166,0]},
 combatWear127:()=>protectedSlot++
});
const v2={r11:{},w:{cash:250},b:{getLocation:()=>loc,getInventory:()=>({getAmount:id=>liveBag[id]||0,hasSpaceFor:()=>true}),
 getEquipment:()=>({get:()=>null,getAmount:()=>0})}};
eq(J.gear(v2,[1327,1323],'melee',false),1327);
eq(J.bankAmmo(v2,[882]),{id:882,req:{882:11}});
eq(J.gear(v2,[841],'range',false),0);
eq(J.gear(v2,[1381],'mage',false),1381);
eligibleSpell=false;eq(J.gear(v2,[1381],'mage',false),0);
eq(J.affordable(v2,{556:3}),-1);
atBank=false;eq(J.gear(v2,[1327,1323],'melee',false),1323);
eq(J.bankAmmo(v2,[882]),null);
eq({liveBag,liveBank},nativeCounts);
liveBag[1163]=1;liveBag[1127]=1;
eq(J.armour(v2,'melee',{name:()=>'BANSHEE'}),false);eq(protectedSlot,0);
liveBag[841]=1;atBank=true;eq(J.gear(v2,[841],'range',false),841);
atBank=false;eq(J.gear(v2,[841],'range',false),0);
// Alternating rejected interactions used to reset the failure count every
// time another candidate was selected. Confirm timeout, rollback and proof
// of a successful late equipment change all release the right retry record.
let equipped=0;
const retry={b:{getEquipment:()=>({getAmount:id=>id===equipped?1:0})}};
for(let i=0;i<4;i++){
 for(const id of [1327,1323,1155,882])eq(J.requestWear(retry,id,id===882?13:3),i<3);
 age+=8;
}
equipped=1323;eq(J.wearBlocked(retry,1323),false);eq(J.wearBlocked(retry,1327),true);
equipped=0;age+=100;eq(J.requestWear(retry,1327,3),true);
eq(J.requestWear(retry,1323,3,false),false);eq(J.wearBlocked(retry,1323),true);
age-=50;eq(J.wearBlocked(retry,1323),false);
for(let id=100;id<200;id++)J.requestWear(retry,id,3);
eq(retry.wear14.length,16);
// Net bank holdings off the price of a partially supplied spell. Keep the
// true requirement unchanged so the executor still checks the full transfer.
const runes={556:8,558:8};atBank=true;liveBank[556]=7;liveBank[558]=8;
let marketNeed;
globalThis.supplyPossible126=(v,need)=>{marketNeed=need;return true;};
eq(J.affordable(v2,runes),40);eq(marketNeed,{556:1});eq(runes,{556:8,558:8});
atBank=false;eq(J.affordable(v2,runes),640);
// Successive incidents, save/reload boundaries, cooldowns, failed re-equips
// and observed losses. Never synthesize equipment from the last snapshot.
const deathHistory={};
for(let i=0;i<32;i++)J.death(deathHistory,i*6,'site'+i);
eq(deathHistory.journey14.risks.length,7);
eq(J.safeUntil(deathHistory,360,'site31'),786);eq(J.safeUntil(deathHistory,360,'site30'),780);
eq(J.safeUntil(deathHistory,360,'site0'),0);
for(let i=0;i<1024;i++){
 const at=i*900,kept=!!(i&1),legal=!!(i&2),worn=!!(i&4),food=!!(i&8),retryOK=!!(i&16);
 const saved={gear:[[3,1327,1],[4,1105,1]],bag:[[0,315,1]]},start=clone(saved);
 J.death(saved,at,'1/1/0');J.death(saved,at+i%5,'1/1/0');
 const dead=clone(saved),c={hp:1,max:10+i%90,food,has:id=>id===1327&&(kept||worn),
  weapon:1327,canWear:kept&&legal,equipped:worn};
 eq(dead.journey14.deaths,1);
 eq(J.recovery(dead,at+4,c),'wait');
 eq(J.recovery(dead,at+5,{...c,dying:true}),'wait');
 eq(J.recovery(dead,at+6,c),food?'eat':'rest');
 eq(dead.journey14.absent,kept||worn?[[4,1105]]:[[3,1327],[4,1105]]);
 c.hp=Math.ceil(c.max*.6);eq(J.recovery(dead,at+119,c),'rest');
 const decision=J.recovery(dead,at+120,c);
 eq(decision,worn?'ready':kept&&legal?'equip':'replan');
 if(decision==='equip')eq(J.recovery(clone(dead),at+128,{...c,equipped:retryOK}),retryOK?'ready':'replan');
 J.death(dead,at+134,'2/1/0');
 eq(J.blocked(dead,at+260,o,[{name:'first',x:16,y:16},{name:'second',x:32,y:16}]),{'!>first':true,'!>second':true});
 eq(J.safeUntil(dead,at+599,'1/1/0'),at+600);
 eq(J.safeUntil(dead,at+600,'1/1/0'),0);
 eq(J.safeUntil(dead,at+600,'2/1/0'),at+734);
 eq({gear:dead.gear,bag:dead.bag},start);
 recoveryRuns++;
}
// Exercise all eight escape directions, including narrow spaces, locked
// movement, exhausted budgets, unsafe destinations and partial paths.
const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
for(const [dx,dy] of directions)for(const radius of [1,2,4,8])for(let mask=0;mask<32;mask++){
 const goal=loc.transform(dx*radius,dy*radius,0),victim=loc.transform(-dx,-dy,0);
 const unit={...b,getLocks:()=>({isMovementLocked:()=>!!(mask&1),isInteractionLocked:()=>false}),
  getProperties:()=>({getCombatPulse:()=>({getVictim:()=>({isActive:()=>true,getLocation:()=>victim}),stop(){}})})};
 let requests=0,landed=null;
 Object.assign(globalThis,{
  ground:q=>String(q)===String(goal),FarmWild25:{isInZone:q=>!!(mask&2)&&q!==loc},
  path:()=>!(mask&4),PF:{find:(l,q)=>{
   requests++;return {isSuccessful:()=>true,getPoints:()=>({peekLast:()=>mask&8?loc:mask&16?q.transform(0,0,1):q}),
    walk:()=>{landed=q;}};
  }}
 });
 const job={b:unit,r11:{}};J.death(job.r11,250,'199/200/0');J.defend(job);
 eq(requests,mask&7?0:1);eq(String(landed),mask?'null':String(goal));
 eq(job.r11.journey14.phase,'respawn');eq(J.safeUntil(job.r11,261,'elsewhere'),370);
 eq(J.safeUntil(job.r11,381,'199/200/0'),850);
 retreatRuns++;
}
// Test actual public hook transformations if a compatible user copy exists.
const file=process.argv[2] || 'dev/Autonomy122.js';
if(fs.existsSync(file)){
 const base=fs.readFileSync(file,'utf8'), transform=require('../tools/journey.cjs'), out=transform(base);
 new vm.Script(out);
 assert.throws(()=>transform(base.replace('function safeFight20(b,r){','function other(b,r){')),/mismatch/);
 assert.throws(()=>transform(out),/mismatch/);
 const part=(a,b)=>{const i=out.indexOf(a),j=out.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return out.slice(i,j);};
 const graph=part('var trainingGraph16=','var studyGraph16=');
 const route=part('function route20(r,s,from,known,maps){','function endRoute20(');
 const safe=part('function safeFight20(b,r){','function focus20(r,n){');
 const cx={LW14Journey:J,last:{seconds:10},lw14Enabled:()=>true,cognitiveEnabled13:()=>true,spatial19:{choose:(r,s,n,from,known)=>known},
  brainStats20:{routeChoices:0},mark11:()=>{},hazardKey13:()=> '6/6/0',cognition13:{shouldAvoid:()=>false}};
 vm.runInNewContext(graph+route+safe,cx);
 function hook(a,b){eq(clone(a),b);hookChecks++;}
 const from={x:100,y:100},nodes=[{name:'middle',x:230,y:150},{name:'range',x:310,y:100}], maps={nodes,graph:cx.trainingGraph16.make(nodes,230)};
 const state={}, actual=()=>cx.route20(state,7,from,['range'],maps);
 hook(actual(),[nodes[1]]);
 J.fail(state,J.sector(from.x,from.y),'range',10);hook(actual(),nodes);
 J.fail(state,'middle','range',10);hook(actual(),null);
 cx.lw14Enabled=()=>false;hook(actual(),[nodes[1]]);
 cx.lw14Enabled=()=>true;cx.last.seconds=205;hook(actual(),[nodes[1]]);
 J.death(state,208,'19/6/0');cx.last.seconds=210;hook(actual(),null);
 const actor={getSkills:()=>({getLifepoints:()=>20,getMaximumLifepoints:()=>20})};
 hook(cx.safeFight20(actor,state),false);cx.lw14Enabled=()=>false;hook(cx.safeFight20(actor,state),true);
 cx.lw14Enabled=()=>true;cx.last.seconds=900;hook(cx.safeFight20(actor,state),true);hook(actual(),[nodes[1]]);
 // Reproduce a timed-out native walk, including the navigation teardown.
 const walk=part('function studyWalk17(v,dest){','/* Original bounded purchase offer policy.');
 const stop=part('function studyStop16(v,success){','function studyPulse16(v){');
 globalThis.last=cx.last;globalThis.age=400;
 Object.assign(cx,{dist,age:400,navMetrics17:{stalled:0},studyTrips16:1,studyMetrics16:{failed:0},
  qaReport:()=>{},skillBlocked15:()=>{},endRoute20:()=>{}});
 vm.runInNewContext(walk+stop,cx);
 const node={name:'range',x:3280,y:3200},dest=tile(3280,3200);
 const actor2={b,r11:{},studyTrip16:{i:0,s:7,target:'range',route:[node]},
  studyNav17:{key:String(dest),best:80,progress:1,attempts14:2}};
 hook(cx.studyWalk17(actor2,dest),false);
 hook(actor2.studyNav17,null);
 hook(actor2.studyTrip16,null);
 hook(J.blocked(actor2.r11,900,{x:3200,y:3200}),{'@>range':true});
 // Drive the transformed scheduler, combat policy and travel functions
 // against a shared simulated clock and observable inventory. No host
 // initialization, external entities or Java methods are executed.
 const {extract}=require('../tools/extract.cjs');
 const names=['studyWalk17','studyPulse16','studyStop16','slayerTravel126','slayerLinkTravel127',
  'combatWear127','combatPick127','combatAmmo127','combatLoadout127','combatDecision','battleConsume128',
  'bagItem12','has12','owned','hazardKey13','planObservation20','safeFight20','dist'];
 let position=loc,openedDoor=false,budget=false,failures=0,legs=0,links=0,health=30,combat=false,
  enabled=true,foodWorks=false,equipWorks=false,stops=0;
 const pack={},slots={},events=[],ladder=[4495,3248,3200,0,'climb-up'];
 const amount=id=>Object.values(slots).reduce((sum,a)=>sum+(a[0]===id?a[1]:0),0);
 function item(id,count=1){return {getId:()=>id,getAmount:()=>count};}
 const inventory={getAmount:id=>pack[id]||0,getSlot:it=>pack[it.getId()]?it.getId():-1,
  get:id=>pack[id]?item(id,pack[id]):null,hasSpaceFor:()=>true};
 const equipment={getAmount:amount,get:i=>slots[i]?item(...slots[i]):null};
 const entity={...b,getLocation:()=>position,getInventory:()=>inventory,getEquipment:()=>equipment,
  getInterfaceManager:()=>({isOpened:()=>false}),getSkills:()=>({getLifepoints:()=>health,getMaximumLifepoints:()=>30}),
  getProperties:()=>({setAutocastSpell(){},getCombatPulse:()=>({getVictim:()=>null,stop:()=>stops++})}),
  inCombat:()=>combat};
 function interaction(actor,it,op){
  if(op==='open'){openedDoor=true;return;}
  const id=it.getId();events.push([op,id]);
  if(op==='eat'){if(foodWorks&&pack[id]){pack[id]--;health+=5;}return;}
  if(!equipWorks||!pack[id])return;
  const slot=id===882?13:id===1155?0:3;
  if(slots[slot]&&slots[slot][0]!==id)throw Error('Unexpected replacement');
  slots[slot]=[id,amount(id)+pack[id]];pack[id]=0;
 }
 const h={age:0,last:{seconds:0},lw14Enabled:()=>enabled,cognitiveEnabled13:()=>true,
  mark11(){},qaReport(){},skillBlocked15(){failures++;},endRoute20(){legs++;},
  L:function(x,y,z){return tile(x,y,z);},skillKeys12:{7:'Cooking'},rGoal16(){},
  navMetrics17:{stalled:0,paths:0,targetSteps:0},studyTrips16:1,studyMetrics16:{failed:0,legs:0,arrived:0},
  ground:()=>true,path:()=>budget,PF:{find:(l,q)=>({isSuccessful:()=>openedDoor,
   getPoints:()=>({peekLast:()=>q}),walk:()=>{position=q;}})},
  RM:{getObject:()=>({getId:()=>4495,isActive:()=>true,isRenderable:()=>true,getDefinition:()=>({getName:()=> 'Door'})})},
  defOption:()=>true,option:(it,op)=>op==='open'||it.getId()!==1323,plunderTouch127:()=>true,
  ScriptAPI:function(){return {interact:interaction};},slayerLink127:()=>ladder,slayerLinks127:{},
  slayerMetrics126:{blocked:0},slayerOption127:()=>{links++;return true;},
  scene:()=>null,metal20:{touch:()=>true},lw14Held:()=>0,price:()=>({p:1}),supplyPossible126:()=>false,
  Item:function(id){return item(id);},combatReq127:()=>true,combatMetrics127:{wear:0,blocked:0,ranged:{},melee:{}},
  combatWeapons127:{melee:[1327,1323,1321],range:[841]},combatArmor127:{melee:{0:[1155]},range:{}},
  CombatRange127:{get:id=>id===841?{getAmmunitionSlot:()=>13,getAmmunition:()=>({contains:k=>k===882}),getWeaponType:()=> 'BOW'}:null},
  WI12:{getWeaponInterface:()=> 'SWORD_DAGGER'},combatArrows127:[882],combatBolts127:[],
  java:{lang:{Integer:{valueOf:Number}}},inc12(){},slayerGear126:{BANSHEE:[4166,0]},
  food11:[315],battleCounts128:{food:0},activityBusy14:()=>false,counter18:{waiting:()=>false},
  cognition13:{event(){},retreatThreshold:()=>.5,shouldAvoid:()=>false},FarmWild25:{isInZone:()=>false},
  restoring20:null,place20:()=>null,spatial19:{threat(){}},planner19:{observe(){}},fault20:(where,e)=>{throw e;}};
 vm.runInNewContext(source+'\n'+extract(out,names),h);
 const job={b:entity,r11:{role:'resident'},w:{cash:100}};
 const trip=()=>({i:0,s:7,at:h.age,legAt:h.age,target:'kitchen',route:[
  {name:'bridge',x:3224,y:3200},{name:'kitchen',x:3248,y:3200}]});
 function tick(delta){h.age+=delta;h.last.seconds+=delta;}
 job.studyTrip16=trip();
 for(let i=0;i<58;i++){h.studyPulse16(job);tick(8);}
 hook([job.studyTrip16,h.studyTrips16,h.navMetrics17.paths,failures,legs,h.studyMetrics16.failed],[null,0,0,0,0,0]);
 hook(!!job.studyDenied16,false);
 // Requeue after budgets return. The door interaction alone cannot certify
 // arrival. Two successful walks and matching position samples are required.
 h.studyTrips16=1;job.studyTrip16=trip();budget=true;
 for(let i=0;i<3;i++){h.studyPulse16(job);tick(8);}
 hook([openedDoor,h.navMetrics17.paths,h.studyMetrics16.legs],[true,6,0]);
 for(let i=0;i<4;i++){h.studyPulse16(job);tick(8);}
 hook([String(position),h.studyTrips16,h.studyMetrics16.legs,h.studyMetrics16.arrived,job.r11.curriculum12.skill],
  ['3248,3200,0',0,2,1,7]);
 const upstairs={id:45,p:[3248,3200,1]};
 for(let i=0;i<4;i++){hook(h.slayerTravel126(job,upstairs),i<3);tick(20);}
 hook([links,h.slayerMetrics126.blocked,job.slayerRoute126],[3,1,null]);
 hook(job.slayerDenied126['45:3248,3200,1']>h.age,true);
 // Reject three unanswered requests and a missing wear option, then observe
 // the fallback weapon and armour in the actual slots on a later pulse.
 Object.assign(pack,{1327:1,1323:1,1321:1,1155:1});
 const load=()=>h.combatLoadout127(job,'melee',0,null);
 for(let i=0;i<5;i++){hook(load(),null);tick(8);}
 hook(events,[['wield',1327],['wield',1327],['wield',1327]]);
 equipWorks=true;hook(load(),null);tick(8);hook(slots[3],[1321,1]);
 hook(h.combatLoadout127(job,'melee',18,{name:()=> 'BANSHEE'}),true);
 hook(!!slots[0],false);
 hook(load(),null);tick(8);hook(load(),true);hook(slots[0],[1155,1]);
 const archer={b:entity,r11:{},w:{cash:100}};
 slots[3]=[841,1];slots[13]=[882,3];pack[882]=1;
 enabled=false;hook(h.combatAmmo127(archer,841),null);enabled=true;
 hook(h.combatAmmo127(archer,841),{id:882,req:{}});
 hook(h.combatLoadout127(archer,'range',4,null),null);tick(8);
 hook(h.combatLoadout127(archer,'range',4,null),true);
 hook([pack[882],slots[13]],[0,[882,4]]);
 // Death while travelling, failed food use and a near-immediate retreat in
 // another sector must preserve the original warning and the loss review.
 const survivor={b:entity,r11:{role:'resident',gear:[[3,841,1],[4,1105,1]]}};
 const original=h.hazardKey13(entity),diedAt=h.last.seconds;
 h.planObservation20(survivor.r11,entity,'death',0);
 tick(8);position=loc;budget=false;health=4;combat=true;pack[315]=1;
 hook(h.combatDecision(survivor),true);
 hook([stops,pack[315],survivor.r11.journey14.phase],[1,1,'respawn']);
 foodWorks=true;tick(8);hook(h.combatDecision(survivor),true);
 hook([stops,pack[315],h.battleCounts128.food],[1,0,1]);
 combat=false;health=30;tick(8);
 hook(h.LW14Journey.recover(survivor),false);
 hook(survivor.r11.journey14.absent,[[4,1105]]);
 tick(80);hook(h.safeFight20(entity,survivor.r11),false);
 tick(32);hook(h.safeFight20(entity,survivor.r11),true);
 hook(h.LW14Journey.safeUntil(survivor.r11,h.last.seconds,original),diedAt+600);
 hook(h.LW14Journey.recover(survivor),false);hook(survivor.r11.journey14.phase,'ready');
}else console.log('SKIP journey reference hooks: private reference script unavailable.');
// Deterministic stress sample. Inputs are purchase options, never free gear.
for(let i=0;i<25000;i++){
 const cash=(i*73)%5999, reserve=100+i%137, price=(i*89)%3200, supportCost=(i*13)%427;
 const plan=choose([gear(10,{price,supportCost,eligible:i%7!==0,stock:i%13!==0,usable:i%9!==0})],{cash,reserve});
 assert.equal(!!plan,!!(i%7&&i%13&&i%9&&price&&price+supportCost<=Math.floor((cash-reserve)/2)));
}
console.log(JSON.stringify({suite:'journey',checks,referenceHookChecks:hookChecks,budgetCases:25000,recoveryRuns,retreatRuns,status:'PASS'}));
