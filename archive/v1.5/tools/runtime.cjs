'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const base=['language/lex.js','core/voice.js','core/adapt.js','core/parse.js','core/speech.js','core/chat.js']
function digest(s){return crypto.createHash('sha256').update(s).digest('hex')}
function read(file){return fs.readFileSync(path.join(root,file),'utf8')}
function inputs(){
 const manifest={}
 for(const name of ['core','language','fixtures','tests','tools','docs']){
  for(const file of fs.readdirSync(path.join(root,name)).sort()){
   const rel=name+'/'+file
   if(!fs.statSync(path.join(root,rel)).isFile())throw Error('Unexpected entry '+rel)
   manifest[rel]=digest(read(rel))
  }
 }
 for(const f of ['test.cjs','demo.cjs'])if(fs.existsSync(path.join(root,f)))manifest[f]=digest(read(f))
 return manifest
}
function load(includeControl=true){
 const api=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false}})
 vm.runInContext('Date=undefined;Math.random=undefined;Object.freeze(Math);',api)
 for(const file of (includeControl?base.concat('fixtures/control.js'):base)){
  new vm.Script(read(file),{filename:file}).runInContext(api,{timeout:10000})
 }
 return api
}
function box(directory){
 const audit=[],out=path.resolve(directory)
 fs.mkdirSync(out,{recursive:true})
 if(fs.lstatSync(out).isSymbolicLink())throw Error('Unsafe run directory')
 function resolve(name){
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,98}$/.test(name)||name.includes('..'))throw Error('Outside private run')
  const dst=path.resolve(out,name)
  if(path.dirname(dst)!==out||fs.existsSync(dst)&&fs.lstatSync(dst).isSymbolicLink())throw Error('Unsafe output')
  return dst
 }
 return {directory:out,audit,write(name,value){
  const dest=resolve(name),tmp=resolve(name+'.new')
  fs.writeFileSync(tmp,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n',{flag:'wx'})
  fs.renameSync(tmp,dest);audit.push(['write',name])
 },read(name){
  const dest=resolve(name);audit.push(['read',name]);return fs.readFileSync(dest,'utf8')
 },resolve}
}
const rules=JSON.parse(read('fixtures/rules.json'))
function guard(){
 const m=process.memoryUsage(),s=rules.sampling
 if(m.rss>s.rssMiB*1048576||os.freemem()<s.reserveMiB*1048576||m.heapUsed>s.heapMiB*1048576)throw Error('Paused at resource reserve. Resume this run later.')
}
function nice(){try{os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}}
function actor(api,id='mira',facts={},extra={}){return {id,profile:api.LWVoice.create(id,57),facts:{area:'bank',skill:'fishing',levels:{fishing:73,cooking:50},reason:'sharks',goal:76,...facts},...extra}}
const event=(id,text,more={})=>({id:String(id),sender:'buyer',thread:'t',channel:'public',text,...more})
const run=(engine,residents,now,events=[],more={})=>engine.step({version:1,residents,events,now,...more})
module.exports={root,base,inputs,rules,actor,event,run,digest,read,load,box,nice,guard,assert}
