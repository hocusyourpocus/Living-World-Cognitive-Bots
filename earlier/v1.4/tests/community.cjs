'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
vm.runInThisContext(fs.readFileSync('src/Community.js','utf8'))
const C=LW14Community, day=86400, seed=13, copy=o=>JSON.parse(JSON.stringify(o))
const games=[
  {key:'cw',eligible:8,minimum:8,supported:true,online:1,waiting:1},
  {key:'trawl',eligible:4,minimum:3,supported:true,online:2,waiting:2},
  ...['pc','pci','pcv'].map((key,i)=>({key,minimum:5,eligible:6,online:3+i,waiting:i,supported:true}))
]

// Tests which need no previous server archive or game data.
const r={name:'Juniper',goal:'Catch trout',plan:'train',planUntil:99}
assert.equal(C.begin(r,'pc',0),true)
assert.equal(C.begin(r,'cw',1),false)
const resumed=copy(r)
resumed.goal='On the boat'
assert.equal(C.finish(resumed,'interrupted',2),true)
assert.equal(resumed.goal,'Catch trout')
assert.equal(C.finish(resumed,'earned',3),false)
assert.equal(C.ready(resumed,3),false)
assert.equal(C.ready(resumed,900,1000),false)
assert.equal(C.ready(resumed,900,1400),true)
assert.equal(C.interest(resumed,'cw',{waiting:1},100,8,7),0)
assert.ok(C.interest(resumed,'pc',{waiting:3},66,5,6)<C.interest(resumed,'pci',{waiting:3},66,5,6))
assert.equal(C.earned({account14:'joe',moves:2,key:'cw'},1,'anna'),false)
assert.equal(C.earned({account14:'joe',moves:2,key:'cw'},0,'joe'),false)
assert.equal(C.earned({account14:'joe',moves:0,key:'cw'},1,'joe'),false)
assert.equal(C.earned({account14:'joe',moves:0,combat:true,key:'pc'},1,'joe'),true)
const rotation={version:1,active:null,history:{},daily:{day:-1,by:{},used:0},stats:{}}
assert.equal(C.rotate(rotation,1,[{...games[0],eligible:0}]),null)
let previous,seen=new Set()
for(let d=0;d<365;d+=2){
  const next=C.rotate(rotation,d*day,games)
  assert.notEqual(next.key,previous)
  assert.equal(C.rotate(rotation,d*day+day,games).key,next.key)
  previous=next.key
  seen.add(previous)
}
assert.equal(seen.size,5)
// A permanently popular game loses every score comparison. It should
// still get a turn without removing the preference for two quieter games.
const uneven=games.slice(0,3).map(x=>({...x,eligible:20,waiting:x.key==='pc'?0:10,online:x.key==='pc'?20:0}))
let biased={version:1,active:null,history:{},daily:{day:-1,by:{},used:0},stats:{pc:{finished:40},cw:{wait:40},trawl:{wait:40}}}
const counts={cw:0,trawl:0,pc:0},lastSeen={cw:0,trawl:0,pc:0}
for(let d=0;d<365;d+=2){
  const next=C.rotate(biased,d*day,uneven)
  counts[next.key]++
  lastSeen[next.key]=d
  for(const t of Object.values(lastSeen))assert.ok(d-t<=16)
  biased=copy(biased)
}
assert.ok(counts.pc>0&&counts.pc<counts.cw&&counts.pc<counts.trawl)
const switched=copy(biased)
assert.equal(C.rotate(switched,364*day-1,uneven),null)
assert.deepEqual(switched,biased)
assert.equal(C.rotate(switched,364*day+1,[null,...uneven.map(x=>({...x,supported:false}))]),null)
assert.deepEqual(switched.waiting14,{})
assert.equal(C.rotate(switched,364*day+2,[games[2]]).key,'pc')
const slots=Array.from({length:700},(_,i)=>i)
let cur=0
for(let t=0;t<3;t++){
  const got=C.entry(slots,cur,i=>i>550,i=>i>550)
  assert.equal(got.index,t===2?551:-1)
  cur=got.next
}
assert.equal(C.entry([],0,()=>true,()=>true).index,-1)
cur=0
for(let t=0;t<slots.length*3;t++){
  const got=C.entry(slots,cur,()=>true,()=>true)
  assert.equal(got.index,t%slots.length)
  cur=got.next
}
console.log('PASS community policy | interruption, cooldown, 183 normal and 183 uneven rotations, unavailable games, clock reversal and bounded scans',JSON.stringify(counts))

const filename=process.argv[2]||'dev/Autonomy122.js'
if(!fs.existsSync(filename)){
  console.log('SKIP 4 suites (lifecycle simulation, spotlight ledger, host adapters and intake) | supply the verified local 1.2.2 script')
  process.exit(0)
}
const raw=fs.readFileSync(filename,'utf8'),patch=require('../tools/community.cjs')
const source=patch(raw)
assert.throws(()=>patch(source))
assert.throws(()=>patch(raw.replace('function eligibleActivity14','function changed')))
new vm.Script(source)
function section(text,start,end){
  const a=text.indexOf(start),b=text.indexOf(end,a+start.length)
  assert.ok(a>=0&&b>a,start)
  return text.slice(a,b)
}
// Extract the original deterministic lifetime and spotlight cap policies.
// Run them locally without any game process, connection or save.
const lifecycle=vm.runInThisContext('(()=>{'+section(raw,'var population13=','var lifeCursor13=')+';return population13})()')
const spotlight=vm.runInThisContext('(()=>{'+section(raw,'var spotlight14=',',unifiedStats14=')+';return spotlight14})()')
const economy=process.argv[3]||'dev/economy.txt'
const intakeScript=fs.existsSync(economy)?section(fs.readFileSync(economy,'utf8'),'function settleTown()','function countWorld()'):null
function townAdapter(S) {
  let names=S.town.length
  const h={S,min:Math.min,max:Math.max,floor:Math.floor,hash:()=>0,AI:{getRandomName:()=>'bot'+(names++)},
    jobs:[[0,0,0,0,1]],unified14:()=>true,v11:{identityKey:x=>x,nameOccupied:()=>false,savedNames:()=>{
      const known=new Set(S.town.map(w=>w.name));return {contains:x=>known.has(x),add:x=>known.add(x)}
    }}}
  vm.runInNewContext(intakeScript,h)
  return h
}
const account=(i,d=0)=>lifecycle.create('bot'+i,d,seed)
function online(a,now){return C.presence(a,now,lifecycle,seed)}
const delayed=account('later',5)
assert.equal(online(delayed,4*day).online,false)
const retired=account('ret')
retired.status='retired'
assert.equal(online(retired,day*250).reason,'retired')
assert.equal(online(retired,day*24).reason,'timeline')
assert.equal(retired.status,'retired')
const absent=account('away')
absent.status='inactive';absent.until=30
assert.equal(online(absent,29*day+900).reason,'inactive')
assert.equal(online(absent,30*day).online,false)
assert.equal(absent.returned14,30)
// Compare one sparse update with daily updates, including a return from
// absence at day 42 that would otherwise resume an invalid overnight shift.
for(let i=0;i<24;i++){
  const a=account(i);a.preferredHour=23
  for(let d=0;d<=365;d++){
    const expected=online(a,d*day)
    if(d%30===0||a.returned14===d){
      const jumped=account(i);jumped.preferredHour=23
      assert.deepEqual(online(jumped,d*day),expected)
      assert.equal(jumped.status,a.status)
      if(i===1&&d===42){assert.equal(jumped.returned14,42);assert.equal(expected.online,false)}
    }
  }
}
let midnight=false
for(let i=0;i<50;i++){
  let n=account(i)
  n.preferredHour=23
  if(online(n,day-1).online && online(n,day+1).online)midnight=true
}
assert.ok(midnight)

// Simulation with 500 initial identities. Every replacement gets a unique
// identity and its own tracked starter balance. Retired holdings stay put.
let roster=Array.from({length:500},(_,i)=>({
  name:'bot'+i,life13:account(i),cash:i+310,balance:[i,500-i],friend:'bot'+((i+37)%500),goal:i%24
}))
const world={town:roster,settings:{population13:1,worldTarget:50},seconds:0}
const host=intakeScript?townAdapter(world):null
const original=roster.map(w=>JSON.stringify([w.life13.id,w.cash,w.balance,w.friend,w.goal]))
let coins=roster.reduce((s,w)=>s+w.cash,0),breaks=0,away=0,returns=0,retirements=0,logins=0
let old=new Set(),summaries=[]
for(let d=0;d<365;d++){
  const len=roster.length
  for(let j=0;j<len;j++){
    const a=roster[j].life13, prior=a.status
    online(a,d*day)
    if(prior==='inactive'&&a.status==='active')returns++
    if(prior==='active'&&a.status==='inactive')away++
    if(a.status==='retired'&&prior!=='retired'){
      retirements++
      if(!host)roster.push({name:'bot'+roster.length,cash:500,created13:d,beginner13:true})
    }
  }
  if(host){
    world.seconds=d*day
    host.settleTown();host.settleTown()
  }
  for(const newcomer of roster.slice(len)){
    assert.ok(newcomer.beginner13&&newcomer.created13===d&&newcomer.cash===500)
    newcomer.life13=lifecycle.create(newcomer.name,d,seed)
    newcomer.balance=[];newcomer.friend=null;newcomer.goal=null
    coins+=newcomer.cash
  }
  // Six independent schedule samples per day. Do not extrapolate a live count.
  for(let second=0;second<day;second+=14400){
    const now=d*day+second,active=new Set()
    for(const row of roster){
      const a=row.life13,w=online(a,now)
      if(w.reason==='break') breaks++
      if(!w.online)continue
      assert.ok(w.until>now)
      assert.equal(active.has(a.id),false)
      active.add(a.id)
      if(!old.has(a.id)){assert.equal(lifecycle.markLogin(a,now),true);logins++}
    }
    assert.ok(active.size<=500)
    old=active
  }
  if([30,90,365].includes(d+1)){
    const snapshot=copy(roster)
    assert.equal(new Set(snapshot.map(w=>w.life13.id)).size,roster.length)
    assert.equal(snapshot.filter(w=>w.life13.status!=='retired').length,500)
    for(let i=0;i<500;i++){
      const w=snapshot[i]
      assert.equal(JSON.stringify([w.life13.id,w.cash,w.balance,w.friend,w.goal]),original[i])
      assert.deepEqual(online(w.life13,(d+1)*day-1),online(roster[i].life13,(d+1)*day-1))
    }
    assert.equal(snapshot.reduce((s,w)=>s+w.cash,0),coins)
    world.town=roster=snapshot
    summaries.push({days:d+1,logins,breaks,away,returns,retirements,replacements:roster.length-500})
  }
}
assert.ok(away>0&&breaks>0&&returns>0&&retirements>0)
console.log('PASS community simulation | 500 initial residents, '+(host?'native intake policy':'modeled replacements')+', six samples/day, restarts and wealth checks',JSON.stringify(summaries))

let state=spotlight.initial(),amt=0
state.active={key:'cw',from:0,until:day*2,multiplier:2}
const offer={account:'Moss',match:'m',key:'cw',verified:true,active:true,base:3,now:day-1,started:81}
function give(change,grant=n=>{amt+=n}){return C.bonus(state,spotlight,{...offer,...change},()=>amt,grant)}
for(const bad of [{active:false},{verified:false},{base:0},{base:1.1},{base:21},{now:day*2},{started:-1},{key:'pc'}])assert.equal(give(bad),0)
assert.equal(give({}),3)
state=copy(state)
assert.equal(give({account:'moss'}),0)
assert.equal(give({match:'a',base:20}),17)
assert.equal(give({match:'b'}),0)
assert.equal(give({now:day}),0)
assert.equal(give({now:day,match:'c'},()=>{}),0)
assert.equal(state.daily.used,0)
assert.equal(give({now:day,match:'c'}),0)
assert.equal(give({now:day,match:'d'},()=>amt++),1)
assert.equal(state.daily.used,1)
assert.equal(give({now:day,match:'d'}),0)
assert.throws(()=>give({now:day,match:'err'},()=>{throw Error('native outage')}))
assert.equal(give({now:day,match:'err'}),0)
for(let j=0;j<202;j++)give({account:'M'+j,base:20,match:'max',now:day})
assert.equal(state.daily.used,4000)
assert.equal(give({now:day,account:'more'}),0)
for(const skip of [false,true]){
  state=spotlight.initial()
  state.active={key:'cw',from:day/2,until:2.5*day,multiplier:2}
  assert.equal(give({started:day/2,account:1}),0)
  assert.equal(give({started:day/2}),3)
  assert.equal(give({started:day/2,match:'failed'},()=>{}),0)
  if(!skip)assert.equal(give({started:day/2,now:day,match:'other'}),3)
  state=copy(state)
  const lastSecond={started:day/2,now:2.5*day-1,account:'MOSS'}
  assert.equal(give(lastSecond),0)
  assert.equal(give({...lastSecond,match:'failed'}),0)
  assert.equal(give({...lastSecond,match:'fresh'}),3)
  assert.equal(give({...lastSecond,match:'backwards',now:day}),0)
  assert.equal(give({...lastSecond,match:'expired',now:2.5*day}),0)
  assert.equal(state.daily.used,3)
  C.rotate(state,6*day,games)
  assert.equal(state.previous14,null)
  assert.equal(state.older14,null)
}
console.log('PASS native spotlight ledger | 20/account, 4000/world, partial grant, rejection, exception, two midnights and skipped-day replay')

// Execute the transformed host functions against native-shaped test doubles.
// These exercise dispatch and state transitions, not actual networked matches.
let enabled=true,committed=false,live=true,match=null,amount=0,when=100
const v={w:{name:'Kim'},r11:{name:'Kim',goal:'Train Magic',plan:'train',traits:{social:99}},b:{
  getUid:()=>5,getUsername:()=>'Kim',getLocation:()=>({getX:()=>2656,getY:()=>2641,getZ:()=>0}),
  getWalkingQueue:()=>({hasPath:()=>false}),getPulseManager:()=>({hasPulseRunning:()=>false}),
  getInterfaceManager:()=>({isOpened:()=>false}),getLocks:()=>({isInteractionLocked:()=>false}),
  getHouseManager:()=>({isInHouse:()=>false}),getAttribute:()=>null,getProperties:()=>({getCombatLevel:()=>50}),
  isArtificial:()=>true,isTeleporting:()=>false,inCombat:()=>live,isActive:()=>true
}}
const w0=v.w
const env={LW14Community:C,lw14Enabled:()=>enabled,lw14Committed:()=>committed,age:10,last:{seconds:when,settings:{population13:1,spotlight14:1},ai11:{profiles:{p_kim:v.r11}}},
  activeWorker:()=>true,counter18:{waiting:()=>false},unified14:()=>true,queued:[],residents:[],reserved:[],volunteers:[],
  occupiedName12:()=>false,mark11:()=>{},cognitiveEnabled13:()=>true,safeFight20:()=>true,hash:()=>0,nearbyFriends20:()=>1,dist:()=>1,L:function(){},
  gameState14:()=>match,rewardNative14:()=>amount,grantNative14:(b,k,n)=>{amount+=n;return true},
  GW:{getTicks:()=>when},planObservation20:()=>{},trawlEligible15:()=>false,pcAct14:k=>k==='pc'?{leave:()=>{match=null}}:null,
  trawlRolls15:()=>0,activityCombat14:()=>{},recoverCWGear14:()=>{},depart:()=>{},AI:{deregister:()=>{}}}
vm.createContext(env)
vm.runInContext([
  section(source,'var population13=','function freshAccount13'),
  section(source,'var spotlight14=','var CW14='),
  section(source,'var gameDefs14=','function pcAct14'),
  section(source,'function observeMatch14','function unifiedSweep14'),
  section(source,'function rangeLW14','function recoverCWGear14'),
  section(source,'function finishActivity14','function walkActivity14'),
  section(source,'function activityPulse14','function telemetry14')
].join('\n'),env)
live=false
env.last.settings.population13=0
assert.equal(env.entry13([w0]),0)
env.activityPopulation14.pc=6
env.spotState14().active={key:'pc',from:0,until:day*2,multiplier:2}
committed=true
assert.equal(env.safeDeparture13(v),false)
assert.equal(env.chooseActivity14(v),false)
enabled=false
assert.equal(env.safeDeparture13(v),true)
enabled=true
committed=false
assert.equal(env.chooseActivity14(v),true)
assert.equal(v.activity14.key,'pc')
assert.equal(env.safeDeparture13(v),false)
match={key:'pc',state:'live'}
live=true
env.activityPulse14(v);env.observeMatch14(v.b,match,v)
env.age=50;env.last.seconds=when=160
live=false;match=null;amount=2
env.activityPulse14(v)
assert.equal(amount,4)
assert.equal(env.unifiedStats14.completed,1)
assert.equal(env.unifiedStats14.bonuses,2)
assert.equal(v.r11.goal,'Train Magic')
assert.equal(v.r11.community14.result,'earned')
env.observeMatch14(v.b,null,v)
assert.equal(amount,4)
env.age=850;env.last.seconds=when=900
assert.equal(env.chooseActivity14(v),true)
match={key:'pc',state:'wait'}
env.activityPulse14(v)
env.age=2850
env.activityPulse14(v)
assert.equal(match,null)
assert.ok(v.activity14)
env.age+=15;env.activityPulse14(v)
assert.equal(v.activity14,null)
assert.equal(v.r11.community14.result,'queue exit')
assert.equal(amount,4)
// A sparse or inaccessible queue must never award a ticket for waiting.
let portal=0
env.CW14={saradominLeaveLobbyPortal:4371,zamorakLeaveLobbyPortal:4372}
env.findPortal14=(b,ids)=>({id:ids[0]})
env.approachPortal14=(worker,o)=>{portal=o.id;match=null}
env.age+=1500;env.last.seconds=when=3600
env.activityPopulation14={cw:8}
env.spotState14().active={key:'cw',from:0,until:day*2,multiplier:2}
assert.equal(env.chooseActivity14(v),true)
match={key:'cw',state:'wait'}
env.activityPulse14(v)
env.age+=2000;env.activityPulse14(v)
assert.equal(portal,env.CW14.saradominLeaveLobbyPortal)
assert.ok(v.activity14)
env.age+=15;env.activityPulse14(v)
assert.equal(v.activity14,null)
assert.equal(v.r11.goal,'Train Magic')
assert.equal(amount,4)
// An unreachable fishing net must not monopolize every future action.
let rolls=4
env.trawlRolls15=()=>rolls;env.trawlClaim15=()=>true
assert.equal(env.claimTrawlLW14(v),true)
env.age+=215
assert.equal(env.claimTrawlLW14(v),false)
assert.equal(env.claimTrawlLW14(v),false)
assert.equal(rolls,4)
env.age+=120
env.trawlClaim15=()=>{rolls=0;return true}
assert.equal(env.claimTrawlLW14(v),true)
assert.equal(rolls,0)
// A blocked path must expire just as an unreachable net does.
rolls=3
const walkQueue=v.b.getWalkingQueue
v.b.getWalkingQueue=()=>({hasPath:()=>true})
assert.equal(env.claimTrawlLW14(v),true)
env.age+=200
assert.equal(env.claimTrawlLW14(v),false)
assert.equal(rolls,3)
v.b.getWalkingQueue=walkQueue
rolls=0
// A transient native outage must never fabricate a departure. Retry the
// real exit and keep the prior task until the queue actually disappears.
env.last.seconds=when=5500
env.age+=400
let act=null,leaves=0
env.Act={getActivity:()=>act}
assert.equal(C.begin(v.r11,'trawl',when),true)
v.activity14={key:'trawl',at:env.age,next:env.age,joined:false,live:false}
match={key:'trawl',state:'wait'}
env.activityPulse14(v)
env.age+=1900;env.activityPulse14(v)
assert.ok(v.activity14&&v.activity14.joined)
act={removePlayer:b=>{assert.equal(b,v.b);leaves++}}
env.age+=10;env.activityPulse14(v)
assert.equal(leaves,0)
env.age+=50;env.activityPulse14(v)
assert.equal(leaves,1)
assert.equal(env.spotState14().stats.trawl.wait,1)
assert.equal(env.safeDeparture13(v),false)
match=null
env.age+=10;env.activityPulse14(v)
assert.equal(v.activity14,null)
assert.equal(v.r11.community14.result,'queue exit')
assert.equal(amount,4)
// Finish under the old behavior and re-enable on the same login. The
// saved plan must recover once instead of blocking every subsequent bid.
env.age=20000;env.last.seconds=when=9000
env.activityPopulation14={pc:6}
env.spotState14().active={key:'pc',from:0,until:day*2,multiplier:2}
v.r11.plan='minigame'
assert.equal(env.chooseActivity14(v),true)
enabled=false;env.finishActivity14(v)
assert.ok(v.r11.community14.pending)
enabled=true;env.age+=210
assert.equal(env.chooseActivity14(v),false)
assert.equal(v.r11.community14.pending,undefined)
assert.equal(v.r11.goal,'Train Magic')
assert.equal(v.r11.community14.result,'interrupted')
env.age=10000;env.last.seconds=when=13000
assert.equal(env.chooseActivity14(v),true)
match={key:'pc',state:'wait'}
env.activityPulse14(v)
assert.equal(v.activity14.joined,true)
env.age=0;env.activityPulse14(v)
assert.equal(v.activity14.at,0)
env.age=1801;env.activityPulse14(v)
assert.equal(match,null)
env.age+=15;env.activityPulse14(v)
assert.equal(v.activity14,null)
assert.equal(amount,4)
// A second resident reusing a native UID cannot inherit the first one's
// earned reward or participation history.
live=true
env.observeMatch14(v.b,{key:'pc',state:'live'},v)
assert.ok(env.rounds14['5'])
amount+=2;live=false
env.observeMatch14({...v.b,getUsername:()=>'Tess'},null,null)
assert.equal(env.rounds14['5'],undefined)
assert.equal(amount,6)
assert.equal(env.unifiedStats14.bonuses,2)
env.last.settings.population13=1
env.last.seconds=when=0
const shift=lifecycle.create('kim',0,seed);shift.preferredHour=0;shift.cadence='dedicated'
for(let at=0;at<7*day;at+=300)if(online(shift,at).online){env.last.seconds=when=at;break}
v.w.life13=shift
env.entryRetry13=env.lifeAt13=999999
assert.equal(env.entry13([v.w]),0)
v.w.life13=lifecycle.create('kim',0,seed);v.w.life13.status='retired'
env.residents=[v]
committed=true;env.logout13()
assert.equal(v.logout13,false)
committed=false;env.age+=10;env.logout13()
assert.equal(env.residents[0],null)
assert.equal(env.entry13([v.w]),-1)

// Exercise the original game detection, balance readers and native reward
// adapters. Only the host objects at the Java boundary are test doubles.
let phase,game,pos,balance,messages,mode
const membership=(key,where)=>({contains:who=>who===player&&key===game&&where===phase})
const acts={}
const h={LW14Community:C,lw14Enabled:()=>true,last:{settings:{spotlight14:1}},GW:{getTicks:()=>when},
  I:{valueOf:x=>x},Item:function(id,amount){this.id=id;this.amount=amount},
  PC:{class:'PC'},Act:{getActivity:name=>acts[name]},
  Trawl15:{'access$getWaitingPlayers$p':()=>membership('trawl','wait')},
  CW14:{cwTicketRewardCurrency:4067},
  CWG14:{getSaradominPlayers:()=>membership('cw','live'),getZamorakPlayers:()=>membership('none','live')},
  CWW14:{getWaitingSaradominPlayers:()=>membership('cw','wait'),getWaitingZamorakPlayers:()=>membership('none','wait')}}
vm.createContext(h)
vm.runInContext([
  section(source,'var spotlight14=','var CW14='),
  section(source,'var gameDefs14=','function unifiedSweep14'),
  section(source,'function trawlWaiting15','function trawlPrep15')
].join('\n'),h)
for(const [key,{name}] of Object.entries(h.gameDefs14)){
  acts[name.toLowerCase()]={getWaitingPlayers:()=>membership(key,'wait')}
}
const player={
  getUid:()=>4,getUsername:()=>'Yarrow',isArtificial:()=>false,isActive:()=>true,inCombat:()=>false,
  getLocation:()=>({getX:()=>pos,getY:()=>3,getZ:()=>0}),
  getAttribute:(name,def)=>name==='/save:ft-rolls'?(game==='trawl'?balance:0):
    name==='ft-session'&&game==='trawl'&&phase==='live'?{isActive:()=>true,getPlayers:()=>membership('trawl','live')}:def,
  setAttribute:(name,n)=>{assert.equal(name,'/save:ft-rolls');if(mode!=='blocked')balance=n},
  getExtension:()=>game.startsWith('pc')&&phase==='live'?{
    getRegion:()=>({isActive:()=>true}),getActivity:()=>acts[h.gameDefs14[game].name.toLowerCase()]
  }:null,
  getInventory:()=>({getAmount:id=>{assert.equal(id,4067);return balance},hasSpaceFor:()=>mode!=='blocked',
    add:item=>{assert.equal(item.id,4067);balance+=item.amount;return true}}),
  getSavedData:()=>({getActivityData:()=>({getPestPoints:()=>balance,increasePestPoints:n=>{if(mode!=='blocked')balance+=n}})}),
  getPacketDispatch:()=>({sendMessage:()=>messages++})
}
let checks=0,awards=0
for(const key of Object.keys(h.gameDefs14))for(let i=0;i<100;i++){
  game=key
  mode=['earned','idle','expired','off','blocked'][i%5]
  h.last.settings.spotlight14=mode==='off'?0:1
  h.last.spotlight14=spotlight.initial()
  h.last.seconds=when=day*2*checks+100
  h.spotState14().active={key,from:when,until:when+2*day,multiplier:2}
  pos=0;balance=0;messages=0
  for(phase of ['wait','live','live','live',null,null]){
    if(!phase&&balance===0){balance=3;if(mode==='expired')h.last.seconds+=2*day}
    if(mode!=='idle')pos++
    const s=h.gameState14(player)
    assert.equal(s&&s.key,phase?key:null)
    assert.equal(s&&s.state,phase)
    h.observeMatch14(player,s,null)
  }
  const amount=mode==='earned'?3:0
  assert.equal(balance,3+amount)
  assert.equal(messages,amount?1:0)
  assert.equal(h.spotState14().daily.used,amount)
  assert.equal(Object.keys(h.rounds14).length,0)
  awards+=amount;checks++
}
assert.equal(h.unifiedStats14.bonuses,awards)
assert.equal(h.unifiedStats14.completed,400)
console.log('PASS 1.2.2 host adapter doubles | off/on mid-match, commitments, UID reuse, CW timeout, delayed exit, goal recovery, trawler retry, clock reset, retirement, '+checks+' rounds across five games, '+awards+' bonus units')

if(intakeScript){
  const S={town:roster.map(w=>({...w,name:w.life13.id})),settings:{population13:1,worldTarget:51},seconds:day*365}
  const initial=S.town.length
  const town=townAdapter(S)
  for(let i=0;i<100;i++)town.settleTown()
  assert.equal(S.town.length-initial,4)
  S.seconds+=day
  for(let i=0;i<100;i++)town.settleTown()
  assert.equal(S.town.length-initial,8)
  for(const w of S.town.slice(initial)){assert.ok(w.beginner13&&w.cash===500&&!w.life13)}
  assert.equal(new Set(S.town.map(w=>w.name)).size,S.town.length)
  console.log('PASS 1.2.2 intake function | separate newcomer identity, 500 starting GP, two daily caps')
}else console.log('SKIP 1 suite (1.2.2 intake) | supply verified local economy script as second script argument')
