"use strict"
const fs=require('fs'),vm=require('vm'),assert=require('assert').strict,crypto=require('crypto')
const src=fs.readFileSync(process.argv[2],'utf8')
const start=src.indexOf('/* BEGIN LW16 */'),stop=src.indexOf('/* END LW16 */')
assert(start>0&&stop>start)
const script=new vm.Script(src.slice(start,stop))
const result={script:crypto.createHash('sha256').update(src).digest('hex'),trials:[]}
for(const seed of [19,83,271]){
 const g=vm.createContext({last:{ai11:{world16:'wtest'+seed},seconds:31},mark11:()=>{},lw15Enabled:()=>true})
 script.runInContext(g)
 assert(g.lw16On())
 const unique=new Set(),streams=new Set(),identities=new Set(),hist=Array(12).fill(0)
 for(let k=0;k<2000;k++){
  const r={name:'Jasper '+(1000+k),role:'resident'}
  const x=g.lw16.get(r,true),m=x.mind
  assert(x===r.individual16)
  assert.equal(m.weights.length,12)
  assert.equal(JSON.stringify(g.lw16.get({...r,individual16:null},true).mind),JSON.stringify(m))
  const resumed=JSON.parse(JSON.stringify(r))
  assert.equal(JSON.stringify(g.lw16.get(resumed,false)),JSON.stringify(x))
  const replacement=g.lw16.get({name:r.name,role:r.role,birth16:2},true)
  assert.notEqual(m.id,replacement.mind.id)
  const top=m.weights.indexOf(Math.max(...m.weights))
  hist[top]++
  unique.add(JSON.stringify(m.weights))
  identities.add(m.id)
  streams.add(m.stream)
 }
 result.trials.push({seed,residents:2000,identities:identities.size,streams:streams.size,weights:unique.size,primaryMotives:hist})
}
console.log(JSON.stringify(result,null,2))
for(const x of result.trials){
 assert(x.identities===x.residents)
 assert(x.streams>1995&&x.weights>1995,'uniform or repeated profiles')
 assert(x.primaryMotives.every(n=>n>=75&&n<300),'severe motive skew')
}
