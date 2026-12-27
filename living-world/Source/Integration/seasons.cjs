'use strict'
const fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict'),crypto=require('node:crypto')
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)
const run=require('./host.cjs'),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')
const days=[1,7,30,90,365,1095],seeds=[19,83,271]
const results=[]
function save(){fs.writeFileSync('seasons.json',JSON.stringify(results,null,2))}
function season(make,mode,seed){
 const {g,bots,faults}=make(48,1),L=g.lw16,GP=g.LWGP,enabled=mode==='C'
 g.last.settings.chat=1;g.last.ai11.world16='wseason'+seed
 const row={mode,seed,days:[]};results.push(row)
 let active=Array.from({length:36},(_,i)=>i),bench=Array.from({length:12},(_,i)=>36+i)
 let supply=4400,treasury=2500000,blocked=0,sold=0,bought=0,removed=0,joined=0,returns=0,familiar=0,dropped=0,ok=0,repeated=0,attempts=0,swaps=0,price=0,high=0,low=1e9,maxBytes=0
 let picks=Array(24).fill(0),log=crypto.createHash('sha256'),draws=0
 const all=g.residents,initial=treasury+all.length*1200,old=new Set(active)
 for(let v of all){
  v.w.cash=1200;v.n=0;v.total=0;v.skills=new Set();v.friends=new Set()
  v.b.bag.spare={};v.b.lv[3]=10;v.last=-1
 }
 let start=performance.now(),cpu=process.cpuUsage(),maxRSS=0,maxHeap=0
 for(let day=1;day<=1095;day++){
  g.last.seconds=day*86400;g.age=day*144000
  if(day%30===0){
   let next=bench.shift(),leaver=active.shift();bench.push(leaver);active.push(next)
   if(old.has(next))returns++;else joined++
   old.add(next);removed++
  }
  // Shared model only. Neither actor snapshots nor this exchange touch saves or award XP.
  price=20+Math.round(Math.max(-10,Math.min(30,(4000-supply)/60)))
  high=Math.max(high,price);low=Math.min(low,price)
  for(let pos=0;pos<active.length;pos++){
   let idx=active[(pos+day)%active.length],v=all[idx],b=v.b,r=v.r11,p=all[active[(pos+day+1)%active.length]],salt=(idx*7919+day*65539+seed*41)>>>0
   r.danger=salt%7===1;r.excluded=[(day+idx+seed)%24];r.curriculum12=null
   let k=g.choose20(v,b.lv);assert(k>=0&&k<24&&!r.excluded.includes(k))
   if(r.danger)assert(![0,1,2,3,4,6,18].includes(k))
   if(k===v.last)repeated++;else if(v.last>=0)swaps++
   v.last=k;v.skills.add(k);picks[k]++;attempts++
   const producer=[8,10,14,21].includes(k),qty=producer?2:1
   const cost=GP?GP.checkedCost(price,qty,0):price*qty;assert.equal(Number(cost),price*qty)
   const fail=salt%17===4||(!producer&&(supply<qty||v.w.cash<100+Number(cost)))||(producer&&treasury<Number(cost))
   log.update(JSON.stringify([day,idx,k,fail,v.w.cash]))
   g.planner19.observe(r,fail?'blocked':'xp',k,g.last.seconds,'Varrock')
   if(enabled)L.action(r,b,fail?'blocked':'xp',k)
   if(fail)blocked++
   else {
    ok++;v.n++
    if(producer){v.w.cash+=Number(cost);treasury-=Number(cost);supply+=qty;sold+=qty}
    else {v.w.cash-=Number(cost);treasury+=Number(cost);supply-=qty;bought+=qty}
    // Synthetic successful activity counter only. Skill levels remain at their input values.
    if(enabled&&salt%8===0)L.route(r,k,'Route '+(salt%3),true)
   }
   if(salt%5===0){
    if(v.friends.has(p.r11.name))familiar++
    v.friends.add(p.r11.name)
    const kind=fail?'no-show':'attendance'
    if(enabled)L.contact(r,p.r11.name,kind)
    g.social19.meet(r,p.r11.name,g.last.seconds,'meet','Varrock')
   }
   assert(v.w.cash>=0&&supply>=0&&treasury>=0)
  }
  assert.equal(all.reduce((q,v)=>q+v.w.cash,treasury),initial)
  assert.equal(4400+sold-bought,supply)
  let mem=process.memoryUsage();maxRSS=Math.max(maxRSS,mem.rss);maxHeap=Math.max(maxHeap,mem.heapUsed)
  if(!days.includes(day))continue
  let state=JSON.stringify(g.last),accounts=all.map(v=>v.w.cash)
  if(GP)assert.equal(GP.aggregate([treasury,...accounts]),String(initial))
  let ties=0,history=0,goals=0,motives=new Set(),finished=0,minds=0
  for(let v of all){
   const x=v.r11.individual16
   if(!enabled){assert(!x);continue}
   if(!x)continue
   const m=x.mind,s=JSON.stringify(x);minds++;motives.add(m.weights.indexOf(Math.max(...m.weights)))
   g.LWMind.restore(m,m.world,m.id);maxBytes=Math.max(maxBytes,Buffer.byteLength(s));assert(maxBytes<=16384)
   assert(m.goals.length<=4&&x.ties.length<=16&&m.history.recent.length<=32&&m.history.milestones.length<=12)
   assert.equal(new Set(x.ties.map(e=>e.peer)).size,x.ties.length)
   ties+=x.ties.length;history+=m.history.recent.length+m.history.milestones.length
   goals+=m.goals.length;finished+=m.finished.length
  }
  assert.equal(faults.length,0);assert(!L||!L.stats.errors)
  let perf=process.cpuUsage(cpu),elapsed=performance.now()-start
  let value={day,open:active.length,removed,joined,returns,attempts,ok,blocked,picks:picks.slice(),distinct:picks.filter(Boolean).length,repeated,swaps,familiar,
    minFinishedActivities:Math.min(...active.map(i=>all[i].n)),distinctPersonSkills:all.reduce((n,v)=>n+v.skills.size,0),
    low,high,price,supply,sold,bought,treasury,total:initial,poorest:Math.min(...accounts),richest:Math.max(...accounts),
    minds,motives:motives.size,ties,history,goals,finishedRetained:finished,maxBytes,bytes:Buffer.byteLength(state),digest:hash(state),decisions:log.copy().digest('hex'),
    errors:faults.length+(L?.stats.errors||0),stats:L?{...L.stats}:null,peakRssMiB:maxRSS/1048576,peakHeapMiB:maxHeap/1048576,
    wallMS:elapsed,cpuMS:(perf.system+perf.user)/1000}
  if(['O','B'].includes(mode)){
   const a=results.find(u=>u.mode==='A'&&u.seed===seed).days.find(u=>u.day===day)
   for(let k of ['decisions','digest','attempts','blocked','price','treasury','picks'])assert.deepEqual(value[k],a[k],k)
  }
  row.days.push(value);save()
  assert(os.freemem()>4294967296&&maxRSS<640*1048576)
 }
 console.log(mode,seed,attempts,ok,blocked,historyCount(),maxBytes)
 function historyCount(){return row.days.at(-1).history}
}
for(const mode of ['A','B','O','C']){
 let create=run(mode)
 for(let seed of seeds)season(create,mode,seed)
}