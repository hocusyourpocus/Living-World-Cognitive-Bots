// Controlled 1.2.1 crowd, using game social scheduler + chat controller.
// node work/soakchat/soak.js [Autonomy11.js] [world seconds per scenario]
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.argv[2]||'work/live/Autonomy11.js','utf8');
const controller=fs.readFileSync(process.argv[4]||'work/v12/controller12.js','utf8');
const seconds=+(process.argv[3]||3600);
function extract(src,from,to){
 const i=src.indexOf(from),j=src.indexOf(to,i+from.length);assert(i>=0&&j>i,from);return src.slice(i,j)
}
const a=(i,j)=>extract(source,i,j),c=(i,j)=>extract(controller,i,j);
const worldJS=new vm.Script([
 a('var cognition13=','/* Integration for the V12.8'),
 a('function profile20(b){','function describe20('),
 a('var racing20=[]','function cognitivePlace13('),
 a('function cognitiveContext13(','var population13='),
 a('var tradeQuotes22=[]','function tradeLots22('),
 a('var skillKeys12=[','var output12='),
 a('function classify(){','function observe(){'),
 a('function dist(a,b){','\n'),
 c('function hash(s){','\n'),c('function nick(b){','\n'),c('function activeWorker(v){','\n'),
 c('function distance(p,b){','function choose(list)'),
 c('function sendLine(r,t){','var SocialPulse='),
 c('var conversations={},recentLines={}','var topics=['),
 c('function answer(r,raw,p){','var club=[]')
].join('\n'));
function create(n=500,playerCount=4,mode='end'){
 let seed=947;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const bots=[],actors={},people=[],profiles={},rows=[],inq=[],messages=[],calls=[],targets={},faults=[],spokenBy=[],observers=[];
 let names=['Clove','Holly','Dill','Rose','Elm','Pip','Rowan','Wren'],peerSamples=0,nearby;
 function iter(list,from=0,sample){
  let cursor=from;
  return {hasNext:()=>cursor<list.length,next(){if(sample)sample();return list[cursor++]}}
 }
 const g={
  GW:{getTicks:()=>g.age},AI:{get:k=>actors[k]},socialPending13:null,age:200,
  last:{settings:{cognitive13:1,chat:2,trade13:1},seconds:120,ai11:{profiles},workers:[]},
  people:[],roster:[],active:{},visitors5:[],club:[],residents:rows,byUid11:{},list11:[],tradeSessions14:{},
  Repo:{getPlayers:()=>({iterator:()=>iter(bots.concat(people))})},
  RM:{getLocalPlayers:()=>{
   let count=0;const visit=()=>{peerSamples=Math.max(peerSamples,++count)};
   return {iterator:()=>iter(nearby,0,visit),listIterator:i=>iter(nearby,i,visit),size:()=>nearby.length,contains:p=>nearby.includes(p)}
  }},
  interactionsDirty21:false,reply:null,queue:{clear(){inq.length=0},poll:()=>inq.shift(),isEmpty:()=>!inq.length},
  lastSpeak:-5000,ambient:999999,spoken:{},responses:0,counter18:{waiting:v=>false},
  brainStats20:{meetings:0,conversations:0,races:0,results:0},social11:{pairs:0,meetups:0,replies:0},
  tradeModule14:q=>q.busy,mark11(){},floor:Math.floor,max:Math.max,min:Math.min,Math:Object.assign(Object.create(Math),{random}),
  activityBusy14:v=>false,canPick20:r=>true,questAllows20:b=>true,safeFight20:()=>true,
  fault20:(where,e)=>{faults.push([where,e]);throw e},place20:()=>'Varrock',
  J:()=>({values:()=>[]}),games:['Castle Wars','Pest Control','Clan Wars'],jobs:[['Trainee',0,0,0,5]],
  spotlightChat14:()=>null,canAdvertise25:()=>false,chatter6(){},
  ScriptAPI:function(b){this.sendChat=line=>{messages.push({bot:b.name,line,t:g.age});assert(line.length<=78,line)}}
 };
 worldJS.runInNewContext(g);
 g.v11={chat:(row,t,phrase,p)=>g.reply20(row,t,p),promptOwner22:g.promptOwner22,deliver20(z){
  const ok=g.deliver20(z);if(ok)calls.push({to:z.p.name,from:z.r.b.name,raw:z.raw,text:z.line,t:g.age});return ok
 }};
 const pair=g.pair20;g.pair20=function(a,b,r,x,visible){targets[b.name]=(targets[b.name]||0)+1;return pair(a,b,r,x,visible)};
 const ask=g.invite20;g.invite20=function(b,r,p){const ok=ask(b,r,p);if(ok)observers.push({name:p.name,by:b.name,t:g.last.seconds});return ok};
 function actor(name,id,isAI){
  const p={name,id,isAI,active:true,busy:false,hp:10,x:0,y:0,z:0,lv:Array(24).fill(1),xp:Array(24).fill(0),
   isArtificial:()=>isAI,isActive:()=>p.active,isTeleporting:()=>false,inCombat:()=>false,
   getUsername:()=>name,getLocation:()=>p,getX:()=>p.x,getY:()=>p.y,getZ:()=>p.z,
   getSkills:()=>({getExperience:i=>p.xp[i],getStaticLevel:i=>p.lv[i],getLifepoints:()=>p.hp}),
   getQuestRepository:()=>({getPoints:()=>0}),getProperties:()=>({getCombatLevel:()=>3}),getPacketDispatch:()=>({sendMessage(){}})};
  if(isAI){
   p.getUid=()=>id;actors[id]=p;bots.push(p);
   const s=id%24;
   let r=profiles['p_'+name.toLowerCase()]={name,plan:'train',role:'resident',traits:{social:75},interests:[s],levels:p.lv,targetSkill:s};
   g.cognition13.event(r,'xp',s,g.last.seconds);
   g.planner19.observe(r,'xp',s,g.last.seconds,'Varrock');
   r.intention19.pick=r.intention19.focus=s;r.intention19.target=7;r.intention19.step='focus';
   r.cognitive13.traits.competitiveness=30;
   p.r=r;rows.push({b:p,r11:r,w:{name,skill:s,job:0},road:['Varrock',0,0]});
  }else people.push(p);
  return p
 }
 for(let i=0;i<n;i++)actor('Res'+String(i).padStart(3,'0'),i+1,true);
 for(let i=0;i<playerCount;i++)actor(names[i],i,false);
 nearby=mode==='end'?bots.concat(people):people.concat(bots);g.classify();
 function add(p,line){inq.push({getPlayer:()=>p,getText:()=>line})}
 function advance(ticks){
  for(let i=0;i<ticks;i++){
   ++g.age;if(g.age%10===0)g.last.seconds+=6;if(g.age>=g.scanAt)g.classify();
   g.socialLoop20();if(!(g.age%2))g.hear();
  }
 }
 function summary(){
  const counts=Object.fromEntries(people.map(p=>[p.name,observers.filter(q=>q.name===p.name).length]));
  return {count:bots.length,players:people.length,elapsed:g.last.seconds-120,mode,greetings:counts,
   peerTargets:Object.keys(targets).length,meetings:g.brainStats20.meetings,exchanges:g.brainStats20.conversations,
   peerSamples,contacts:Math.max(...bots.map(b=>Object.keys(b.r.cognitive13.relationships).length)),
   replies:g.speech21.answered,expired:g.speech21.expired,overflow:g.speech21.overflow,faults:faults.length};
 }
 return {g,bots,people,summary,observers,messages,calls,faults,advance,add,targets};
}
const tickCount=Math.floor(seconds/6)*10;
let failures=0;
function check(test,label){if(!test){console.error('FAIL',label);failures++}}
function soak(mode,blocked){
 const t=create(500,4,mode),{g,people,add,advance}=t;
 if(blocked){
  let first=mode==='end'?people[0]:people[3];add(first,'Res001, greetings off');advance(10);
  assert(g.last.ai11.greetings22.prefs['p:'+first.name.toLowerCase()]===-1);
 }
 advance(tickCount);
 const o=t.summary();console.log(JSON.stringify({...o,blocked}));
 let counts=Object.entries(o.greetings).filter(([k,v])=>!blocked||k!== (mode==='end'?'Clove':'Rose')).map(([k,v])=>v);
 check(Math.min(...counts)>0,'Every consenting player receives greetings');
 if(blocked)check(o.greetings[mode==='end'?'Clove':'Rose']===0,'Opt-out maintained');
 check(o.peerTargets>=250,'Peer selection includes a substantial portion of the crowd');
 check(o.contacts<=32&&o.peerSamples<=12,'Storage and neighbor scan limits');
 let previous=-1e6,byPlayer={},byResident={};
 for (let e of t.observers){
  assert(e.t-previous>=150);previous=e.t;
  if(e.by in byResident)assert(e.t-byResident[e.by]>=600);
  if(e.name in byPlayer)assert(e.t-byPlayer[e.name]>=300);
  byPlayer[e.name]=e.t;byResident[e.by]=e.t;
 }
}
function traffic(){
 const t=create(),{g,people,bots,add,advance,calls}=t;
 const attempts=Math.floor(tickCount/20);let delivered=0;
 const inputs=['what is your goal?','why?', 'how close are you?', 'how are you?', 'my goal is level 10 in mining','do you remember my goal?'];
 for(let i=0;i<attempts;i++){
  let p=people[i%people.length],b=bots[490+(i%people.length)],line=inputs[Math.floor(i/people.length)%inputs.length];
  const before=calls.length;
  add(p,b.name+', '+line);advance(20);
  if(calls.length===before+1){
   let q=calls[before];assert(q.to===p.name&&q.from===b.name,q.raw+' '+q.text);
   if(line==='do you remember my goal?')assert(/10.*Mining/i.test(q.text),q.text);
   delivered++;
  }
 }
 const sums=t.summary();console.log(JSON.stringify({...sums,attempts,delivered}));
 check(attempts===delivered,'All regularly spaced questions delivered');
}
soak('end',false);soak('end',true);soak('start',true);traffic();
if(failures)process.exitCode=1;
