'use strict';
const vm=require('node:vm');
module.exports=function(h){
 const {api,assert:A,pass,guard,plan,digest}=h,seeds=plan.seeds;
 vm.runInContext(h.read('tools/qualification.js'),api,{filename:'qualification.js',timeout:5000});
 const q=api.LWQualification;q.configure(plan);
 const model=(seed,policy,n,dev)=>{guard();const result=q.identify(seed,policy,n,dev);return {seed,policy,...result,...h.wilson(result.good,n)}};
 const training=['uniform','random'].map(policy=>({policy,matched:seeds.reduce((s,seed)=>s+model(seed,policy,100,true).good,0),n:300}));
 h.control=training[0].matched>=training[1].matched?'uniform':'random';
 const scores={};
 for(const policy of plan.policies){
  const rows=seeds.map((seed,i)=>model(seed,policy,[334,333,333][i],false));
  const total=rows.reduce((a,b)=>a+b.good,0);scores[policy]={overall:h.wilson(total,1000),rows};
 }
 A(scores.personal.overall.rate>=plan.thresholds.recognition);
 for(const k of ['uniform','random'])A(scores.personal.overall.rate-scores[k].overall.rate>=plan.thresholds.improvement);
 pass('P7.02',{family:plan.validation[0],training,selected:h.control,scores,rule:plan.comparison,opportunitiesPerSession:18});
 const long=[];
 for(const seed of seeds){
  q.longStart(seed);let data;
  for(let j=1;j<=1095;j+=18){data=q.days(j,Math.min(1095,j+17),plan.days);guard();}
  const effective=v=>v.reduce((a,b)=>a+b,0)**2/v.reduce((a,b)=>a+b*b,0);
  const rows=Object.values(data);
  for(const item of rows){
   item.activity=effective(item.actions);item.place=effective(item.locations);
   A.equal(item.options.reduce((a,b)=>a+b),item.normal*5);A.equal(item.actions.reduce((a,b)=>a+b),item.normal);
   A(item.activity>=rows[0].activity*.8&&item.place>=rows[0].place*.8);
  }
  long.push({seed,rows});
 }
 pass('P7.03',{family:plan.validation[1],long,roster:96,design:'One sampled daily opportunity per present resident, 17-day absence rotation, scheduled replacement every 180 days. Scarcity excluded from ordinary shares. Each interval ends at horizon.'});
 require('./recovery.cjs')(h);
 require('./ablation.cjs')(h);
 const tiers=plan.tiers.flatMap(n=>seeds.flatMap(seed=>plan.conditions.map(mode=>({n,seed,mode}))));
 const target=plan.workloads.decisions,base=Math.floor(target/tiers.length),runs=[],output=[],summary={};
 let peak=0;
 for(const [index,x] of tiers.entries()){
  const count=base+Number(index<target%tiers.length),batch=plan.limits.batch;
  h.context={...x,count};guard();
  const then=performance.now(),cpu=process.cpuUsage();
  q.reset(plan,x.n,x.seed,x.mode,count);
  let done=0,maxPending=0,rss=process.memoryUsage.rss(),drain;
  while(done<count){
   const pending=Math.min(batch,count-done);maxPending=Math.max(maxPending,pending);
   if(done+pending===count)drain=performance.now();
   q.batch(pending);done+=pending;guard();rss=Math.max(rss,process.memoryUsage.rss());
  }
  const res=q.finish(),stop=performance.now(),seconds=(stop-then)/1000,drainSeconds=(stop-drain)/1000;
  const use=process.cpuUsage(cpu);peak=Math.max(peak,rss);
  A(seconds<=plan.limits.tierSeconds&&drainSeconds<=plan.limits.drainSeconds&&rss<=plan.limits.processMiB*1048576);
  runs.push({...x,decisions:count,seconds,cpuSeconds:(use.user+use.system)/1e6,peakRSS:rss,maxPending,pendingAtEnd:count-done,drainSeconds,throughput:count/seconds});
  output.push({...x,outcomes:res});
  const totals=summary[x.seed]||={};for(const [key,value] of Object.entries(res))if(typeof value==='number'&&!['fraction','waitMax'].includes(key))totals[key]=(totals[key]||0)+value;
  if((index+1)%9===0){console.log('  tier',x.n,'complete',index+1,'of',tiers.length);h.files.write('tier-progress.json',{build:h.build,runs,output});}
 }
 const n=Object.values(summary).reduce((a,b)=>a+b.n,0),ranked=Object.values(summary).reduce((a,b)=>a+b.ranked,0);A.equal(n,target);
 pass('P7.01',{family:plan.validation[2],n,discretionary:h.wilson(ranked,n),summary,output,modeOrder:['ordinary','forced resupply','danger','wait','opt-out','commitment','busy','interruption or denial','failure','reserve']});
 pass('P7.05',{runs,peakRSS:peak,limits:plan.limits,rows:runs.length,total:n,design:'Single sequential worker. Pending work counts the current synchronous batch. Drain is the last batch. Open waits are bounded future events. No real players or server ticks.'});
};
