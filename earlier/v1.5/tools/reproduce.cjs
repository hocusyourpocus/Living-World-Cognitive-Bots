'use strict'
// Read-only smoke test from a fresh source copy. No host integration.
const rt=require('./runtime.cjs'),{assert,run,actor,event}=rt
rt.nice()
const api=rt.load(false),pilot=require('../demo.cjs'),proof={}
for(const name of ['scripted','cancel-due','only-raw','fast','empty'])proof[name]=pilot(api,name)
assert(proof['cancel-due'].flatMap(x=>x.trace).some(x=>x.reason==='cancelled'))
assert(!proof['cancel-due'].flatMap(x=>x.lines).some(x=>x.text.includes('80')))
assert(proof['only-raw'].flatMap(x=>x.lines).some(x=>x.text.includes('80')))
const r=actor(api,'mira',{currentQuest:'rune mysteries',inventory:{raw:80,cooked:5},price:913,quoteValid:true,quoteTopic:'whip',quoteExpires:20})
const send=(id,text,more)=>event(id,text,{to:'mira',...more})
const m=api.LWChat.create({seed:73,lines:2})
let q=run(m,[r],0,[send(1,'whip price?')]);assert(q.pending)
r.facts.price=811
q=run(m,[r],0.001)
assert(!q.pending&&q.trace.some(t=>t.reason==='world-changed'))
assert(!run(m,[r],20).delivered.length)
for(const [i,s] of ['what quest are you doing?','got any food?','hows it going','nice'].entries()){
 const t=i*30+32
 run(m,[r],t,[send('test'+i,s)])
 const l=run(m,[r],t+19).delivered
 assert(l.length,s)
 proof[s]=l[0].text
 if(!i)assert.match(l[0].text,/rune mysteries/i)
 if(i===1)assert.match(l[0].text,/cook/i)
}
const p=api.LWChat.create({maxQueue:1,seed:73})
const bg=send(2,'hello',{thread:'bot',fromBot:true,depth:0}),quest=send(3,'fishing lvl?')
run(p,[r],0,[bg]);q=run(p,[r],0.01,[quest])
assert(q.trace.some(t=>t.reason==='preempted'))
assert.equal(run(p,[r],22).delivered[0].eventId,'3')
const closed=api.LWChat.create({seed:4})
for(const [t,seq,text] of [[0,8,'buying 100 raw lobs'],[1,10,'nvm got some'],[2,9,'buying 50 raw lobs']]){
 const rr=run(closed,[r],t,[send(t,text,{seq})])
 if(t===0)assert.equal(rr.pending,1)
 if(t===2)assert(rr.trace.some(rec=>rec.reason==='late-sequence'))
}
assert.equal(run(closed,[r],20).delivered.length,0)
const split=api.LWChat.create({seed:77,lines:2})
run(split,[r],0,[send(4,'fish lvl and selling any?')])
const first=run(split,[r],12)
assert(first.delivered.length===1&&first.pending===1)
assert.equal(run(split,[r],13,[send(5,'nvm got some')]).pending,0)
assert.equal(run(split,[r],16).delivered.length,0)
proof.regressions=['delayed revision after cancellation','quote withdrawn before delivery','human before bot','cancelled second line','no false training reply to quest','food','check-in','acknowledgement']
proof.vocabulary=require('../tests/expanded.cjs')({...rt,api})
assert.equal(api.LWLex.forms,36000)
proof.regressions.push('36k coverage and context','multiword price check','equipment digits and quantities','stock withdrawn','different team activity')
console.log(JSON.stringify({build:rt.digest(JSON.stringify(rt.inputs())),replay:rt.digest(JSON.stringify(proof)),regressions:proof.regressions}))
