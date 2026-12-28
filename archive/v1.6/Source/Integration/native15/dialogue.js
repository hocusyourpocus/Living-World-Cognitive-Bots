// Called from an isolated lab command only. Capture after the native sender accepts each line.
var p=testPlayer,Chat=J('core.game.world.update.flag.context.ChatMessage'),Flag=J('core.game.world.update.flag.EntityFlag'),Host=J('core.game.system.command.sets.LocalEconomy');
function expect(ok,label){if(!ok)throw Error('LAB assert: '+label);print('LAB pass '+label)}
var use15=typeof lw15Enabled==='function'&&lw15Enabled();
expect(use15===(mode15==='on'),'expected conversation engine');
expect(!p.isArtificial()&&p.isActive(),'non-artificial synthetic session');
function actor(name,job,skill,level){
 var b=new AI(p.getLocation());
 nameField.set(b,new java.lang.String(name));b.setAttribute('tutorial:complete',java.lang.Boolean.TRUE);
 var w={name:name,cash:1250,job:job,skill:skill},v={w:w,b:b,road:['Varrock',3166,3488],created11:age,next:age+60000};
 var r=v.r11=record(b,w,'resident');residents.push(v);
 byUid11[b.getUid()]={role:'resident',v:v,w:w};
 b.getSkills().setLifepoints(90);b.getSkills().setStaticLevel(skill,level);b.getInventory().clear();
 r.produced={};r.plan='train';r.cash=1250;r.targetSkill=skill;r.levels[skill]=level;
 r.curriculum12={skill:skill,until:age+5000};r.goal='Travel to train '+(skill===5?'Prayer':'Mining')+' near Varrock';
 planner19.observe(r,'xp',skill,last.seconds,'Varrock');r.intention19.focus=skill;r.intention19.pick=skill;r.intention19.step='focus';r.intention19.target=7;
 cognition13.tick(r,last.seconds);mark11(r);return v
}
var v=actor('Lab Trader',0,5,1),b=v.b,r=v.r11,nearby=actor('Lab',0,14,1);
var bag=b.getInventory(),pb=p.getInventory();
pb.clear();pb.add(new Item(995,5000));bag.add(new Item(526,1));
for(var j=0;j<4;j++)bag.add(new Item(377,1));r.produced={'377':4};
expect(bag.getAmount(377)===4&&!bag.getAmount(379),'four raw lobster fixture');
expect(locals(p).length>=2&&activeWorker(v),'active co-located residents');
var wrapped=typeof lw15SendNative==='function',sendOriginal=wrapped?lw15SendNative:sendLine,received=[],begin=0,priorChat=last.settings.chat;
var observeLine=function(row,text){
 var ok=sendOriginal(row,text);
 if(ok)received.push({speaker:String(row.name),text:String(text),afterTicks:GW.getTicks()-begin});
 return ok
};
if(wrapped)lw15SendNative=observeLine;else sendLine=observeLine;
function push(sender,text){
 var m=sender.getUpdateMasks();m.reset();
 var before=queue.size();
 Host.hear(m,Flag.Chat,new Chat(sender,text,0,0),false,4,null);
 if(queue.size()!==before+1)throw Error('chat ingress');
}
function step(n){
 for(var i=0;i<n;i++){
  GW.setTicks(GW.getTicks()+2);age+=2;last.seconds+=1;hear()
 }
}
function ask(text,opts){
 opts=opts||{};received=[];begin=GW.getTicks();
 var requested=(opts.plain?'':'Lab Trader, ')+text;
 push(opts.sender||p,requested);step(1);
 if(opts.interrupt)opts.interrupt();
 step(opts.polls||10);
 print('DIALOGUE',JSON.stringify({input:requested,caseName:opts.name||text,output:received}));
 expect(received.length<=1,'at most one native line for '+(opts.name||text));
 if(received.length){
  var a=received[0];
  expect(a.afterTicks>=4&&a.text.length<=78,'delayed and bounded '+(opts.name||text));
  if(!opts.plain)expect(a.speaker==='lab trader','longest full name matched '+(opts.name||text))
 }
 if(opts.silent)expect(received.length===0,'no delivery '+(opts.name||text));
 return received.length?received[0].text:''
}
try{
 last.settings.chat=1;
 var answerGoal=ask('what is your goal?');expect(/7/.test(answerGoal),'goal matches registered resident target');
 ask('why?');ask('how close are you?');
 var prior=Number(b.getSkills().getExperience(5));
 var bone=bagItem12(b,526);
 if(bone){
  new ScriptAPI(b).interact(b,bone,'bury');
  for(var j=0;j<7;j++){GW.setTicks(GW.getTicks()+1);var pulse=b.getPulseManager().getCurrent();if(pulse&&pulse.isRunning())pulse.update();b.tick();b.reset()}
 }
 var now=Number(b.getSkills().getExperience(5));
 print('FACTS Prayer XP before='+prior+' after='+now+' bones='+bag.getAmount(526)+' level='+b.getSkills().getStaticLevel(5));
 expect(now>prior&&!bag.getAmount(526),'native Prayer action consumed a bone and earned XP');
 var training=ask('what are you training?'),lev=ask('prayer lvl?');
 if(use15){
  expect(/prayer/i.test(training),'current skill identified');
  expect(lev.indexOf(String(b.getSkills().getStaticLevel(5)))>=0,'skill statement matches native level');
  expect(!/7\. prayer/i.test(answerGoal),'skill named before final punctuation')
 }
 nearby.b.setLocation(new L(3173,3488,0));
 ask('anyone selling lobs?',{plain:true});
 ask('100');var corrected=ask('raw btw');
 if(use15)expect(/\b3\b/.test(corrected)&&/raw/i.test(corrected)&&!/(100|cooked)/i.test(corrected),'raw correction offers only three spare lobsters');
 expect(bag.getAmount(377)===4&&!bag.getAmount(379)&&pb.getAmount(995)===5000&&!pb.getAmount(377),'chat does not grant food or payment');
 bag.clear();r.produced={};mark11(r);
 var stale=ask('how much?');
 print('FACTS no remaining stock, dialogue-only old price='+stale);
 if(use15)expect(!/\d+\s*(gp|coins?)/i.test(stale),'no stale quote');
 var invite=ask('wanna play castle wars?'),ready=ask('ready yet?');ask('cya');
 if(use15)expect(!/\b(accepted|ready now|joined|on my way)\b/i.test(invite+' '+ready),'deferred invitation does not imply admission');
 // Staged attendance only. The adapter must read the game's own waiting/live rosters.
// No entry requirements, match outcome or points are exercised by this fixture.
expect(!v.activity14&&!gameState14(b),'wording alone admitted nobody to Castle Wars');
var oldTickets=rewardNative14(b,'cw');
var lobby=CWW14.getWaitingSaradominPlayers(),team=CWG14.getSaradominPlayers();
v.activity14={key:'cw',at:age,next:age,joined:false,live:false};
try{
 var trip=ask('what are you training?',{name:'Castle Wars destination only'});
 lobby.add(b);v.activity14.joined=true;
 expect(gameState14(b).state==='wait','native waiting roster');
 var wait=ask('what are you training?',{name:'Castle Wars waiting room'});
 lobby.remove(b);team.add(b);v.activity14.live=true;
 expect(gameState14(b).state==='live','native active roster');
 var match=ask('what are you training?',{name:'Castle Wars active roster'});
 if(use15){
  expect(/planning|hoping/i.test(trip)&&/castle wars/i.test(trip)&&!/playing|^in castle wars/i.test(trip),'no false match during travel');
  expect(/waiting|queued/i.test(wait)&&/castle wars/i.test(wait)&&!/playing|^in castle wars/i.test(wait),'no false match while queued');
  expect(/castle wars/i.test(match),'live match identified')
 }
}finally{team.remove(b);lobby.remove(b);v.activity14=null}
expect(!gameState14(b)&&rewardNative14(b,'cw')===oldTickets,'no game membership or tickets granted by chat');

 expect(!tradeModule14(b)&&!tradeModule14(p)&&pb.getAmount(995)===5000,'chat never opens or settles a trade');
 ask('/Lab Trader, hey',{plain:true,silent:true,name:'clan-prefixed input'});
 ask('::labcheck',{plain:true,silent:true,name:'command input'});
 ask('what is your goal?',{sender:nearby.b,silent:true,name:'artificial echo'});
 ask('what is your goal?',{interrupt:function(){last.settings.chat=0},silent:true,name:'chat muted before delivery'});
 last.settings.chat=1;
 ask('what is your goal?',{interrupt:function(){p.setActive(false)},silent:true,name:'player logout'});
 p.setActive(true);
 var l=p.getLocation();
 ask('what is your goal?',{interrupt:function(){p.setLocation(new L(3220,3408,0))},silent:true,name:'listener left range'});
 p.setLocation(l);
 ask('what is your goal?',{interrupt:function(){b.getSkills().setLifepoints(0)},silent:true,name:'speaker no longer alive'});
 b.getSkills().setLifepoints(90);
 var originalName=String(b.getUsername());
 ask('what is your goal?',{interrupt:function(){nameField.set(b,new java.lang.String('Lab Stranger'))},silent:true,name:'renamed speaker'});
 nameField.set(b,new java.lang.String(originalName));
 expect(!reply&&!mailbox21.length&&!queue.size(),'drained transient queues');
 expect(!brainStats20.errors,'no host chat integration errors');
 if(use15)expect(!!r.voice15,'voice profile linked to resident');
 print('DIALOGUE_OK')
}finally{if(wrapped)lw15SendNative=sendOriginal;else sendLine=sendOriginal;last.settings.chat=priorChat}

// Brief accelerated timings on the same isolated world after the dialogue assertions.
(function(){
 var start=countWorld();
 if(start>500)throw Error('unexpected test count');
 for(var j=start;j<500;j++){
  var s=actor('Tester '+(1000+j),0,5,1);
  s.b.setLocation(new L(3180+Math.floor(j/23),3410+(j%23),0))
 }
 var initial=countWorld(),clock=J('java.lang.System'),samples=[],pop=[];
 for(var k=0;k<58;k++){
  var at=Number(clock.nanoTime());
  GW.setTicks(GW.getTicks()+1);GW.getPulser().updateAll();
  var it=Repo.getPlayers().iterator(),n=0;
  while(it.hasNext()){
   var a=it.next();
   if(a&&a.isArtificial()&&a.isActive()){a.tick();a.reset();n++}
  }
  var elapsed=(Number(clock.nanoTime())-at)/1e6;
  if(k>=10){samples.push(Math.round(elapsed*1000)/1000);pop.push(n)}
 }
 print('TICK_TIMINGS',JSON.stringify({initial:initial,warmup:10,ms:samples,updatedActors:pop,finalCount:countWorld(),errors:brainStats20.errors}))
})();
