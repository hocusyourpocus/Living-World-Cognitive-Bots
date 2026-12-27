// Run the actual interaction scheduler and social, team and race code with a controlled clock.
// The player objects and the observed levels / XP are supplied by this runner.
const fs=require('fs'), path=require('path'), vm=require('vm'), assert=require('assert');
const src=fs.readFileSync(process.argv[2],'utf8'),hours=Number(process.argv[3]||48);
let boot=fs.readFileSync(path.join(__dirname,'../v12/test-team.js'),'utf8');
boot=boot.slice(boot.indexOf('function slice'),boot.indexOf('let pass=0;')).replace('return {g,a,b,p,q,row','return {person,g,a,b,p,q,row');
const {g,person,a,b,p,q,actors,profiles,hints,speech}=new Function('source','vm','assert',boot+'\nreturn setup();')(src,vm,assert);
const bots=[a,b],players=[p,q],sizes=[6,8,12,19,25,30],skills=[5,8,14,12,10,7,9,17],areas=[];
for(let i=2;i<500;i++)bots.push(person(i+3,'Pinebot'+i,true,skills[Math.floor(i/25)%skills.length]));
for(let i=2;i<10;i++)players.push(person(600+i,'Tester'+i,false,5));
g.list11=bots;
for(let i=0;i<bots.length;i++){
 let bot=bots[i];bot.r.cognitive13.traits.competitiveness=i%4===0?90:35;
 bot.r.traits.social=22+(i*13)%78;bot.x=Math.floor(i/25)*50;
}
players.forEach((p,i)=>{p.x=i*100;p.getProperties=()=>({getCombatLevel:()=>7})});
g.onlineVisitors23=players;g.hash=function(s){var h=31;for(var q=0;q<s.length;q++)h=(h*31+s.charCodeAt(q))%1000003;return h};
g.RM={getLocalPlayers(o){let box=areas[o.x],at=0;function iter(j){return {hasNext:()=>j<box.length,next(){at++;assert(at<=12);return box[j++]}}}return {size:()=>box.length,iterator:()=>iter(0),listIterator:iter,contains:c=>box.includes(c)}}};
function locate(){areas.length=0;for(let a of [...bots,...players])(areas[a.x]??=[]).push(a)}
locate();
const met=new Set(),chatted=new Set(),source=new Set(),target=new Set(),outcomes={},used=new Set();
const pair=g.pair20;let talk=0,peakTeams=0,peakRaces=0,busy=0,checkpoints=0,arrivals=0,maxContacts=0,accepted=0,observed=0;
g.pair20=function(a,b,...rest){assert(a!==b);met.add(a.name);met.add(b.name);target.add(b.name);source.add(a.name);return pair(a,b,...rest)};
let deliver=g.social19.delivered;
g.social19.delivered=function(r,x,...rest){let ok=deliver(r,x,...rest);if(ok){chatted.add(r.name);chatted.add(x.name);talk++}return ok};
let close=g.finishTeam22;
g.finishTeam22=function(team,reason){
 let was=g.teams22.includes(team);close(team,reason);if(!was)return;
 outcomes[reason]=1+(outcomes[reason]||0);
 if(reason==='complete'){
   assert(team.gainA>0&&team.gainB>0&&team.gainA+team.gainB>=team.goal-1e-7);
   for(let [actor,other] of [[team.r,team.nameB],[team.x,team.nameA]])if(actor){
    let t=actor.cognitive13.relationships['p:'+other];assert(t&&t.lastTeam22&&t.lastTeam22.at===g.last.seconds);
   }
 }
};
const start=g.last.seconds;
for(let i=1;i<=hours*6000;i++){
 g.age++;
 if(i%10===0)g.last.seconds+=6;
 if(i%3000===0){
  // Move a minority of the residents to new groups, leaving active rosters fixed.
  for(let j=0;j<500;j+=17){
   const bot=bots[(j+i/3000)%500];
   if(!g.circle32(bot)&&!g.teamFor22(bot)&&!g.raceOf20(bot)){bot.x=(bot.x+150)%1000;arrivals++}
  }
  for(let j=0;j<players.length;j++)players[j].x=(players[j].x+100)%1000;
  locate()
 }
 if(i%100===0){
  // Progress in the same skill in intervals. Some teams intentionally time out.
  for(let [index,o] of bots.entries()){
   let s=o.r.targetSkill;
   if(index%21!==0&&(i/100+index)%3===0)o.xp[s]+=index%3===0?4.5:12;
   if((i/100+index*13)%42===0&&o.lv[s]<98)o.lv[s]++;
  }
 }
 if(i%150===0){
  let user=players[(i/150)%players.length];
  let bot=areas[user.x].find(z=>z.r&&z.r.traits.social>=65&&!g.circle32(z)&&!g.teamFor22(z)&&!g.raceOf20(z));
  if(bot&&!g.circle32(user)&&!g.teamFor22(user)){
   let row={b:bot,name:bot.name.toLowerCase(),index:-2};
   let line=g.teamChat22(row,'train together',user,bot.r,g.last.seconds);
   if(line&&line.includes('team!')){assert(g.deliver20({p:user,r:row,line}));accepted++}
  }
  for(const t of g.teams22)if(!t.x&&t.b!==user)t.b.xp[t.s]+=4.5;
 }
 g.socialLoop20();
 if(i%5===0){
  used.clear();for(const t of [...g.teams22,...g.racing20]){
   assert(t.a!==t.b&&!used.has(t.a)&&!used.has(t.b));used.add(t.a);used.add(t.b);observed++;
   assert(t.until>g.last.seconds)
  }
  for(const grp of g.circles32){
   assert(grp.people.length>=3&&grp.people.length<=5&&grp.until>=g.last.seconds-6);
   for(const actor of grp.people){assert(!used.has(actor));used.add(actor);assert(g.circle32(actor)===grp)}
  }
  assert(g.waiting32.length<=12&&g.circles32.length<=24&&g.voices32.length<=24);
  peakTeams=Math.max(peakTeams,g.teams22.length);peakRaces=Math.max(peakRaces,g.racing20.length);
  assert(peakTeams<=32&&peakRaces<=32);
 }
 if(i%6000===0){
  for(const r of Object.values(profiles)){
   const cons=Object.keys(r.cognitive13.relationships);
   maxContacts=Math.max(maxContacts,cons.length);assert(cons.length<=32);assert(!cons.includes('p:'+r.name.toLowerCase()));
  }
  checkpoints++;
  if(i%36000===0||i===hours*6000)console.log(JSON.stringify({elapsed:g.last.seconds-start,met:met.size,targets:target.size,exchanged:chatted.size,talk,stats:g.brainStats20,teams:g.teamStats22,peakTeams,peakRaces,accepted,outcomes,observed,maxContacts,arrivals,checkpoints}));
 }
}
assert(g.teamStats22.started===g.teams22.length+g.teamStats22.done+g.teamStats22.ended);
assert(g.brainStats20.conversations===talk);assert(met.size===500);assert(accepted>0);
assert(g.brainStats20.results>0&&g.teamStats22.peers>0);
assert(g.brainStats20.groups32>0);console.log('PASS');