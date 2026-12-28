'use strict'
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
vm.runInThisContext(require('../tools/compose.cjs').modules())
const ids=Array.from({length:24},(_,i)=>i),lv=ids.map(i=>i===3?10:i===15?3:i===23?4:1)
const context={safe:true,hasQuest:()=>true,material:{9:true,7:true},focus:8}
const stamps=new Array(1500)
for(const size of [500,750,1000,1250,1500]){
 let actors=Array.from({length:size},(_,i)=>({name:'r'+i})),hits=0,peak=0,idx=0
 for(let t=0;t<64;t++){
  // A model-only round. These are not real server tick timings.
  const now=t*60
  for(let i=0;i<size;i++){
   const p=actors[i]
   if(t%8===1)LW14Journey.fail(p,'u'+t,'route',now)
   if(t===32)actors[i]=JSON.parse(JSON.stringify(p))
   const a=actors[i],s=LW14Skills.pick(a,now,ids,lv,i%24,context)
   assert(s>=0&&s<24)
   if(i<500){
    if(size===500)stamps[i]=(stamps[i]||'')+String.fromCharCode(65+s)
    else assert.equal(stamps[i][t],String.fromCharCode(65+s))
   }
   if(s===7){
    const cook=LW14Outing.start(now,now+900)
    const action=LW14Outing.decide(cook,{now,cook:1,fish:1,free:28,bag:{},bank:{}})
    assert.equal(action.kind,'fish')
   }
   const choice=LW14Market.acquire({id:317,need:2,free:3,bag:0,bank:0,cash:400,gather:15,offers:[]})
   assert.equal(choice.kind,'gather');hits++
  }
  const next=LW14Community.entry(actors,idx,()=>true,()=>true)
  idx=next.next;assert(next.index>=0)
 }
 for(const a of actors){assert.equal(Object.keys(a.worldSkills14.rows).length,24);peak=Math.max(peak,Buffer.byteLength(JSON.stringify(a)))}
 assert(peak<5000)
 console.log('PASS independent capacity model | '+size+' records | '+hits+' plans | peak serialized test record '+peak+' bytes | no live TPS or capacity inference')
}
