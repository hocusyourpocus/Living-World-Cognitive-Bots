'use strict';
const {option,snap,evt}=require('../tools/scenes.cjs');
module.exports=function(h){
 const {api,assert:A,pass,guard,plan,digest}=h,M=api.LWMind,seeds=plan.seeds;
 const streams=seeds.map(seed=>({seed,n:0,ok:0,denied:{unknown:0,stale:0,duplicate:0,topic:0},fields:{},r:M.create('w','local',seed)}));
 for(let i=0;i<plan.workloads.observations;i++){
  if(!(i%2048))guard();const x=streams[i%3],r=x.r,n=++x.n,field=M.fields[n%9];
  const e=evt(r,n,{field,key:'spot'+n%13,value:n%2?.8:-.4,source:'self'});
  const bad=[null,'unknown','stale','duplicate','topic'][(n-1)%100];
  if(bad){
   if(bad==='unknown')e.source='global';
   if(bad==='stale')e.tick=0;
   if(bad==='duplicate')e.seq=r.learnSeq;
   if(bad==='topic')e.field='excluded';
   const prev=r.knowledge[0],seq=r.learnSeq,now=r.now;A(!M.observe(r,e));A.equal(prev,r.knowledge[0]);A.equal(seq,r.learnSeq);A.equal(now,r.now);x.denied[bad]++;
  }else{
   A(M.observe(r,e));A.equal(r.knowledge[0].field,field);A.equal(r.knowledge[0].tick,n);A(r.knowledge.length<=32);
   x.ok++;x.fields[field]=(x.fields[field]||0)+1;
  }
 }
 for(const x of streams){A.equal(x.ok+Object.values(x.denied).reduce((a,b)=>a+b),x.n);delete x.r;}
 pass('P4.01',{streams});
 const tests=[],choices=[option('reef',2,{utility:2}),option('bay',2)];
 const learn=(r,n,value)=>M.observe(r,evt(r,n,{key:'reef',field:'income',source:'self',value}));
 for(const seed of seeds){
  const d=h.paired();
  for(let i=0;i<500;i++){
   const a=M.create('w','cohort'+i,seed),s=snap(a,choices,{tick:10,revision:i});
   const before=M.rank(a,s);for(let j=1;j<=8;j++)A(learn(a,j,-.9));
   const after=M.rank(a,s);A.equal(before.legal,after.legal);d.add(after.action==='reef',before.action==='reef');
  }
  A(d.report().delta>=.2);tests.push({seed,informed:'a',uninformed:'b',...d.report()});
 }
 pass('P4.02',{tests});
 const b=M.create('w','cohort',19),w=digest(b.weights);for(let i=1;i<=8;i++)learn(b,i,-1);
 const take=()=>({tick:b.now,estimate:M.estimate(b,'reef','income',b.now),chosen:M.rank(b,snap(b,choices)).action});
 const time=[take()];for(const t of [300,610]){M.advance(b,t);time.push(take());}
 let samples=0;
 for(let j=1;j<=20;j++){const p=M.rank(b,snap(b,choices,{revision:j}));if(p.action==='reef'){samples++;A(learn(b,8+samples,1));if(samples===6)break;}}
 time.push(take());A.equal(samples,6);A(time[0].estimate.confidence>time[1].estimate.confidence&&time[2].estimate.confidence===0);
 A.equal(time[0].chosen,'bay');A.equal(time[3].chosen,'reef');A.equal(digest(b.weights),w);
 pass('P4.03',{samples,time});
 const witness=M.create('w','first',19),tip=M.create('w','second',19),no=M.create('w','third',19);
 learn(witness,1,.5);
 const e=evt(tip,1,{field:'income',key:'reef',source:'tip',value:1,by:'first',scope:'public'});
 A(!M.observe(tip,{...e,scope:'private'}));A(!M.observe(no,e));A(M.observe(tip,e));
 const knowledge=[witness,tip,no].map(a=>M.estimate(a,'reef','income',1));A.equal(knowledge[0].source,'self');A.equal(knowledge[1].by,witness.id);A.equal(knowledge[2],null);
 A(learn(tip,2,-1));A.equal(M.estimate(tip,'reef','income',2).source,'self');A(!M.observe(tip,{...e,seq:3,tick:3}));
 pass('P4.04',{knowledge,afterTest:M.estimate(tip,'reef','income',2)});
 const possible=['a','b','c'].map(k=>option(k,5,{novel:true}));possible.push(option('closed',5,{restricted:true}),option('fatal',5,{lethal:true,utility:80}));
 for(let j=1;j<=10;j++)M.feel(no,evt(no,j,{kind:'rare'}));
 const counts={};let rejected;
 for(let i=1;i<=300;i++){
  const p=M.rank(no,snap(no,possible,{revision:i}));rejected=p.rejected;A.equal(p.legal,3);counts[p.action]=(counts[p.action]||0)+1;
 }
 A.deepEqual(Object.keys(counts).sort(),['a','b','c']);pass('P4.05',{counts,rejected});
 const hist=[];
 for(const seed of seeds){
  const before=[],after=[],rows=[{}, {}, {}];
  for(let i=0;i<200;i++){
   const a=M.create('w','crowd'+i,seed),options=[option('reef',2),option('social',3,{group:true,consent:true,slot:true}),option('craft',1),option('explore',5)];
   before.push(a.weights.slice());const probe=(k)=>{const p=M.rank(a,snap(a,options,{revision:i,tick:10}));rows[k][p.action]=(rows[k][p.action]||0)+1;};
   a.learning=false;A(!learn(a,1,1));probe(0);a.learning=true;A(M.observe(a,{...e,world:a.world,owner:a.id}));probe(1);
   for(let j=2;j<=9;j++)A(learn(a,j,.5));probe(2);after.push(a.weights.slice());
  }
  A.equal(digest(before),digest(after));A(rows[1].reef<200);A(rows[2].reef>rows[0].reef);
  hist.push({seed,off:rows[0],tip:rows[1],verified:rows[2],before:digest(before),after:digest(after)});
 }
 pass('P4.06',{hist});
 b.learning=false;const saved=digest(b);A(!learn(b,300,1));A.equal(digest(b),saved);
 const copy=structuredClone(b);copy.schema=99;const future=digest(copy);
 A.throws(()=>M.restore(copy,'w',b.id));A.equal(digest(copy),future);A.equal(digest(M.restore(b,'w',b.id)),saved);
 pass('P4.07',{saved,future,afterReject:digest(copy),restored:digest(b)});
};
