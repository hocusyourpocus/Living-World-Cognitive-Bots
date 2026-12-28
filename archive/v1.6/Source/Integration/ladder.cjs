'use strict'
const fs=require('node:fs'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex'),assert=require('node:assert/strict'),os=require('node:os')
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)
const personal=process.argv[3]==='personal',mode=process.argv[2];assert(['A','B','C','O'].includes(mode))
const script=sha(fs.readFileSync((mode==='C'?'':mode+'/')+'Autonomy11.js'))
const make=require('./host.cjs')(mode)
function percent(arr,q){if(!arr.length)return null;return arr.slice().sort((a,b)=>a-b)[Math.floor((arr.length-1)*q)]}
const mb=n=>Math.round(n/1048576*10)/10
function bench(n){
 if(os.freemem()<2**32)throw Error('reserve floor')
 global.gc();let start=performance.now(),before=process.cpuUsage()
 const x=make(n,8),{g,advance,people,bots,add,calls}=x
 const startup=performance.now()-start
 g.last.settings.chat=1
 const raw=new Map(),latency=[],cost=[],drain=[],counts={},words=new Set()
 let heap=0,rss=0,max=0,seq=0,j=0,processed=0,last=-100
 function trim(){let m=process.memoryUsage();heap=Math.max(m.heapUsed,heap);rss=Math.max(m.rss,rss)}
 function step(ticks){
  for(let i=0;i<ticks;i++){
   const t0=performance.now();advance(1);cost.push(performance.now()-t0)
   if(!(g.age%10))trim()
   max=Math.max(max,g.mailbox21.length+(g.reply?1:0))
   while(processed<calls.length){
    let q=calls[processed++],o=raw.get(q.to+'|'+q.raw)
    assert(o&&o.b.name===q.from,JSON.stringify(q))
    assert(q.t-last>=6&&q.t-o.at>=2&&q.t-o.at<=90,q.t-o.at);last=q.t
    assert(q.text.length>0&&q.text.length<=78)
    if(mode==='C')assert(g.lw15Fits(q.text,q.from),q.text)
    raw.delete(q.to+'|'+q.raw);latency.push(q.t-o.at)
    words.add(q.text);counts[q.to]=(counts[q.to]||0)+1
   }
  }
 }
 function emit(player,text){
  const p=people[player],b=bots[(seq*83+17)%n],line=b.name+', '+text;seq++
  raw.set(p.name+'|'+line.toLowerCase(),{b,at:g.age})
  add(p,line)
 }
 // Fixed warmup / 72 ordinary questions / three deliberate bursts of 24
 // arrivals across eight senders. Same offered traffic for all three modes.
 step(48);const opened=performance.now(),init=process.cpuUsage()
 for(;j<72;j++){
  emit(j%8,personal?['what motivates you?','any big plans?','how are things going?','who do you trust?','fav color?','what have you learned?','any setbacks?','what did you buy last?','prefer groups?'][j%9]:['what is your goal?','hi','what are you training?','how close are you?','mining lvl?','u there?','where r u?','thanks','cya'][j%9]);step(14)
 }
 const ordinary=calls.length
 for(let k=0;k<3;k++){
  let prev=calls.length,t=0
  for(let i=0;i<24;i++)emit(i%8,'goal?')
  do{step(2);t+=2}while((g.reply||g.mailbox21.length||!g.queue.isEmpty())&&t<=104)
  assert(!g.reply&&!g.mailbox21.length&&g.queue.isEmpty());drain.push({ticks:t,delivered:calls.length-prev});step(16)
 }
 const time=performance.now()-opened,cpu=process.cpuUsage(init),used=(cpu.system+cpu.user)/1000
 const totalCPU=process.cpuUsage(before)
 trim();const state=JSON.stringify(g.last),wire=JSON.stringify(x.calls)
 const out={mode,personal,script,n,registered:bots.length,ticks:cost.length,offered:seq,ordinary,answered:calls.length,uniqueLines:words.size,byPlayer:counts,
  unanswered:raw.size,expired:g.speech21.expired,overflow:g.speech21.overflow,peakPending:max,drain,backlogEnd:g.mailbox21.length+(g.reply?1:0),errors:x.faults.length,meetings:g.brainStats20.meetings,hostSocialExchanges:g.brainStats20.conversations,
  virtualResponseTicks:{p50:percent(latency,.5),p95:percent(latency,.95),max:Math.max(...latency)},acceleratedMsPerTick:{p50:percent(cost,.5),p95:percent(cost,.95),p99:percent(cost,.99),max:Math.max(...cost)},
  initMs:startup,trafficWallMs:time,trafficCpuMs:used,trafficCpuPctOfOneCore:100*used/time,processWallMs:performance.now()-start,processCpuMs:(totalCPU.user+totalCPU.system)/1000,peakHeapMiB:mb(heap),peakRssMiB:mb(rss),stateBytes:Buffer.byteLength(state),state:sha(state),transcript:sha(wire)}
 assert.equal(x.faults.length,0);assert.equal(out.backlogEnd,0);assert.equal(out.registered,n);assert(max<=13)
 assert.equal(out.answered+raw.size,seq)
 if(mode==='B'||mode==='O'){
  const a=JSON.parse(fs.readFileSync('ladder-A.json')).find(q=>q.n===n)
  for(const key of ['state','transcript','answered','unanswered','overflow','expired','meetings','hostSocialExchanges'])assert.equal(out[key],a[key],n+' '+key)
 }
 if(mode==='C')assert(personal?ordinary===64:ordinary>=70,'ordinary '+ordinary)
 return out
}
const results=[]
for(let n of [500,750,1000,1250,1500,1800,2000]){
 let row=bench(n);assert(row.peakRssMiB<640);results.push(row);fs.writeFileSync('ladder-'+mode+(personal?'-personal':'')+'.json',JSON.stringify(results,null,2));console.log(mode,n,row.ordinary,row.answered,row.overflow,row.expired,row.peakHeapMiB,row.trafficWallMs)
}