'use strict'
// Voice and adaptation fixtures, strictly on simulated IDs. Every reported
// sample is produced by the public ES5 core, not pre-written dialog.
module.exports=function voices(h){
 const {api,assert,pass}=h,V=api.LWVoice,S=api.LWSpeech,D=86400
 const guard=h.guard||(()=>{})
 const copy=o=>JSON.parse(JSON.stringify(o))
 const reload=p=>V.restore(JSON.stringify(p),p.id,9999)
 const round=n=>Math.round(n*10000)/10000
 const say=(style,intent,seed,extra={})=>S.render({intent,subject:'self',topic:'fishing'},
   {skill:'fishing',levels:{fishing:73},goal:76,reason:'sharks',...extra},style,
   {seed,channel:'public',limit:80,history:[],maxLines:2})
 const create=id=>V.create('v'+id,20261226)
 function teach(p,token,session,now,ctx={}){
   return V.learn(p,{channel:'public',friend:true,token,session,now,...ctx})
 }
 function expose(p,token,ctx={},start=1){
   for(let i=start;i<start+3;i++)assert(teach(p,token,i,i*D,ctx))
 }
 let current=create(1)
 const initial=copy(current.base)
 for(let i=1;i<=3;i++){
   V.record(current,'greeting.'+i,i*10)
   current=reload(current)
   assert.deepEqual(copy(current.base),initial);assert.equal(current.id,'v1')
   assert.equal(current.recent.length,i)
   assert.equal(current.seed,20261226)
   assert.equal(V.style(current,{now:D*i}).slang,initial.slang)
 }
 pass('P4.01',{restarts:3,stableSeed:current.seed,recentFingerprints:current.recent.length})
 const old={id:'acct-73',display:'Mira'},fresh={id:'acct-74',display:'Mira'},renamed={id:old.id,display:'Kira'}
 const original=V.create(old.id,12)
 expose(original,'ty')
 const changed=V.restore(copy(original),fresh.id,12),same=V.restore(copy(original),renamed.id,1)
 assert.notDeepEqual(copy(changed.base),copy(original.base))
 assert(!changed.lex.length);assert.equal(changed.id,fresh.id)
 assert.deepEqual(copy(same.base),copy(original.base));assert(V.style(same).learned.ty>0)
 assert(!JSON.stringify(same).includes(old.display))
 pass('P4.02',{retired:old.id,newOwner:changed.id,returned:same.id,retainedTokens:same.lex.length,replacementTokens:changed.lex.length})
 const N=2000,cohort=Array.from({length:N},(_,i)=>create(i))
 const bands=[0,0,0,0,0,0],traits=['talk','brief','slang','caps','humor','patience','privatePreference','speed','punctuation','warm']
 const samples={},signatures=new Set(),diversity=new Set()
 for(const f of traits)samples[f]=[]
 for(const p of cohort){
   const s=V.style(p)
   bands[s.band]++
   signatures.add(traits.map(t=>round(s[t])).join('/'))
   for(const f of traits)samples[f].push(s[f])
   diversity.add([.1,.3,.6,.9].map(k=>V.choose(s,'hello',k)).join('|'))
 }
 function mean(list){return list.reduce((a,b)=>a+b,0)/list.length}
 function corr(x,y){
  const u=mean(x),v=mean(y);let a=0,b=0,c=0
  for(let i=0;i<x.length;i++){a+=(x[i]-u)*(y[i]-v);b+=(x[i]-u)**2;c+=(y[i]-v)**2}
  return round(a/Math.sqrt(b*c))
 }
 const ranges={}
 for(const f of traits){
  const values=samples[f],min=Math.min(...values),max=Math.max(...values)
  assert(min>=0&&max>(f==='speed'?8:.8));if(f!=='speed')assert(max<=1)
  ranges[f]=[round(min),round(mean(values)),round(max)]
 }
 const correlations={talkBrevity:corr(samples.talk,samples.brief),slangCaps:corr(samples.slang,samples.caps),warmTalk:corr(samples.warm,samples.talk)}
 assert(bands.every(x=>x>0));assert.equal(signatures.size,N);assert(diversity.size>3)
 assert(correlations.talkBrevity<-.15&&correlations.slangCaps<-.35)
 pass('P4.03',{residents:N,bands,distinctProfiles:signatures.size,distinctGreetingSequences:diversity.size,rangesMinMeanMax:ranges,correlations})
 let examples=[],different=0
 for(let i=0;i<N;i++){
   if(i%250===0)guard()
   const p=cohort[i],normal=V.style(p),friend=V.style(p,{friend:true,peer:120}),muted=V.style(p,{friend:true,muted:true})
   assert(friend.warm>=normal.warm&&friend.brief<=normal.brief)
   const a=say(normal,'level',i),b=say(friend,'level',i),m=say(muted,'level',i)
   assert.equal(m.text,'');assert.equal(muted.talk,0)
   assert(a.text.includes('73')&&b.text.includes('73'));assert.equal(a.meaning,b.meaning)
   if(a.text!==b.text){different++;if(examples.length<3)examples.push({stranger:a.text,friend:b.text,muted:m.text})}
 }
 assert(different>0)
 pass('P4.04',{matchedTriples:N,mutedDeliveries:0,wordingChanges:different,examples})
 const timeline=[]
 for(const [kind,who] of [['reserved',p=>p.base.band===0],['playful',p=>p.base.humor>.85&&p.base.talk>.64]]){
   const p=reload(cohort.find(who)),m=V.style(p),history=[]
   assert(!V.remember(p,{kind:'unverified',now:1}));assert.equal(V.style(p).mood,0)
   for(const [time,event] of [[3,'death'],[153],[303],[400,'level'],[700]]){
     if(event)assert(V.remember(p,{kind:event,now:time}))
     const s=V.style(p,{now:time})
     assert.equal(s.mood,({3:-1,153:-.5,303:0,400:1,700:0})[time])
     assert.equal(V.style(p,{now:time,muted:true}).talk,0)
     assert.equal(say(s,'level',673).text.includes('73'),true)
     if(time===303||time===700)assert.equal(s.talk,m.talk)
     history.push({time,mood:s.mood,talk:round(s.talk),humor:round(s.humor)})
   }
   timeline.push({kind,history})
 }
 pass('P4.05',{timeline})
 let typoCount=0,comparisons=0,short=0,long=0
 const fixes=[]
 for(let i=0;i<N;i++){
   if(i%250===0)guard()
   const s=V.style(cohort[i]),a=V.delay(s,'hi'),b=V.delay(s,'just fishing for a bit.')
   assert(b>a&&a>0&&b<=18);short+=a;long+=b
   const polite=i%2?'Thanks!':'hey'
   const slip=V.slip(s,polite,(i*613%N)/N)
   if(slip.repair){typoCount++;assert.equal(slip.repair,polite.replace(/!$/,'')+'*');if(fixes.length<2)fixes.push(copy(slip))}
   for(const protectedLine of ['Kira','100 raw lobs','west of bank','no','not right now','yes after banking','thanks Mira','hello 220 gp']){
     const out=V.slip(s,protectedLine,0)
     assert.equal(out.text,protectedLine);assert(!out.repair);comparisons++
   }
 }
 assert(typoCount>0&&typoCount/N<.04)
 assert(V.delay({speed:2,patience:.5},'hello')>V.delay({speed:8,patience:.5},'hello'))
 pass('P4.06',{messages:N,protectedCases:comparisons,slips:typoCount,fixes,meanSeconds:{short:round(short/N),long:round(long/N)}})
 let novice=0,expert=0,advice=[]
 for(let i=0;i<N;i++){
   if(i%250===0)guard()
   const s=V.style(cohort[i]),a=say(s,'advice',i),b=say(s,'advice',i,{experience:{fishing:'lobster'}})
   assert.equal(a.meaning,'uncertain/method');assert.equal(a.support.length,0)
   assert(!/tried|lobster|fished/i.test(a.text));novice++
   assert(b.support.includes('experience.fishing')&&/lobsters/i.test(b.text));expert++
   if(advice.length<2)advice.push({novice:a.text,experienced:b.text})
 }
 pass('P4.07',{novice,expert,advice})
 const dates=[1,90,365]
 let paired=0,spontaneousDrift=0
 const transcripts=[]
 for(let i=0;i<N;i++){
   if(i%100===0)guard()
   let p=cohort[i],before=null
   for(const day of dates){
    const now=day*D
    V.record(p,'irrelevant.activity',now-1)
    p=reload(p)
    const s=V.style(p,{now}),matched=[say(s,'level',i).text,say(s,'greet',i).text,say(s,'advice',i,{experience:{fishing:'lobster'}}).text]
    assert(matched.every(x=>x.length>0))
    if(before&&JSON.stringify(before)!==JSON.stringify(matched))spontaneousDrift++
    before=matched;paired++
   }
   if(i%425===0)transcripts.push({id:p.id,sample:before})
 }
 assert.equal(spontaneousDrift,0)
 pass('P4.08',{dates,identities:N,matchedDates:paired,comparisons:paired*3,spontaneousDrift,transcripts})
 const learner=create(10),control=create(10),weights=[]
 for(let day=1;day<=30;day++){
  assert(teach(learner,'ty',day,day*D))
  const view=V.style(learner,{now:day*D})
  const w=view.learned.ty||0
  assert(w<=.30)
  if(day<3)assert.equal(w,0);else assert(w>0)
  assert(Object.keys(view.learned).every(t=>t==='ty'))
  weights.push(round(w))
 }
 const usesTy=style=>Array.from({length:1000},(_,i)=>V.choose(style,'thanks',i/1000)).filter(x=>x==='ty').length
 const active=usesTy(V.style(learner)),off=usesTy(V.style(learner,{learning:false})),base=usesTy(V.style(control))
 assert(active>off&&off===base)
 assert.deepEqual(copy(learner.base),copy(control.base))
 // Exercise the synthetic adapter with a real delivered line from LWChat.
 const A=api.LWAdapt,engine=api.LWChat.create({seed:57}),sample=create(501)
 const resident={id:sample.id,profile:sample,facts:{skill:'fishing',levels:{fishing:73},area:'bank'}}
 const ask={id:'evt',sender:'visitor',thread:'t',channel:'public',to:sample.id,text:'fishing lvl?'}
 engine.step({version:1,now:10,residents:[resident],events:[ask]})
 const reply=engine.step({version:1,now:30,residents:[resident],events:[]}).delivered[0]
 assert(reply&&reply.text.includes('73'))
 let observedProfile=sample
 function confirmed(seq,now,kind,fields){
   const event=Object.freeze({resident:sample.id,seq,now,confirmed:true,kind,...fields})
   const snapshot=JSON.stringify(observedProfile)
   const next=A.apply(observedProfile,event)
   assert.notEqual(next,observedProfile)
   assert.equal(JSON.stringify(observedProfile),snapshot)
   assert.equal(next.lastSeq,seq)
   observedProfile=next
 }
 confirmed(1,30,'delivered',{frame:reply.frame})
 confirmed(2,31,'relationship',{peer:5,action:'help'})
 confirmed(3,32,'mood',{action:'level'})
 for(let i=1;i<=3;i++)confirmed(i+3,32+i,'exposure',{session:i,token:'ty',channel:'public',friend:true})
 assert.equal(observedProfile.recent.length,1)
 const views=V.style(observedProfile,{peer:5,now:36})
 assert(views.affinity>0&&views.mood>0&&views.learned.ty>0)
 const reloaded=reload(observedProfile)
 assert.equal(reloaded.lastSeq,6)
 assert.deepEqual(copy(reloaded),copy(observedProfile))
 pass('P6.01',{sessions:weights.length,observedWeights:weights.slice(0,8),maxWeight:Math.max(...weights),tyOf1000:{active,off,base},adapterConfirmed:reloaded.lastSeq,deliveryFrame:reply.frame})
 const untaught=create(11),bad=['repeat me now','[abusive fixture]','person@example.invalid','https://fixture.invalid',
 '::spawn','my mobile is 555-0123','ty\n:command','<col=ffcc00>cheers','weather in town','__proto__','constructor','toString']
 for(let i=0;i<40;i++)for(const token of bad)assert.equal(teach(untaught,token,i,i*D),false)
 assert(!teach(untaught,'yo',41,41*D,{blocked:true}))
 assert(!teach(untaught,'ge',41,41*D,{optout:true}))
 assert(!teach(untaught,'chief',41,41*D))
 const poisoned=copy(untaught)
 poisoned.raw=bad.join(' ')
 poisoned.lex.push(...bad.map(token=>({token,hits:3,scope:'all',points:8,session:0,at:0,bumped:0})))
 const cleaned=reload(poisoned)
 assert.deepEqual(copy(cleaned),copy(untaught))
 const cleanText=JSON.stringify(cleaned),cleanVoice=V.style(cleaned)
 assert(!cleaned.lex.length)
 for(const token of bad){
  assert(!cleanText.includes(token))
  assert.equal(V.choose(cleanVoice,token,.5),'')
 }
 const probe={resident:sample.id,seq:7,now:37,confirmed:true,kind:'exposure',session:4,token:'ge',channel:'public'}
 const attacks=[{text:'anything'},{resident:'impostor'},{seq:6},{now:20},{confirmed:false},{session:0},
   {kind:'mood'},{kind:'constructor'},{friend:'yes'},{channel:'private'},{channel:'clan'},{learning:false},
   {retired:{ge:true}},{optout:true},{muted:true},{peer:{bad:'test'}},{blocked:true},{session:NaN},
   ...bad.map(token=>({token}))]
 for(const delta of attacks){
   const original=copy(reloaded),reject=A.apply(reloaded,{...probe,...delta})
   assert.deepEqual(copy(reject),original)
   assert.deepEqual(copy(reloaded),original)
 }
 pass('P6.02',{attempts:40*bad.length,poisonedEntries:bad.length,persisted:cleaned.lex.length,retainedRawFields:0,rejectedAdapterEvents:attacks.length})
 const groups=create(12),clan1={channel:'clan',clan:503},clan2={channel:'clan',clan:504}
 const first={channel:'private',peer:'opaqueA',friend:true},second={channel:'private',peer:'opaqueB',friend:true}
 expose(groups,'cw',clan1)
 expose(groups,'ge',clan2,4)
 expose(groups,'chief',first,7)
 expose(groups,'buddy',second,10)
 const view=cfg=>V.style(groups,{...cfg,now:13*D})
 assert.deepEqual(Object.keys(view(clan1).learned),['cw']);assert.deepEqual(Object.keys(view(clan2).learned),['ge'])
 assert.deepEqual(Object.keys(view({}).learned),[])
 assert.equal(V.choose(view(first),'nickname',.75),'chief');assert.equal(V.choose(view(second),'nickname',.2),'buddy')
 const outsiders=[{...first,friend:false},{...first,peer:'opaqueC'},clan1,{...first,channel:'public'},{...first,muted:true}]
 for(const cfg of outsiders)assert.equal(V.choose(view(cfg),'nickname',.5),'')
 assert(!JSON.stringify(groups).includes('opaque'))
 pass('P6.03',{clanA:Object.keys(view(clan1).learned),clanB:Object.keys(view(clan2).learned),privateNicknames:['chief','buddy'],restrictedAudiences:outsiders.length})
 const bonus=d=>V.style(groups,{...clan1,now:d*D}).learned.cw||0
 assert(bonus(13)>bonus(44)&&bonus(44)>bonus(144)&&bonus(144)===0)
 const retired={cw:true},filtered=V.style(groups,{...clan1,retired})
 assert(!filtered.learned.cw);assert(!teach(groups,'cw',14,14*D,{...clan1,retired}))
 for(let i=0;i<100;i++)assert.equal(V.choose(filtered,'castle',i/100),'castle wars')
 assert.deepEqual(copy(groups.base),copy(create(12).base))
 pass('P6.04',{bonusAtDays:[13,44,144].map(d=>[d,round(bonus(d))]),retiredSelections:0,filteredDraws:100})
 const bounded=create(13)
 for(let i=1;i<=77;i++)expose(bounded,'wc',{channel:'clan',clan:i},i*3)
 for(let i=1;i<=30;i++)assert(V.contact(bounded,{peer:i,now:240*D+i,kind:'meet'}))
 for(let i=1;i<=35;i++)assert(V.record(bounded,'not retained '+i,241*D+i))
 expose(bounded,'mate',first,242)
 const max=V.limits
 assert.equal(bounded.lex.length,max.phrases);assert.equal(bounded.recent.length,max.frames)
 assert.equal(bounded.social.length,max.contacts)
 assert.equal(V.style(bounded,{peer:1}).affinity,0)
 assert(V.style(bounded,{peer:30}).affinity>0)
 const damaged=copy(bounded)
 damaged.lex[58].points=99
 const recovered=reload(damaged)
 assert.equal(recovered.lex.length,max.phrases-1)
 assert.equal(V.choose(V.style(recovered,first),'nickname',.2),'mate')
 assert.deepEqual(copy(recovered.social),copy(bounded.social))
 assert(!JSON.stringify(recovered).includes('not retained'))
 const bytes=Buffer.byteLength(JSON.stringify(bounded));assert(bytes<16384)
 pass('P6.05',{capacity:{expressions:bounded.lex.length,contacts:bounded.social.length,frames:bounded.recent.length},bytes,malformedDropped:1,unrelatedRetained:recovered.lex.length})
 const clock=create(14),tokens=['hey','yo','hello','ge','ty','wc']
 for(let day=1;day<=3;day++)for(const token of tokens)assert(teach(clock,token,day,day*D))
 const saved=JSON.stringify(clock),again=reload(clock)
 for(const token of tokens)assert(!teach(again,token,3,3*D))
 assert.equal(again.updates,4)
 assert(!teach(again,'hello',5,D));assert.equal(saved,JSON.stringify(again))
 assert.deepEqual(Object.keys(V.style(again,{now:0}).learned),[])
 assert(V.delay(V.style(again,{now:0}),'hi')>0)
 const migrated=V.restore({v:1,id:'v14',seed:clock.seed,publicWords:[{token:'hey',points:10,session:3,at:3*D}]},'v14',0)
 assert.equal(migrated.v,2);assert.equal(V.style(migrated).learned.hey,.1);assert.deepEqual(copy(migrated.base),copy(clock.base))
 const newer=Object.freeze({v:3,id:'v14',future:[1,2,3]}),raw=JSON.stringify(newer)
 assert.throws(()=>V.restore(newer,'v14'),/Unsupported voice version/)
 assert.equal(JSON.stringify(newer),raw)
 pass('P6.06',{duplicateSessionsRejected:tokens.length,dayLimit:again.updates,version1Migrated:migrated.v,unknownVersionPreserved:true,rollbackDelay:V.delay(V.style(again,{now:0}),'hi')})
 const scenarios={friendships:0,disagreements:0,absences:0,returns:0,replacements:0,optouts:0}
 for(let i=0;i<10000;i++){
  if(i%250===0)guard()
  const peer=20000+i,other=peer+10000,p=create(i+3000)
  const ctx={channel:'private',friend:true,peer}
  assert(V.contact(p,{now:0,kind:'help',peer}));scenarios.friendships++
  expose(p,'pal',ctx)
  const initialFriend=V.style(p,ctx)
  assert(initialFriend.affinity>0)
  assert.equal(V.choose(initialFriend,'nickname',.1),'pal')
  assert.equal(V.choose(V.style(p,{...ctx,peer:other}),'nickname',.1),'')
  assert.equal(V.style(p,{peer:other}).affinity,0)
  switch(i%5){
   case 0:
    assert(V.contact(p,{now:4*D,kind:'disagree',peer}))
    assert(V.style(p,ctx).affinity<initialFriend.affinity);scenarios.disagreements++;break
   case 1:
    assert.equal(V.style(p,{...ctx,now:120*D}).affinity,0)
    assert.equal(V.choose(V.style(p,{...ctx,now:120*D}),'nickname',.3),'');scenarios.absences++;break
   case 2:
    assert.equal(V.choose(V.style(reload(p),ctx),'nickname',.5),'pal');scenarios.returns++;break
   case 3:
    assert.equal(V.choose(V.style(V.restore(p,'new'+i,0),ctx),'nickname',.6),'');scenarios.replacements++;break
   case 4:
    assert(V.contact(p,{now:5*D,kind:'optout',peer}))
    assert.equal(V.style(p,ctx).affinity,0)
    assert.equal(V.choose(V.style(p,ctx),'nickname',.7),'')
    assert.equal(say(V.style(p,{...ctx,optout:true}),'level',i).text,'');scenarios.optouts++;break
  }
 }
 pass('P6.07',{...scenarios,disclosures:0})
 const milestones=[1,7,30,90,180,365],evolving=cohort.slice(0,125).map(reload),snapshots=[]
 const intents=['greet','thank','thanks','congrats']
 const learnedTokens=['hey','ty','np','grats','hello','thanks','anytime','nice']
 let observed=0,disabled=0,changedLines=0,rejected=0
 function countDiversity(lines){
  const counts={}
  for(const l of lines)counts[l]=(counts[l]||0)+1
  const leader=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||((a<b)?-1:(a>b)?1:0))[0]
  return {distinct:Object.keys(counts).length,leader,leaderCount:counts[leader]}
 }
 for(let day=1;day<=365;day++){
  if(day%3===1)guard()
  const now=day*D
  for(let i=0;i<evolving.length;i++){
   let p=evolving[i]
   const token=learnedTokens[(i%2)*4+Math.floor((day-1)/7)%4]
   const active=(day+i)%19!==0
   if(active){
    assert(teach(p,token,day,now));observed++
    assert(!teach(cohort[i],token,day,now,{learning:false}));disabled++
   }
   assert(!teach(p,'unapproved',day,now));rejected++
   if(day%31===0)evolving[i]=reload(p)
  }
  if(!milestones.includes(day))continue
  const after=[],before=[]
  let bytes=0,largest=0
  for(let i=0;i<evolving.length;i++){
   const p=evolving[i],n=Buffer.byteLength(JSON.stringify(p))
   if(i%50===0)guard()
   bytes+=n;largest=Math.max(largest,n)
   const active=V.style(p,{now}),baseline=V.style(cohort[i],{now,learning:false})
   assert.deepEqual(copy(p.base),copy(cohort[i].base))
   assert.equal(cohort[i].lex.length,0)
   assert(p.lex.length<=64&&p.lex.every(r=>V.approved(r.token)&&r.points<=30))
   for(let j=0;j<8;j++){
    const intent=intents[j%intents.length],seed=i*10723+j*197
    const out=say(active,intent,seed,{levelUp:true}),base=say(baseline,intent,seed,{levelUp:true})
    assert(out.text&&base.text)
    assert(!out.text.includes('unapproved'))
    if(out.text!==base.text)changedLines++
    before.push(base.text);after.push(out.text)
   }
  }
  assert.equal(after.length,1000)
  const off=countDiversity(before),on=countDiversity(after),drop=1-on.distinct/off.distinct
  assert(drop<=.15,'Phrase diversity loss exceeds 15 percent')
  snapshots.push({day,off,on,drop:round(drop),meanProfileBytes:Math.round(bytes/evolving.length),largest})
 }
 assert(changedLines>0);assert.equal(snapshots.length,milestones.length)
 pass('P6.08',{days:365,residents:evolving.length,observed,disabled,rejected,matchedPerCheckpoint:1000,changedLines,snapshots})
}
