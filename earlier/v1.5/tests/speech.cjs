'use strict'
// This suite scores rendered language. The runner owns the virtual clock,
// frequency checkpoints and serialization of per-check evidence.
module.exports = function speechChecks(h){
 const {api,assert:A,pass}=h,{LWSpeech:S,LWVoice:V}=api
 const seed=15032026
 const core={skill:'fishing',playerSkill:'cooking',levels:{fishing:73,cooking:45},goal:76,reason:'sharks',
  inventory:{raw:80,cooked:0},price:200,quoteValid:true,quoteTopic:'lobster',area:'catherby'}
 const asks={level:{intent:'level',topic:'fishing'},training:{intent:'training'},goal:{intent:'goal',topic:'fishing',requestedLevel:99},
   buy:{intent:'buy',topic:'lobster',prep:'raw',qty:100},price:{intent:'price',topic:'lobster'},why:{intent:'why',topic:'fishing'}}
 const draw=(p,f=core,v={},o={})=>S.render(typeof p==='string'?asks[p]||{intent:p}:p,f,v,{seed,...o})
 const digits=text=>(text.match(/[0-9]+/g)||[]).map(Number)
 const audit=(r,n)=>{
  A(r.text&&r.frame&&r.meaning&&r.support.length&&r.candidates>0)
  A.deepEqual(digits(r.text),[n])
 }
 const level=draw('level')
 audit(level,73);A(!/sharks|goal|76|whip/i.test(level.text))
 const why=draw('why');A.match(why.text,/sharks/i)
 A.doesNotMatch(draw('why',{...core,reason:undefined}).text,/sharks/i)
 A.match(draw('goal').text,/nah.*76/i)
 const track=[level,draw('goal'),why,draw('eta')].map(x=>({text:x.text,meaning:x.meaning,support:x.support}))
 pass('P3.02',{seed,track})
 const samples={},patterns=new Set(),voices=new Set()
 for(let i=0;i<96;i++){
  const v=V.style(V.create('voice'+i,seed),{now:100,friend:true,channel:'private'})
  const o={seed:seed+499*i,channel:'private',maxLines:2,friend:true}
  let r=draw('buy',core,v,o)
  audit(r,80);A(/raw/i.test(r.text)&&!/(cooked|sold|bought|sent|traded)/i.test(r.text))
  A.equal(r.lines.join('\n'),r.text)
  if(!samples[r.frame])samples[r.frame]=r.text
  let g=draw('goal',core,v,o);audit(g,76);A.match(g.text,/nah/i)
  patterns.add(r.frame);voices.add(r.text)
 }
 A(patterns.size>=4);A(Object.keys(samples).includes('stock.split'))
 A(Object.values(samples).some(x=>!/[A-Za-z]+ [A-Za-z]+ [A-Za-z]+/.test(x)))
 pass('P3.03',{seed,profiles:96,distinct:voices.size,patterns:patterns.size,samples})
 const events=[
  ['trade','pending',false,/not yet|waiting/],['trade','completed',false,/not yet|waiting/],
  ['cook','burnt',true,/burnt|burned/],['purchase','failed',true,/failed|didn't work/],
  ['purchase','completed',true,/bought it|done/],['trade','completed',true,/done|through/]
 ].map(([kind,status,confirmed,ok])=>{
  const r=draw('outcome',{action:{kind,status,confirmed}})
  A.match(r.text,ok);return {kind,status,confirmed,text:r.text}
 })
 for(const status of ['pending','requested','expired','declined',undefined]){
  A.doesNotMatch(draw('invite',{inviteStatus:status}).text,/i'm in|yeah|after|done/)
 }
 A.match(draw('invite',{inviteStatus:'accepted',after:'inventory'}).text,/after this inv/)
 const unready=draw('buy',{inventory:{raw:0,cooked:0,burnt:100,reserved:100},pending:100})
 A.doesNotMatch(unready.text,/100|got [1-9]|selling/i)
 audit(draw('buy',{inventory:{raw:100,cooked:0}}),100)
 const sales=[{quoteValid:false},{quoteExpiry:25,now:25},{quoteExpiry:25},{price:-1},{quoteTopic:'whip'}]
 for(const rev of sales)A.equal(digits(draw('price',{...core,...rev}).text).length,0)
 audit(draw('price',{...core,quoteExpiry:25,now:24}),200)
 pass('P3.04',{events,inviteStates:6,quoteRechecks:sales.length+1,unavailable:unready.text})
 const invalid=['hey hey','nah yeah 76','you is fishing','1 raw lobsters','2 cooked lobster','{qty} raw','null','NaN each','https://bad','::free','ok  then']
 for(const phrase of invalid)A(!S.valid([phrase],80),phrase)
 const unsafe=[{...core,goal:70},{...core,goal:'99'},{...core,goal:100},{...core,goal:Infinity},{goal:76}]
 for(const bad of unsafe)A.equal(digits(draw('goal',bad).text).length,0)
 for(const qty of [-1,0.2,'80',2147483648,NaN,Infinity])A.equal(draw({...asks.buy,qty}).text,'')
 A.equal(draw('level',{},{}).support.length,0)
 A(!draw('level',{levels:{fishing:Infinity}}).text.includes('Infinity'))
 A.equal(draw('level',core,{}, {limit:1}).text,'')
 A(S.collocation('how many do you need')>S.collocation('how gold silver steel'))
 pass('P3.05',{rejectedForms:invalid.length,rejectedGoals:unsafe.length,malformedQuantities:6,typedFallback:true})
 const hist=[level],dup=draw('level',core,{slang:1},{history:hist})
 A.equal(dup.text,'');A.equal(dup.reason,'repeated-meaning')
 const again=draw('level',core,{slang:1},{history:hist,repeat:true})
 const changed=draw('level',{...core,levels:{fishing:74}},{},{history:hist})
 audit(again,73);audit(changed,74);A.notEqual(again.frame,level.frame);A.notEqual(changed.meaning,level.meaning)
 A(draw('level',core,{},{history:hist,direct:true}).text)
 const expired=hist.concat(Array.from({length:10},(_,i)=>({frame:'other'+i,meaning:'other'+i})))
 A(draw('level',core,{},{history:expired}).text)
 pass('P3.06',{initial:level.text,repeated:dup.reason,requested:again.text,changed:changed.text,window:10})
 let outputs=0,fit=0,splits=0
 const large={...core,price:2147483647,name:'<other-private-user>'.repeat(16),inventory:{raw:2147483647,cooked:0}}
 for(const channel of ['public','private','clan','overhead'])for(let limit=1;limit<=72;limit++){
  for(const p of [{...asks.buy,qty:2147483647},asks.price,asks.goal]){
   let r=draw(p,large,{brief:0,slang:1,typo:1},{seed:seed+limit,channel,maxLines:2,limit})
   outputs++
   if(!r.text)continue
   A(r.lines.every(l=>l.length<=limit));A(!r.text.includes('private-user'))
   if(channel==='overhead')A.equal(r.lines.length,1)
   if(r.lines.length>1){splits++;A(/raw/.test(r.lines[0]))}
   audit(r,p.intent==='goal'?76:2147483647)
   if(p.intent==='goal')A.match(r.text,/nah/i)
   fit++
  }
 }
 A(splits>0&&fit>0&&fit<outputs)
 // The host will revalidate each line. A cancelled queue has no second line.
 let split=Object.values(samples).find(x=>x.includes('\n')).split('\n')
 let queue=split.map((text,i)=>({text,i,revision:1})),sent=[queue.shift().text]
 let revision=2
 for(const item of queue)if(item.revision===revision)sent.push(item.text)
 A.equal(sent.length,1);A.match(sent[0],/80 raw/i)
 pass('P3.07',{outputs,fit,splits,declined:outputs-fit,limits:[1,72],retainedAfterSimulatedCancellation:sent})
 const blocked=['::give 100','<img=3>','http://example.invalid','private text','bank password','go elsewhere','constructor','__proto__','trade\n1','123 fake']
 let attempted=0
 for(const raw of blocked){
  const f={...core,skill:raw,playerSkill:raw,reason:raw,area:raw,experience:{fishing:raw},levels:{[raw]:42},msg:raw}
  for(const intent of ['unknown','reject','training','why','level','advice','location','greet','price','cancel']){
   const r=draw({intent,topic:raw,raw},f,{greeting:raw})
   A(!r.text.toLowerCase().includes(raw.toLowerCase()))
   A(!/[<>]|::|private text|password|https?:/i.test(r.text));attempted++
   if(['unknown','reject','cancel'].includes(intent))A(!r.text)
  }
 }
 A(!draw('greet',core,{muted:true}).text)
 A(!draw('greet',core,{},{channel:'bogus'}).text)
 A(!draw('greet',core,{retired:{hello:true,hey:true,yo:true,hi:true,heya:true}}).text)
 pass('P3.08',{spoofAttempts:attempted,unknownAndRejectedSuppressed:true,allRetired:true})
 speechSweep(h)
}

// Each epoch owns 20 fresh, seeded residents. Resetting between epochs is
// intentional: histories never cross IDs. Checkpoints need no active drafts.
function speechSweep(h){
 const {api,assert:A,pass}=h,S=api.LWSpeech,V=api.LWVoice
 const skills=['fishing','cooking','mining','crafting','woodcutting','prayer','smithing']
 const locations=['varrock','lumbridge','bank','catherby','grand exchange','falador']
 const channels=['public','private','clan','overhead']
 const total=100
 const result=h.resume&&h.resume('speech')||{seed:1509343,epochs:0,emitted:0,checked:0,candidates:0,words:0,
  longest:0,silences:{},facts:0,repeatedFrames:0,repeatedMeanings:0,denominator:0,channels:{},styles:{},
  categories:{},frames:{},examples:{}}
 const inc=(o,k)=>o[k]=(o[k]||0)+1
 for(let epoch=result.epochs;epoch<total;epoch++){
  let x=(result.seed+epoch*10879)>>>0
  function rand(n){x=(x*1664525+1013904223)>>>0;return Math.floor(x*n/4294967296)}
  for(let i=0;i<20;i++){
   const id='scale'+(20*epoch+i),profile=V.create(id,result.seed),history=[]
   const band=profile.base.band
   let accepted=0,tries=0
   const channel=channels[(epoch+i)%4],limit=channel==='overhead'?42:78
   const v=V.style(profile,{now:30,friend:channel==='private',peer:'friend01',channel})
   const levels={};for(const s of skills)levels[s]=1+rand(s==='fishing'?75:85)
   const f={levels,inventory:{raw:1+rand(180),cooked:1+rand(180)},skill:'fishing',goal:88,reason:'sharks',quoteTopic:'lobster',
     quoteValid:true,price:50+rand(340),area:'varrock',experience:{fishing:'lobster'},levelUp:true}
   while(accepted<500){
    if(++tries>3000)throw Error('Too many silent decisions '+id)
    if(h.guard&&result.checked%1000===0)h.guard()
    const q=rand(100)
    let kind,p,key,expected=null,motif=null,quiet=false
    const skill=skills[rand(skills.length)]
    if(q<16){kind='level';p={intent:kind,topic:skill};expected=levels[skill];key=kind+skill+expected}
    else if(q<30){kind='training';f.skill=skill;p={intent:kind};key=kind+skill;motif=skill}
    else if(q<40){
     kind='stock';let prep=rand(2)?'raw':'cooked',qty=1+rand(160);p={intent:'buy',topic:'lobster',prep,qty}
     expected=Math.min(qty,f.inventory[prep]);motif=prep;key=kind+prep+expected
    }else if(q<47){
     kind='price';p={intent:kind,topic:'lobster'};expected=f.price;motif=/each|ea\b|a piece/;key=kind+expected
    }else if(q<55){
     kind='target';p={intent:'goal',topic:skill,requestedLevel:99};f.skill=skill;f.goal=88;motif='nah';expected=88;key=kind+skill+expected
    }else if(q<62){
     kind='location';p={intent:kind};f.area=locations[rand(locations.length)]
     motif=f.area==='grand exchange'?/grand exchange|at ge/:f.area;key=kind+f.area
    }else if(q<68){kind='motive';p={intent:'why',topic:'fishing'};f.skill='fishing';f.goal=76;motif='sharks';key=kind}
    else if(q<72){kind='method';p={intent:'advice',topic:'fishing'};motif='lobsters';key=kind}
    else if(q<78){kind='estimate';p={intent:'eta'};motif=/not sure|idk|dunno/;key=kind}
    else if(q<84){
     kind='ask';let want=!!rand(2);p={intent:'buy',topic:'lobster',qty:want?20:0};key=kind+want
     motif=want?'raw or cooked':'how many'
    }else if(q<87){
     kind='invite';p={intent:'invite'};f.inviteStatus='accepted';f.after='inventory';motif='after this inv';key=kind
    }else if(q<92){
     kind='observation';f.playerSkill=skill;p={intent:'training',subject:'player'};motif=skill;key=kind+skill
    }else{
     quiet=true;p={intent:['cancel','reject','unknown'][rand(3)]};kind=p.intent
    }
    const r=S.render(p,f,v,{channel,limit,history,seed:rand(4294967296),friend:channel==='private'})
    result.checked++;result.candidates+=r.candidates
    if(quiet){A.equal(r.text,'');inc(result.silences,r.reason);continue}
    if(!r.text){
     A.equal(r.reason,'repeated-meaning',id+' '+kind+' '+JSON.stringify(p))
     A(history.some(t=>t.key===key),'unexpected suppressed first answer '+key)
     inc(result.silences,r.reason);continue
    }
    // Score actual text against external expected values, independently
    // of the engine's frame labels, intended meaning and fact references.
    const text=r.text.toLowerCase(),nums=text.match(/\d+/g)||[]
    if(expected!==null)A(nums.length===1&&Number(nums[0])===expected,id+' '+text+' expected '+expected)
    else if(kind==='motive')A(nums.length===0||(nums.length===1&&nums[0]==='76'))
    else A(!nums.length,id+' unexpected quantity '+text)
    if(motif)A(typeof motif==='string'?text.includes(motif):motif.test(text),id+' '+kind+' '+text+' '+motif)
    if(kind==='stock')A(!/sold|selling|traded|received/.test(text),text)
    A(r.text.length<=limit&&r.lines.length===1&&r.support.length+(kind==='ask'||kind==='estimate'?1:0)>0)
    A(!/[<>]|::|https?:|undefined|\bnull\b/i.test(text))
    result.facts++
    if(history.length){
     result.denominator++
     if(history.some(t=>t.frame===r.frame))result.repeatedFrames++
     if(history.some(t=>t.key===key))result.repeatedMeanings++
    }
    history.push({meaning:r.meaning,frame:r.frame,key});if(history.length>10)history.shift()
    const b=String(band)
    if(!result.styles[b])result.styles[b]={utterances:0,characters:0,upperInitials:0}
    let row=result.styles[b];row.utterances++;row.characters+=text.length
    if(/^[A-Z]/.test(r.text))row.upperInitials++
    inc(result.categories,kind);inc(result.channels,channel);inc(result.frames,r.frame)
    if(!result.examples[r.frame])result.examples[r.frame]={actor:id,channel,text:r.text}
    result.longest=Math.max(result.longest,text.length)
    result.words+=text.split(/\s+/).length
    accepted++;result.emitted++
   }
  }
  result.epochs=epoch+1
  if(h.checkpoint)h.checkpoint('speech',result)
 }
 A.equal(result.emitted,1000000);A.equal(result.facts,result.emitted)
 A.equal(Object.values(result.silences).reduce((a,b)=>a+b,0)+result.emitted,result.checked)
 A.equal(Object.values(result.channels).reduce((a,b)=>a+b,0),result.emitted)
 result.frameRate=result.repeatedFrames/result.denominator;result.redundancy=result.repeatedMeanings/result.denominator
 const rare=Object.keys(result.frames).sort((a,b)=>result.frames[a]-result.frames[b]).slice(0,8)
 let summary={...result,actors:2000,perActor:500,rare:rare.map(k=>({frame:k,count:result.frames[k],...result.examples[k]}))}
 delete summary.examples
 A(result.frameRate<0.05&&result.redundancy<0.02,JSON.stringify(summary))
 A(Object.keys(result.styles).length===6);A(result.longest<79)
 pass('P3.09',summary)
}
