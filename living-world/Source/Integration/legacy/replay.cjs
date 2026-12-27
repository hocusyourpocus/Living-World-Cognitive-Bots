"use strict"
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto")
const source=fs.readFileSync(process.argv[2],"utf8")
const saved=fs.readFileSync(0,"utf8")
const index=source.indexOf("/* BEGIN LW16 */")
const stop=source.indexOf("/* END LW16 */",index)
assert(index>0&&stop>index)
const runtime=source.slice(index,stop)
const script=new vm.Script(runtime)
const sha=s=>crypto.createHash("sha256").update(s).digest("hex")
function verify(offset){
 const millis=1798320000000+offset*1000
 const clock=class extends Date {constructor(...args){super(...(args.length ? args : [millis]))}static now(){return millis}}
 const world=JSON.parse(saved)
 const before=JSON.stringify(world)
 const ctx=vm.createContext({Date:clock,java:{lang:{System:{currentTimeMillis:()=>millis,getProperty:()=>"on"}}},lw15Enabled:()=>true,mark11:()=>{throw Error('replay dirty')},last:world})
 script.runInContext(ctx)
 assert(ctx.lw16On())
 const counts={loaded:0,goals:0,ties:0,historyReplay:0,wrongWorld:0,wrongOwner:0,wrongSchema:0,corruptSerial:0}
 const keys=new Set()
 for(const r of Object.values(world.ai11.profiles)){
  const x=r.individual16
  if(!x)continue
  const m=x.mind
  assert.equal(ctx.lw16.get(r,false),x)
  assert(!keys.has(m.id))
  assert.equal(m.world,world.ai11.world16)
  keys.add(m.id)
  counts.loaded++
  counts.goals+=m.goals.length
  counts.ties+=x.ties.length
  for(const [pool,milestone] of [[m.history.recent,false],[m.history.milestones,true]]){
   for(const z of pool){
    const e={id:z[0],seq:z[1],tick:z[2],kind:['purchase','sale','loss','earn','goal','activity','invite','relationship'][z[3]],topic:z[4],stage:['attempt','failed','settled','planned','changed','cancelled','accepted'][z[5]],scope:'public',owner:m.id,world:m.world,verified:true,milestone}
    if(z.length===8){e.scope='private';e.peer=z[6];e.bond=z[7]}
    assert.equal(ctx.LWHistory.record(m.history,e),'duplicate')
    counts.historyReplay++
   }
  }
  for(const [k,breakOne] of [['wrongWorld',t=>{t.mind.world='wrong'}],['wrongOwner',t=>{t.mind.id='wrong'}],['wrongSchema',t=>{t.schema=77}],['corruptSerial',t=>{t.serial=-1}]]){
   const test=JSON.parse(JSON.stringify(r))
   breakOne(test.individual16)
   assert.equal(ctx.lw16.get(test,true),null)
   counts[k]++
  }
 }
 assert.equal(JSON.stringify(world),before)
 assert(counts.loaded>=8&&counts.historyReplay&&counts.goals&&counts.ties)
 assert.equal(ctx.lw16.stats.errors,0)
 return {counts,worldDigest:sha(before),profileDigest:sha([...keys].sort().join('\n')),invalid:ctx.lw16.stats.invalid}
}
const immediate=verify(0),late=verify(6*86400)
assert.deepEqual(immediate,late)
console.log(JSON.stringify({script:sha(source),runtime:sha(runtime),simulatedIdleSeconds:6*86400,activeGameSeconds:0,immediate,late},null,2))
