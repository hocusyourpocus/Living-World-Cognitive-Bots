'use strict'
// Standalone self-test. No game files, ports, clocks or live accounts enter the engine.
const rt=require('./tools/runtime.cjs'),{root,read,digest,assert}=rt
const path=require('node:path'),fs=require('node:fs'),os=require('node:os')
rt.nice()
const args=process.argv.slice(2)
const opt=name=>{const n=args.indexOf('--'+name);return n>=0?args[n+1]:null}
const mode=opt('suite')||'all'
const list=['isolation','lex','social','voices','speech','capacity','review','handoff']
const valid=mode==='all'?list:mode.split(',')
if(valid.some(f=>!list.includes(f)))throw Error('Unknown suite')
const runDir=opt('resume')?path.resolve(opt('resume')):fs.mkdtempSync(path.join(os.tmpdir(),'LW15-run-'))
const files=rt.box(runDir)
const src=rt.inputs(),build=digest(JSON.stringify(src)),api=rt.load(),jjs=opt('jjs')||process.env.LW15_JJS
const report={version:1,build,mode,engine:process.version,checks:{},suites:{},outcome:'Running'}
console.log('Independent run',files.directory,build)
if(opt('resume')){
 const r=JSON.parse(files.read('results.json'))
 assert.equal(r.build,build,'code changed since checkpoint');assert.equal(r.mode,mode)
}
const register=JSON.parse(read('docs/Living-World-Cognitive-Bots-v1.5-Test-Register.html').split('const phases=')[1].split(';\n')[0]).flatMap(p=>p.cases)
const ids=register.filter(t=>t.lane==='Offline').map(t=>t.id)
assert.equal(ids.length,69)
let suite
function pass(id,metrics={}){
 assert(ids.includes(id),'non-automated ID '+id);assert(!report.checks[id],id+' duplicated')
 report.checks[id]={suite,status:'Passed',metrics}
 console.log('PASS',id,register.find(c=>c.id===id).title)
 files.write('results.json',report)
}
function checkpoint(k,record){rt.guard();files.write('checkpoint-'+k+'.json',{build,record})}
function resume(k){
 if(!opt('resume'))return null
 try{const x=JSON.parse(files.read('checkpoint-'+k+'.json'));assert.equal(x.build,build);return x.record}catch(e){if(e.code==='ENOENT')return null;throw e}
}
try{
 files.write('inputs.json',src);files.write('results.json',report)
 for(const name of valid){
  suite=name;rt.guard()
  const start=performance.now()
  require('./tests/'+name+'.cjs')({...rt,files,report,build,src,api,pass,guard:rt.guard,checkpoint,resume,jjs})
  report.suites[name]=Math.round(performance.now()-start)
  console.log(name,'ms',report.suites[name])
  if(global.gc)global.gc()
 }
 if(mode==='all')assert.deepEqual(Object.keys(report.checks).sort(),ids.slice().sort())
 assert.equal(digest(JSON.stringify(rt.inputs())),build,'source changed during run')
 report.outcome='Passed'
 const resultRows={}
 for(const [id,r] of Object.entries(report.checks))resultRows[id]={state:r.status,build:build.slice(0,16),note:'results.json • checks.'+id+' • '+r.suite}
 files.write('register-results.json',{version:'LW15-register-r1',results:resultRows})
 console.log('Verified',Object.keys(report.checks).length,'independent checks. Human review and host acceptance unrun.')
}catch(e){report.outcome='Incomplete';report.error=String(e);console.error(e);process.exitCode=1}
finally{files.write('results.json',report)}
