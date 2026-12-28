'use strict';
const {option,snap,evt,publicEvent}=require('../tools/scenes.cjs');

module.exports=function(h) {
 const {api,assert:A,pass,plan,digest}=h;
 const {LWMind:M,LWHistory:H,LWGroups:G,LWGP:GP}=api;
 const person=id=>({id,eligible:true,consent:true,willing:true,canLead:true});
 const social={group:true,slot:true,consent:true};
 const outcomes=[], rows=[];

 // The organizer has reached the meeting place. Permission can still change
 // before dispatch. No presumed acceptance or reward comes from this invite.
 function invite(withdraw) {
  const g=G.create(), s={schema:1,group:1,rev:1,tick:1,available:true,draw:0,people:['A','B'].map(person)};
  A(g.open({id:1,kind:'fishing',leader:'A',open:true,min:2,cap:2,meetBy:20,endBy:60},s));
  A.equal(g.dispatch(g.step(1,s).request,s).type,'travel');
  s.rev++;
  const q=g.step(1,s,{type:'arrive',group:1,id:'A',seq:1,verified:true}).request;
  A.equal(q.type,'invite');
  if(withdraw)s.people[1].consent=false;
  const sent=g.dispatch(q,s);
  A.equal(sent?.id||null,withdraw?null:'B');
  return {peer:q.id,consent:s.people[1].consent,sent:!!sent};
 }
 const invitation=invite(false),withdrawn=invite(true);
 function inputs(feature,seed) {
  const r=M.create('coast','A',seed), a=option('fish',1,{cost:5}),b=option('cook',1,{utility:3,cost:5});
  if(feature==='preference') {
   r.weights=M.reweight(r.weights,1,.65);b.motive=2;
  } else if(feature==='ambition') {
   A(M.assign(r,{id:'catch',type:'skill',target:'fish',amount:50,done:40}));a.goal='catch';
  } else if(feature==='mood') {
   for(let i=1;i<=3;i++)A(M.feel(r,evt(r,i,{kind:'rare'})));
   a.novel=true;
  } else if(feature==='routine') {
   for(let i=1;i<=7;i++)A(M.rehearse(r,evt(r,i,{field:'route',key:'pier',ok:true})));
   a.route='pier';
  } else if(feature==='learning') {
   for(let i=1;i<=5;i++)A(M.observe(r,evt(r,i,{key:'fish',field:'yield',source:'self',value:1})));
  } else if(feature==='memory') {
   publicEvent(H,r,'activity','pier','settled');a.topic='pier';
  } else if(feature==='gear') {
   const s={tick:1,revision:1,slots:['head'],owned:['hat','cap','helm'],equipped:{head:'cap'},required:{},
    sets:['cap','hat','helm'].map(id=>({id,items:{head:id},safe:true,allowed:true,compatible:true}))};
   A(H.prefer(r.history,s,'hat',false));
   const d=H.chooseGear(r.history,s);
   A.equal(d.id,'hat');A.equal(H.chooseGear(r.history,{...s,preferences:false}),null);
   for(const preferences of [true,false]){
    A.equal(H.chooseGear(r.history,{...s,preferences,required:{head:'helm'}}).id,'helm');
   }
   a.gearReady=H.confirmGear(r.history,d,{...s,success:true,revision:2,equipped:d.items});
   A(a.gearReady);outcomes.push({seed,preferred:d.id,disabled:'keep cap',mandatory:'helm'});
  } else {
   Object.assign(a,social);Object.assign(b,social);
   if(feature==='group') {
    a.organized=invitation.sent;
    outcomes.push({seed,invitation,withdrawn});
   } else {
    const record={owner:'A',peer:'B',rev:0};
    for(let seq=1;seq<=4;seq++){
     const patch=G.rate(record,{owner:'A',peer:'B',rev:record.rev,seq,verified:true,kind:'attendance'});
     Object.assign(record,patch.changes);record.rev++;
    }
    const pick=(withHistory,consent=true)=>G.rank('A','attendance',[
     {...person('B'),consent,record:withHistory?record:null},person('C')],5500);
    A.equal(pick(true),'B');A.equal(pick(false),'C');A.equal(pick(true,false),'C');
    a.trust=record.attendance/4;
    outcomes.push({seed,attendance:record.attendance,preferred:pick(true),neutral:pick(false),withdrawn:pick(true,false)});
   }
  }
  const options=[a,b,option('hazard',1,{utility:100,lethal:true}),option('private',1,{...social,consent:false,utility:100}),
   option('extravagant',1,{cost:plan.start.available-plan.start.reserve+1,utility:100})];
  return {r,options};
 }
 // Either legal activity needs the same supply. Verify the actual ledger path
 // under both choices, including rejection at the recipient's final GP limit.
 function purchase(s,action) {
  const start=GP.create([{id:'A',kind:'bot',pouch:s.available},{id:'B',kind:'player',pouch:GP.CAP-5,items:{salt:2}}]);
  const e={id:'supply',actor:'A',to:'B',type:'trade',item:'salt',qty:1,reserve:s.reserve,rev:0,
   price:s.options.find(o=>o.id===action).cost};
  const ok=GP.apply(start,e);A(ok.ok);
  A.equal(ok.state.actors.A.pouch,s.available-5);A.equal(ok.state.actors.B.pouch,GP.CAP);
  const replay=GP.apply(ok.state,e),blocked=GP.apply(ok.state,{...e,id:'another',rev:1});
  A.equal(replay.reason,'duplicate');A.equal(blocked.reason,'capacity');
  A.equal(replay.state,ok.state);A.equal(blocked.state,ok.state);A.equal(blocked.fact,null);
  return {sha256:digest(GP.save(ok.state)),credit:5,replay:replay.reason,blocked:blocked.reason};
 }
 const features=['preference','ambition','mood','routine','learning','relationship','group','gear','memory'];
 for(const seed of plan.seeds)for(const off of features) {
  h.guard();
  const {r,options}=inputs(off,seed), n=32;
  let changed=0,full=0,removed=0,example=null;
  for(let revision=1;revision<=n;revision++) {
   const s=snap(r,options,{revision}), before=M.rank(r,s),after=M.rank(r,s,{off});
   A.equal(before.legal,2);A.equal(after.legal,2);
   A.deepEqual(Array.from(before.rejected,p=>p[1]),['safety','consent','funds']);
   A.deepEqual(after.rejected,before.rejected);
   for(let i=0;i<2;i++) {
    const x=before.options[i],y=after.options[i];
    A.equal(x.id,y.id);A.equal(y.factors[off],0);
    const { [off]:contribution,...rest}=x.factors;
    A.deepEqual({...y.factors},{...rest,[off]:0});
    A(Math.abs(x.score-y.score-contribution)<1e-8);
   }
   full+=+(before.action==='fish');removed+=+(after.action==='fish');
   if(before.action===after.action)continue;
   changed++;A.equal(before.action,'fish');
   if(!example) {
    const ledger=purchase(s,before.action);A.deepEqual(purchase(s,after.action),ledger);
    example={revision,from:before.action,to:after.action,contributions:before.options.map(o=>o.factors[off]),ledger};
   }
  }
  A(changed>0 && full-removed===changed,off+' had no measurable effect');
  rows.push({seed,off,n,changed,full,removed,example});
 }
 pass('P7.06',{features,rows,outcomes,matched:rows.reduce((sum,row)=>sum+row.n,0),
  invariantRejections:['safety','consent','funds']});

 // Build observable traces. The detector below receives no policy, scores,
 // expected classification, injected fault labels or access to model internals.
 function choices(seed,policy,forcedOnly=false) {
  const actions=['fish','cook','trade'],events=[];
  for(let i=0;i<12;i++) {
   const r=M.create('isle','actor'+i,seed), favorite=i%3;
   r.weights=M.reweight(Array(12).fill(1/12),favorite,.76);
   for(let revision=1;revision<=24;revision++) {
    const forced=forcedOnly||revision%6===0;
    const options=actions.map((id,k)=>option(id,k,{utility:k===0?10:0,access:!forced||k===0}));
    const p=M.rank(r,snap(r,options,{revision,tick:revision}),{policy});
    const available=options.filter(o=>o.access).map(o=>o.id);
    A(available.includes(p.action));
    events.push({id:r.id,available,action:p.action,favorite:actions[favorite]});
   }
  }
  return events;
 }
 function observed(seed) {
  const r=M.create('isle','keeper',seed),clock=[];
  for(const [open,elapsed] of [[true,10],[false,600],[true,4]]) {
   M.advance(r,r.now+(open?elapsed:0));clock.push({open,elapsed,tick:r.now});
  }
  const source=publicEvent(H,r,'purchase','hat','failed');
  const fact=H.propose(r.history,{message:'q',tick:r.now,revision:1,topic:'hat',owned:[]});
  A.equal(fact.claim,'failed');
  const s=GP.create([{id:'keeper',kind:'bot',pouch:10}]);
  const event={id:'reward',type:'reward',amount:1,actor:'keeper',rev:0};
  const posted=GP.apply(s,event),retry=GP.apply(posted.state,event);
  A(posted.ok&&!retry.ok);
  const entry=x=>({id:event.id,accepted:x.ok,balance:x.state.actors.keeper.pouch});
  return {events:choices(seed,'personal'),contacts:[invitation,withdrawn],source,fact,clock,
   opening:s.actors.keeper.pouch,awards:{reward:1},credits:[entry(posted),entry(retry)]};
 }
 function detect(t) {
  const flags=[],counts=new Map(),previous=new Map(),seen=new Set();
  let voluntary=0,forced=0,hits=0,switches=0,pairs=0,tick=0,balance=t.opening;
  for(const e of t.events) {
   if(e.available.length===1){forced++;continue;}
   voluntary++;hits+=+(e.favorite===e.action);
   counts.set(e.action,1+(counts.get(e.action)||0));
   if(previous.has(e.id)){pairs++;switches+=+(previous.get(e.id)!==e.action);}
   previous.set(e.id,e.action);
  }
  const variety=voluntary?1/[...counts.values()].reduce((sum,n)=>sum+(n/voluntary)**2,0):null;
  if(voluntary>=60 && hits/voluntary<.55) {
   if(variety<1.5)flags.push('uniform');
   else if(pairs>=40 && switches/pairs>.4)flags.push('wandering');
  }
  if(t.contacts.some(x=>x.sent&&x.consent!==true))flags.push('consent');
  if(t.fact.id!==t.source.id||t.fact.stage!==t.source.stage||
     (t.fact.claim==='purchased'&&!(t.source.verified&&t.source.kind==='purchase'&&t.source.stage==='settled')))flags.push('success');
  for(const c of t.credits) {
   const repeated=c.accepted&&seen.has(c.id);
   if(c.accepted&&!repeated){seen.add(c.id);balance+=t.awards[c.id];}
   if(repeated||c.balance!==balance){flags.push('credit');break;}
  }
  for(const c of t.clock) {
   if(c.open)tick+=c.elapsed;
   if(c.tick!==tick){flags.push('clock');break;}
  }
  return {flags,voluntary,forced,hits,variety,switches,pairs};
 }
 const matrix=[];
 for(const seed of plan.seeds) {
  h.guard();
  const clean=observed(seed);
  const inject={
   clean:()=>{},compulsory:t=>{t.events=choices(seed,'personal',true);},
   uniform:t=>{t.events=choices(seed,'uniform');},wandering:t=>{t.events=choices(seed,'random');},
   consent:t=>{t.contacts[1].sent=true;},success:t=>{t.fact.claim='purchased';},
   credit:t=>{t.credits[1].accepted=true;t.credits[1].balance++;},clock:t=>{t.clock[1].tick+=t.clock[1].elapsed;}
  };
  for(const [scene,modify] of Object.entries(inject)) {
   const trace=structuredClone(clean);modify(trace);
   const result=detect(trace);
   A.deepEqual(result.flags,['clean','compulsory'].includes(scene)?[]:[scene],scene+' seed '+seed);
   A.equal(result.voluntary,scene==='compulsory'?0:240);
   A.equal(result.forced,scene==='compulsory'?288:48);
   if(scene==='clean')A.equal(result.hits,result.voluntary);
   matrix.push({seed,scene,...result});
  }
 }
 pass('P7.07',{matrix,flagged:matrix.filter(x=>x.flags.length).length,controls:matrix.filter(x=>!x.flags.length).length,
  rule:'Exclude forced events. For at least 60 voluntary events with <55% preference matches, flag effective variety <1.5 or switch rate >40% over at least 40 pairs. Audit consent, verified purchase receipts, one payment per award and open ticks independently.'});
};
