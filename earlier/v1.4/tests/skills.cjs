'use strict'
// Exhaustive planner boundary checks. No simulated delta in this file is
// counted as actual gameplay. Host-side XP remains the release gate.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
vm.runInThisContext(fs.readFileSync('src/Skills.js','utf8'))
const S=LW14Skills, ids=S.method.map((_,i)=>i), levels=ids.map(i=>i===3?10:i===15?3:i===23?4:1)
assert.equal(ids.length,24)
const unlocked={safe:true,hasQuest:()=>true}
let probes=0,atCap=0,visited=0,maxWait=0
for(let actor=0;actor<100;actor++){
 const r={}, lv=levels.slice(),ctx={...unlocked,material:{7:1,9:1,11:1},focus:actor%24}
 // All legal level boundaries with only the requested skill available.
 for(const i of ids){
  const before=lv[i]
  for(let level=before;level<99;level++){
   lv[i]=level
   assert.equal(S.pick(r,probes,[i],lv,i,ctx),i)
   probes++
  }
  lv[i]=99
  assert.equal(S.pick(r,probes,[i],lv,i,ctx),-1);atCap++;lv[i]=before
 }
 // A separate free-choice scheduler with intentionally biased inputs.
 const trainee={}, last=Array(24).fill(0)
 for(let turn=1;turn<=240;turn++){
  const i=S.pick(trainee,turn,ids,lv,actor%24,ctx)
  assert(i>=0 && i<24)
  maxWait=Math.max(maxWait,turn-last[i]);last[i]=turn
 }
 visited+=last.filter(Boolean).length
 assert(last.every(t=>t>0&&240-t<=60))
 assert(JSON.stringify(trainee.worldSkills14).length<4096)
}
assert.equal(visited,2400)
assert(maxWait<=60)
for(const [i,q] of Object.entries(S.gates)){
 assert(!S.allowed(+i,()=>false));assert(S.allowed(+i,n=>q===n))
 assert.equal(S.pick({},0,[+i],levels,+i,{safe:true,hasQuest:()=>false}),-1)
}
for(const key of ['garden','dragon','ancient','morytania','etceteria','lletya','scimitar']){
 assert(!S.allowed(1,()=>false,key));assert(S.allowed(1,()=>true,key))
}
assert(!S.allowed(1,()=>true,'unknown'))
assert(!S.allowed(-1,()=>true))
assert.equal(S.pick({},1,ids,levels,1,{...unlocked,agreed:7}),7)
assert.equal(S.pick({},1,[0,1,2,3,4,6,18],levels,1,{...unlocked,safe:false,agreed:1}),-1)
assert.equal(S.pick({},1,ids,levels,1,{...unlocked,busy:true}),-1)
const r={}
for(const reason of ['budget','pending','busy','in-transit','scene-pending'])S.blocked(r,11,10,reason)
assert(!r.worldSkills14)
S.blocked(r,11,12,'supplies')
assert.equal(S.pick(r,13,[11,10,8],levels,10,unlocked),8)
assert.equal(S.pick(r,23,[11,10,8],levels,10,{...unlocked,material:{11:true}}),11)
assert(!S.earned(r,11,24,0,1));assert(S.earned(r,11,24,.5,1))
assert.equal(r.worldSkills14.resume,-1)
S.blocked(r,22,60,'missing')
const clone=JSON.parse(JSON.stringify(r))
assert.equal(S.pick(clone,62,[22],levels,22,unlocked),-1)
assert.equal(S.pick(clone,8,[22],levels,22,unlocked),22)
assert.deepEqual(levels,ids.map(i=>i===3?10:i===15?3:i===23?4:1))
console.log('PASS skill selection | 100 modeled residents | '+visited+' resident/skill pairs | '+probes+' eligible level cases | '+atCap+' at cap | max wait '+maxWait+' choices')
console.log('PASS quest access, recency, safety, material fallback, cooldown, restart and clock rollback | no native XP claimed')
