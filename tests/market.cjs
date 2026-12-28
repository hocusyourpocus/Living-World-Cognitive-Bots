// Rules tests for Market17.js. Usage: node tests/market.cjs [path/to/Market17.js]
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path');
const load=()=>eval(fs.readFileSync(process.argv[2]||path.join(__dirname,'../engine/current/Market17.js'),'utf8'));
const m=load(),CAP=1e14;
function world(edit){
 const items={},stock={},made={},used={};
 [...Object.keys(m.spec),...Object.keys(m.basics)].forEach(id=>{const p=m.spec[id]?m.spec[id][0]:10;items[id]={p,base:p,buy:0,sell:0,used:0,history:[]}});
 const S={seconds:0,cycles:0,gp:3000000,buyers:120000,items,ledger:{loads:0,merchant:0},settings:{industry:1,population:40,merchants:1,castle:1,schedule:1,demand:1},
  workers:m.jobs.map((j,i)=>({name:'w'+i,cash:i>=28&&i<=31?180000:50000,xp:0,units:0,bank:0,trips:0,funds:{buy:0,sell:0},hold:{}}))};
 if(edit)edit(S,stock);
 const start={...stock};
 const x={S,customers:true,pressure:{},evidence:(v,p)=>p,commission(){},stock:id=>stock[id]||0,price:id=>S.items[id],
  put(id,n){assert(Number.isInteger(n)&&n>=0,'stock '+id);const d=n-(stock[id]||0);(d>0?made:used)[id]=((d>0?made:used)[id]||0)+Math.abs(d);stock[id]=n},
  room:(w,n)=>w.cash+n<=CAP};
 const gp=()=>S.gp+S.buyers+S.workers.reduce((a,w)=>a+w.cash,0);
 return {S,x,stock,start,made,used,gp,run(seconds,step){for(const end=S.seconds+seconds;S.seconds<end;){S.seconds+=step;S.cycles=Math.floor(S.seconds/60);m.advance(x,1e6);if(S.seconds%1800===0)m.reprice(x);assert(S.gp>=0&&S.buyers>=0&&S.buyers<=180000);S.workers.forEach(w=>assert(Number.isInteger(w.cash)&&w.cash>=0&&w.cash<=CAP))}}};
}
const DAY=86400,tests={
 'every recipe item is in the catalogue and every worker has a source for its ingredients'(){
  const known=id=>m.spec[id]||m.basics[id],made=new Set(m.jobs.map(j=>j[1]));
  Object.values(m.crafts).flat().forEach(c=>{if(c[0]){assert(known(c[0]));made.add(c[0])}Object.keys(c[2]).forEach(k=>assert(known(k),k))});
  m.jobs.forEach(j=>Object.keys(j[3]).forEach(k=>assert(made.has(+k)||m.basics[k],k)));
  assert.deepStrictEqual(m.unavailable(),[532,536,565,566,583,1753,2434,2436,2440,2442,2444,2446,3040]);
 },
 'GP is conserved and all 36 worker products reach the market'(){
  const w=world(),before=w.gp();w.run(30*DAY,600);assert.strictEqual(w.gp(),before);
  const made=new Set(m.jobs.map(j=>j[1]).filter(Boolean));assert.strictEqual(made.size,36);
  made.forEach(id=>assert(w.made[id]>0,'not made '+id));
  assert(Object.values(w.stock).filter(n=>n>0).length>=33);
 },
 'goods match their recipes exactly'(){
  const w=world(S=>{S.settings.demand=0;S.settings.merchants=0});w.run(20*DAY,600);
  const need={};w.S.workers.forEach((v,i)=>{const j=m.jobs[i];Object.keys(j[3]).forEach(k=>{need[k]=(need[k]||0)+v.units/m.factor(j[1])*j[3][k]})});
  Object.keys(need).forEach(k=>assert.strictEqual(w.used[k],need[k],'ingredient '+k));
  Object.keys(w.used).forEach(k=>assert(need[k],'unexplained use '+k));
 },
 'without ore and coal there are no steel bars'(){
  const w=world((S,stock)=>{S.settings.population=40});const all=m.jobs.map(j=>j.slice());
  w.S.workers.forEach((v,i)=>{if([440,453].includes(m.jobs[i][1]))v.cash=0});
  const put=w.x.put;w.x.put=(id,n)=>put(id,[440,453].includes(+id)?0:n);w.run(5*DAY,600);assert(!w.made[2353]&&!w.made[2]&&!w.made[41]);
 },
 'live six-second ticks and fast-forward steps give the same result'(){
  const a=world(),b=world();m.prepare(a.x);m.prepare(b.x);a.run(3*DAY,6);b.run(3*DAY,1800);
  // Prices update on the same half hours. The slot on the half hour uses the earlier price in both.
  assert.deepStrictEqual(b.stock,a.stock);assert.strictEqual(b.S.gp,a.S.gp);assert.strictEqual(b.S.buyers,a.S.buyers);
 },
 'drained workers are repaired once from the treasury'(){
  const drained=[2,3,5,10,21,25,34,37],w=world(S=>{S.gp=2632687;S.buyers=119500;drained.forEach(i=>{S.workers[i].cash=150})}),before=w.gp();
  const first=m.prepare(w.x);assert.deepStrictEqual([first.repair.workers,first.repair.gp],[8,8*49850]);
  drained.forEach(i=>assert.strictEqual(w.S.workers[i].cash,50000));assert.strictEqual(w.gp(),before);
  w.S=w.x.S=JSON.parse(JSON.stringify(w.x.S));w.S.workers[2].cash=0;const gp=w.S.gp;m.prepare(w.x);assert.strictEqual(w.x.S.gp,gp);assert.strictEqual(w.x.S.workers[2].cash,0);
 },
 'the repair never takes the treasury below its reserve'(){
  const w=world(S=>{S.gp=520000;[2,3].forEach(i=>{S.workers[i].cash=100})});m.prepare(w.x);assert.strictEqual(w.S.gp,500000);
  const poor=world(S=>{S.gp=10;S.workers[2].cash=100});m.prepare(poor.x);assert.strictEqual(poor.S.gp,10);
 },
 'a worker at the 100 trillion cap is not paid and keeps its goods'(){
  const w=world(S=>{S.workers[0].cash=CAP;S.workers[0].bank=30}),before=w.gp();w.x.S.settings.demand=0;m.prepare(w.x);w.S.buyers=180000;
  const total=w.gp();w.run(600,600);assert.strictEqual(w.S.workers[0].cash,CAP);assert(w.S.workers[0].bank>=30);assert.strictEqual(w.gp(),total);
 },
 'goods from an interrupted trip are delivered once'(){
  const w=world(S=>{S.settings.schedule=0;S.settings.demand=0;S.settings.population=1;Object.assign(S.workers[0],{load:5,cargo:3,bank:2})});w.run(1200,600);
  assert.strictEqual(w.S.workers[0].bank,0);assert.strictEqual(w.stock[440],10+w.S.workers[0].units);
 },
 'customers leave half a shelf and stop when their fund is empty'(){
  const w=world((S,stock)=>{S.settings.industry=0;Object.keys(m.spec).forEach(k=>stock[k]=m.spec[k][1])}),before=w.gp();w.run(60*DAY,600);
  Object.keys(m.spec).forEach(k=>assert(w.stock[k]>=Math.ceil(m.spec[k][1]/2),k));assert.strictEqual(w.gp(),before);
 },
 'resident shopping moves GP into the capped customer fund'(){
  const w=world(),r={cash:10500},before=w.gp()+r.cash;assert.strictEqual(m.shop(w.S,r),2500);assert.strictEqual(w.gp()+r.cash,before);
  w.S.buyers=179990;assert.strictEqual(m.shop(w.S,r),10);assert.strictEqual(m.shop(w.S,r),0);r.cash=500;w.S.buyers=0;assert.strictEqual(m.shop(w.S,r),0);
 },
 'a stalled market restarts when the treasury is at its reserve'(){
  const w=world(S=>{S.gp=480000;S.buyers=180000}),before=w.gp();w.run(5*DAY,600);assert.strictEqual(w.gp(),before);assert(Object.values(w.stock).filter(n=>n>0).length>=30,JSON.stringify([w.S.gp,w.S.buyers,Object.values(w.stock).filter(n=>n>0).length]));
 },
 'the industry setting stops all worker activity'(){
  const w=world(S=>{S.settings.industry=0;S.settings.demand=0});w.run(DAY,600);assert.deepStrictEqual(w.stock,{});
 },
 'a clock gap in live play runs one round only'(){
  const w=world();m.prepare(w.x);w.S.seconds=100*DAY;assert.strictEqual(m.advance(w.x,1),1);assert.strictEqual(m.advance(w.x,1),0);
 },
 'prices settle inside their limits instead of climbing to the cap'(){
  const w=world();w.run(60*DAY,600);const made=m.jobs.map(j=>j[1]).filter(Boolean);
  Object.values(w.S.items).forEach(v=>assert(v.p>=Math.floor(v.base*.7)&&v.p<=Math.ceil(v.base*1.45)));
  assert(made.filter(id=>w.S.items[id].p>=w.S.items[id].base*1.44).length<made.length/3);
 }
};
let bad=0;for(const n in tests)try{tests[n]();console.log('PASS '+n)}catch(e){bad++;console.log('FAIL '+n+'\n  '+String(e.message).slice(0,500))}
console.log(Object.keys(tests).length-bad+'/'+Object.keys(tests).length+' passed');process.exit(bad?1:0);
