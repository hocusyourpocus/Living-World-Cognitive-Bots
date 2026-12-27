'use strict';
const {option,snap,evt,pilot,publicEvent}=require('../tools/scenes.cjs');
module.exports=function(h){
 const {api,assert:A,pass,guard,plan,digest}=h,M=api.LWMind,H=api.LWHistory;
 const branches=[pilot(api),pilot(api,19,0,false,true)],aim=['bank-sell','range','lobby'];
 for(const scenes of branches){A.deepEqual(scenes.map(x=>x.trace.action),aim);A(scenes.every(x=>x.trace.legal===3&&x.trace.alternative&&x.trace.factors.ambition>0));}
 const [kit,mira,rowan]=branches[0];
 A.equal(kit.after.cash,kit.before.cash);A.equal(mira.before.xp,mira.after.xp);A.equal(mira.after.fish,0);
 A.equal(rowan.after.attendance,0);A.equal(rowan.next,'fish');
 A.equal(branches[1][0].fact.possession,'owned');A.equal(branches[1][0].after.cash-kit.before.cash,350);
 A.equal(branches[1][1].goals.length,0);A.equal(branches[1][2].after.attendance,1);
 pass('P2.01',{interrupted:branches[0],settled:branches[1]});
 const rotation=[];
 for(const seed of plan.seeds){
  const base=pilot(api,seed,0,true);
  for(let k=0;k<3;k++){
   const scenes=pilot(api,seed,k,true);scenes.forEach((x,i)=>{
    A.equal(digest([x.start,x.history,x.id,x.name]),digest([base[i].start,base[i].history,base[i].id,base[i].name]));A.equal(x.chosen,aim[(i+k)%3]);
   });rotation.push({seed,k,actions:scenes.map(x=>x.chosen),invariants:scenes.map(x=>digest([x.start,x.history]))});
  }
 }
 pass('P2.02',{rotation,matches:27,pairs:27});
 const r=M.create('coast','resident',19);r.weights=M.reweight(r.weights,1,.995);
 const bad=[option('route',1,{routeOpen:false}),option('monster',1,{lethal:true}),option('locked',1,{restricted:true}),option('item',1,{cost:21000})];
 const wait=M.rank(r,snap(r,bad)),alt=M.rank(r,snap(r,[...bad,option('walk',2)]));
 A(!wait.action&&wait.retryAt>1&&wait.retryAt<=31);A.equal(alt.action,'walk');A.equal(alt.rejected.length,4);pass('P2.03',{wait,alt});
 const choices=[option('a'),option('b',1,{utility:3.8})],locked={current:'a',commitUntil:501};
 let switches=0;
 for(let i=1;i<=500;i++){const p=M.rank(r,snap(r,choices,{tick:i,revision:i,...locked}));switches+=+(p.action!=='a');A.equal(p.reason,'committed');}
 const emergency=M.rank(r,snap(r,[...choices,option('flee',5,{retreat:true})],{tick:250,revision:501,hp:2,...locked}));
 A.equal(switches,0);A.equal(emergency.action,'flee');pass('P2.04',{eligible:500,switches,emergency});
 const stats=[];
 for(const seed of plan.seeds)for(const end of ['completed','cancelled','queue-failed']){
  let valid=0,resumed=0,invalid=0,superseded=0;
  for(let i=0;i<120;i++){
   const b=M.create('sea','a'+i,seed);
   M.assign(b,{id:'learn',target:'cook',type:'skill',amount:99,done:55});
   const start=snap(b,[option('event',3,{consent:true,group:true,slot:true})]),t=M.outing(b,M.rank(b,start),start);
   A(t);
   if(i%20===0)M.receipt(b,evt(b,1,{action:'progress',goal:'learn',target:'cook',total:99}));
   let p;
   for(let k=1;k<=3;k++){
    const s=snap(b,[option('continue',1,{goal:'learn',access:i%20!==1&&k>i%3}),option('return',1)],{tick:20+k,revision:k+1});
    p=M.resume(b,t,end,s);
    if(p.reason==='superseded'||p.action==='continue')break;
   }
   if(p.reason==='superseded')superseded++;else if(i%20===1)invalid++;else {valid++;resumed+=+(p.action==='continue');}
  }
  A.equal(invalid+superseded+valid,120);A(resumed/valid>=plan.thresholds.resume);stats.push({seed,end,invalid,superseded,resumed:h.wilson(resumed,valid)});
 }
 pass('P2.05',{stats,exceptions:'Completed goals and withdrawn access only'});
 const compare=h.paired(),other=h.paired(),bySeed=plan.seeds.map(()=>({relevant:0,unrelated:0,n:0}));
 for(let i=0;i<1000;i++){
  if(!(i%256))guard();
  const a=M.create('w','learner'+i,plan.seeds[i%3]),s=snap(a,[option('fish',1,{topic:'lake'}),option('cook')],{tick:8});
  const control=M.rank(a,s).action;
  publicEvent(H,a,'activity','mine','failed');const unrelated=M.rank(a,s).action;
  publicEvent(H,a,'activity','lake','failed');const relevant=M.rank(a,s).action;
  const item=bySeed[i%3];item.n++;item.relevant+=+(control!==relevant);item.unrelated+=+(control!==unrelated);
  compare.add(relevant==='fish',control==='fish');other.add(unrelated==='fish',control==='fish');
 }
 A(compare.report().delta>=plan.thresholds.memory);A(bySeed.reduce((a,b)=>a+b.unrelated,0)<50);
 pass('P2.09',{bySeed,relevant:compare.report(),unrelated:other.report()});
 for(const x of branches.flat()){A(x.aim&&x.tried&&x.fact);A.equal(x.aim.stage,'planned');A.equal(x.tried.stage,'attempt');A.equal(x.unknown,null);A.equal(digest(x.fact),digest(x.reloaded));}
 A.equal(kit.whip.stage,'failed');A.equal(kit.whip.possession,'unknown');A.equal(rowan.fact.claim,'cancelled');
 publicEvent(H,r,'activity','private','attempt',{scope:'private',peer:'pal',bond:1,expires:20});
 const unrelated=H.propose(r.history,{message:'ask',tick:2,revision:2,topic:'private',viewer:'other',channel:'direct',bond:1});
 A.equal(unrelated,null);pass('P2.10',{unknownSubject:'clarify via v1.5 or remain silent',stranger:unrelated,
  exchanges:branches.flat().map(({aim,tried,fact,reloaded,whip,sample})=>({aim,tried,fact,reloaded,whip,sample}))});
};
