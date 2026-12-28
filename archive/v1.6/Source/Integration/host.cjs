const fs=require('fs'),path=require('path'),assert=require('assert/strict')
function engine(mode){
 const dir=mode==='A'?path.join(__dirname,'A'):path.join(__dirname,process.env.PILOT||'',mode==='C'?'':mode)
 let src=fs.readFileSync(path.join(__dirname,'fixtures/soak.js'),'utf8').split('const tickCount=')[0]
 src=src.replace('const worldJS=new vm.Script([', 'const worldJS=new vm.Script([source.includes("/* BEGIN LW15 */")?a("/* BEGIN LW15 */","/* END LW15 */"):"",source.includes("/* BEGIN LW16 */")?a("/* BEGIN LW16 */","/* END LW16 */"):"",')
 // Native inventory supplied by the fixture. Keep the real reserve and lot selection in the Java runner.
 const create=new Function('require','process',src+';return create;')(require,{argv:['','',path.join(dir,mode==='C'&&process.env.DEV?'preflight.js':'Autonomy11.js'),'0',mode==='A'?path.join(__dirname,'verified-A.js'):path.join(dir,'controller.js')]})
 return (n=8,k=2)=>{
  const x=create(n,k); const {g,people,bots,calls,add,advance}=x;
  if(mode==='C'){assert(g.lw15Enabled());assert.equal(g.LWLex.forms,36000);assert.equal(g.dispatch21,g.lw15Dispatch)}
  g.tradeSurplus21=(r,bag)=>bag.spare||{};g.tradeItem21=id=>({377:'Raw lobster',379:'Lobster',4151:'Abyssal whip',1511:'Logs',385:'Shark',1333:'Rune scimitar'})[id]||'item';
  for(let b of bots){b.bag={spare:{377:3,379:1}};b.getInventory=()=>b.bag}
  const vm=require('node:vm'),body=fs.readFileSync(path.join(dir,'Autonomy11.js'),'utf8')
  function slice(from,to){let i=body.indexOf(from),j=body.indexOf(to,i+from.length);assert(i>=0&&j>i);return body.slice(i,j)}
  for(const name of ['LW14Skills','LW14Outing'])vm.runInContext(slice('var '+name+' = (function','\n})();')+'\n})();',g)
  vm.runInContext(slice('function lw14Skill(','function lw14Position(')+slice('function goalInfo20(','function weigh20(')+slice('function choose20(','function select20(')+slice('function rememberOffer20(','function settleSocial20(')+slice('function settleSocial20(','\n}')+'\n}',g)
  g.lw14Counts={plans:0};g.lw14Enabled=()=>true;g.canPick20=(r,k,t)=>!(r.excluded&&r.excluded.includes(k));g.lw14Quest=()=>true
  g.progression15={selected20:()=>{}};g.hazardKey13=()=>'';g.safeFight20=(b,r)=>!b.r.danger
  g.unified14=()=>false;g.lifeEnabled13=()=>false;g.last.ai11.world16='wproof16'
  for(let b of bots){let sk=b.getSkills();sk.getMaximumLifepoints=()=>10;b.getSkills=()=>sk;
   b.getSkills=()=>({...sk,getLevel:k=>b.lv[k]});b.bag.getAmount=id=>b.bag.spare[id]||0;b.getBank=()=>({getAmount:()=>0});b.getEquipment=()=>({getAmount:()=>0})}
  x.ask=(raw,b=bots[4],p=people[0],ticks=14)=>{
   const count=calls.length;add(p,b?b.name+', '+raw:raw);advance(ticks);
   const out=calls.slice(count);assert(out.length<=1,JSON.stringify(out));return out[0]?.text||''
  }
  return x
 }
}
module.exports=engine;
