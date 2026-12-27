'use strict'
// Semantic assertions against the compiled dictionary and conversation runtime.
// Scaled inputs are deterministic variations of authored fixtures. Report raw
// and distinct counts separately. They do not replace the sealed human prompts.
const compiler=require('../language/compile.cjs'),fs=require('node:fs'),path=require('node:path')
module.exports=function(h){
 const {api,assert,pass}=h,{LWLex:l,LWParse:p,LWSpeech:s}=api
 const rows=compiler.rows(),built=compiler.compile(rows),code=fs.readFileSync(path.join(__dirname,'../language/lex.js'),'utf8')
 assert.equal(built.script.trim(),code.replace(/\r/g,'').trim())
 assert(l.forms===36000&&l.concepts>=660)
 const coverage=require('../tools/dictionary.cjs').audit(h,rows)
 const f={skill:'fishing',levels:{fishing:73,cooking:52,woodcutting:43},goal:76,reason:'sharks',playerSkill:'cooking',
  area:'bank',price:200,quoteValid:true,quoteTopic:'lobster',inventory:{raw:80,cooked:0}}
 const parse=(text,last={},facts=f)=>p.parse(text,last,facts)
 const render=(parsed,facts=f,seed=1)=>s.render(parsed,facts,{}, {seed,channel:'public',limit:80})
 const match=(text,key)=>l.lookup(text).some(e=>e.label===key)
 const forms=['lobs','raw lobs','cooked lobsters'].map(text=>parse('buying '+text))
 assert.deepEqual(forms.map(q=>q.prep),['','raw','cooked']);assert(forms.every(q=>q.topic==='lobster'))
 assert.equal(l.byItem(379).prep,'cooked');assert.equal(l.byItem(377).prep,'raw')
 assert.equal(l.byItem(379).topic,'lobster');assert.equal(l.byItem(-1),null)
 pass('P1.01',{meanings:forms.map(q=>q.meaning),item377:l.byItem(377),item379:l.byItem(379)})
 assert.equal(parse('wc lvl?').topic,'woodcutting');assert.equal(parse('wanna cw?').topic,'castle wars')
 assert.equal(parse('pc?').intent,'clarify');assert.equal(parse('pc whip?').intent,'price');assert.equal(parse('wanna pc?').topic,'pest control')
 pass('P1.02',{wc:'woodcutting',cw:'castle wars',pc:['clarify','price','pest control']})
 for(const t of ['sellin lobz','sellin l0bs'])assert.equal(parse(t).topic,'lobster')
 const quantities={'1k':1000,'1.5k':1500,'15k':15000,'1,000':1000,'2.345m':2345000}
 for(const [t,n] of Object.entries(quantities))assert.equal(parse('wtb '+t+' raw lobs').qty,n)
 const malformed=['-2','1.2','1.5555k','9999999999','1,2','1o0','5 or 6','1 k','200 ea','30 gp','1 million']
 for(const t of malformed)assert.equal(parse('buying '+t+' lobs').intent,'clarify')
 assert.equal(parse('selling 100 raw lobs 150 each').intent,'clarify')
 for(const who of ['@Fishing','@MINE','@Lobs','@fish_king'])assert(!l.lookup(who).length)
 pass('P1.03',{quantities,malformed:malformed.length+1,protectedNames:4,reviewedTypos:2})
 for(const t of ['fishing_king','beachcw','showcase','lobs102','lobsterpot123','mywcfriend'])assert(!l.lookup(t).length)
 for(const t of ['FISHING     guild!!','🐟 FiShiNg   guild','fishing / guild'])assert.deepEqual(Array.from(l.lookup(t),r=>r.label),['fishing guild'])
 assert(!match('fishing rod','fishing'));assert(match('fishing rod','fishing rod'))
 pass('P1.04',{embedded:6,multiword:4})
 const add={id:'item.spindle',kind:'item',label:'test spindle',forms:[],approved:true,items:{raw:99100}}
 const pending={...add,id:'location.newtown',kind:'location',label:'newtown',approved:false}
 const view=compiler.compile([pending,add])
 assert.equal(view.concepts,1);assert.deepEqual(view.diff.skipped,['location.newtown'])
 for(const t of ['where is the pearl gate quest','where is moonhill','feathers of the sun quest']){
  const r=render(parse(t))
  assert(!r.text||r.meaning.startsWith('ask/'))
 }
 pass('P1.05',{approved:view.diff.added,withheld:view.diff.skipped,unsupported:3})
 const moved={...add,label:'oak spindle'},old={id:'item.spool',kind:'item',label:'test spool',forms:[],approved:true}
 assert.throws(()=>compiler.compile([add,add]),/duplicate concept/)
 assert.throws(()=>compiler.compile([add,{...old,items:add.items}]),/duplicate item/)
 assert.throws(()=>compiler.compile([add,{...old,label:add.label}]),/duplicate alias/)
 const diff=compiler.compile([moved,{...old,removed:true}],[add,old])
 assert.deepEqual(diff.diff.renamed,[add.id]);assert.deepEqual(diff.diff.removed,[old.id])
 assert.equal(diff.script,compiler.compile([moved]).script)
 pass('P1.06',{diff:diff.diff,invalidRejected:3,concepts:l.concepts,forms:l.forms,rebuilt:true,coverage})
 const matrix={}
 for(const ch of ['public','private','clan','overhead']){
  const answer=s.render(parse('hey'),f,{greeting:'howdy'},{seed:3,channel:ch,limit:80}).text.toLowerCase().replace(/[^a-z ]/g,'')
  assert.equal(answer==='howdy',ch==='clan')
  for(const word of ['lobz','hiyooo'])assert(!l.output(word,ch))
  assert(match('lobz','lobster'));assert.equal(l.lookup('hiyooo').length,0)
  assert(l.allowed(answer,ch),'invalid greeting '+answer)
  matrix[ch]=answer
 }
 pass('P1.07',{matrix,inputOnly:'lobz',retired:'hiyooo'})
 const pool={common:[],rare:[],misspelling:[],negative:[]}
 for(const r of rows){
  for(const a of [{text:r.label,send:true},...r.forms]){
   if(a.retired||a.text==='pc')continue
   const k=!a.send&&!a.tag?'misspelling':/skill|talk|concept/.test(r.kind)?'common':'rare'
   pool[k].push([a.text,r.id])
   pool.negative.push(['user_'+a.text.replace(/ /g,'_'),''])
  }
 }
 const variants=[
  ['',''],['... ','?'],['! ','!'],['[',']'],['🐟 ',' ...'],['🪓 ',' ??'],[' ','...'],['? ',' '],
  ['','!!!'],[': ',' ?'],['*** ',' ***']
 ]
 function variant(text,i){const [a,b]=variants[i%variants.length];return a+(i%2?text.toUpperCase():text).replace(/ /g,i%3?'  ':' ')+b}
 const score={},unique=new Set()
 for(const [k,total] of Object.entries({common:30000,rare:40000,misspelling:10000,negative:20000})){
  const data=pool[k],report=score[k]={total,hits:0,incorrect:0,unknown:0}
  for(let i=0;i<total;i++){
   const [form,id]=data[(i*719)%data.length],t=variant(form,Math.floor(i/data.length)),got=l.lookup(t)
   unique.add(t)
   if(!got.length)report.unknown++
   if(id?got.length===1&&got[0].id===id:!got.length)report.hits++
   else report.incorrect++
  }
  assert(report.hits/total>=(k==='negative'?0.99:0.97),JSON.stringify(score))
 }
 pass('P1.08',{messages:100000,distinct:unique.size,score})
 unique.clear()
 const sub=[parse('what am I training?'),parse('what are u training?')]
 assert.deepEqual(sub.map(r=>r.subject),['player','self'])
 assert.deepEqual(sub.map(r=>r.topic),['cooking','fishing'])
 assert(render(sub[0]).text.includes('cooking'));assert(render(sub[1]).text.includes('fishing'))
 const obscured={...f,playerSkill:''}
 assert.equal(parse('what is my fishing level?').subject,'player')
 assert.equal(parse('his level?').intent,'clarify')
 assert.equal(render(parse('what am I training?',{},obscured),obscured).meaning,'uncertain/other-activity')
 pass('P2.01',{subjects:sub.map(q=>q.subject),visible:sub.map(q=>q.topic),nonvisible:'uncertain'})
 const q=parse('how much?',parse('buying 100 raw lobs'))
 const expired=render(q,{...f,now:101,quoteExpiry:100,quoteValid:false}),valid=render(q),absent=render(parse('how much?',{},{}),{})
 assert(valid.text.includes('200'));assert(expired.meaning.startsWith('decline/'));assert(absent.meaning.startsWith('ask/'))
 assert.equal(parse('how much?',parse('going for 99?')).intent,'goal')
 assert.equal(parse('price of a mystery flower?',q).intent,'clarify')
 pass('P2.02',{price:valid.meaning,expired:expired.meaning,missing:absent.meaning,afterGoal:'goal'})
 const chain=(lines,facts=f)=>{let last={};return lines.map(t=>last=parse(t,last,facts))}
 const trip=chain(['lvl?','going for 99?','why 76?','how long?'])
 assert.deepEqual(trip.map(t=>t.intent),['level','goal','why','eta']);assert(trip.every(r=>r.topic==='fishing'))
 assert.equal(trip[1].requestedLevel,99)
 const replies=trip.map(r=>render(r).meaning)
 assert.deepEqual(replies,['level/fishing/73','goal/fishing/76','reason/sharks','time/unknown'])
 pass('P2.03',{intents:trip.map(t=>t.intent),meanings:replies})
 const links=chain(['cooking lvl?','price of whip?','what about your level?'])
 assert.deepEqual(links.map(t=>t.topic),['cooking','whip','cooking']);assert.equal(render(links[2]).meaning,'level/cooking/52')
 assert.equal(parse('lvl?',{},{}).intent,'clarify')
 pass('P2.04',{topicTrail:links.map(r=>r.topic),unresolved:'clarify'})
 const rev=chain(['buying 100 lobs','raw btw','only 50 actually'])
 assert.deepEqual(rev.map(t=>t.qty),[100,100,50]);assert.deepEqual(rev.map(t=>t.prep),['','raw','raw'])
 assert.equal(render(rev[2]).meaning,'stock/raw/50')
 assert.equal(parse('selling lobs?',rev[2]).qty,0)
 assert.equal(parse('selling lobs?',rev[2]).prep,'')
 pass('P2.05',{revisions:rev.map(r=>r.meaning),latest:render(rev[2]).meaning})
 function world(facts=f){
  const c=api.LWChat.create({seed:123,lines:2})
  const residents=[{id:'r',profile:api.LWVoice.create('r',123),facts}]
  return (now,...events)=>c.step({now,residents,events})
 }
 const message=(id,text,sender='a',channel='public')=>({id,text,sender,displayName:'Twin',to:'r',channel,thread:'common'})
 const split=world()
 split(0,message('one','fishing lvl?','a','private'),message('two','cooking lvl?','b'))
 const done=split(12).delivered
 assert.equal(done.length,2)
 for(const msg of done){
  assert.equal(msg.recipient,msg.channel==='private'?'a':'b')
  assert.equal(msg.meaning,msg.channel==='private'?'level/fishing/73':'level/cooking/52')
 }
 const next=split(16,message('three','and level?','a','private'),message('four','and level?','b'))
 assert.deepEqual(Array.from(next.trace.filter(t=>t.state==='parsed'),r=>r.topic),['fishing','cooking'])
 pass('P2.06',{recipients:Array.from(done,q=>[q.channel,q.recipient,q.meaning]),retainedSubjects:2})
 const absentFacts=['where is the lantern of dusk quest?','whats in their bank?','I heard u have 99 fishing, is that true?']
 const provenance=absentFacts.map(text=>render(parse(text)))
 assert(provenance.every(o=>o.support.length===0&&(!o.text||o.meaning.startsWith('ask/'))))
 pass('P2.07',{responses:provenance.map(o=>o.meaning||'silent'),unsupportedClaims:0,expanded:require('./expanded.cjs')(h)})
 const turn=world({...f,inventory:null})
 const question='fish lvl and selling any?'
 assert.equal(parse(question).secondary,'buy')
 turn(0,message('first',question))
 const a=turn(10);assert.equal(a.delivered[0].meaning,'level/fishing/73');assert.equal(a.pending,1)
 const reroute=turn(11,message('repair','no i meant your cooking lvl'))
 assert(reroute.trace.some(t=>t.state==='dropped'&&t.id==='first'))
 const b=turn(21);assert.equal(b.delivered.length,1);assert.equal(b.delivered[0].meaning,'level/cooking/52')
 pass('P2.08',{first:a.delivered[0].meaning,second:b.delivered[0].meaning,superseded:a.pending})
 // Independent labels use hand-written fixtures, not output text matching.
 const labels=[
  ['level','self','fishing',['fishing lvl?','what level fishin?','how high is ur fishing?','what lvl fish','ur fishing lv?']],
  ['level','self','cooking',['cook lvl?','cooking level?','how high is ur cooking','whats ur cooking lvl']],
  ['training','self','fishing',['what are you training?','working on anything?','what r u training rn?','what u doing?']],
  ['training','player','cooking',['what am I training','what am i doing?','what am I working on?','guess what im training']],
  ['goal','self','fishing',['going for 99?','whats your goal?','aiming for 76?','target?']],
  ['price','self','lobster',['price of lobs?','pc lobs?','hm raw lobster','whats the cost of lobsters?']],
  ['buy','self','lobster',['anyone selling # raw lobs?','buying # raw lobz','wtb # raw lobster','need # raw l0bs']],
  ['invite','self','castle wars',['wanna cw?','join cw?','want to play castle wars?','up for cw?']],
  ['eta','self','fishing',['how long?','how much longer?','eta?']],
  ['why','self','fishing',['why 76?','what for?','how come?']]
 ]
 const categories={},paths={},topics={},checks={direct:0,answer:0,silent:0,quiet:0,clarify:0,clarified:0,quantity:0,qtyCorrect:0,repairs:0,resolved:0}
 let intended=0,matched=0,rendered=0,turns=0
 function measure(target,key,ok){
  const m=target[key]||(target[key]={total:0,correct:0})
  m.total++;if(ok)m.correct++
 }
 function hear(q,kind,topic,key,expected,seed){
  const out=render(q,f,seed);turns++
  const hit=q.intent===kind&&(!topic||topic===q.topic)
  const okay=hit&&(expected==='silent'?!out.text:!!out.text&&out.meaning.startsWith(expected))
  measure(paths,key,okay)
  if(expected==='silent'){checks.quiet++;if(!out.text)checks.silent++}
  if(kind==='clarify'){checks.clarify++;if(okay)checks.clarified++}
 }
 const suffix=['',' plz',' atm',' mate',' bro',' rn','?',' please',' :)',' lol',' today',' btw',' dude',' friend',' guys',' ty',' now',' still',' bud',' quick question',' thx']
 const before=['','hey ','yo ','hi ','hey there ','mate ','yo dude ','hiya ','erm ','btw ','hello ','guys ','quick question ','hey bud ','so ','hey mate ','anyway ','ok ','yo mate ','oh ','ah ','hmm ','umm ','hi there ']
 const queries=new Set(),sequences=new Set()
 for(let i=0;i<50000;i++){
  const j=i%labels.length,k=Math.floor(i/labels.length)
  const [kind,subject,topic,variants]=labels[j],n=k+1
  const parts=Math.floor(k/variants.length)
  const txt=before[parts%before.length]+variants[k%variants.length].replace('#',n)+suffix[Math.floor(parts/before.length)%suffix.length]
  const text=parts>=before.length*suffix.length?txt.toUpperCase():txt
  queries.add(text)
  const r=parse(text),intentOK=r.intent===kind&&r.subject===subject,topicOK=r.topic===topic
  if(intentOK) intended++
  if(topicOK) matched++
  if(kind==='buy'){checks.quantity++;if(r.qty===n&&r.prep==='raw')checks.qtyCorrect++}
  measure(categories,kind,intentOK);measure(topics,topic,topicOK)
  const answer=render(r,f,i+1)
  rendered++
  checks.direct++;if(intentOK&&topicOK&&answer.text&&!answer.meaning.startsWith('ask/'))checks.answer++
  let m,seq=[]
  function say(line,expected,newTopic,key,prefix){
   const sample=Math.floor(i/5)
   if(!seq.length)line=before[sample%before.length]+line
   else if(seq.length===1)line+=suffix[Math.floor(sample/before.length)%suffix.length]
   else if(seq.length===2)line=before[Math.floor(sample/(before.length*suffix.length))%before.length]+line
   m=parse(line,m);seq.push(line);hear(m,expected,newTopic,key,prefix,i+1)
  }
  switch(i%5){
   case 0:
    say(k%2?'fish lvl?':'lvl?','level','fishing','topic','level/fishing/')
    say('going for '+(74+i%26)+'?','goal','fishing','topic','goal/fishing/76')
    say('why 76?','why','fishing','topic','reason/sharks')
    say('how long?','eta','fishing','topic','time/unknown');break
   case 1:
    say('buying '+(i+1)+' lobs','buy','lobster','order','ask/prep')
    say('raw btw','buy','lobster','order','stock/raw/')
    say('only '+(i%79+1)+' actually','buy','lobster','order','stock/raw/'+(i%79+1))
    say('nvm got some','cancel','','closed','silent');break
   case 2:
    say(k%2?'pc?':'PC','clarify','','ambiguity','ask/')
    say('pc on lobs?','price','lobster','ambiguity','price/lobster/')
    say('forgot it, nvm','cancel','','closed','silent');break
   case 3:
    say('what am i training?','training','cooking','subject','')
    say('what are u training?','training','fishing','subject','')
    say('what is my bank balance','reject','','private','silent');break
   case 4:
    say('fish lvl','level','fishing','repair','level/fishing/')
    say('no i meant your cooking lvl','level','cooking','repair','level/cooking/')
    checks.repairs++;if(m.topic==='cooking'&&m.intent==='level')checks.resolved++
    say('and fishing?','level','fishing','repair','level/fishing/');break
  }
  sequences.add(seq.join('|'))
 }
 const report={questions:50000,uniqueQuestions:queries.size,intentSubject:intended,correctTopic:matched,categoryResults:categories,topics,
  conversations:50000,conversationFamilies:5,uniqueTurnSequences:sequences.size,conversationTurns:turns,
  evaluations:rendered+turns,paths,checks}
 function threshold(hit,n,rate=0.95){assert(hit/n>=rate,JSON.stringify(report))}
 threshold(intended,50000);threshold(matched,50000);threshold(checks.answer,checks.direct);threshold(checks.qtyCorrect,checks.quantity,1)
 threshold(checks.silent,checks.quiet,1);threshold(checks.clarified,checks.clarify);threshold(checks.resolved,checks.repairs)
 for(const o of Object.values({...categories,...paths}))threshold(o.correct,o.total)
 pass('P2.09',report)
}
