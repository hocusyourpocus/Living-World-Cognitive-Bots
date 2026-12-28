'use strict'
const h=require('./tools/runtime.cjs')
function pilot(api,variant='crowd'){
 const m=api.LWChat.create({seed:203}),history=[]
 const mira=h.actor(api,'mira',{inventory:{raw:0,cooked:30},friend:true})
 const kit=h.actor(api,'kit',{inventory:{raw:80,cooked:0}})
 const room=variant==='empty'?[]:variant==='only-raw'?[kit]:[mira,kit]
 function step(now,events=[]){
  const r=h.run(m,room,now,events)
  history.push({now,events,trace:r.trace,lines:r.delivered,pending:r.pending})
  return r
 }
 const lines=JSON.parse(h.read('fixtures/pilot.json'))[0].turns
 const msg=(i,t)=>step(t,[h.event('e'+i,lines[i],variant==='scripted'?{to:'mira'}:{})])
 msg(0,0);step(4);msg(1,5)
 if(variant==='fast'){msg(2,5.2);msg(3,5.3)}
 else{
  step(9);if(variant==='only-raw'||variant==='late'||variant==='cancel-due')mira.combat=true
  const r=msg(2,10),due=r.trace.find(t=>t.state==='queued')
  if(variant!=='cancel-due')step(21)
  msg(3,variant==='cancel-due'?due.due:22)
 }
 step(50)
 return history
}
module.exports=pilot
if(require.main===module){
 const api=h.load(false),mode=process.argv[2]||'crowd'
 for(const frame of pilot(api,mode)){
  for(const e of frame.events)console.log(frame.now,'buyer >',e.text)
  for(const line of frame.lines)console.log(frame.now,line.speaker,'>',line.text)
  for(const t of frame.trace)if(t.state==='dropped')console.log(frame.now,'[withdrawn draft]',t.reason)
 }
}
