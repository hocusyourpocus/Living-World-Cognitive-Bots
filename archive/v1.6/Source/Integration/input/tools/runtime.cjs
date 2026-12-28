'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'), read=name=>fs.readFileSync(path.join(root,name),'utf8');
const plan=JSON.parse(read('fixtures/plan.json')),limits=plan.limits;
const digest=data=>crypto.createHash('sha256').update(typeof data==='string'||Buffer.isBuffer(data)?data:JSON.stringify(data)).digest('hex');
const scripts=['gp','groups','history','mind'].map(k=>'core/'+k+'.js');
function inputs(base=root){
 const entries=['test.cjs','demo.cjs',...['tools','core','fixtures','tests','docs'].flatMap(dir=>fs.readdirSync(path.join(base,dir)).sort().map(x=>dir+'/'+x))];
 return Object.fromEntries(entries.filter(x=>fs.existsSync(path.join(base,x))).map(x=>{
 const p=path.join(base,x);if(!fs.lstatSync(p).isFile()) throw Error('source must be a plain file');
 return [x,digest(fs.readFileSync(p))]}));
}
function load(only=scripts){
 const api=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false}});
 vm.runInContext('Math.random = undefined; this.Date=undefined; this.fetch=undefined; Object.freeze(Math);',api);
 // Lexical intrinsics avoid cross-context global lookup in the hot loops.
 const source=only.map(read).join('\n');
 const run='(function(Math,Object,Array,Number,String,JSON,isFinite,RegExp,Error){\n'+source+'\nreturn {LWMind:LWMind,LWGP:LWGP,LWHistory:LWHistory,LWGroups:LWGroups};})(Math,Object,Array,Number,String,JSON,isFinite,RegExp,Error)';
 Object.assign(api,vm.runInContext(run,api,{filename:'standalone-model.js',timeout:5000}));
 return api;
}
function box(directory){
 const dir=fs.realpathSync(directory),audit=[];
 function file(name){
  if(!/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,94}$/.test(name)||name.endsWith('.')||/^(nul|com\d|lpt\d|prn|aux|con)(\.|$)/i.test(name))throw Error('outside run folder');
  const p=path.join(dir,name);if(fs.existsSync(p)&&!fs.lstatSync(p).isFile())throw Error('not a plain file');
  return p;
 }
 return {directory:dir,audit,read(n){return JSON.parse(fs.readFileSync(file(n),'utf8'))},write(n,data){
  const dest=file(n),stage=file('new-'+crypto.randomUUID());
  fs.writeFileSync(stage,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n',{flag:'wx',flush:true});
  fs.renameSync(stage,dest);audit.push(n);
 }};
}
const stats={peakRSS:0,lowFreeMiB:Infinity,pauses:0};
const sleep=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
let last=0;
function guard(){
 const rss=process.memoryUsage.rss();stats.peakRSS=Math.max(stats.peakRSS,rss);
 if(rss>limits.processMiB*1048576)throw Error('RSS limit reached. Resume from last checkpoint.');
 if(performance.now()-last<25)return;
 last=performance.now();
 for(let retries=0;;retries++){
  const free=Math.floor(os.freemem()/1048576);stats.lowFreeMiB=Math.min(stats.lowFreeMiB,free);
  if(free>=limits.freeMiB)break;
  if(retries===60)throw Error('Low memory. Resume from last checkpoint.');
  stats.pauses++;sleep(1000);
 }
 sleep(1);
}
function nice(){os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);guard()}
function register(){
 const original=read('docs/Living-World-Cognitive-Bots-v1.6-Test-Register.html');
 return JSON.parse(original.split('const phases=')[1].split(/;\r?\n/)[0]).flatMap(p=>p.cases);
}
function wilson(k,n){const p=k/n,z=1.96,a=1+z*z/n,m=(p+z*z/(2*n))/a,r=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/a;return {k,n,rate:p,interval95:[m-r,m+r]}}
function paired(){let n=0,a=0,b=0,both=0;return {add(x,y){n++;a+=+!!x;b+=+!!y;both+=+!!(x&&y)},report(){const delta=(b-a)/n,se=Math.sqrt(Math.max(0,(a+b-2*both)/n-delta**2)/(n-1));return {n,a,b,both,delta,paired95:[delta-1.96*se,delta+1.96*se]}}}}
module.exports={root,read,inputs,plan,scripts,digest,load,box,guard,stats,nice,register,wilson,paired};
