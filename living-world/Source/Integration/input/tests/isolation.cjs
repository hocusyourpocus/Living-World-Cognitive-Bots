'use strict';
const fs=require('node:fs'),path=require('node:path');
const {option,snap,evt,pilot}=require('../tools/scenes.cjs');
module.exports=function(h){
 const {api,assert:A,pass,files,plan,digest}=h,M=api.LWMind;
 const base=fs.mkdtempSync(path.join(files.directory,'mock-')),dir=path.join(base,'run');
 for(const n of ['run','server','save','integration','shared-log'])fs.mkdirSync(path.join(base,n));
 const test=h.box(dir),blocked=['../server/file','../save/slot','..\\integration\\src','../shared-log/report',path.join(base,'save','new'),'name:stream','CON','a/b'];
 A.equal(fs.readdirSync(dir).length,0);for(const n of blocked)A.throws(()=>test.write(n,'bad'));
 test.write('store.json',{schema:1});for(const n of fs.readdirSync(base))if(n!=='run')A.deepEqual(fs.readdirSync(path.join(base,n)),[]);
 for(const x of ['require','process','fetch','Date'])A.equal(api[x],undefined);
 for(const n of h.scripts)A(!/\b(?:require|Java|Packages|eval|fetch|load|Date)\s*[.(]|\bMath\.random/.test(h.read(n)));
 pass('P0.01',{blocked:blocked.map(n=>path.isAbsolute(n)?'<mock-root>/save/new':n),accepted:test.audit.slice(),emptySiblings:4,core:'ES5 and provided value snapshots only',runner:'Node built-ins and local Java 11 jjs for parity'});
 const replay=order=>Object.fromEntries(order.map(id=>{
  let r=M.create('w',id,19),choices=[option('chop'),option('sell',2),option('cook',1)];
  return [id,digest(Array.from({length:30},(_,i)=>{M.feel(r,evt(r,i+1,{kind:i%3?'success':'failure'}));return M.rank(r,snap(r,choices,{revision:i}));}))];
 }));
 const x=replay(['a','b','c']),y=replay(['a','b','c']),z=replay(['c','d','a','b']);A.deepEqual(x,y);for(const k in x)A.equal(x[k],z[k]);
 pass('P0.02',{fixture:digest(plan),sequential:x,repeat:y,reordered:z});
 const r=M.create('w','a',19),s=snap(r,[option('cook')]);
 const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o};freeze(s);
 const before=digest([r,s]),p=M.rank(r,s),rejections=[M.check(r,p,s,false),M.check(r,p,{...s,revision:2},true),M.rank(r,{...s,schema:77}),M.check(r,p,{...s,tick:100},true)];
 A.deepEqual(rejections,[false,false,null,false]);A.equal(before,digest([r,s]));
 A.equal(M.check(r,p,s,'false'),false);A.equal(M.check(r,{...p,issued:undefined},s,true),false);
 A.equal(M.check(r,{...p,expires:1000},s,true),false);
 const collision={...s,options:[...s.options,option('cook',1,{group:true,consent:false})]};
 A.equal(M.rank(r,collision),null);A.equal(M.outing(r,p,collision),null);
 for(const [retreat,duration] of [['false',1],[true,6]]){
  A.equal(M.rank(r,{...s,options:[option('cook',1,{retreat,duration})],hp:4,sessionEnd:6}).action,null);
 }
 pass('P0.03',{before,after:digest([r,s]),rejections,proposal:p});
 M.feel(r,evt(r,1,{kind:'rare'}));M.observe(r,evt(r,2,{source:'self',key:'cook',field:'yield',value:.4}));
 M.assign(r,{id:'cook',target:'meal',type:'skill',done:2,amount:9});
 const data={r,schedule:M.schedule(r,200,200,2)},hash=digest(data),freezeChecks=[];
 test.write('resume.json',data);
 for(const gapSeconds of [60,518400,31536000]){
  const saved=test.read('resume.json');saved.r=M.restore(saved.r,'w','a');A.equal(digest(saved),hash);
  M.advance(saved.r,3);freezeChecks.push({gapSeconds,before:hash,firstOpenTick:digest(saved)});
 }
 A.equal(new Set(freezeChecks.map(f=>f.firstOpenTick)).size,1);pass('P0.04',{freezeChecks});
 const q=snap(r,[option('cook')],{tick:3}),queued=M.rank(r,q),confirmation=evt(r,3,{action:'progress',target:'meal',goal:'cook',total:3});
 test.write('queue.json',{resident:r,request:queued,active:q.tick});
 const run=(resident,request)=>{A(M.check(resident,request,q,true));const attempts=[M.receipt(resident,confirmation),M.receipt(resident,confirmation)];A.deepEqual(attempts,[true,false]);return {action:request.action,attempts,active:resident.now,goal:resident.goals[0].done,hash:digest(resident)}};
 const a=run(r,queued),queuedCopy=test.read('queue.json'),b=run(M.restore(queuedCopy.resident,'w','a'),queuedCopy.request);A.deepEqual(a,b);pass('P0.05',{continuous:a,resumed:b,confirmation});
 const families=[...plan.development,...plan.validation,...plan.review];A.equal(families.length,new Set(families).size);
 const tests=plan.seeds.flatMap(seed=>pilot(api,seed).map(t=>{
  const person=M.create('coast',t.id,seed),start={...t.start,options:[...t.start.options,option('closed',1,{safe:false})]};
  const policies=plan.policies.map(policy=>M.rank(person,start,{policy}));const sets=policies.map(p=>digest(p.options.map(q=>q.id)));
  A.equal(new Set(sets).size,1);A.equal(policies[0].legal,3);
  return {seed,id:t.id,start:digest(start),legal:sets[0],policies:policies.map(p=>p.action)};
 }));
 pass('P0.06',{tests,manifest:h.inputs(),seeds:plan.seeds,policies:plan.policies,families,overlap:0});
};
