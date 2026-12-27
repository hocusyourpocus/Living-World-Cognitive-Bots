'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {compose,modules,base,digest}=require('../tools/compose.cjs')
const {extract}=require('../tools/extract.cjs')
const host='dev/Autonomy122.js'
assert.throws(()=>compose('not a supported build',true),/Unverified/)
if(!fs.existsSync(host)){console.log('SKIP integration | private 1.2.2 reference absent');process.exit(0)}
const ref=fs.readFileSync(host,'utf8'),on=compose(ref,true),off=compose(ref,false)
assert.equal(digest(ref),base)
assert.equal(off.replace('var lw14Configured=false','var lw14Configured=true'),on)
assert.throws(()=>compose(on,true),/Unverified/)
assert.throws(()=>compose(ref+' ',true),/Unverified/)
const ranges=(code,start,end)=>{let a=code.indexOf(start),b=code.indexOf(end,a);assert(a>=0&&b>a);return code.slice(a,b)}
const completed={DRUIDIC_RITUAL:1,RUNE_MYSTERIES:2,WOLF_WHISTLE:3}
function context(source){
 const h={last:{seconds:0,settings:{cognitive13:1,chat:2}},age:0,teams22:[],racing20:[],skillKeys12:[],
  J:()=>completed,api12:{isQuestComplete:(b,q)=>!b.locked.includes(q)},safeFight20:()=>true,
  goalInfo20:(b,r,cash,levels,seed)=>({cash,levels,seed,hpFraction:1}),
  hash:s=>[...s].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)>>>0,0),
  mark11(){},fault20(tag,e){throw e},brainStats20:{decisions:0}}
 const keys=['cognitiveEnabled13','teamFor22','raceOf20','canPick20','choose20','select20','questAllows20','chooseSkill12','need12']
 vm.createContext(h)
 const basePlanner=ranges(source,'var cognition13=','/* Integration for the V12.8 Testing')
 const prog=ranges(source,'var progression15=(function(){','var progMetrics15=')
 vm.runInContext((source===ref?'':'var lw14Configured='+(source===on)+';\n'+modules())+'\n'+basePlanner+'\n'+prog+'\n'+extract(source,keys),h)
 return h
}
const all=Array.from({length:24},(_,i)=>i),levels=all.map(i=>i===3?10:i===15?3:i===23?4:1)
function actor(i){
 const inv={[i%2?317:1511]:2,590:1},bag={getAmount:id=>inv[id]||0},skills={getStaticLevel:s=>levels[s]}
 return {r11:{name:'Resident '+i,plan:'train',traits:{ambition:i%100},interests:[i%24,(i+5)%24]},
  b:{getInventory:()=>bag,getSkills:()=>skills,locked:[]},w:{cash:3000+i},inv}
}
const A=context(ref),B=context(off),C=context(on)
let parity=0,selections=0,full=0
for(let i=0;i<500;i++){
 const a=actor(i),b=actor(i),c=actor(i),seen=new Set()
 if(i%10===0)c.b.locked=[1,2,3]
 for(let j=0;j<72;j++){
  const now=600*j
  C.last.seconds=now;C.age=now
  if(j<8){
   A.age=B.age=A.last.seconds=B.last.seconds=now
   assert.equal(A.chooseSkill12(a),B.chooseSkill12(b));parity++
  }
  const choice=C.chooseSkill12(c)
  assert(all.includes(choice))
  if(c.b.locked.length)assert(![15,20,23].includes(choice))
  seen.add(choice);selections++
  if(j===35)c.r11=JSON.parse(JSON.stringify(c.r11))
 }
 assert.equal(JSON.stringify(a.r11),JSON.stringify(b.r11))
 assert.equal(seen.size,c.b.locked.length?21:24)
 assert.equal(c.r11.intention19.pick,c.r11.targetSkill)
 full++
}
const v=actor(9);v.r11.curriculum12={skill:20,until:C.age+20}
v.b.locked=[2]
assert.equal(C.lw14ResolvedSkill(v,C.chooseSkill12(v)),-1)
assert.equal(v.r11.curriculum12,null)
C.teams22=[{a:v.b,b:{},s:7,until:C.last.seconds+900}]
assert.equal(C.chooseSkill12(v),7)
assert(C.lw14Committed(v))
C.teams22=[];assert(!C.lw14Committed(v))
C.lw14Held=(w,id)=>id===317?9:0;C.lw14Bank=()=> 'walking'
assert.equal(C.need12(v,{317:3,590:1}),false)
assert.deepEqual({...v.r11.want12},{317:1})
C.lw14Bank=()=> 'ready'
assert(C.need12(v,{317:3,590:1}));assert.equal(v.r11.want12,null)
C.last.settings.cognitive13=0
assert.equal(C.lw14Enabled(),false);assert.equal(C.lw14Committed(v),false)
console.log('PASS 1.2.2 staging | '+parity+' identical disabled choices and profile parity | '+selections+' enabled selections | '+full+' profiles reached all unlocked skills | quest recheck, team, bank deficit, exact build rejection')
