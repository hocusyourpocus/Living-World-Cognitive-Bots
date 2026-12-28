/* Runs inside the same no-I/O realm as the model. Driver supplies bounded chunks. */
var LWQualification = (function(M){
 'use strict';
 var plan,actors,counts,scene,steps,seed,tier,condition,cfg={trace:false},choices,expected,report;
 function check(v,msg){if(!v)throw Error(msg);}
 function option(id,m,more){
  return Object.assign({id,motive:m,utility:0,allowed:true,access:true,safe:true,routeOpen:true,duration:15,cost:0,food:0,ammo:0},more);
 }
 function reset(spec,n,k,c,quota){
  plan=spec;tier=n;seed=k;condition=c;expected=quota;steps=0;actors=[];
  counts={n:0,ranked:0,committed:0,forced:0,survival:0,retry:0,blocked:0,optOut:0,one:0,switched:0,repeated:0,deaths:0,progress:0,recovered:0,denied:0,waitMax:0,actions:{},modes:Array(10).fill(0)};
  scene=Object.assign({},plan.start,{world:'harbour',sessionEnd:86400,options:[]});
  choices=[option('net',1,{repeat:true,goal:'skill'}),option('offer',2,{cost:90,goal:'trade'}),option('team',3,{group:true,slot:true,consent:true,organized:true}),option('resupply',7,{retreat:true})];
  for(let j=0;j<n;j++){
   const r=M.create('harbour','guest'+j,seed);
   M.assign(r,{id:j%2?'skill':'trade',target:'rank',type:j%2?'skill':'wealth',amount:1000,done:0});
   M.assign(r,{id:j%2?'trade':'skill',target:'rank2',type:j%2?'wealth':'skill',amount:1000,done:0});
   actors.push({r,prev:null,wait:false});
  }
 }
 function batch(num){
  const stop=steps+num;
  for(;steps<stop;steps++){
   const i=steps%tier,b=actors[i],r=b.r,revision=1+Math.floor(steps/tier),mode=(i+revision*3+seed)%10,s=scene;
   s.id=r.id;s.tick=revision*35;s.revision=revision;s.options=choices;
   M.advance(r,s.tick);
   s.current=b.prev;s.danger=mode===2||condition==='interrupted'&&mode===7;
   s.optOut=mode===4;s.commitUntil=mode===5?s.tick+20:0;
   s.safeBoundary=mode!==6||!b.prev;s.available=mode===9?5000:23000;
   choices[0].crowded=(condition==='crowded'&&i%4!==0)||mode===1;
   choices[1].access=mode!==1;choices[2].slot=mode!==1&&mode!==3;choices[3].allowed=mode!==3&&!(!s.danger&&mode===0);
   choices[0].allowed=choices[1].allowed=mode!==3;
   if(mode===8)M.feel(r,{world:r.world,owner:r.id,seq:revision,id:'m'+revision,verified:true,tick:s.tick,kind:'failure'});
   if(mode===9)M.observe(r,{world:r.world,owner:r.id,seq:revision,id:'o'+revision,verified:true,tick:s.tick,source:'self',key:'net',field:'yield',value:i%2?.2:-.8});
   const p=M.rank(r,s,cfg);
   check(p,'invalid snapshot');counts.n++;counts.modes[mode]++;counts[p.reason]++;
   counts.blocked+=choices.length-p.legal;if(s.optOut)counts.optOut++;if(p.legal===1)counts.one++;
   if(!p.action){
    check(p.legal===0&&p.retryAt>s.tick&&p.retryAt<=s.tick+30,'unbounded retry');
    counts.waitMax=Math.max(counts.waitMax,p.retryAt-s.tick);b.wait=true;b.prev=null;
   }else{
    const o=choices.find(o=>o.id===p.action);
    check(o&&o.allowed&&o.access&&!o.crowded&&o.safe&&(!o.group||o.slot&&o.consent&&!s.optOut)&&o.cost<=s.available-s.reserve&&(!s.danger||o.retreat),'ineligible plan');
    counts.actions[p.action]=(counts.actions[p.action]||0)+1;
    if(b.wait){b.wait=false;counts.recovered++;}
    if(b.prev===p.action)counts.repeated++;else if(b.prev)counts.switched++;
    if(mode===7&&!s.danger)counts.denied++;
    else if(r.goals[0].id===o.goal){
     check(M.receipt(r,{world:r.world,owner:r.id,id:'a'+revision,seq:revision,tick:s.tick,verified:true,action:'progress',goal:o.goal,target:'rank',total:r.goals[0].done+1}),'bad result');
     counts.progress++;
    }
    b.prev=p.action;
   }
  }
 }
 function finish(){
  check(counts.n===expected&&counts.n===counts.ranked+counts.committed+counts.forced+counts.survival+counts.retry,'missing outcomes');
  check(counts.n===counts.retry+Object.values(counts.actions).reduce((a,b)=>a+b,0),'totals');
  check(counts.progress>0&&counts.ranked>0&&counts.retry>0,'missing exercise');
  counts.openWait=actors.filter(b=>b.wait).length;counts.fraction=counts.ranked/counts.n;actors=null;
  return counts;
 }
 // No names, IDs, voice, equipment or coordinates enter the distance score.
 function identify(seed,policy,n,dev){
  let good=0,hist=[0,0,0,0,0],bySet={},exemplar;
  const locations=4,trips=18,dimension=12+locations+3;
  // Equal, nonzero time costs let the identical-preference planner seek
  // useful short trips while the random control ignores that tradeoff.
  const routes=Array.from({length:12},(_,i)=>option('choice'+i,i,{group:i===3||i===9||i===10,slot:true,consent:true,route:'r'+i%locations,duration:10+(i%5)*7,utility:-(i%5)}));
  const scene=Object.assign({},plan.start,{world:dev?'drill':'atoll'});
  const cfg={trace:false,policy};
  for(let i=0;i<n;i+=5){
   const people=Array.from({length:5},(_,k)=>M.create(scene.world,'r'+(i+k),seed));
   const subset=Math.floor(i/5)%3;
   function measure(person,session){
    const out=Array(dimension).fill(0);scene.id=person.id;let last=null;
    for(let t=0;t<trips;t++){
     scene.revision=1+t+session*100;scene.tick=30*scene.revision;
     // Rotate legal opportunity sets independently of the person and policy.
     const offset=(t*5+session*7+subset*3)%12;scene.options=[];
     for(let j=0;j<5+subset;j++)scene.options.push(routes[(offset+j*5)%12]);
     const p=M.rank(person,scene,cfg);
     const choice=routes[Number(p.action.slice(6))];
     out[choice.motive]++;out[12+choice.motive%locations]++;
     out[16]+=choice.duration/38;out[17]+=+(last!==null&&last!==p.action);out[18]+=+choice.group;last=p.action;
    }
    return out.map(x=>x/trips);
   }
   const order=[0,1,2,3,4];
   for(let j=4;j>0;j--){const k=Math.floor(M.draw(seed,i+j,2711)*(j+1));[order[k],order[j]]=[order[j],order[k]];}
   const earlier=order.map(k=>measure(people[k],0));
   for(let k=0;k<Math.min(5,n-i);k++){
    const later=measure(people[k],1),ds=earlier.map(v=>v.reduce((d,x,j)=>d+(x-later[j])**2,0));
    const picked=ds.indexOf(Math.min(...ds)),right=order[picked]===k;
    const a=bySet[5+subset]||={n:0,k:0};a.n++;a.k+=+right;
    hist[picked]++;good+=+right;
    if(!exemplar)exemplar={earlier,later,ds,picked,correct:order.indexOf(k)};
   }
  }
  return {good,n,hist,bySet,exemplar};
 }
 function longStart(k){
  seed=k;actors=[];scene=Object.assign({},plan.start,{world:'estuary'});
  report={};counts=null;
  for(let j=0;j<96;j++)actors.push(M.create('estuary','p'+j,seed));
  choices=Array.from({length:12},(_,m)=>option('act'+m,m,{route:'bank'+m%6,novel:m===5,group:m===3,slot:true,consent:true}));
 }
 function days(begin,end,days){
  for(let d=begin;d<=end;d++){
   const horizon=days.find(t=>t>=d);if(!counts||counts.horizon!==horizon){
    counts=report[horizon]={horizon,from:d,normal:0,scarce:0,options:Array(12).fill(0),actions:Array(12).fill(0),locations:Array(6).fill(0),retired:0,returns:0,knowledgeHigh:0};
   }
   for(let j=0;j<actors.length;j++){
    if(d%180===0&&j===d/180){actors[j]=M.create('estuary','next'+d,seed);counts.retired++;}
    const r=actors[j],tick=d*86400+j,s=scene;
    if((d+j)%17===0)continue;
    if((d+j)%17===1&&d>1)counts.returns++;
    M.advance(r,tick);s.id=r.id;s.sessionEnd=tick+3600;s.tick=tick;s.revision=d;s.options=[];
    const special=d%23===0;
    for(let z=0;z<(special?1:5);z++){const index=(d+j*7+z*5)%12;s.options.push(choices[index]);if(!special)counts.options[index]++;}
    const p=M.rank(r,s,cfg),m=Number(p.action.slice(3));
    check(s.options.includes(choices[m]),'illegal long-run');
    if(special){counts.scarce++;check(p.reason==='forced','artificial variety');continue;}
    counts.normal++;counts.actions[m]++;counts.locations[m%6]++;
    M.rehearse(r,{world:r.world,owner:r.id,seq:d,id:'b'+d,verified:true,tick,key:'bank'+m%6,field:'route',ok:d%11!==0});
    M.observe(r,{world:r.world,owner:r.id,seq:d,id:'k'+d,verified:true,tick,source:'self',key:p.action,field:'income',value:d%5===0?-.3:.3});
    counts.knowledgeHigh=Math.max(counts.knowledgeHigh,r.knowledge.length);
   }
  }
  return report;
 }
 return {configure(spec){plan=spec;},reset,batch,finish,identify,longStart,days};
})(LWMind);
