'use strict'
const fs=require('node:fs'),os=require('node:os'),a=require('node:assert/strict'),crypto=require('node:crypto')
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)
const engine=require('./host.cjs'),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
let summary={checks:[],mode:{},focus:[]}
function test(name,fn){fn();summary.checks.push(name)}
const modes=process.env.PILOT?['A','C']:['A','B','O','C']
for(let mode of modes){
 const h=engine(mode)(48,4),{g,bots,people,ask,calls}=h
 g.last.settings.chat=1
 const seq=[]
 for(let t=0;t<4;t++){
  g.last.seconds+=60
  for(let i=0;i<48;i++){
   const b=bots[i],v=g.residents[i];v.w.cash=500;b.r.danger=i%4===0;b.r.excluded=[(t+i)%24]
   let pick=g.choose20(v,b.lv);a(pick>=0&&pick!==b.r.excluded[0])
   if(b.r.danger)a(![0,1,2,3,4,6,18].includes(pick))
   b.r.curriculum12={skill:pick,until:g.age+60};seq.push(pick)
  }
 }
 const transcripts=[]
 for(let i=0;i<10;i++){
  let b=bots[i];for(let prompt of ['what motivates you?','any big plans?','why?','what did you buy last?','fav color?','what have you learned?','any setbacks?','who do you trust?','mining lvl?']){
   let reply=ask(prompt,b);transcripts.push({i,prompt,reply})
   if(mode==='C'&&prompt==='who do you trust?')a.equal(reply,'')
  }
 }
 const stats=g.lw16?.stats
 if(mode==='O')a.equal(stats.observed,192)
 a.equal(h.faults.length,0);a(!stats||!stats.errors)
 let row=summary.mode[mode]={selections:seq,transcripts,state:hash(g.last),wire:hash(calls),stats:stats||null}
 test('Matched '+mode+' legal skill, commitments and conversation outcomes',()=>{
  if(mode==='B'||mode==='O'){
   let m=summary.mode.A;for(const key of ['state','wire','selections','transcripts'])a.deepEqual(row[key],m[key],key+mode)
  }
  if(mode!=='C')a(bots.every(b=>!b.r.individual16))
  else {a(bots.every(b=>b.r.individual16.mind.weights.length===12));a.equal(new Set(bots.map(b=>b.r.individual16.mind.stream)).size,bots.length);a(new Set(seq.slice(0,48)).size>=5)}
 })
}
let h=engine('C')(80,4),{g,bots,people,ask,advance,add,calls}=h
g.last.settings.chat=1
const L=g.lw16,b=bots[0],r=b.r,v=g.residents[0];v.w.cash=500
g.choose20(v,b.lv)
let x=r.individual16,m=x.mind
test('Stable identity, across six closed days and duplicate names in separate worlds',()=>{
 let snap=JSON.stringify(x),restored=JSON.parse(snap);r.individual16=restored
 let old=Date.now;try{Date.now=()=>old()+6*86400000;a.equal(JSON.stringify(L.get(r,true)),snap)}finally{Date.now=old}
 r.individual16=x;a.equal(L.get(r,true),x)
 const m2=g.LWMind.create('wanother',m.id,m.seed);a.notEqual(m2.stream,m.stream)
})
test('Foreign or future records are never applied',()=>{
 let copy=JSON.parse(JSON.stringify(x));copy.schema=8;r.individual16=copy
 a.equal(L.get(r,true),null);a.equal(copy.schema,8)
 copy.schema=1;copy.mind.id='another';a.equal(L.get(r,true),null);r.individual16=x
})
test('Personal responses use the existing public mailbox',()=>{
 let first=ask('what motivates you?',b);a(first);a(ask('any big plans?',b));a(ask('why?',b))
 a(ask('fav color?',b).toLowerCase().includes(m.history.gear.color))
 a.equal(ask('who do you trust?',b),'')
})
test('Failed activity and truthful uncertainty',()=>{
 L.action(r,b,'blocked',10);a.match(ask('any setbacks?',b),/fish/i);a(ask('why?',b));a.doesNotMatch(ask('what did you buy last?',b),/bought|picked up/i)
})
test('Experience and repeated failure suppression',()=>{
 L.action(r,b,'xp',7);let s=x.serial;L.action(r,b,'xp',7);a.equal(x.serial,s);a.match(ask('what have you learned?',b),/cook/i)
})
test('Sale never implies continued ownership',()=>{
 L.receipt(v,'sale',377,2);a.match(ask('what did you sell?',b),/lobster/i);b.bag.spare[377]=0;a.match(ask('still got it?',b),/none|dont/i)
})
test('Restricted draft invalidated by intervening new stock',()=>{
 b.bag.spare[4151]=1;L.receipt(v,'purchase',4151,1);a.match(ask('what did you buy last?',b),/whip/i)
 let num=calls.length;add(people[0],b.name+', still got it?');advance(2);b.bag.spare[4151]=0;advance(16)
 a.equal(calls.length,num+1);a.match(calls.at(-1).text,/dont|none/i)
})
test('Personal inquiry withdrawn during speech delay',()=>{
 let n=calls.length;add(people[1],b.name+', what motivates you?');advance(2);add(people[1],'nvm');advance(16);a.equal(calls.length,n)
})
test('No personality speech to muted, replaced or distant actor',()=>{
 let n=calls.length;for(let mark of ['muted','inactive','range']){
  add(people[0],b.name+', what motivates you?');advance(2)
  if(mark==='muted')people[0].isMuted=()=>true;if(mark==='inactive')people[0].active=false;if(mark==='range')b.x=20
  advance(12);a.equal(calls.length,n);b.x=0;people[0].active=true;people[0].isMuted=()=>false
 }
})
test('Directed relationship changes remain bounded and context specific',()=>{
 let other=bots[3].name;L.contact(r,other,'trade');a.equal(x.ties[0].trade,1);L.contact(r,other,'trade-failed');a.equal(x.ties[0].trade,0)
 L.contact(r,other,'attendance');L.contact(r,other,'mentoring');L.contact(r,other,'rivalry');a.equal(x.ties[0].attendance,1);a.equal(x.ties[0].mentoring,1);a.equal(x.ties[0].rivalry,1)
 let t=L.bias(r,other);g.last.seconds+=86400;a(t>0);a.equal(L.bias(r,other),0)
})
test('Active clock emotional response and recovery',()=>{
 let a0=now();L.action(r,b,'death',0);a(m.mood[3]>0);g.last.seconds+=201;L.get(r,true);a(m.mood.every(n=>n===0))
 function now(){return g.last.seconds}
})
test('Successful arrival, failure, retry and stop preferences',()=>{
 L.route(r,10,'Catherby',true);a.equal(L.sortRoute(r,['Lumbridge','Catherby'])[0],'Catherby')
 L.route(r,10,'Catherby',false);a.equal(L.sortRoute(r,['Lumbridge','Catherby'])[0],'Lumbridge')
 const old=m.stop;L.stop(v);a(m.stop>=old)
})
test('Unsafe, stale and ambiguous intents cannot commit',()=>{
 const s={schema:1,world:m.world,id:m.id,tick:g.last.seconds,revision:123,hp:100,sessionEnd:g.last.seconds+500,available:1000,reserve:500,food:1,foodMin:1,ammo:0,ammoMin:0,safeBoundary:true,
 options:[{id:'o',allowed:true,access:true,safe:true,routeOpen:true,duration:30,motive:1,utility:1,food:0,ammo:0,cost:500}]}
 let ticket=L.decide(x,s);a.equal(ticket.action,'o');s.revision++;a.equal(g.LWMind.check(m,ticket,s,true),false)
 s.options[0].cost=501;a.equal(L.decide(x,s),null);s.options[0].cost=0;s.options[0].routeOpen=false;a.equal(L.decide(x,s),null)
 s.options[0].routeOpen=true;s.options[0].safe=false;a.equal(L.decide(x,s),null);s.options.push(s.options[0]);a.equal(L.decide(x,s),null)
})
test('Training refusal and alternate partner recruitment',()=>{
 for(let i=10;i<40;i++){
  let v=g.residents[i],p=L.get(v.r11,true);p.mind.weights=g.LWMind.reweight(p.mind.weights,3,.79)
  v.r11.plan='train';v.r11.targetSkill=10;v.r11.curriculum12={skill:10,until:g.age+1000}
  g.byUid11[v.b.getUid()]={role:'resident',v};v.w.cash=1000
 }
 let team=g.residents.slice(10,30);team[2].b.isMuted=()=>true;team[3].b.active=false
 let ok=L.party(team,'fishing');a(ok,'circle missing');let circle=g.circle32(team[0].b)
 a(circle&&circle.people.length>=3);a(!circle.people.includes(team[2].b)&&!circle.people.includes(team[3].b))
 g.close32(circle,false);a.equal(g.circle32(team[0].b),null)
})
test('No extra reward on invitation or cancellation',()=>{
 let count=x.count.minigame;L.afterGroup(r,'cw',false);a.equal(x.count.minigame,count);a.equal(L.history(x,'cw','activity','settled',b),null)
})
test('Native trade acknowledgement gates item memory and duplicate callbacks',()=>{
 let h2=engine('C')(6,1),g=h2.g,b=h2.bots[0],t={b,p:h2.people[0],inventoryBefore15:{995:20,377:4}}
 let saved=g.trade20;g.trade20=()=>{};b.bag.spare={995:20,377:4}
 g.rememberOffer20(t,{coins:150,lines:[]},{coins:0,lines:[{id:377,n:2}]})
 g.settleSocial20(t,false);a(!b.r.individual16?.lastSale)
 b.bag.spare={995:170,377:2};g.settleSocial20(t,true);a(!b.r.individual16?.lastSale)
 g.settleSocial20(t,false);a.equal(b.r.individual16.lastSale,'i377')
 let seq=b.r.individual16.serial;g.settleSocial20(t,false);a.equal(b.r.individual16.serial,seq)
 t={b,p:h2.people[0],inventoryBefore15:{995:170,4151:0}}
 g.rememberOffer20(t,{coins:0,lines:[{id:4151,n:1}]},{coins:125,lines:[]})
 b.bag.spare={995:45,4151:1};g.settleSocial20(t,false);a.equal(b.r.individual16.lastBuy,'i4151')
 t={b,p:h2.people[0],inventoryBefore15:{995:45,4151:1,379:1},expected20:{995:300,4151:-1,379:-1}}
 b.bag.spare={995:345};g.settleSocial20(t,false);a.equal(b.r.individual16.lastSale,null)
 g.trade20=saved;a.equal(g.lw16.stats.errors,0)
})
test('Known travel effort, price and bank choices stay local',()=>{
 let p={id:2213,x:5,y:7,z:0},z={id:2213,x:8,y:9,z:0}
 L.bank(v,{d:1,data:p});let current={d:8,data:z};g.nearest=(actor,rows)=>({d:9,data:rows[0]})
 a.equal(L.bankChoice(v,[p,z],current).data.id,p.id);a.equal(L.bankChoice(v,[p,z],current),current)
 v.r11.curriculum12={skill:10,until:g.age+10}
 L.receipt(v,'purchase',377,3,124);a.equal(x.quote.amount,124)
 L.route(r,10,'Catherby',true,b,g.age-350);a(m.knowledge.some(o=>o.field==='effort'&&o.key==='s10'))
})
test('No profile growth beyond declared bounds',()=>{
 for(let i=0;i<140;i++){g.last.seconds+=15;L.contact(r,'Stranger '+i,'attendance');L.action(r,b,'xp',i%24);L.route(r,i%24,'Place '+i,i%4!==1)}
 a(x.ties.length<=16&&m.history.recent.length<=32&&m.history.milestones.length<=12&&m.habits.length<=16&&m.knowledge.length<=32)
 summary.bytes=JSON.stringify(x).length;a(summary.bytes<16384);g.LWMind.restore(m,m.world,m.id)
})
test('movement only targets registered object IDs on static and layered tiles',()=>{
 const vm=require('node:vm'), actor={getLocation:()=>({getX:()=>40,getY:()=>30,getZ:()=>1})}
 const obj=(id,active=true,shown=true)=>({getId:()=>id,isActive:()=>active,isRenderable:()=>shown})
 for(const mode of ['A','B','O','C']){
  const code=fs.readFileSync((mode==='C'?'':mode+'/')+'Autonomy11.js','utf8')
  let target,extra
  const RM={getObject(z,x,y,id){a.equal(z,1);if(y!==30)return null
   if(x===40)return obj(4484)
   if(x===41)return obj(id,false)
   if(x===42)return obj(id,true,false)
   if(x===43)return extra?obj(6000):obj(target)
   if(x===44&&extra&&id===target)return obj(id)
   return null
  }}
  const fn=vm.runInNewContext(code.slice(code.indexOf('function findPortal14('),code.indexOf('function approachPortal14('))+';findPortal14',{RM,lw16On:()=>mode==='C'})
  if(mode!=='C'){a.equal(fn(actor,[4387],6).getId(),4484);continue}
  for(target of [4387,4388,4389,4390,4408,14315,25631,25632,2166,2178]){
   for(extra of [false,true]){
    a.equal(fn(actor,[target+2,target],6).getId(),target)
    a.equal(fn(actor,[target],extra?3:2),null)
    a.equal(fn(actor,[8888],6),null)
   }
  }
 }
})
a.equal(L.stats.errors,0);summary.traces=L.stats
console.log('Bridge checks',summary.checks.length,'bytes',summary.bytes)
fs.writeFileSync('bridge-results.json',JSON.stringify(summary,null,2))
