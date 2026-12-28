'use strict'
// Replay cooperative outcomes against the reference social code. Scripted XP
// snapshots test attribution only. Native skill evidence is a separate run.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {compose,modules}=require('../tools/compose.cjs'),{extract}=require('../tools/extract.cjs')
if(!fs.existsSync('dev/Autonomy122.js')){console.log('SKIP social | private reference absent');process.exit(0)}
const js=compose(fs.readFileSync('dev/Autonomy122.js'),true)
const say=[],profiles=new Map(),accounts=new Set(),h={
 last:{settings:{cognitive13:1,chat:2},seconds:0},teams22:[],teamStats22:{done:0,ended:0},
 lw14Configured:true,skillKeys12:{7:'Cooking'},interactionsDirty21:false,
 profile20:b=>profiles.get(b),nick:b=>b.name,here20:b=>accounts.has(b),mark11:()=>{}}
vm.createContext(h)
vm.runInContext(modules()+'\n'+js.slice(js.indexOf('var cognition13='),js.indexOf('/* Integration for the V12.8 Testing'))+
 '\n'+extract(js,['teamFor22','updateTeam22','teamXP22','finishTeam22','cognitiveEnabled13']),h)
function actor(name){
 const b={name,xp:0,getSkills:()=>({getExperience:()=>b.xp,getLifepoints:()=>10}),getPacketDispatch:()=>({sendMessage:m=>say.push([name,m])})}
 accounts.add(b);return b
}
const players=Array.from({length:10},(_,i)=>actor('player'+i))
const a=actor('shale')
let r={name:a.name}, now=0,complete=0,expected={}
profiles.set(a,r)
for(let round=0;round<1000;round++){
 const b=players[round%10],i=(Math.floor(round/10)+round)%8
 const q={r,a,b,x:null,at:now,until:now+900,baseA:a.xp,baseB:b.xp,gainA:0,gainB:0,goal:20,s:7,nameA:a.name,nameB:b.name}
 h.last.seconds=now+6;h.teams22.push(q)
 a.xp+=30;b.xp+=30
 if(i===0)h.finishTeam22(q,'left')
 if(i===1)h.last.seconds=now+901
 if(i===2)accounts.delete(b)
 if(i===3)b.xp-=30
 if(i===4)profiles.set(a,{name:'replacement'})
 if(i===5)h.last.settings.chat=0
 if(i===6)b.name='renamed'
 if(i!==0)h.updateTeam22(q)
 if(i===3){assert.equal(h.teams22.length,1);h.finishTeam22(q,'timeout')}
 if(i===7){expected[b.name]=now+6;complete++}
 if(i===6)b.name=q.nameB
 assert.equal(h.teams22.length,0)
 accounts.add(b);h.last.settings.chat=2
 r=JSON.parse(JSON.stringify(r));profiles.set(a,r)
 const rel=r.cognitive13&&r.cognitive13.relationships||{}
 for(const player of players){
  const contact=rel['p:'+player.name]
  assert.equal(contact&&contact.lastTeam22&&contact.lastTeam22.at,expected[player.name])
 }
 now+=1300
}
assert.equal(h.teamStats22.done,complete)
assert.equal(say.filter(([,m])=>m.includes('We did it!')).length,complete)
console.log('PASS social handoff | 10 scripted player identities | 1,000 sessions | '+complete+' confirmed completions | '+(1000-complete)+' non-completions | no cross-credit after reload')
