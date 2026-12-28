'use strict';
const {option,snap,evt,publicEvent}=require('../tools/scenes.cjs');
module.exports=function(h){
 const {api,assert:A,pass,guard,plan,digest}=h,M=api.LWMind,H=api.LWHistory;
 const seeds=plan.seeds,make=i=>M.create('w','r'+i,seeds[i%3]),key=i=>'s'+seeds[i%3],bySeed=()=>Object.fromEntries(seeds.map(s=>['s'+s,Array(12).fill(0)]));
 const dist=bySeed(),n=plan.workloads.profiles;
 for(let i=0;i<n;i++){
  if(!(i%256))guard();
  const profile=make(i),w=profile.weights,sorted=[...w].sort((a,b)=>b-a);
  A(w.every(x=>Number.isFinite(x)&&x>0));A(Math.abs(w.reduce((a,b)=>a+b)-1)<1e-8);A(sorted[0]>sorted[1]&&sorted[1]>sorted[2]);dist[key(i)][w.indexOf(sorted[0])]++;
  const identity={id:profile.id,label:'was'+i};identity.label='now'+i;
  const restore=M.restore(profile,'w',identity.id);A.equal(digest(restore.weights),digest(w));
  A.equal(digest(M.create('w',identity.id,seeds[i%3]).weights),digest(w));
 }
 for(const d of Object.values(dist))A(d.every(x=>x>0));
 pass('P1.01',{n,dominantBySeed:dist,motives:M.motives,reloadMismatches:0});
 let old=make(1);M.assign(old,{id:'a',target:'whip',type:'equipment',amount:1,done:0});
 publicEvent(H,old,'goal','whip','planned');M.rehearse(old,evt(old,1,{key:'home',field:'bank',ok:true}));
 const social=new Map([[old.id,['friend']]]),fresh=make(101),returned=M.restore(old,'w',old.id);
 const portrait=(r,name)=>({name,id:r.id,goals:r.goals,habits:r.habits,friends:social.get(r.id)||[],recent:H.stats(r.history).recent});
 A.throws(()=>M.restore(old,'w',fresh.id));A.throws(()=>M.restore(old,'z',old.id));A.equal(digest(returned),digest(old));
 A.equal(fresh.goals.length+fresh.habits.length+H.stats(fresh.history).recent+(social.get(fresh.id)||[]).length,0);
 pass('P1.02',{retired:portrait(old,'Kit'),newcomer:portrait(fresh,'Kit'),returning:portrait(returned,'Reed')});
 const effects={};
 for(let m=0;m<12;m++){
  const totals=h.paired(),rows=seeds.map(()=>h.paired());
  for(let i=0;i<plan.workloads.pairsPerMotive;i++){
   if(!(i%256))guard();const r=make(i),s=snap(r,[option('match',m),option('other',(m+1+i%11)%12)],{revision:i});
   const a=M.rank(r,s);r.weights=M.reweight(r.weights,m,.58);const b=M.rank(r,s);A(a.legal===2&&b.legal===2);
   for(const row of [totals,rows[i%3]])row.add(a.action==='match',b.action==='match');
  }
  effects[M.motives[m]]={overall:totals.report(),seeds:rows.map(p=>p.report())};A(totals.report().delta>=plan.thresholds.preference);
 }
 pass('P1.03',{forced:0,seeds,effects});
 const r=make(13);r.weights=M.reweight(M.reweight(Array(12).fill(1/12),1,.5),3,.26);
 M.assign(r,{id:'fish',target:'level',type:'skill',amount:25,done:20});
 const duo=[option('solo',1,{utility:5,goal:'fish'}),option('team',1,{group:true,consent:true,slot:true,goal:'fish'})];
 const trace=[true,false,true].map(slot=>M.rank(r,snap(r,[duo[0],{...duo[1],slot}])));
 A.deepEqual(trace.map(x=>x.action),['team','solo','team']);A.equal(r.goals[0].done,20);
 pass('P1.04',{trace,goal:r.goals[0]});
 const graphs={},examples=[],by=seeds.map(()=>({})),patterns=['ready','stock','access','target','invalid-chain','prerequisite','abandon'];
 for(let i=0;i<plan.workloads.goals;i++){
  if(!(i%1024))guard();const b=make(i),kind=M.types[Math.floor(i/3)%6],mode=patterns[Math.floor(i/18)%7],good={stock:true,access:true,present:true};
  const g={id:'p',type:kind,target:'t',amount:100,done:i%100};
  A(M.assign(b,g));A(M.assign(b,{...g,id:'other',target:'b'}));A(!M.assign(b,g));
  const graph={t:{...good,stock:mode!=='stock',present:mode!=='target',access:mode!=='access',needs:'prep'},prep:{...good,verified:!['prerequisite','invalid-chain'].includes(mode),needs:mode==='invalid-chain'?'t':null}};
  const answer=M.nextStep(b,graph);
  if(['ready','abandon'].includes(mode))A.equal(answer.step,'t');else if(mode==='prerequisite')A.equal(answer.step,'prep');else A.equal(answer.wait,mode);
  if(answer.step){A(M.receipt(b,evt(b,1,mode==='abandon'?{action:'abandon',goal:'p',reason:'blocked'}:{action:'progress',goal:'p',target:'t',total:mode==='ready'?100:g.done})));A.equal(b.goals[0].id,mode==='prerequisite'?'p':'other');}
  else A.equal(b.goals[0].done,g.done);
  const k=kind+'/'+mode;graphs[k]=(graphs[k]||0)+1;const d=by[i%3];d[k]=(d[k]||0)+1;
  if(kind==='skill'&&i%3===0&&examples.length<7)examples.push({mode,answer});
 }
 A.equal(Object.keys(graphs).length,42);pass('P1.05',{n:plan.workloads.goals,graphs,seeds,by,examples});
 const budget=snap(r,[option('snack',1,{food:7}),option('bow',1,{ammo:191}),option('whip',1,{cost:18001,utility:80}),option('save',2,{cost:18000})]);
 const can=M.rank(r,budget);A.equal(can.action,'save');A.equal(can.legal,1);A.equal(budget.available,23000);A.equal(can.rejected.length,3);
 pass('P1.06',{available:budget.available,reserve:budget.reserve,trace:can});
 const reload=M.restore(r,'w',r.id),ready={stock:true,access:true,present:true};
 const steps=[ready,...['stock','access','present'].map(x=>({...ready,[x]:false})),ready].map(level=>M.nextStep(reload,{level}));
 A.deepEqual(steps.map(x=>x.step||x.wait),['level','stock','access','target','level']);A.equal(digest(r),digest(reload));
 pass('P1.07',{goal:r.goals,steps});
 const result=evt(old,2,{action:'progress',target:'whip',goal:'a',total:1});A(M.receipt(old,result));A(!M.receipt(old,result));
 publicEvent(H,old,'purchase','whip','settled',{milestone:true});publicEvent(H,old,'sale','whip','settled');
 const former=H.propose(old.history,{topic:'whip',kind:'purchase',tick:10,revision:5,message:'q',owned:[]});
 A.equal(former.possession,'former');A(M.assign(old,{id:'new',type:'collection',target:'set',amount:3,done:0}));A.equal(old.finished.length,1);A(!M.receipt(old,result));
 pass('P1.08',{result,former,finished:old.finished,open:old.goals});
};
