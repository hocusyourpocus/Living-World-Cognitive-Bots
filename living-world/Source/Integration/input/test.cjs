'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const R=require('./tools/runtime.cjs'),{plan,guard,digest}=R;
R.nice();
const arg=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:null;
const src=R.inputs(),build=digest(src),start=new Date().toISOString(),dir=arg('--resume')||fs.mkdtempSync(path.join(os.tmpdir(),'LW16-run-'));
if(!path.basename(dir).startsWith('LW16-run-')||fs.lstatSync(dir).isSymbolicLink())throw Error('Use the original run folder');
const files=R.box(dir),api=R.load(),cases=R.register().filter(x=>x.lane==='Independent'),ids=cases.map(x=>x.id);
const suites=['isolation','mind','pilot','rhythm','experience','groups','history','gp','scale','review','handoff'];
const selection=arg('--suite')?.split(',')||suites;
assert.equal(new Set(ids).size,74);
const results=arg('--resume')?files.read('checkpoint.json'):{build,start,selection,done:[],checks:{},control:'uniform',environment:{platform:os.platform(),node:process.version,priority:os.getPriority(),limits:plan.limits}};
assert.equal(results.build,build);assert.deepEqual(results.selection,selection);
console.log('Session',dir,'\nBuild',build);
files.write('inputs.json',src);
const h={...R,files,assert,api,build,results,control:results.control,pass(id,metrics){
 assert(ids.includes(id),'Unknown ID '+id);assert(!results.checks[id],'duplicate '+id);
 assert(metrics&&Object.keys(metrics).length,'no metrics '+id);
 JSON.stringify(metrics,(k,x)=>{if(typeof x==='number')assert(Number.isFinite(x),id+' nonfinite');return x;});
 results.checks[id]=metrics;console.log('  PASS',id);guard();
}};
let suite='start';
try{
 for(suite of selection){
  assert(suites.includes(suite));
  if(results.done.includes(suite))continue;
  console.log('Running',suite);guard();const t=performance.now();
  require('./tests/'+suite+'.cjs')(h);
  results.control=h.control;results.done.push(suite);
  (results.timings||={})[suite]=(performance.now()-t)/1000;
  results.resources={...R.stats};files.write('checkpoint.json',results);global.gc?.();
 }
 if(selection===suites){assert.deepEqual(Object.keys(results.checks).sort(),ids.sort());assert.equal(digest(R.inputs()),build,'sources changed');}
 const reg={version:'LW16-register-r1',results:Object.fromEntries(Object.keys(results.checks).map(id=>[id,{state:'Passed',build:build.slice(0,16),note:'evidence/results.json → checks → '+id}]))};
 results.end=new Date().toISOString();files.write('register-results.json',reg);files.write('results.json',results);
 console.log('Recorded',Object.keys(results.checks).length,'of 74 independent tests',R.stats);
}catch(e){
 files.write('failure.json',{build,suite,seeds:plan.seeds,passed:Object.keys(results.checks),message:e.message,expected:e.expected,actual:e.actual,trace:e.stack,context:h.context});
 console.error(e.stack);process.exitCode=1;
}
