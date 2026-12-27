'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
vm.runInThisContext(fs.readFileSync('src/Outing.js','utf8'))
const O=LW14Outing
const ctx={now:0,cook:1,fish:1,free:27,bag:{},bank:{},meet:true}
function act(p,kind,overrides){
 const r=O.decide(p,{...ctx,...overrides})
 assert.equal(r.kind,kind,JSON.stringify({r,p,overrides}))
 return r
}
const a=O.start(0,900), b=O.start(0,900)
assert.equal(act(a,'withdraw',{bank:{317:5}}).qty,3)
act(b,'fish')
act(a,'travel',{now:8,bag:{317:3}})
act(b,'wait',{now:9,busy:true})
act(a,'meet',{now:23,here:true,range:true,bag:{317:3}})
act(b,'travel',{now:24,bag:{321:1},progress:true})
for (const p of [a,b])act(p,'cook',{now:43,bag:p===a?{317:3}:{321:1},here:true,range:true,together:true})
const before={raw:1,cooked:0,burnt:0,xp:27},after={raw:0,cooked:1,burnt:0,xp:57}
assert.equal(O.result(317,before,after),'cooked')
for(const changes of [{xp:27},{xp:0},{raw:1},{cooked:0},{burnt:1},{raw:-1},{xp:Infinity},{xp:'57'},{raw:'0'}]){
 assert.equal(O.result(317,before,{...after,...changes}),'unverified')
}
assert.equal(O.result(317,before,{raw:0,burnt:1,cooked:0,xp:27}),'burnt')
assert.equal(O.result(317,{...before,cooked:.5},{...after,cooked:1.5}),'unverified')
act(O.start(0,900),'wait',{pending:true,bank:{317:3}})
act(O.start(0,900),'wait',{pending:true,free:0})
for(const row of O.recipes) {
 assert.equal(O.recipe(row[0],row[2]-1),null)
 assert.equal(O.recipe(row[0],row[2]),row)
}
const p=O.start(10,911)
act(p,'withdraw',{now:10,bank:{317:1}})
act(p,'wait',{now:11,bank:{317:1},failure:'bank-closed'})
act(p,'fish',{now:14,bank:{317:1}})
act(p,'wait',{now:15,pending:true})
act(p,'buy',{now:16,offer:{kind:'ge',id:317,qty:100}})
act(p,'wait',{now:17,failure:'sold-out'})
act(p,'fish',{now:23,offer:{kind:'ge',id:317,qty:1}})
act(JSON.parse(JSON.stringify(p)),'cook',{now:25,bag:{317:1},meet:false,range:true})
act(p,'end',{now:24,cancel:true})
act(p,'end',{now:25,bag:{317:1}})
for(const [s,reason] of [[{now:910},'timeout'],[{now:9},'clock-reset'],[{now:311},'stalled'],[{safe:false},'unsafe'],[{canFish:false},'no-source']])
 assert.equal(act(O.start(10,910),'end',{now:10,...s}).reason,reason)
act(O.start(0,900),'deposit',{free:0})
act(O.start(0,900),'fish',{cook:1,bag:{383:2},bank:{335:2},offer:{id:359,qty:2,kind:'ge'}})
act(O.start(0,900),'fish',{offer:{id:317,qty:2,kind:'shop'}})
const here={x:10,y:10,z:0},peer={x:14,y:8,z:0},site={x:15,y:13,name:'cook:15:13'}
assert.equal(O.chooseSite(here,peer,[{...site,closed:true}],900,0),null)
assert.equal(O.chooseSite(here,{...peer,z:1},[site],900,0),null)
assert.equal(O.chooseSite(here,peer,[site],900,890),null)
assert.equal(O.chooseSite(here,peer,[site],900,5),site)
console.log('PASS outing | two actors, bank + fishing, 15 recipe boundaries, meeting, closure, interruption, restart, cancellation, pulse evidence')
