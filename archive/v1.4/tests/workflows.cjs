'use strict'
// Real staged dispatch, scheduling and reconciliation. Action callbacks,
// inventory, positions, quest state and XP changes are controlled doubles.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {compose,modules}=require('../tools/compose.cjs'),{extract}=require('../tools/extract.cjs')
if(!fs.existsSync('dev/Autonomy122.js')){console.log('SKIP workflows | private reference absent');process.exit(0)}
const src=compose(fs.readFileSync('dev/Autonomy122.js'),true)
const loc={getX:()=>42,getY:()=>21,getZ:()=>0},range={getLocation:()=>loc}
let calls=[],log=[],bankDist=8,busy=false,pathReady=true
const keys=['autonomous','start12','observeOutcome12','inc12','select20','canPick20','chooseSkill12','curriculum12',
 'curriculumUnsafe12','teamFor22','raceOf20','has12','questAllows20','cognitiveEnabled13','need12','tierFish17','tierGather17']
function record(kind){return (v,s)=>{calls.push([kind,s]);return true}}
const h={last:{seconds:200,settings:{chat:2,cognitive13:1}},age:400,lw14Configured:true,teams22:[],racing20:[],
 counter18:{waiting:()=>busy},budgetMiss19:0,safeFight20:()=>true,essenceInterest127:()=>false,hash:()=>1,
 J:k=>k==='content.data.Quests'?{DRUIDIC_RITUAL:1,RUNE_MYSTERIES:2,WOLF_WHISTLE:3}:function(){},
 api12:{isQuestComplete:b=>!b.locked},mark11(){},capture(){},qaReport:(v,k)=>log.push(k),activeWorker:()=>true,
 strategy(){},inEssence127:()=>false,farmLockerReturn25:()=>false,collect(){},scene:()=>({bank:[]}),
 nearest:()=>({d:bankDist,node:range}),stationOf12:()=>({node:range}),goto12:()=>true,dist:()=>0,
 studySites16:{},studyStart16:()=>false,studyTrips16:0,finiteEnabled13:()=>false,withdrawReserve15(){},
 bankHandle:record('bank'),upgradeGoal(){},countGoods:()=>8,runPulse12:()=>calls.push(['cook',7]),
 path:()=>pathReady,progMetrics15:{attempt:{}},task12:{attempt:{},gain:{},blocked:{},errors:0},
 progression15:{attempt(){}},skillKeys12:[],seedGoods22:{},skillBlocked15:record('blocked'),
 retryLocal19:record('retry'),combatGoal12:record('combat'),nativeSkill12:record('native'),
 lw14Held:(v,id)=>v.stored[id]||0,Java:{from:a=>a,to:a=>a},supplyPossible126:()=>false,option:()=>true,
 owned:()=>false,log:msg=>assert.fail(msg),lastSkillError12:0}
vm.createContext(h)
const table=name=>src.match(new RegExp('var '+name+'=.*'))[0]
vm.runInContext([modules(),table('portable12'),table('station12'),
 src.slice(src.indexOf('var tierPolicy17='),src.indexOf('var nativeMining17=')),extract(src,keys)].join('\n'),h)
h.LW14Journey.recover=()=>false
const nativeGather=h.tierGather17
h.tierGather17=record('gather')
function actor(s=7,amount=1){
 const inv={317:amount},xp={},sk={getStaticLevel:()=>1,getLevel:()=>1,getLifepoints:()=>10,getExperience:i=>xp[i]||0}
 const bag={getAmount:i=>inv[i]||0,freeSlots:()=>28-inv[317]}
 const v={inv,xp,stored:{},created11:0,next:0,w:{cash:100},r11:{name:'local',plan:'train',produced:{317:amount},
  curriculum12:{skill:s,until:h.age+100}},b:{getLocation:()=>loc,getSkills:()=>sk,getInventory:()=>bag,
   getPulseManager:()=>({hasPulseRunning:()=>!!v.running}),getWalkingQueue:()=>({hasPath:()=>!!v.walk}),
   getLocks:()=>({isInteractionLocked:()=>false}),getHouseManager:()=>({isInHouse:()=>false}),inCombat:()=>false}}
 calls=[];log=[];return v
}
let routed=0
for(let i=0;i<100;i++)for(let s=0;s<24;s++){
 const v=actor(s)
 const kind=[0,1,2,3,4,6,18].includes(s)?'combat':[8,10,14].includes(s)?'gather':s===7?'cook':'native'
 assert(h.curriculumUnsafe12(v));assert.deepEqual(calls,[[kind,s]]);routed++
}
for(const s of [15,20,23]){
 const v=actor(s);v.b.locked=true
 assert.equal(h.curriculumUnsafe12(v),false);assert.equal(v.r11.curriculum12,null);assert.deepEqual(calls,[])
}
const trip=actor(20);trip.b.locked=true;trip.rcTrip12={};trip.rcTarget126={}
assert(h.curriculumUnsafe12(trip));assert.equal(trip.rcTrip12,null);assert.equal(trip.rcTarget126,null)
assert.deepEqual(calls,[])
for(const kind of ['nativeTrade14','activity14','running','walk','counter']){
 const v=actor(7,28);v[kind]=true;busy=kind==='counter'
 h.autonomous(v,0);assert.deepEqual(calls,[]);assert(!v.pending12);busy=false
}
for(const outcome of ['cooked','burnt','no-debit','no-xp','extra-product','no-action']){
 const v=actor(7,28);h.autonomous(v,0);assert.deepEqual(calls,[['cook',7]])
 assert(v.pending12.input14);v.running=true;h.age+=8
 assert(h.observeOutcome12(v));assert(v.pending12);v.running=false
 const gain=h.task12.gain[7]||0
 if(!['no-debit','no-action'].includes(outcome))v.inv[317]--
 if(['cooked','no-debit','extra-product'].includes(outcome))v.xp[7]=30
 if(outcome==='burnt')v.inv[7954]=1
 else if(outcome!=='no-action')v.inv[315]=outcome==='extra-product'?2:1
 assert.equal(h.observeOutcome12(v),false);assert.equal(v.pending12,null)
 assert.equal((h.task12.gain[7]||0)-gain,outcome==='cooked'?30:0)
 assert.equal(v.r11.produced[315]||0,outcome==='cooked'?1:0)
 assert.equal(v.r11.produced[317],v.inv[317])
 if(outcome==='burnt')assert(log.includes('burnt'))
 if(!['cooked','burnt'].includes(outcome))assert(log.includes('unverified_cooking'))
 h.observeOutcome12(v);assert.equal(v.r11.produced[315]||0,outcome==='cooked'?1:0)
 if(outcome==='cooked'){
  const now=h.last.seconds,old=h.lw14Counts.deferred
  h.last.seconds=v.outing14.until
  h.lw14Cooking(v)
  assert.equal(h.lw14Counts.deferred,old);assert(!v.outing14);assert(!v.r11.curriculum12)
  h.last.seconds=now
 }
}
const slow=actor(),partner=actor(),team={a:slow.b,b:partner.b,x:partner.r11,s:7,at:200,until:1100,goal:20,gainA:30,gainB:0}
h.teams22=[team];h.lw14Cooking(slow);h.last.seconds+=330;h.lw14Cooking(slow)
assert.deepEqual(calls,[]);assert(slow.outing14);assert.equal(slow.r11.goal,'Wait for Cooking partner')
h.teams22=[]
const expired={a:slow.b,b:partner.b,s:7,until:h.last.seconds}
h.racing20=[expired];h.teams22=[expired];assert(!h.lw14Committed(partner))
h.racing20=[];h.teams22=[]
const route=actor();h.goto12=()=>false;h.lw14Cooking(route);assert.equal(route.outing14.problem,'could-not-start')
route.walk=true;assert(h.lw14Cook(route,h.LW14Outing.recipes[13],{node:range}));assert(!route.pending12)
h.goto12=()=>true
const queued=actor(7,0);h.tierGather17=v=>{h.need12(v,{303:1});return true}
h.lw14Cooking(queued);assert.deepEqual(calls,[['bank',{d:8,node:range}]])
const order=queued.r11.want12;assert.equal(order[303],1)
bankDist=1;h.age+=10;h.last.seconds+=5;h.lw14Cooking(queued)
assert.equal(queued.r11.want12,order);assert.equal(queued.r11.atBank,h.age);assert(queued.r11.bankReady)
h.last.seconds+=45;h.lw14Cooking(queued);assert.equal(queued.r11.want12,null)
const other={301:1};queued.r11.want12=other;h.lw14Cancel(queued);assert.equal(queued.r11.want12,other)
const v=actor(7,0)
v.outing14=h.LW14Outing.start(h.last.seconds,h.last.seconds+400)
const spot={isActive:()=>true,getId:()=>316,getName:()=>'Fishing spot',getLocation:()=>loc}
h.RM={getLocalNpcs:()=>({iterator:()=>{let ready=true;return {hasNext:()=>ready,next:()=>{ready=false;return spot}}}})}
let raw=317
const option={name:()=>'SMALL_NET',getLevel:()=>1,getTool:()=>303,getOption:()=>'Net',getBait:()=>[],
 getFish:()=>[{getLevel:()=>1,getId:()=>raw,getExperience:()=>10}]}
h.nativeFish17={Companion:{forId:()=>({getOptions:()=>[option]})}}
assert.equal(h.tierFish17(v,1),null)
v.stored[303]=1;assert.equal(h.tierFish17(v,1).needs[303],1)
option.getBait=()=>[313];option.hasBait=()=>false
assert.equal(h.tierFish17(v,1),null);v.stored[313]=1
assert.deepEqual({...h.tierFish17(v,1).needs},{303:1,313:1})
raw=383;v.b.getSkills().getLevel=()=>90
assert.equal(h.tierFish17(v,1),null);assert.equal(nativeGather(v,10),false)
assert.equal(h.task12.errors,0)
console.log('PASS staged workflows | '+routed+' dispatches across 24 skills with controlled actions | full inventories, delayed and invalid pulses, partner wait, bank arrival, stored tools, bait and quest changes')
