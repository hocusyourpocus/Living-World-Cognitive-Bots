// Additional paired-host comparison. The independent five-way test remains the primary gate.
'use strict'
const fs=require('fs'),os=require('os'),assert=require('node:assert/strict'),crypto=require('crypto')
const run=require('./host.cjs')
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)
const out={protocol:'Anonymous skill shares and switch rate. Fixed groups of five, all 24 skills. Each session contains twelve decision opportunities with common closures per group. 334/333/333 is not group-aligned, so seeds receive 335/335/330 turns at identification. No chat, names, scores, location, visible items, levels or spawn hints are supplied to the matcher. Ties resolved by an independent slot shuffle. No model or human training.',modes:{}}
function rng(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
function shuffle(r,arr){arr=arr.slice();for(let i=arr.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const dist=(a,b)=>a.reduce((v,x,i)=>v+(x-b[i])**2,0)
for(let mode of ['A','C']){
 let model=run(mode),data=out.modes[mode]={runs:[],correct:0,questions:0},results=[]
 for(const [seed,n] of [[19,335],[83,335],[271,330]]){
  const {g,bots,faults}=model(n,1),rand=rng(seed),order=rng(seed+338),groups=shuffle(order,bots.map((b,i)=>i))
  g.last.ai11.world16='wmatch'+seed;let count=0,history=[],ties=0,events=0,spreads=[]
  for(let [j,b] of bots.entries()){
   g.residents[j].w.cash=1000
   b.r.interests=[10];b.r.targetSkill=b.r.intention19.focus=b.r.intention19.pick=10
   b.r.curriculum12=null;b.bag.spare={}
  }
  for(let session=0;session<2;session++){
   let now=bots.map(()=>[]),picked=Array(24).fill(0)
   g.last.seconds+=1800
   for(let step=0;step<12;step++){
    g.last.seconds+=60;g.age+=100
    for(let i=0;i<n;i+=5){
     let choices=shuffle(rand,picked.map((_,k)=>k)).slice(0,5)
     for(let j of groups.slice(i,i+5)){
      let b=bots[j],v=g.residents[j]
      b.r.excluded=choices
      let x=g.choose20(v,b.lv);assert(x>=0&&x<24&&!choices.includes(x));events++;picked[x]++;now[j].push(x)
     }
    }
   }
   let den=picked.reduce((s,t)=>s+t,0)
   spreads.push({picked,effective:1/picked.reduce((s,t)=>s+(t/den)**2,0)})
   history.push(now.map(list=>{
    const vector=Array(25).fill(0)
    for(let i=0;i<list.length;i++){vector[list[i]]+=1/list.length;if(i&&list[i]!==list[i-1])vector[24]+=1/(list.length-1)}
    return vector
   }))
   if(mode==='C'&&!session)for(const b of bots)b.r.individual16=JSON.parse(JSON.stringify(b.r.individual16))
  }
  for(let i=0;i<n;i+=5){
   const group=groups.slice(i,i+5)
   for(let actual of group){
    const options=shuffle(order,group),observer=history[1][actual],d=options.map(j=>dist(observer,history[0][j])),best=Math.min(...d),chosen=d.indexOf(best)
    if(d.filter(x=>x===best).length>1)ties++
    if(options[chosen]===actual)count++
    results.push([seed,options.indexOf(actual),chosen,d.map(x=>+x.toFixed(6))])
   }
  }
  assert(!faults.length&&(!g.lw16||!g.lw16.stats.errors));assert(os.freemem()>4294967296)
  data.runs.push({seed,n,events,correct:count,ties,spreads})
  data.correct+=count;data.questions+=n
 }
 data.anonymous=results;assert.equal(data.questions,1000)
 console.log(mode,data.correct,'of',data.questions)
}
fs.writeFileSync('matching.json',JSON.stringify(out,null,2))
