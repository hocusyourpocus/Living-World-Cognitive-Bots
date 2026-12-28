'use strict'
// Rebuild the ES5 dictionary from reviewed words and productive game nouns.
// Usage: node language/compile.cjs --write (offline only).
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r/g,'').trim()
const channels=['public','private','clan','overhead']
const normalize=s=>s.toLowerCase().replace(/['\u2019]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function parseForm(s){
 let send=true,retired=false,allowed=channels
 if(s.startsWith('~')){send=false;s=s.slice(1)}
 if(s.startsWith('!')){retired=true;send=false;s=s.slice(1)}
 if(s.startsWith('[clan]')){allowed=['clan'];s=s.slice(6)}
 return {text:s,send,retired,channels:allowed}
}
function foundation(){
 const data=[];let kind
 function add(k,label,forms,links=[]){
  const r={id:k+'.'+label.replace(/ /g,'_'),label,forms:forms.map(parseForm),approved:true,kind:k,links}
  if(label==='lobster'){r.items={raw:377,cooked:379};r.links=['skill.fishing','skill.cooking']}
  if(label==='shark')r.links=['skill.fishing','skill.cooking']
  if(label==='fishing')r.links=['item.small_fishing_net','item.lobster','item.shark']
  if(label==='cooking')r.links=['item.lobster','item.shark','concept.cooking_range']
  data.push(r)
 }
 for(const line of read('entries.txt').split('\n')){
  if(!line||line.startsWith('#'))continue
  if(line.startsWith('[')){kind=line.slice(1,-1);continue}
  const [noun,...alias]=line.split('|')
  if(kind==='metal'){
   const adjectives=[noun,...alias]
   for(const [part,plural,short] of [['dagger','daggers','dag'],['pickaxe','pickaxes','pick'],['axe','axes','hatchet'],['scimitar','scimitars','scim'],['full helm','full helms','full helmet'],['kiteshield','kiteshields','kite'],['platebody','platebodies','plate'],['longsword','longswords','long sword'],['arrow','arrows','ammo']]){
    add('item',noun+' '+part,adjectives.flatMap(m=>[m+' '+part,m+' '+plural,m+' '+short]).slice(1),['skill.smithing'])
   }
   const metal=noun==='rune'?'runite':noun==='adamant'?'adamantite':noun
   add('item',metal+' bar',[...new Set([metal,...adjectives].flatMap(m=>[m+' bar',m+' bars']))].slice(1),['skill.smithing'])
  }else if(kind==='rune'){
   add('item',noun+' rune',[noun+' runes',...(alias.length?[alias[0]+' runes']:[]),noun+' rune stack'],['skill.runecrafting','skill.magic'])
  }else if(kind==='gem'){
   for(const part of ['ring','necklace','amulet','bracelet']) add('item',noun+' '+part,[noun+' '+part+'s'],['skill.crafting'])
   const plural=noun==='ruby'?'rubies':noun+'s'
   add('item',noun,[plural,'cut '+noun,'cut '+plural],['skill.crafting'])
   add('item','uncut '+noun,['uncut '+plural],['skill.crafting'])
  }else if(kind==='tree'){
   add('resource',noun+' tree',[noun+' trees'],['skill.woodcutting'])
  }else if(kind==='herb'){
   add('item',noun+' seed',[noun+' seeds'],['skill.farming'])
   add('item','grimy '+noun,['unclean '+noun,'dirty '+noun],['skill.herblore'])
   add('item','clean '+noun,[noun+' herb','cleaned '+noun],['skill.herblore'])
  }else add(kind,noun,alias)
 }
 return data
}
function rows(){
 return require('./expand.cjs').expand(foundation(),parseForm)
}
function compile(records,previous=[]){
 const data=Object.create(null),tokens=Object.create(null),itemIds=Object.create(null),skipped=[]
 for(const r of records){
  if(!r.approved||r.removed){skipped.push(r.id);continue}
  if(!/^[a-z]+\.[a-z0-9_]+$/.test(r.id)||normalize(r.label)!==r.label||!r.label)throw Error('invalid concept '+r.id)
  if(data[r.id])throw Error('duplicate concept '+r.id)
  data[r.id]=r
  for(const k of Object.keys(r.items||{})){
   const id=r.items[k]
   if(!Number.isSafeInteger(id)||id<1||!['raw','cooked'].includes(k)||r.kind!=='item')throw Error('bad item mapping')
   if(itemIds[id])throw Error('duplicate item '+id)
   itemIds[id]={topic:r.label,prep:k}
  }
  const aliases=[parseForm(r.label),...r.forms]
  for(const a of aliases){
   if(!a.text||normalize(a.text)!==a.text||!Array.isArray(a.channels)||!a.channels.length||!a.channels.every(c=>channels.includes(c)))throw Error('bad form '+a.text)
   if(a.retired)continue
   const matches=tokens[a.text]||(tokens[a.text]=[])
   if(matches.length&&(a.text!=='pc'||matches.length!==1||![r.id,matches[0]].sort().join(',').match(/^activity\.pest_control,talk\.how_much$/)))throw Error('duplicate alias '+a.text+' '+r.id)
   matches.push(r.id)
  }
 }
 for(const r of Object.values(data))for(const link of r.links||[])if(!data[link])throw Error('broken link '+link)
 const existing=Object.fromEntries(previous.map(r=>[r.id,r.label]))
 const keys=Object.keys(data).sort()
 const diff={added:keys.filter(k=>!existing[k]),removed:Object.keys(existing).filter(k=>!data[k]).sort(),renamed:keys.filter(k=>existing[k]&&existing[k]!==data[k]),skipped:skipped.sort()}
 const compact=keys.map(k=>{
  const r=data[k]
  return [r.id,r.label,r.forms.map(f=>{
   const flag=f.retired?0:!f.send?1:f.channels.length===4?2:f.channels.join(',')
   return f.tag?[f.text,flag,f.tag,f.prep||'']:[f.text,flag]
  }),r.links||[]]
 })
 const body=JSON.stringify([compact,itemIds])
 // Keep Nashorn's constant pool below JVM limits. No eval or runtime I/O.
 const chunks=[]
 for(let i=0;i<body.length;i+=20000)chunks.push(body.slice(i,i+20000))
 const encoded="JSON.parse("+JSON.stringify(chunks)+".join(''))"
 const script=read('runtime.es5').replace('/*ENTRIES*/',()=>encoded)+'\n'
 return {script,diff,concepts:keys.length,forms:Object.keys(tokens).length,records:Object.values(data)}
}
module.exports={rows,compile,foundation}
if(require.main===module){
 const built=compile(rows())
 if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'lex.js'),built.script)
 else if(read('lex.js')!==built.script.trim())throw Error('dictionary drift')
 console.log(built.concepts+' concepts, '+built.forms+' active forms')
}
