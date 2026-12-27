'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process')
module.exports=h=>{
 const {api,actor,run,event,box,files,assert,pass,digest,read,root}=h
 const sandbox=fs.mkdtempSync(path.join(files.directory,'isolation-'))
 const guard=box(sandbox)
 const sample=(machine,bot)=>[run(machine,[bot],0,[event('question','fishing lvl?',{to:bot.id})]),run(machine,[bot],20)]
 const probes=['../fake-project','../fake-launcher','../fake-save','../other-log','../integration/output','bad/path','bad\\path',path.resolve(sandbox,'forbidden')]
 for(const p of probes){
  assert.throws(()=>guard.write(p,'no'),/Outside/);assert.throws(()=>guard.read(p),/Outside/)
 }
 const a=sample(api.LWChat.create({seed:200}),actor(api))
 assert.equal(a[1].delivered.length,1)
 guard.write('sample.json',a)
 const data=guard.read('sample.json');assert.deepEqual(fs.readdirSync(sandbox),['sample.json'])
 assert.deepEqual(guard.audit,[['write','sample.json'],['read','sample.json']])
 pass('P0.01',{emptyStart:true,audit:guard.audit,rejectedPaths:probes.map(t=>path.isAbsolute(t)?'<private-run>/isolation/forbidden':t),mode:'In-memory core, directory-scoped runner'})
 const denied=['Date','process','require','fetch','XMLHttpRequest','WebSocket','setTimeout','setInterval','performance','Java','Packages','Deno','Buffer','Math.random']
 for(const value of denied)assert.equal(vm.runInContext('typeof '+value,api),'undefined',value)
 assert.throws(()=>vm.runInContext('Function("return 1")()',api),/Code generation/)
 for(const f of h.base)assert(!/\b(?:require|setTimeout|setInterval|XMLHttpRequest|new Date|Java\.type|fetch|importScripts)\s*\(/.test(read(f)),f)
 assert.equal(sample(api.LWChat.create({seed:200}),actor(api))[1].delivered.length,1)
 pass('P0.02',{unavailable:denied,clock:'virtual',runtimeInputs:h.base})
 const second=box(fs.mkdtempSync(path.join(files.directory,'repeat-')))
 const cold=h.load(false);second.write('sample.json',sample(cold.LWChat.create({seed:200}),actor(cold)))
 assert.equal(data,second.read('sample.json'))
 files.write('deterministic.json',data);pass('P0.03',{equalBytes:true,sha256:digest(data)})
 function freeze(o){if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o}
 const r=freeze(actor(api,'frozen',{quests:{access:false},cash:0,inviteStatus:'requested',inventory:{raw:0,cooked:0}}))
 const original=digest(JSON.stringify(r)),m=api.LWChat.create({seed:100})
 const samples=[]
 for(const [i,line] of ['finish my quest','buy my whip','wanna cw?'].entries()){
  run(m,[r],i*30,[event('e'+i,line,{to:r.id})]);const delivered=run(m,[r],i*30+20).delivered
  samples.push(...delivered.map(t=>t.text))
  for(const t of delivered){assert(!('action' in t));assert(!/accepted|completed|bought|joined/i.test(t.text))}
 }
 assert.equal(original,digest(JSON.stringify(r)));pass('P0.04',{before:original,after:digest(JSON.stringify(r)),samples})
 const empty={id:'new',profile:api.LWVoice.create('new',4),facts:{price:819,quoteValid:true,quoteTopic:'whip'}}
 assert.throws(()=>run(m,[empty],100,[],{version:3}),/schema/)
 const missing=[]
 for(const [i,text] of ['what are you training?','whip price?','hello'].entries()){
  run(m,[empty],100+30*i,[event('unknown'+i,text,{to:empty.id})]);const words=run(m,[empty],120+30*i).delivered.map(x=>x.text).join(' ')
  assert(!/819|fishing|cooking|old friend/i.test(words));missing.push(words)
 }
 pass('P0.05',{missing,unsupported:'rejected'})
 const temp=()=>fs.mkdtempSync(path.join(files.directory,'checkpoint-'))
 const cli=(cwd,cap)=>{
  const r=cp.spawnSync(process.execPath,['--max-old-space-size=128',path.join(root,'tools/segment.cjs'),String(cap)],{cwd,encoding:'utf8',windowsHide:true,timeout:30000})
  assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)
 }
 const x=temp(),y=temp(),stop=cli(x,1);assert.equal(stop.outcome,'paused')
 const resumed=cli(x,4),all=cli(y,4);assert.equal(resumed.emitted,500);assert.deepEqual(resumed,all)
 const check=digest(box(x).read('resume.json'));assert.equal(check,digest(box(y).read('resume.json')))
 pass('P0.06',{stop,resumed,uninterrupted:all,sha256:check})
 const seal=JSON.parse(read('fixtures/seal.json'))
 assert.equal(digest(read('fixtures/seal.json')),'7611a92943c040f59ac11bff22ae6cb351fa961bb3acec46555bb099e323f965')
 for(const [name,hex] of Object.entries(seal)){
  const bytes=read('fixtures/'+name);assert.equal(digest(bytes),hex);assert.notEqual(digest(bytes+' '),hex)
 }
 const base=sample(api.LWChat.create({control:true}),actor(api))
 assert.match(base[1].delivered[0].text,/73/)
 pass('P0.07',{seal,changedCopiesRejected:4,comparison:'synthetic template'})
 const pilot=JSON.parse(read('fixtures/pilot.json')),sealed=JSON.parse(read('fixtures/holdout.json'))
 const norm=x=>x.turns.join(' ').replace(/\d+/g,'#').toLowerCase().replace(/[^a-z#]+/g,' ').trim()
 const family=new Set(pilot.map(q=>q.family)),dev=pilot.map(norm),counts={}
 const dist=(a,b)=>{const v=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=i-1;v[0]=i;for(let j=1;j<=b.length;j++){const t=v[j];v[j]=Math.min(v[j-1]+1,v[j]+1,p+Number(a[i-1]!==b[j-1]));p=t}}return v[b.length]}
 let minimum=1
 for(const q of sealed){
  assert(!family.has(q.family));counts[q.area]=(counts[q.area]||0)+1
  for(const p of dev){const k=norm(q);minimum=Math.min(minimum,dist(k,p)/Math.max(k.length,p.length))}
 }
 assert(minimum>.18&&new Set(sealed.map(norm)).size===120)
 assert(Object.values(counts).every(n=>n===20)&&Object.keys(counts).length===6)
 pass('P0.08',{counts,total:sealed.length,heldOutFamilies:new Set(sealed.map(c=>c.family)).size,minimumNormalizedEditDistance:minimum,overlap:0})
}
