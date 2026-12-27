'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm'),path=require('node:path');
module.exports=function(h){
 const {assert:A,pass,api,digest,root,files}=h,seedfile=process.env.LW16_BASELINE;
 A(seedfile,'Run the first 73 tests and set LW16_BASELINE to their results.json, or use Qualify.ps1.');
 const original=JSON.parse(fs.readFileSync(seedfile,'utf8')),curr=h.results.checks;
 A.equal(original.build,h.build);A.equal(Object.keys(curr).length,73);
 const rows={};
 for(const id of Object.keys(curr)){
  const clean=x=>id==='P7.05'?x.runs.map(({seed,n,mode,decisions,pendingAtEnd,maxPending})=>({seed,n,mode,decisions,pendingAtEnd,maxPending})):x;
  const ref=digest(clean(original.checks[id])),repeat=digest(clean(curr[id]));
  A.equal(ref,repeat,'unmatched deterministic result '+id);rows[id]=repeat;
 }
 A.equal(digest(h.inputs()),h.build);
 const rebuild=fs.mkdtempSync(path.join(files.directory,'source-')),input=h.inputs();
 for(const file of Object.keys(input)){
  A(/^(core|fixtures|tools|docs|tests)\/[\w.-]+$|^(test|demo)\.cjs$/.test(file));
  const dest=path.join(rebuild,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest,fs.constants.COPYFILE_EXCL);
 }
 A.deepEqual(h.inputs(rebuild),input);
 const exec=(program,args,cwd)=>{h.guard();
  const proc=cp.spawnSync(program,args,{cwd,encoding:'utf8',timeout:120000,windowsHide:true,env:{...process.env,TEMP:files.directory,TMP:files.directory}});
  if(proc.error)throw proc.error;A.equal(proc.status,0,proc.stderr);return proc.stdout.trim();
 };
 const fresh=JSON.parse(exec(process.execPath,['--max-old-space-size=256','demo.cjs','--verify'],rebuild));
 const local=JSON.parse(exec(process.execPath,['--max-old-space-size=256','demo.cjs','--verify'],root));A.deepEqual(fresh,local);A.equal(fresh.build,h.build);
 const js=process.env.LW16_JJS||'jjs',run=file=>exec(js,['-J-XX:ActiveProcessorCount=1','-J-Xmx256m','-J-Duser.home='+files.directory,'tools/'+file+'.js'],rebuild);
 const java=JSON.parse(run('nashorn').split('PARITY ')[1]),oracle=JSON.parse(run('longcheck'));
 const node=JSON.parse(JSON.stringify(vm.runInContext(h.read('fixtures/parity.js')+'\nportableCase()',api)));
 A.deepEqual(java.results,node);A(/^11\./.test(java.version));A.equal(oracle.ok,true);A.equal(oracle.audit,'9999999999999400018');
 A.equal(node.residents.length,36);A(node.payments.every(row=>row[0]));
 files.write('portable.json',{node,java,oracle});
 pass('P7.08',{build:h.build,files:Object.keys(input).length,replicated:Object.keys(rows).length,rows,normalized:'Excludes P7.05 machine timing and RSS only',cleanReplay:fresh,java:java.version,decisions:216,oracle,parity:digest(node)});
};
