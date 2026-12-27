'use strict'
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto')
const p=process.argv[2]
const fake=(id,x,y,enabled=true,visible=true)=>({getId:()=>id,isActive:()=>enabled,isRenderable:()=>visible,x,y})
const b={getLocation:()=>({getX:()=>2790,getY:()=>3452,getZ:()=>1})}
const report={}
for(const version of ['A','B','C','C2']){
 const code=fs.readFileSync(version==='C2'?process.argv[3]:p+'/'+(version==='C'?'':version+'/')+'Autonomy11.js','utf8')
 const i=code.indexOf('function findPortal14('),j=code.indexOf('function approachPortal14(',i)
 assert(i>0&&j>i)
 let objects=[],inspected=0
 const RM={getObject:(z,x,y,wanted)=>{
   assert.equal(z,1)
   inspected++
   // Simulate the native static tile accessor which ignores requested item ID.
   return objects.find(o=>o.x===x-2790&&o.y===y-3452)||null
 }}
 const g={RM,lw16On:()=>version==='C'||version==='C2'}
 vm.runInNewContext(code.slice(i,j),g)
 const probe=(list,ids=[4387],r=4)=>{objects=list;const result=g.findPortal14(b,ids,r);return result?result.getId():null}
 const chest=fake(4484,0,0),portal=fake(4387,2,-2),other=fake(4388,1,0)
 const checks={
  blocked:probe([chest,portal]),empty:probe([]),outOfRange:probe([fake(4387,5,1)]),valid:probe([portal]),
  active:probe([fake(4387,0,0,false),portal]),visible:probe([fake(4387,0,0,true,false),portal]),
  multi:probe([portal,other],[4387,4388]),wrongOnly:probe([chest]),wrongNearer:probe([portal,other])
 }
 assert.equal(checks.empty,null);assert.equal(checks.outOfRange,null)
 assert.equal(checks.valid,4387);assert.equal(checks.active,4387);assert.equal(checks.visible,4387)
 assert.equal(checks.multi,4388)
 if(version==='C'){
  assert.equal(checks.blocked,4387);assert.equal(checks.wrongOnly,null);assert.equal(checks.wrongNearer,4387)
 }else{
  assert.equal(checks.blocked,4484);assert.equal(checks.wrongOnly,4484);assert.equal(checks.wrongNearer,4388)
 }
 report[version]={script:crypto.createHash('sha256').update(code).digest('hex'),inspected,checks}
}
assert.deepEqual(report.B.checks,report.A.checks)
console.log(JSON.stringify(report,null,2))
