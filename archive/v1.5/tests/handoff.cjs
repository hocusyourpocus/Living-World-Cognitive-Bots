'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
module.exports=function(h){
 const {build,root,files,src,digest,assert,pass,report}=h
 const copy=fs.mkdtempSync(path.join(files.directory,'fresh-'))
 for(const file of Object.keys(src)){
  assert(/^(?:(?:core|tests|tools|fixtures|docs|language)\/)?[A-Za-z0-9.-]+\.(?:cjs|js|es5|txt|json|md|html)$/.test(file),file)
  const dst=path.resolve(copy,file)
  assert(dst.startsWith(copy+path.sep))
  fs.mkdirSync(path.dirname(dst),{recursive:true})
  fs.copyFileSync(path.join(root,file),dst,fs.constants.COPYFILE_EXCL)
  assert.equal(digest(fs.readFileSync(dst)),src[file],file)
 }
 function reproduce(cwd){
  const r=cp.spawnSync(process.execPath,['--max-old-space-size=128','tools/reproduce.cjs'],{cwd,windowsHide:true,encoding:'utf8',timeout:30000})
  assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)
 }
 const a=reproduce(copy),b=reproduce(root)
 assert.deepEqual(a,b);assert.equal(a.build,build)
 const recorded=JSON.parse(files.read('results.json'))
 for(const [id,c] of Object.entries(recorded.checks))assert(c.status==='Passed'&&Object.keys(c.metrics).length>0,id)
 if(report.mode==='all'){
  assert.equal(Object.keys(recorded.checks).length,68)
  for(const f of ['runtime-comparison.json','population.json','review-1.html','review-2.html','answer-key.json','bank-pilot.json','inputs.json','deterministic.json']){
   const bytes=files.read(f);assert(bytes.length>30,f)
  }
 }
 pass('P7.10',{filesCompared:Object.keys(src).length,cleanReplay:a,earlierChecks:Object.keys(recorded.checks).length,unrun:['P7.09','P8.01–P8.10'],scope:'Independent source and simulation only'})
}
