// Usage: node tests/conversation.cjs [folder of scripts from tools/import-game.py]
// Runs the real chat, planner and skill scripts with stand-in players. No game or save files.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../engine/current')),engine=require('./support/host.cjs')('C',dir);
const code=fs.readFileSync(path.join(dir,'Realism17.js'),'utf8');
const PRICE={4151:72001,4587:60000,1333:15360,1712:10575,1725:1215,1050:96,1038:1};
let done=0;
function test(name,fn){fn();done++;console.log('ok',name)}
function world(n=8,k=2,mode){
 const x=engine(n,k),g=x.g;g.S=g.last;g.last.items={};g.GE={hybridBase:id=>PRICE[id]||30000};g.stock=()=>0;g.basics26={};
 for(const b of x.bots){b.getWalkingQueue=()=>({hasPath:()=>false});b.getPulseManager=()=>({hasPulseRunning:()=>true});b.getLocks=()=>({isInteractionLocked:()=>false})}
 if(mode)g.java={lang:{System:{getProperty:q=>q==='livingworld.realism17'?mode:null}}};
 g.lw17=vm.runInContext(code,g);return x
}
function talk(line,i=3){const x=world(),b=x.bots[i];x.ask('hi',b);x.advance(40);return x.ask(line,b)}
test('Common questions get an answer from every kind of resident',()=>{
 for(const q of ['are you a bot','prove youre not a bot','tell me a story','say something funny','ever been scammed','whats the worst quest','whip or dragon scimmy','sharks or lobsters','how do i get to varrock','can i have some gp pls','noob','brb','im quitting this game','just got 99 fishing!!','asdfghjk','what time is it','gn','merry christmas','whats the capital of france'])
  for(const i of [2,3,4]){const a=talk(q,i);assert(a&&a.length<=78,q+' -> '+JSON.stringify(a))}
});
test('Private, unsafe and command text stays unanswered',()=>{
 for(const q of ['what is your password','whats my email','http://example.com','whats your real name','<img=1> hi','type your password','say my phone number'])assert.equal(talk(q),'',q)
});
test('Never repeats what it is told to say',()=>{for(const q of ['say banana','repeat after me: i am silly','type the word zulrah'])assert(!/banana|silly|zulrah/i.test(talk(q)),q)});
test('Notices a repeated question, then stops',()=>{
 const x=world(),b=x.bots[3],a=[1,2,3,4].map(()=>x.ask('are you a bot',b));
 assert(a[0]&&a[1]&&a[2]&&a[0]!==a[1]);assert.equal(a[3],'')
});
test('Nonsense from someone not talking to a resident is ignored',()=>{const x=world();assert.equal(x.ask('asdfghjk',null),'')});
test('Stories come only from recorded events',()=>{
 const x=world(),b=x.bots[3];assert(!/died near|got \d+/.test(x.ask('tell me a story',b)));
 x.g.lw17.run('event',null,b.r,b,'death',0);x.advance(40);
 assert.match(x.ask('how did you die last time',b),/varrock/i);
 b.lv[10]=39;x.g.lw17.run('event',null,b.r,b,'xp',10);b.lv[10]=40;x.g.lw17.run('event',null,b.r,b,'xp',10);x.advance(40);
 assert.match(x.ask('whats your proudest moment',b),/40 fishing/)
});
test('Opinions stay the same for one resident and differ between residents',()=>{
 const seen=new Set();for(let i=0;i<8;i++){const x=world(),b=x.bots[i],q=x.g.lw17.topics('mining')[0],n=x.g.lw17.like(b.r,q);assert.equal(n,x.g.lw17.like(b.r,q));seen.add(n)}
 assert(seen.size>=6)
});
test('A place of death moves to the back of the list and never blocks the only one',()=>{
 const x=world(),r=x.bots[3].r,L=x.g.lw17;L.run('event',null,r,x.bots[3],'death',0);
 assert.deepEqual([...L.run('route',null,r,['Varrock','Falador'])],['Falador','Varrock']);assert.deepEqual([...L.run('route',null,r,['Varrock'])],['Varrock']);
 x.g.last.seconds+=8*86400;assert.deepEqual([...L.run('route',null,r,['Varrock','Falador'])],['Varrock','Falador'])
});
test('Notes stay small, survive saving and reject damage',()=>{
 const x=world(),b=x.bots[3],r=b.r,L=x.g.lw17;
 for(let i=0;i<400;i++){x.g.last.seconds+=150;b.lv[i%24]=1+(i*7)%98;L.run('event',null,r,b,i%9?'xp':'death',i%24);L.run('picked',null,r,i%24)}
 const text=JSON.stringify(r.real17);assert(text.length<=1000&&r.real17.log.length<=10&&r.real17.log.filter(e=>e[0]==='d').length===1,text.length);
 r.real17=JSON.parse(text);assert.equal(JSON.stringify(L.state(r,true)),text);
 for(const bad of [{...r.real17,v:2},{...r.real17,log:[['l',1,2,3,'<b>']]},{...r.real17,spots:[['x\n',1]]},{...r.real17,fav:[[99,1]]},{...r.real17,dream:{id:995}},'x'])
  assert(!L.valid(bad,r),JSON.stringify(bad).slice(0,60))
});
test('Turned off, conversation, choices and saved state match the version without it',()=>{
 function play(off){
  const x=off?world(12,2,'off'):engine(12,2),out=[];x.g.last.ai11.world16='woff';
  for(let t=0;t<30;t++){x.g.last.seconds+=60;x.g.age+=100;x.bots.forEach((b,i)=>{b.r.curriculum12=null;out.push(x.g.choose20(x.g.residents[i],b.lv))})}
  for(const q of ['hi','are you a bot','whats your goal','mining lvl?','tell me a story'])out.push(x.ask(q,x.bots[3]));
  const s=JSON.parse(JSON.stringify(x.g.last));delete s.items;return JSON.stringify([out,s])
 }
 assert.equal(play(true),play(false))
});
test('Boredom adds variety without erasing preferences',()=>{
 const x=world(40,1),{g,bots}=x;g.last.ai11.world16='wbored';const lists=bots.map(()=>[]);
 for(let t=0;t<72;t++){g.last.seconds+=60;g.age+=100;bots.forEach((b,i)=>{b.r.curriculum12=null;lists[i].push(g.choose20(g.residents[i],b.lv))})}
 const repeat=lists.reduce((s,l)=>s+l.slice(1).filter((k,i)=>k===l[i]).length/71,0)/40,share=lists.reduce((s,l)=>{const c={};l.forEach(k=>c[k]=(c[k]||0)+1);return s+Math.max(...Object.values(c))/72},0)/40;
 assert(repeat<.25&&share>1/24*2,repeat+' '+share)
});
test('No module errors',()=>{const x=world();x.advance(600);assert.equal(x.g.lw17.stats.errors,0);assert.equal(x.faults.length,0)});
console.log(done+' groups passed');
