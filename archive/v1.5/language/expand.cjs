'use strict'
// Resolve overlap in independent source lists before indexing. A new alias
// cannot take over an old sense, an input-only spelling, or a retired word.
const target=36000
function expand(records,parse){
 const names=new Map(),byId=new Map(),used=new Set(),baseCount=records.length
 const stats={active:0,base:0,conflicts:[],sources:{},phrases:{}}
 function claim(name,r,live){
  used.add(name)
  if(!names.has(name)&&live)stats.active++
  names.set(name,r.id)
 }
 for(const r of records){
  byId.set(r.id,r);r.source='foundation'
  claim(r.label,r,true)
  for(const f of r.forms)claim(f.text,r,!f.retired)
 }
 stats.base=stats.active
 function key(kind,label){return kind+'.'+label.replace(/ /g,'_')}
 const incoming=[]
 for(const source of ['equipment','activities','chatwords']){
  require('./'+source+'.cjs')((kind,label,aliases=[],links=[])=>{
   if(!Array.isArray(aliases)||!Array.isArray(links))throw Error('Invalid arrays for '+label)
   incoming.push({kind,label,aliases,links,source})
  })
 }
 // Resolve all canonical names before assigning any new aliases.
 for(const row of incoming){
  const {kind,label,source,links}=row,id=key(kind,label)
  let r=byId.get(id)
  if(!r){
   if(used.has(label)){
    if(names.get(label).split('.')[0]===kind)r=byId.get(names.get(label))
    else{stats.conflicts.push([label,id,names.get(label)]);continue}
   }else{
    r={kind,label,id,source,links:[],approved:true,forms:[]}
    claim(label,r,true);records.push(r);byId.set(id,r)
   }
  }
  for(const link of links)if(!r.links.includes(link)&&link!==r.id)r.links.push(link)
  row.r=r
 }
 for(const {r,aliases,source} of incoming)if(r)for(const alias of aliases){
  const f=parse(alias)
  if(used.has(f.text)){
   if(names.get(f.text)!==r.id)stats.conflicts.push([f.text,r.id,names.get(f.text)])
   continue
  }
  f.source=source;r.forms.push(f);claim(f.text,r,!f.retired)
 }
 stats.beforePhrases=stats.active
 // The reviewed constructions use the same normalization as the dictionary.
 // Include the most useful patterns first and break ties reproducibly across topics.
 const pool=[],proposed=new Set()
 function propose(r,text,tag,priority,prep='',send=false){
  if(used.has(text)||proposed.has(text))return
  if(!tag||!text||text.length>80||!Number.isInteger(priority))throw Error('Bad phrase '+text)
  const f=parse(text);f.tag=tag;f.prep=prep;f.send=send;f.source='patterns'
  let order=2166136261
  for(let i=0;i<text.length;i++)order=Math.imul(order^text.charCodeAt(i),16777619)
  proposed.add(text);pool.push({r,f,priority,order:order>>>0})
 }
 require('./phrases.cjs')(records,propose)
 pool.sort((a,b)=>a.priority-b.priority||a.order-b.order||(a.f.text<b.f.text?-1:1))
 for(const {r,f,priority} of pool){
  if(stats.active===target)break
  r.forms.push(f);claim(f.text,r,true)
  stats.phrases[f.tag]=(stats.phrases[f.tag]||0)+1
  stats.cutoff=priority
 }
 stats.candidates=pool.length
 for(const r of records){
  for(const f of [{text:r.label},...r.forms])if(!f.retired){
   const source=f.source||r.source
   stats.sources[source]=(stats.sources[source]||0)+1
  }
 }
 // "pc" has two contextual readings and counts as one spelling.
 stats.sources.foundation--
 if(stats.active!==target)throw Error('Dictionary size '+stats.active+' differs from '+target)
 Object.defineProperty(records,'stats',{value:stats})
 return records
}
module.exports={expand,target}
