// Synthetic time and XP observations, actual shipped team, chat and race routines.
const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,"Autonomy11.js"),"utf8");
function slice(a,b){let i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j)}
const bundle=new vm.Script([slice('var cognition13=','var planner19 ='),slice('var social19=(function(){','var brainStats20='),slice('function profile20(b){','function describe20('),slice('var racing20=[]','function cognitiveEnabled13()'),slice('function cognitiveEnabled13()','function cognitivePlace13('),slice('var skillKeys12=[','var output12=')].join('\n'));
function setup(){
 let actors={},profiles={},speech=[],hints=[],fail=false;
 const g=vm.createContext(vm.constants.DONT_CONTEXTIFY);Object.assign(g,{GW:{getTicks:()=>g.age},AI:{get:k=>actors[k]},socialPending13:null,age:500,
  last:{settings:{cognitive13:1,chat:2},seconds:500,ai11:{profiles}},interactionsDirty21:false,reply:null,
  queue:{isEmpty:()=>true},mailbox21:[],lastSpeak:-1000,counter18:{waiting:v=>!!v.waiting},byUid11:{},tradeSessions14:{},
  brainStats20:{meetings:0,conversations:0,races:0,results:0},social11:{pairs:0},hash:()=>2,
  tradeModule14:v=>v.trading,nick:b=>b.name.toLowerCase(),mark11(){},dist:(a,b)=>Math.abs(a-b),
  sendLine:(r,t)=>{if(fail)return false;g.lastSpeak=g.age;speech.push(t);return true},
  activityBusy14:v=>!!v.busy,canPick20:r=>!r.block,questAllows20:b=>!b.questBlocked,safeFight20:()=>true,
  fault20:(where,e)=>{throw e},place20:()=>''});
 bundle.runInContext(g);
 function person(n,name,bot,s){
  const b={name,hp:50,x:0,active:true,lv:Array(24).fill(1),xp:Array(24).fill(0),isActive:()=>b.active,isArtificial:()=>bot,
   getUsername:()=>b.name,getLocation:()=>b.x,getIndex:()=>n,inCombat:()=>!!b.combat,isTeleporting:()=>!!b.warp,
   getSkills:()=>({getExperience:i=>b.xp[i],getStaticLevel:i=>b.lv[i],getLifepoints:()=>b.hp}),
   getPacketDispatch:()=>({sendMessage:line=>hints.push(String(line))})};
  if(bot){
   actors[n]=b;b.getUid=()=>n;
   b.r=profiles['p_'+name.toLowerCase()]={name,role:'resident',traits:{social:80},interests:[s],levels:b.lv,intention19:{pick:s},plan:'train',targetSkill:s};
   g.cognition13.ensure(b.r,g.last.seconds).traits.competitiveness=25;
   g.byUid11[n]={role:'resident',v:{b,r11:b.r}}
  }
  return b
 }
 const a=person(1,'Elm',true,5),b=person(2,'Oak',true,5),p=person(3,'Rose',false),q=person(4,'Pine',false);
 const row={b:a,name:'elm',index:-2};
 const ask=(text,who=p)=>g.teamChat22(row,text,who,a.r,g.last.seconds);
 function join(text='train together'){
  const line=ask(text);assert(line&&line.includes('team!'),line);assert(!g.teamFor22(a));
  assert(g.deliver20({r:row,p,line}));assert(g.teamFor22(a));return g.teamFor22(a)
 }
 function step(n=10){g.age+=n;g.last.seconds+=n;g.socialPulse20()}
 return {g,a,b,p,q,row,join,ask,step,actors,profiles,hints,speech,drop(){fail=true}}
}
let pass=0;
function test(label,fn){try{fn(setup());pass++}catch(e){console.error('FAILED',label);throw e}}
test('explicit skill and mutual completion',({g,a,p,join,ask,step,hints})=>{
 const group=join('train with me in prayer');assert.equal(group.goal,20);
 a.xp[5]=20;step();assert.equal(g.teamStats22.done,0);assert(ask('team progress').includes('Your turn'));
 p.xp[5]=4.5;step();step();assert.equal(g.teamStats22.done,1);assert.equal(g.teams22.length,0);
 assert(ask('how did we do').includes('4.5'));assert.equal(hints.length,1);assert(g.interactionsDirty21);
 assert.equal(JSON.parse(JSON.stringify(a.r)).cognitive13.relationships['p:rose'].lastTeam22.s,5)
});
test('request without delivery',({g,a,p,row,drop,ask})=>{const line=ask('train together');drop();assert(!g.deliver20({r:row,p,line}));assert(!g.teams22.length)});
test('wrong skill counterproposal',({g,ask})=>{assert(ask('train mining together').includes('Prayer'));assert.equal(g.pendingTeam22,null)});
test('invalid topic',({ask})=>{assert.equal(ask('train together in music'),null)});
test('payout requires net earned XP after acceptance',({g,p,a,join,step})=>{a.xp[5]=500;p.xp[5]=10000;join();a.xp[6]=20;p.xp[6]=30;step();assert.equal(g.teamStats22.done,0);assert.equal(g.teams22[0].gainB,0)});
test('another player cannot end or claim',({g,p,q,a,ask,join})=>{join();ask('leave team',q);assert(g.teamFor22(p));assert(ask('team progress',q).includes('not finished'));assert(!g.mayInviteTeam22(a,q,5))});
test('delay invalidates stale offer',({g,a,p,ask,row})=>{let line=ask('team up');g.age+=13;assert(!g.deliver20({line,r:row,p}));assert(!g.teams22.length)});
test('race and co-op exclusion',({g,a,p,join})=>{join();assert(!g.readyRace20(a,p,5));assert(!g.askRace20(a.r,a,p,'race me in prayer',500).includes('wins'))});
test('retry after cooldown',({g,a,p,ask,step,join})=>{join();ask('leave team');assert(!g.teamFor22(a));assert(!g.mayInviteTeam22(a,p,5));step(30);assert(g.mayInviteTeam22(a,p,5))});
test('same-skill pair accepts and remembers',({g,a,b,step})=>{
 g.pair20(a,b,a.r,b.r,true);assert(g.socialPending13.lines.ticket19.shared22);step();
 assert(g.teamFor22(a));assert.equal(g.teamStats22.peers,1);
 a.xp[5]+=9;b.xp[5]+=12;step();assert.equal(g.teamStats22.done,1);
 let u=a.r.cognitive13.relationships['p:oak'],v=b.r.cognitive13.relationships['p:elm'];
 assert.equal(u.lastTeam22.mine,9);assert.equal(v.lastTeam22.mine,12);assert.equal(v.lastTeam22.s,5)
});
test('interrupted peer reply',({g,a,b,step})=>{g.pair20(a,b,a.r,b.r,true);g.reply={};step();assert(!g.teamFor22(a))});
test('busy partner between lines',({g,a,b,step})=>{g.pair20(a,b,a.r,b.r,true);g.byUid11[2].v.busy=true;step();assert(!g.teamFor22(a))});
for(const [label,mutate] of Object.entries({
 logout:t=>t.p.active=false,despawn:t=>delete t.actors[1],identity:t=>t.p.name='New',otherProfile:t=>t.profiles.p_elm={},
 expired:t=>t.g.last.seconds+=900,disabled:t=>t.g.last.settings.cognitive13=0,muted:t=>t.g.last.settings.chat=0,
 clockRollback:t=>t.g.last.seconds=1,xpRollback:t=>t.a.xp[5]=-1,playerDeath:t=>t.p.hp=0,botDeath:t=>t.a.hp=0
}))test(label,t=>{t.join();t.a.xp[5]=50;t.p.xp[5]=50;mutate(t);t.step();assert(!t.g.teams22.length);assert(!t.g.teamStats22.done)});
for(const [label,mutate] of Object.entries({
 combat:t=>t.a.combat=true,teleport:t=>t.p.warp=true,blocked:t=>t.a.r.block=true,maxed:t=>t.p.lv[5]=99,
 locked:t=>t.a.questBlocked=true,range:t=>t.p.x=15,trading:t=>t.p.trading=true,banking:t=>t.g.byUid11[1].v.waiting=true,
 teamLimit:t=>t.g.teams22=Array(32).fill({}),deadPartner:t=>t.p.hp=0
}))test(label,t=>{mutate(t);assert(!t.g.mayInviteTeam22(t.a,t.p,5))});
for(let i=0;i<24;i++)test('Skill '+i,({g,a,p,ask,join,step})=>{
 a.r.intention19.pick=i;a.lv[i]=p.lv[i]=45;
 assert.equal(join('train with me in '+g.skillKeys12[i].toLowerCase()).goal,100);
 a.xp[i]=56;p.xp[i]=44;step();assert.equal(g.teamStats22.done,1);assert(ask('how did we do').includes(g.skillKeys12[i]))
});
console.log('PASS '+pass+' team checks')
pass=0;
test('race recall after ordinary memory rotation',({g,a,p,q,step})=>{
 assert(g.raceStart20(a,p,14));p.lv[14]++;step();
 let read=(who=p)=>g.askRace20(a.r,a,who,'who won our race',g.last.seconds);
 assert(/You won.*Mining/.test(read()));
 assert(/no result/.test(read(q)));
 for(let kind of ['talk','trade','progress','cooperate']){step(610);g.social19.meet(a.r,'Rose',g.last.seconds,kind,{skill:5})}
 assert(!a.r.cognitive13.relationships['p:rose'].notes.some(n=>n.what==='lost'));
 assert(/You won.*Mining/.test(read()),read());
 assert(g.raceStart20(a,p,5));a.lv[5]++;p.lv[5]++;step();
 assert(!/won/.test(read()),read());
 step(610);assert(g.raceStart20(a,p,5));a.lv[5]++;step();
 assert(/I won.*Prayer/.test(read()),read());
});
test('race with an inactive skill is never announced',({g,a,p})=>{
 p.lv[14]=0;assert(!g.readyRace20(a,p,14));
});
test('cannot invite a dead racer',({g,a,p})=>{p.hp=0;assert(!g.readyRace20(a,p,14))});
console.log('PASS '+pass+' race checks')
