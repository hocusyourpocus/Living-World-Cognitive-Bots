'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('crypto')
const code=fs.readFileSync(process.argv[2],'utf8'),maximum=+process.argv[3]||100
const sha=crypto.createHash('sha256').update(code).digest('hex')
const start=code.indexOf('/* BEGIN LW16 */'),stop=code.indexOf('/* END LW16 */')
const skill=code.indexOf('var LW14Skills = (function'),end=code.indexOf('\n})();',skill)
assert(skill>0&&end>skill)
const g=vm.createContext(vm.constants.DONT_CONTEXTIFY)
Object.assign(g,{last:{ai11:{world16:'w19'},seconds:31},mark11:()=>{},lw15Enabled:()=>true,canPick20:()=>true,questAllows20:()=>true})
const included=start>0
vm.runInContext((included?code.slice(start,stop):'')+'\n'+code.slice(skill,end+6),g)
const S=g.LW14Skills,ids=S.method.map((_,i)=>i),levels=ids.map(i=>i===3?10:i===15?3:i===23?4:1)
assert.equal(ids.length,24)
const enabled=!!(included&&g.lw16On())
let rows=[],probes=0,atCap=0,picked=0
for(let actor=0;actor<maximum;actor++){
 g.last.ai11.world16='w'+[19,83,271][actor%3]
 const r={role:'resident',name:'Jasper '+(1000+actor)},lv=levels.slice(),inventory={},ctx={safe:true,material:inventory,hasQuest:()=>true,focus:actor%24}
 const v={r11:r,b:{getSkills:()=>({getLifepoints:()=>10,getMaximumLifepoints:()=>10,getStaticLevel:k=>lv[k]})},w:{name:r.name,cash:500}}
 for(const i of ids){
  const before=lv[i],from=probes
  for(let level=before;level<99;level++){
   lv[i]=level
   inventory[i]=!!(level%2)
   g.last.seconds++
   const base=included?g.lw16.run('pick',i,v,[i],lv,i,{},inventory,true):i
   assert.equal(base,i)
   const result=S.pick(r,g.last.seconds,[i],lv,base,ctx)
   assert.equal(result,i)
   if(included)g.lw16.run('chosen',null,v,result)
   if(enabled&&r.individual16?.lastPick===i)picked++
   if(!enabled)assert(!r.individual16)
   probes++
  }
  lv[i]=99
  assert.equal(S.pick(r,g.last.seconds,[i],lv,i,ctx),-1)
  atCap++
  rows.push([actor,i,before,probes-from,99,'rejected'])
  lv[i]=before
 }
}
const stats=included?g.lw16.stats:null
if(included)assert.equal(stats.errors+stats.invalid,0)
if(enabled){assert.equal(picked,probes);assert.equal(stats.decisions,probes)}
assert.equal(probes,2338*maximum)
assert.equal(atCap,24*maximum)
console.log(JSON.stringify({sha,actors:maximum,enabled,probes,picked,atCap,stats}))
if(process.argv[4])fs.writeFileSync(process.argv[4],['Actor,Skill,NativeStart,TestedSelections,CappedAt,SelectionAtCap',...rows.map(x=>x.join(','))].join('\n')+'\n')
