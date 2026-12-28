'use strict'
const assess=require('../tools/assess.cjs')
module.exports=function(h){
 const {api,pass,assert,files,run,actor,event,rules,guard}=h
 require('../tools/parity.cjs')(h)
 const {population,seeds,maxQueue,maxTierSeconds}=rules.sampling
 const V=api.LWVoice,machine=cfg=>api.LWChat.create(cfg)
 const round=x=>Math.round(x*1000)/1000
 const pub=(id,to,text='fishing lvl?',more={})=>event('q'+id,text,{to,thread:'t'+id,sender:'p'+id,...more})
 const results=(h.resume('tiers')||{}).completed||[]
 for(const load of population)for(const seed of seeds){
  if(results.some(x=>x.load===load&&x.seed===seed))continue
  guard();if(global.gc)global.gc()
  const begin=performance.now(),start=process.cpuUsage()
  const pop=Array.from({length:load},(_,i)=>actor(api,'r'+i,{levels:{fishing:2+(i*seed%90),cooking:45}},{profile:V.create('r'+i,seed)}))
  let observed=0,high=0,peak=0,expired=0,dropped=0,delivered=0,processed=0,reloads=0,stale=0,unaccounted=0
  const profileSize=Math.max(...pop.map(r=>JSON.stringify(r.profile).length))
  const meters={}
  for(const [day,profile] of [[1,'idle'],[2,'ordinary'],[30,'gathering'],[90,'crowded'],[365,'burst']]){
   const lat=[],m=machine({seed,maxQueue}),before=performance.now()
   let drain=0,lineCount=0
   const step=(group,at,incoming)=>{
    const start=performance.now()
    const r=run(m,group,day*86400+at,incoming)
    if(incoming.length)lat.push((performance.now()-start)*1000/incoming.length)
    for(const l of r.delivered){
     const actor=group.find(v=>v.id===l.speaker)
     if(!actor||!l.text.includes(String(actor.facts.levels.fishing))||l.recipient!=='p'+l.eventId.slice(1))stale++
     lineCount++
    }
    return r
   }
   for(let i=0;i<load;i+=32){
    const group=pop.slice(i,i+32),offset=i*32
    const active=profile==='idle'?[]:profile==='ordinary'?group.slice(0,2):profile==='gathering'?group.slice(0,9):group
    const requests=active.map((r,j)=>pub(i+j,r.id))
    if(profile==='burst'&&i===0)for(let j=0;j<70;j++)requests.push(pub(load+j,group[j%group.length].id))
    step(group,offset,requests);processed+=requests.length
    const late=profile==='burst'&&i===32
    const receipt=step(group,offset+(late?26:20),[])
    if(requests.length)drain=Math.max(drain,late?26:20)
    assert(!receipt.pending)
    if(profile==='crowded')observed+=group.length
    if(i%256===0){guard();high=Math.max(high,process.memoryUsage().rss)}
   }
   const stats=m.stats(),size=m.sizes()
   assert.equal(size.pending,0);assert(size.threads<=256&&size.speakers<=512&&size.seen<=2048)
   assert(stats.peak<=maxQueue)
   unaccounted+=Math.abs(stats.events-stats.drafts-(stats.causes.capacity||0))+Math.abs(stats.drafts-stats.dropped-stats.delivered)
   expired+=stats.causes.expired||0;dropped+=(stats.causes.capacity||0)+stats.dropped
   peak=Math.max(peak,stats.peak);assert.equal(lineCount,stats.delivered);delivered+=lineCount
   const duration=performance.now()-before
   lat.sort((x,y)=>x-y)
   const pct=q=>lat.length?round(lat[Math.ceil(q*lat.length)-1]):null
   meters[profile]={...stats,normalizedRequestMicroseconds:{p50:pct(.5),p95:pct(.95),p99:pct(.99)},drainedByVirtualSeconds:drain,elapsedMs:round(duration),eventsPerSecond:round(stats.events*1000/duration),retained:size}
   // Recreate the room scheduler and restore a rotating sample of identities.
   for(let i=seed%9;i<pop.length;i+=9){
    const p=pop[i];p.profile=V.restore(JSON.stringify(p.profile),p.id,seed)
    assert.equal(p.profile.id,p.id);reloads++
   }
  }
  const ms=performance.now()-begin,cpu=process.cpuUsage(start)
  const row={load,seed,observed,processed,delivered,dropped,stale,expired,unaccounted,peak,reloads,profileBytes:profileSize,elapsedMs:round(ms),processCpuMs:round((cpu.user+cpu.system)/1000),sampledPeakRssMiB:round(high/1048576),retainedHeapMiB:round(process.memoryUsage().heapUsed/1048576),meters}
  assert.equal(observed,load);assert.equal(unaccounted+stale,0);assert(expired>0&&processed===delivered+dropped&&peak===maxQueue)
  assert(ms<maxTierSeconds*1000&&profileSize<8192)
  results.push(row);h.checkpoint('tiers',{completed:results})
  console.log('Synthetic population',load,'seed',seed,'requests',processed,'ms',Math.round(ms))
 }
 assert.equal(results.length,population.length*seeds.length)
 const total=k=>results.reduce((s,r)=>s+r[k],0)
 const max=k=>Math.max(...results.map(r=>r[k]))
 files.write('population.json',results)
 pass('P7.02',{population,seeds,profilesExercised:total('observed'),requests:total('processed'),delivered:total('delivered'),dropped:total('dropped'),unaccounted:total('unaccounted'),detail:'population.json'})
 pass('P7.03',{workloads:Object.keys(results[0].meters),maxQueue:max('peak'),expired:total('expired'),stale:total('stale'),pendingAfterDrain:0,drainInspectionSeconds:[20,26],latency:'per request, measured as incoming batch duration divided by count'})
 const ro=Array.from({length:16},(_,i)=>actor(api,'r'+i))
 let missed=0,preempt=0,violations=0,direct=0
 for(let round=0;round<100;round++){
  let m=machine({seed:round,maxQueue:8})
  const background=Array.from({length:25},(_,i)=>pub(i,'r'+(i%16),'hello',{fromBot:true,depth:1}))
  const requests=ro.slice(0,6).map((r,i)=>pub(i+50,r.id))
  run(m,ro,0,background);run(m,ro,.01,requests)
  run(m,ro,.02,[{...requests[0],id:'cancel',type:'cancel'}])
  ro[1].muted=true
  const sent=run(m,ro,20).delivered
  for(const x of requests.slice(2)){direct++;if(!sent.some(l=>l.eventId===x.id&&l.text.includes('73')))missed++}
  violations+=sent.filter(l=>l.eventId==='q50'||l.speaker==='r1').length
  ro[1].muted=false;preempt+=m.stats().causes.preempted||0
 }
 assert(preempt>0&&missed===0&&violations===0)
 pass('P7.04',{direct,missed,preempt,violations})
 pass('P7.05',{runs:results.length,days:[1,2,30,90,365],restored:total('reloads'),maxProfileBytes:max('profileBytes'),maxTierMs:max('elapsedMs'),sampledPeakRssMiB:max('sampledPeakRssMiB'),limits:rules.sampling,method:'Sequential five-day samples with fresh schedulers, not live server measurements'})
 const profiles=Array.from({length:16},(_,i)=>{
  const r=actor(api,'a'+i)
  for(let d=1;d<=15;d++)V.learn(r.profile,{session:d,channel:'public',now:d*86400,token:'hey',friend:true})
  return r
 })
 function bench(config){
  const stats=[],start=performance.now()
  for(let i=0;i<240;i++){
   const a=profiles[i%16],q=['hi','fishing lvl?','what are you training?','hello','wanna cw?'][i%5]
   const m=machine({...config,seed:i*3719+103})
   const near=[a,profiles[(i+1)%16],profiles[(i+2)%16]]
   const e=pub(i,undefined,q)
   run(m,near,16*86400,[e]);stats.push(run(m,near,16*86400+20).delivered.map(l=>l.text))
  }
  return {stats,ms:round(performance.now()-start)}
 }
 const control=bench({}),ablation={}
 for(const flag of ['ranking','personal','learning','restraint']){
  const r=bench({[flag]:false}),diff=r.stats.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(control.stats[i])).length
  ablation[flag]={changes:diff,lines:r.stats.flat().length,ms:r.ms,review:diff?'needs preference review':'no measured change, inspect'}
 }
 assert(ablation.restraint.changes>0&&ablation.personal.changes>0&&ablation.learning.changes>0)
 pass('P7.06',{scenarios:control.stats.length,baseMs:control.ms,lines:control.stats.flat().length,ablation})
 const trace=[]
 for(let i=0;i<12;i++){
  const p=actor(api,'mira',{price:1260,quoteValid:true,quoteTopic:'whip',quoteExpires:300}),m=machine({seed:i})
  const e=pub(i,'mira',i===0?'whip price?':'fishing lvl?')
  run(m,[p],0,[e]);trace.push({event:e.id,recipient:e.sender,required:true,price:i===0?1260:undefined,lines:run(m,[p],20).delivered})
 }
 assert.deepEqual(assess(trace).errors,{})
 const mutate=JSON.parse(JSON.stringify(trace))
 mutate[0].lines[0].text='1261 gp';mutate[1].lines[0].recipient='intruder';mutate[2].lines.push(mutate[2].lines[0]);mutate[3].cancelled=true
 mutate[4].lines=[];mutate[5].lines[0].frame=mutate[6].lines[0].frame
 const faults=assess(mutate)
 for(const k of ['price','recipient','duplicate','stale','missing'])assert(faults.errors[k]>0,k)
 const loop=assess(trace.map((t,i)=>({...t,price:undefined,lines:t.lines.map(l=>({...l,meaning:'same',frame:'synonym'+i}))})))
 const silent=assess(trace.map(t=>({...t,lines:[]})))
 assert(faults.frames>0&&loop.redundant>=11&&silent.answered===0&&silent.errors.missing===12)
 pass('P7.07',{faults,synonymLoop:loop,alwaysSilent:silent})
}
