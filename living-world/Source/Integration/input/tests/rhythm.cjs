'use strict';
const {option,snap,evt}=require('../tools/scenes.cjs');
module.exports=function(h){
 const {api,assert:A,pass,guard,plan,digest}=h,M=api.LWMind,seeds=plan.seeds;
 const kinds=['failure','failure','failure','danger','success','rare','company','repeat','death','quiet'];
 const ranges=seeds.map(seed=>({seed,n:0,min:Array(10).fill(0),max:Array(10).fill(0),r:M.create('w','active',seed)}));
 for(let i=0;i<plan.workloads.moods;i++){
  if(!(i%2048))guard();const row=ranges[i%3],r=row.r,kind=kinds[Math.floor(M.draw(r.stream,row.n,323)*kinds.length)];
  const delta=kind==='quiet'?120:1;A(M.feel(r,evt(r,++row.n,{tick:r.now+delta,kind})));
  for(let j=0;j<10;j++){
   const v=r.mood[j];if(!Number.isFinite(v)||Math.abs(v)>100)throw Error('state out of range');
   row.min[j]=Math.min(row.min[j],v);row.max[j]=Math.max(row.max[j],v);
  }
 }
 for(const row of ranges){
  const r=row.r,now=r.now;row.recovery=[0,15,45,100,120].map(t=>{M.advance(r,now+t);return [t,r.mood.slice()]});
  A(r.mood.every(x=>x===0));delete row.r;
 }
 pass('P3.01',{ranges,dimensions:M.dimensions});
 const curves=[];
 for(const seed of seeds){
  const immediate=h.paired(),late=h.paired();
  for(let i=0;i<1000;i++){
   const r=M.create('w','p'+i,seed),s=snap(r,[option('same',1,{repeat:true}),option('switch')],{current:'same',tick:5,revision:i});
   const before=M.rank(r,s).action==='switch';
   for(let j=1;j<=5;j++)M.feel(r,evt(r,j,{kind:'failure'}));
   immediate.add(before,M.rank(r,s).action==='switch');M.advance(r,125);
   late.add(before,M.rank(r,{...s,tick:125}).action==='switch');
  }
  A(immediate.report().delta>=.15&&Math.abs(late.report().delta)<.05);
  curves.push({seed,immediate:immediate.report(),recovered:late.report()});
 }
 pass('P3.02',{curves,seconds:120});
 const r=M.create('w','m',19),e=evt(r,1,{kind:'death'}),hint=M.feel(r,e),hash=digest(r);
 hint.tone=-999;A.equal(M.feel(r,e),null);const copy=M.restore(r,'w','m');A.equal(M.feel(copy,e),null);A.equal(digest(copy),hash);
 const achievement=evt(copy,2,{kind:'rare'}),second=M.feel(copy,achievement);A.equal(M.feel(copy,achievement),null);
 pass('P3.03',{effectId:hint.id,hash,reloaded:digest(r),second,duplicateEffects:0});
 const retreat=M.rank(copy,snap(copy,[option('risk',1,{utility:90}),option('closed',1,{safe:false}),option('shelter',2,{retreat:true})],{hp:5}));
 const depleted=M.rank(copy,snap(copy,[option('empty',1,{retreat:true,cost:1}),option('shelter',2,{retreat:true})],{hp:5,food:0,ammo:0,available:0}));
 A.equal(depleted.action,'shelter');A.equal(depleted.legal,1);
 A.equal(retreat.action,'shelter');A.equal(retreat.reason,'survival');pass('P3.04',{retreat,depleted});
 const habits=[],paths=['north','east','west'];
 for(const seed of seeds)for(let i=0;i<10;i++){
  const b=M.create('w','h'+i,seed),fav=paths[i%3],positions=[0,0,0];let wins=0;
  for(let j=1;j<=7;j++){M.rehearse(b,evt(b,j*2-1,{field:'bank',key:fav,ok:true}));M.rehearse(b,evt(b,j*2,{field:'route',key:fav,ok:true}));}
  for(let j=0;j<30;j++){
   const opts=paths.map((p,k)=>option(paths[(j+k)%3])),p=M.rank(b,snap(b,opts,{revision:j}));
   A.equal(p.legal,3);if(p.action===fav){wins++;positions[opts.findIndex(x=>x.id===fav)]++;}
  }
  A(wins>=18);habits.push({seed,id:b.id,fav,positions,repeat:h.wilson(wins,30)});
 }
 pass('P3.05',{habits});
 const b=M.create('w','walk',19);for(let i=1;i<=8;i++)M.rehearse(b,evt(b,i,{field:'route',key:'usual',ok:true}));
 const go=(extra={},clock=b.now)=>M.rank(b,snap(b,[option('usual',1,extra),option('alternative')],{tick:clock}));
 const timeline=[go(),go({routeOpen:false}),go({crowded:true}),go({food:8})];
 M.rehearse(b,evt(b,9,{field:'route',key:'usual',ok:false}));timeline.push(go(),go({},53),go({},54));
 A.deepEqual(timeline.map(x=>x.action),['usual','alternative','alternative','alternative','alternative','alternative','usual']);
 pass('P3.06',{timeline});
 const limits=[];
 for(let i=0;i<90;i++){
  const x=M.create('w','limit'+i,seeds[i%3]),s=snap(x,[option('batch'),option('invite',3,{group:true,consent:true,slot:true})],{tick:7195});
  const a=M.rank(x,s),boundary=M.session(x,s,3);A.equal(boundary,'finish');A.equal(a.action,null);A.equal(a.retryAt,s.sessionEnd);A.equal(M.rank(x,{...s,tick:s.sessionEnd}),null);
  A.equal(M.schedule(x,0,1800,3),M.schedule(x,0,1800,3));limits.push({id:x.id,stop:x.stop,boundary,retry:a.retryAt});
 }
 pass('P3.07',{limits});
 const hist=[];
 for(const seed of seeds)for(const [win,kind] of ['ordinary','high-interest','recovery'].entries()){
  const control=Array(30).fill(0),starts=Array(30).fill(0),states=new Set();
  for(let i=0;i<1500;i++){
   const b=M.create('w','player'+i,seed);
   const minute=()=>Math.floor(M.schedule(b,0,1800,win)/60);
   control[minute()]++;
   for(let j=1;j<=1+i%4;j++)M.feel(b,evt(b,j,{kind:['repeat','rare','failure'][win]}));
   M.advance(b,b.now+i%51);states.add(digest(b.mood));starts[minute()]++;
  }
  A(states.size>10);A(starts.every((v,i)=>v<=3*control[i]));A(Math.max(...starts)<150);
  hist.push({seed,kind,starts,control,moodStates:states.size,window:'host-assigned 30 minutes, no session creation'});
 }
 pass('P3.08',{hist});
};
