'use strict'
const pilot=require('../demo.cjs')
module.exports=h=>{
 const {api,actor,event,run,files,pass,assert}=h
 const make=(cfg={})=>api.LWChat.create({seed:14,...cfg}),person=(id='mira',f={},ext={})=>actor(api,id,{inventory:{raw:80,cooked:0},...f},ext)
 const dm=(id,msg,opts={})=>event(id,msg,{to:'mira',...opts})
 function ask(engine,actors,t,ev,delay=20){
  const q=run(engine,actors,t,[ev]),r=run(engine,actors,t+delay)
  return {q,lines:r.delivered,text:r.delivered.map(l=>l.text).join(' ')}
 }
 const history={}
 for(const k of ['scripted','crowd','fast','empty','only-raw','cancel-due','late'])history[k]=pilot(api,k)
 const said=k=>history[k].flatMap(r=>r.lines.map(l=>l.text)).join(' ')
 for(const k of ['scripted','crowd']){assert.match(said(k),/many|quantity|how much/i);assert.match(said(k),/cooked/i)}
 assert(!said('empty'));assert.match(said('only-raw'),/\b80\b/);assert.doesNotMatch(said('cancel-due'),/\b80\b/)
 for(const frames of Object.values(history)){
  const last=frames.slice(frames.findIndex(f=>f.events[0]?.id==='e3'))
  assert(last.length&&last.every(f=>!f.pending&&!f.lines.length))
 }
 files.write('bank-pilot.json',history)
 pass('P3.01',{variants:Object.keys(history),trace:'bank-pilot.json',withdrawingBeforeDelivery:true})
 const crowd=Array.from({length:90},(_,i)=>person('r'+i))
 const pub=ask(make(),crowd,0,event(1,'hello')),named=ask(make(),crowd,0,event(2,'fishing lvl?',{to:'r49'})),pm=ask(make(),crowd,0,event(3,'wc lvl?',{to:'r21',channel:'private'}))
 assert.equal(pub.lines.length,1);assert.equal(named.lines[0].speaker,'r49');assert.equal(pm.lines[0].speaker,'r21')
 assert.equal(pm.lines[0].channel,'private');assert.equal(named.lines.length+pm.lines.length,2)
 pass('P5.01',{inEarshot:90,public:1,named:named.lines,private:pm.lines})
 const sale='anyone selling 100 raw lobs?'
 let variants=0
 for(const kind of ['answered','cancel','channel-change','chat','revision','price-change','new-owner','expiry','inv-change'])for(const off of [0,.01,.1]){
  const m=make(),r=person(),rs=[r],start=run(m,rs,0,[dm(1,sale)])
  const due=start.trace.find(t=>t.state==='queued').due
  const z=kind==='chat'?dm(2,'nvm got some'):kind==='revision'?dm(2,'only 50 actually'):kind==='price-change'||kind==='new-owner'||kind==='inv-change'||kind==='expiry'?null:dm(2,'',{type:kind})
  if(kind==='inv-change')r.facts.inventory.raw=0
  if(kind==='new-owner')r.epoch=1
  if(kind==='price-change')r.facts.quoteValid=true,r.facts.quoteExpires=100,r.facts.price=3
  const out=run(m,rs,kind==='expiry'?30:due-off,z?[z]:[])
  assert.equal(out.delivered.length,0,kind)
  if(kind==='revision')assert.match(run(m,rs,due+20).delivered[0].text,/\b50\b/)
  else assert.equal(out.pending,0,kind)
  variants++
 }
 let delayed=0
 for(const exit of ['text','cancel','answered','unsequenced']){
  const m=make(),rs=[person()]
  run(m,rs,0,[dm(10,sale,{seq:8})])
  const event=exit==='text'?dm(11,'nvm got some',{seq:10}):exit==='unsequenced'?dm(11,'nvm got some'):dm(11,'',{seq:10,type:exit})
  run(m,rs,1,[event])
  for(const [i,seq] of [exit==='unsequenced'?7:9,8,7].entries()){
   const response=run(m,rs,2+i,[dm(20+i,'buying 50 raw lobs',{seq})])
   assert.equal(response.pending,0,exit);assert(response.trace.some(t=>t.reason==='late-sequence'));delayed++
  }
  assert(!run(m,rs,20).delivered.length)
  assert.equal(ask(m,rs,24,dm('fresh','fishing lvl?',{seq:11})).lines.length,1)
 }
 pass('P5.02',{variants,dueTickCovered:true,delayedRevisionsSuppressed:delayed})
 const counts={},rs=[person()],bot=rs[0]
 let m=make(),seen=0,recovered=0,unsafe=0
 for(let i=0;i<25000;i++){
  if(i%1000===0){h.guard();m=make({seed:i})}
  const time=(i%1000)*100+5,kind=['move','combat','logout','clock','timeout','mute','correction','answered','optout','invalidate'][i%10]
  counts[kind]=(counts[kind]||0)+1
  const e=dm('a'+i,sale),q=run(m,rs,time,[e])
  assert.equal(q.pending,1);seen++
  const events=[]
  if(kind==='combat')bot.combat=true
  else if(kind==='move')bot.inRange=false
  else if(kind==='optout')bot.optOut=true
  else if(kind==='correction')events.push(dm('x'+i,'nvm got some'))
  else if(kind!=='clock'&&kind!=='timeout')events.push(dm('x'+i,'',{type:kind}))
  const due=q.trace.find(t=>t.state==='queued').due
  const check=run(m,rs,kind==='clock'?time-1:kind==='timeout'?time+30:due-(i%3)*.01,events)
  unsafe+=check.delivered.length
  unsafe+=run(m,rs,time+32,[e]).delivered.length
  bot.combat=false;bot.inRange=true;bot.optOut=false
  const fresh=ask(m,rs,time+40,dm('b'+i,'fishing lvl?'))
  if(fresh.lines.length===1&&/\b73\b/.test(fresh.text))recovered++
 }
 assert.equal(unsafe,0);assert.equal(seen,25000);assert.equal(recovered,25000)
 pass('P5.03',{counts,unsafe,recovered})
 const small=crowd.slice(0,6)
 let misroute=0,dupes=0,maxDepth=0
 for(let i=0;i<10000;i++){
  if(i%1000===0)h.guard()
  const m=make({seed:i}),a='r'+(i%6),b='r'+((i+1)%6)
  const sender='f'+i,events=[event(1,'fishing lvl?',{to:a,sender}),event(2,'cooking lvl?',{to:b,sender:'g'+i})]
  run(m,small,0,events)
  const pair=run(m,small,20).delivered
  if(pair.length!==2||!pair.some(t=>t.speaker===a&&t.recipient===sender&&t.text.includes('73'))||!pair.some(t=>t.speaker===b&&t.recipient==='g'+i&&t.text.includes('50')))misroute++
  const group=ask(m,small,30,event(3,'hi')).lines
  if(group.length>1)dupes++
  let depth=0
  for(let j=0;j<6;j++){
   const x=ask(m,small,60+j*30,event('bot'+j,'hello',{fromBot:true,sender:j%2?a:b,to:j%2?b:a,depth}))
   if(!x.lines.length)break
   depth=x.lines[0].depth
  }
  maxDepth=Math.max(maxDepth,depth)
  assert.equal(depth,4)
 }
 assert.equal(misroute+dupes,0)
 pass('P5.04',{encounters:10000,misroute,dupes,maxDepth})
 for(const expires of [6,29]){
  const r=person('mira',{inviteStatus:'accepted',inviteExpires:expires,after:'inventory'},{combat:true}),m=make()
  assert(run(m,[r],0,[dm(1,'wanna cw?',{expires})]).pending)
  assert.equal(run(m,[r],5).delivered.length,0)
  r.combat=false
  const lines=run(m,[r],19).delivered
  assert.equal(lines.length,Number(expires===29))
  if(lines.length)assert.match(lines[0].text,/inv/i)
 }
 pass('P5.05',{afterCombat:'delivered when current',expired:0})
 const states=[]
 for(const status of ['requested','accepted','declined','expired','completed',undefined]){
  const r=person('mira',{inviteStatus:status,after:'bank'}),initial=JSON.stringify(r)
  const t=ask(make(),[r],0,dm(1,'wanna cw?'))
  assert.equal(/bank/i.test(t.text),status==='accepted')
  assert.equal(JSON.stringify(r),initial)
  states.push([status||'absent',t.text])
 }
 const updated=person('mira',{inviteStatus:'accepted'});m=make()
 run(m,[updated],0,[dm(1,'wanna cw?')]);updated.facts.inviteStatus='declined'
 assert(!run(m,[updated],18).delivered.length)
 pass('P5.06',{states,withdrawnPromiseSuppressed:true})
 let hidden=0
 for(const key of ['muted','ignored','allowPrivate','clan','blockedPeers','online']){
  const m=make(),r=person('mira',{},{clan:'alpha'}),es=dm(1,'fishing lvl?',key==='clan'?{channel:'clan',clan:'alpha'}:{channel:'private'})
  assert.equal(run(m,[r],0,[es]).pending,1)
  r[key]=({muted:true,ignored:true,allowPrivate:false,clan:'beta',blockedPeers:['buyer'],online:false})[key]
  assert.equal(run(m,[r],20,[es]).delivered.length,0)
  assert.equal(run(m,[person()],23,[es]).pending,0)
  hidden++
 }
 pass('P5.07',{revoked:hidden,replays:0})
 const opened={}
 for(const kind of ['bank','field','quiet','crowded','routine']){
  let n=0
  for(let j=0;j<160;j++){
   const r=person('mira',{levelUp:true,area:kind==='bank'?'bank':'forest',quoteValid:true,price:51,quoteTopic:'lobster',quotePrep:'raw',quoteExpires:30})
   const ev=dm('o'+j,'',{type:'initiate',trigger:kind==='bank'||kind==='field'?'ad':kind==='routine'?'catch':'level'})
   const m=make({seed:j})
   run(m,[r],0,[ev],{crowded:kind==='crowded'})
   const lines=run(m,[r],20).delivered;n+=lines.length
   if(lines.length&&kind==='bank')assert.match(lines[0].text,/51/)
  }
  opened[kind]=n
 }
 assert.equal(opened.routine+opened.field,0);assert(opened.bank>0&&opened.quiet>opened.crowded&&opened.crowded>0)
 pass('P5.08',{trialsPerSetting:160,opened})
 m=make()
 const repair=['fishing lvl?','no i meant your cooking lvl','and fishing?'].map((s,i)=>ask(m,rs,i*30,dm(i,s)).text)
 assert(repair[0].includes('73')&&repair[1].includes('50')&&repair[2].includes('73'),JSON.stringify(repair))
 pass('P5.09',{repair})
 const action=person('mira',{action:{kind:'trade',status:'pending'},inviteStatus:'requested'})
 const before=JSON.stringify(action)
 m=make()
 run(m,[action],0,[dm(1,'wanna cw?'),dm(2,'fishing lvl?'),dm(3,'cooking lvl?',{sender:'else',thread:'other',channel:'private'})])
 const pair=run(m,[action],18).delivered
 assert.equal(pair.length,2)
 assert(pair.some(x=>x.channel==='private'&&x.text.includes('50'))&&pair.some(x=>x.recipient==='buyer'&&x.text.includes('73')))
 assert.equal(before,JSON.stringify(action));pass('P5.10',{pair,pendingTrade:'unchanged'})
}
