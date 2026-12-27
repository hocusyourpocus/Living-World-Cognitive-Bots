(function(){
 last.settings.chat=1;last.settings.cognitive13=1;
 var Fishing=J('content.global.skill.gather.fishing.FishingPulse'),Opt=J('content.global.skill.fishing.FishingOption'),Cooking=J('content.global.skill.cooking.StandardCookingPulse');
 var site=new (J('core.game.node.entity.npc.NPC'))(312,new L(2845,3429,0));
 var range=new (J('core.game.node.scenery.Scenery'))(2728,new L(2817,3443,0));
 var cohort=[],status=[],i,j;
 function need(value,label){if(!value){status.push(label);print('MISSED16',label)}else expect(true,label)}
 
 function question(u,words,pattern){
  var at=u.b.getLocation();p.setLocation(new L(at.getX(),at.getY()-1,0));p.getViewport().updateViewport(p);
  lw15SendNative=observeLine;
  var who=String(u.r11.name);
  try{
   var answer=ask(who+', '+words,{plain:true});
   print('CATHERBY',JSON.stringify({speaker:who,asked:words,reply:answer}));
   expect(received.length===1&&received[0].speaker===who.toLowerCase()&&pattern.test(answer),'verified reply '+who+' '+words)
  }finally{lw15SendNative=sendOriginal}
 }
 
 function pulse(u,n){
  for(var z=0;z<n;z++){GW.setTicks(GW.getTicks()+1);var pp=u.b.getPulseManager().getCurrent();if(pp&&pp.isRunning())pp.update();u.b.tick();u.b.reset();age++;if(age%10===0)last.seconds+=6}
 }
 function stage(u,x,y){
  var b=u.b;b.getWalkingQueue().reset();b.getPulseManager().clear();b.setLocation(new L(x,y,0));var reg=RM.forId((x>>6)*256+(y>>6));if(!reg.isLoaded())J('core.game.world.map.Region').load(reg);b.getViewport().updateViewport(b);b.getViewport().setCurrentPlane(reg.getPlanes()[0]);b.getWalkingQueue().getQueue().clear();b.getPulseManager().clear();delete scene11[regionKey(b.getLocation())];u.next=age+99999;pathsLeft=100;sceneBudget=100;supplyBudget12=100
 }
 function issue(u,key,kind){
  var x=lw16.get(u.r11,true),m=x.mind;
  m.weights=LWMind.reweight([1/12,1/12,1/12,1/12,1/12,1/12,1/12,1/12,1/12,1/12,1/12,1/12],key,.55);
  expect(LWMind.assign(m,{id:'testgoal',type:kind,target:kind==='skill'?'s7':kind==='wealth'?'savings':'company',amount:kind==='wealth'?25000:kind==='skill'?81:1,done:0}),'controlled ambition '+key)
 }
 for(i=0;i<3;i++){
  var v=actor(['Kit','Mira','Rowan'][i],0,10,80),b=v.b,r=v.r11,box=b.getInventory(),sk=b.getSkills();
  stage(v,2845,3429);sk.setLevel(10,80);sk.setStaticLevel(7,80);sk.setLevel(7,80);sk.updateCombatLevel();sk.setLifepoints(sk.getMaximumLifepoints());
  v.w.cash=18000;v.w.trips=0;v.w.sales=0;r.cash=18000;
  box.add(new Item(301,1));var before=Number(sk.getExperience(10));
  for(j=0;j<8;j++){
   var fish=new Fishing(b,site,Opt.LOBSTER_CAGE);expect(fish.checkRequirements(),'fishing ready '+i+' '+j);fish.start();
   for(var t=0;t<4096&&box.getAmount(377)===j;t++)if(fish.reward())break;
   expect(box.getAmount(377)===j+1,'lobster landed '+i+' '+j)
  }
  r.produced={377:8};r.want12=null;r.want=0;
  expect(sk.getExperience(10)>before,'native fishing XP '+i);
  stage(v,2809,3441);issue(v,[11,1,3][i],['wealth','skill','social'][i]);
  var plan=lw16.outing(v,{kind:'cw',slot:true,consent:true,allowed:true,until:last.seconds+30,trust:.2},true,true);
  print('CATHERBY',JSON.stringify({name:r.name,earned:Number(sk.getExperience(10))-before,raw:box.getAmount(377),cash:v.w.cash,choice:plan,held:box.getAmount(301)}));
  expect(plan===['bank-sell','range','castle-wars'][i],'distinct eligible proposal '+i+' '+plan);
  expect(box.getAmount(377)===8&&v.w.cash===18000&&!gameState14(b),'proposal alone has no effect '+i);
  cohort.push(v)
 }
 var kit=cohort[0],mira=cohort[1],rowan=cohort[2];
 question(kit,'wanna play castle wars?',/bank|sell/i);question(mira,'wanna play castle wars?',/cook/i);
 // Native bank settlement with an isolated retail ledger for Kit.
 var rr=kit.r11,coin=kit.w.cash;
 var node=scene(kit.b),desk=node&&nearest(kit.b,node.bank,99,10);print('BANK16',JSON.stringify(node.bank));if(!desk){var it=kit.b.getViewport().getCurrentPlane().getObjectList().iterator();while(it.hasNext()){var o=it.next();if(o&&o.getDefinition()&&String(o.getDefinition().getName()).toLowerCase().indexOf('bank')>=0)print('BANK16',String(o.getLocation()),o.getId(),o.isRenderable(),o.isActive())}}expect(!!desk,'Catherby bank present');
 var spot=desk.node.getLocation();stage(kit,spot.getX(),spot.getY()-1);
 function exchange(work){
  var saved=[S,last,book,dirty,db],failure=null;
  DB.run(new (Java.extend(J('kotlin.jvm.functions.Function1'),{invoke:function(c){
   try{
    db=c;
    if(!kit.market16){var store=fresh();S=store;migrate();S.settings=JSON.parse(JSON.stringify(saved[1].settings));S.settings.industry=1;S.settings.finite13=1;S.settings.reserve=1;kit.market16={state:S,b:{},d:{}}}
    S=kit.market16.state;last=saved[1];book=kit.market16.b;dirty=kit.market16.d;work()
   }catch(e){failure=e}finally{S=saved[0];last=saved[1];book=saved[2];dirty=saved[3];db=saved[4]}
   return UNIT
  }}))());if(failure)throw failure
 }
 exchange(function(){
  var q=nearest(kit.b,scene(kit.b).bank,99,2);expect(!!q,'adjacent to Catherby bank');
  print('CATHERBY',JSON.stringify({plan:lw16.outing(kit,null,true,true),at:q.d,path:kit.b.getWalkingQueue().hasPath(),pulse:kit.b.getPulseManager().hasPulseRunning(),bankReady:!!rr.bankReady}));
  var routed=lw16.visit(kit,q);need(routed,'approved route drives native bank visit');if(!routed)bankHandle(kit,q);var held=kit.b.getBank().getAmount(377);
  expect(held>0&&held+kit.b.getInventory().getAmount(377)===8,'native banking conserved catches');
  var cash=S.gp;S.gp=150000;transactResident(kit);
  expect(kit.w.cash===coin&&kit.b.getBank().getAmount(377)===held,'failed sale preserved source');
  S.gp=cash;for(var k=0;k<4;k++)transactResident(kit);
  var sold=held-kit.b.getBank().getAmount(377);
  print('CATHERBY',JSON.stringify({banked:held,sold:sold,spent:rr.spent,received:rr.earned,balance:kit.w.cash,remaining:kit.b.getInventory().getAmount(377)}));
  expect(sold>0&&kit.w.cash-coin===rr.earned&&rr.earned>0,'native catch settlement');
  var old=kit.w.cash;rr.want12={303:1};rr.bankReady=true;rr.atBank=age;shop12(kit);
  expect(kit.w.cash<old&&kit.b.getInventory().getAmount(303)===1&&old-kit.w.cash===rr.spent,'paid native net purchase');
  print('CATHERBY',JSON.stringify({paid:rr.spent,item:303,balance:kit.w.cash}));var hist=rr.individual16.mind.history;
  expect(LWHistory.latest(hist,'i377',{kind:'sale',stage:'settled'})&&LWHistory.latest(hist,'i303',{kind:'purchase',stage:'settled'}),'confirmed native purchase and sale retained')
 });
 question(kit,'what did you sell?',/lobster/i);question(kit,'still got it?',/none|dont/i);question(kit,'what did you buy last?',/net/i);
 stage(mira,2817,3443);
 var bag=mira.b.getInventory(),cook=new Cooking(mira.b,range,377,379,1),xp=Number(mira.b.getSkills().getExperience(7));
 expect(cook.checkRequirements(),'native range permitted');cook.start();cook.stop();
 var afterStart=bag.getAmount(377);
 expect(afterStart===7&&bag.getAmount(379)+bag.getAmount(381)===1,'Cooking start settles exactly one, interrupt preserves seven');
 var cooked=0;
 for(var j=0;j<8;j++){
  cook=new Cooking(mira.b,range,377,379,1);expect(cook.checkRequirements(),'range resumption '+j);cook.start();
  cook.stop();
  if(bag.getAmount(379)>0){cooked=bag.getAmount(379);break}
 }
 var gain=Number(mira.b.getSkills().getExperience(7))-xp;
 expect(gain>0&&cooked&&bag.getAmount(377)+bag.getAmount(379)+bag.getAmount(381)===8,'native cooking retained all inputs and outputs');
 print('CATHERBY',JSON.stringify({cookingXP:gain,raw:bag.getAmount(377),burnt:bag.getAmount(381),cooked:cooked}));
 var bots=[],lead=null,prior=last.settings.chat;
 for(var i=0;i<16;i++){
  var u=actor('Reef '+(100+i),0,10,25);stage(u,2846,3428);
  u.r11.targetSkill=10;u.r11.curriculum12={skill:10,until:age+9000};u.r11.plan='train';
  var xx=lw16.get(u.r11,true);xx.mind.weights=LWMind.reweight(xx.mind.weights,3,.84);
  bots.push(u)
 }
 var made=false;for(var z=0;z<3&&!made;z++){made=lw16.party(bots,'fishing');if(!made)bots.push(bots.shift())}
 print('CATHERBY',JSON.stringify({made:made,eligible:bots.filter(function(q){return ok32(q.b,10)}).length,stats:lw16.stats}));
 expect(made,'autonomous native Fishing circle founded');
 var circle=circle32(bots[0].b);expect(circle&&circle.s===10&&circle.people.length>=3,'real circle contains accepted attendees');
 close32(circle,false);expect(!circle32(bots[0].b),'no orphan after cancellation');
 for(var z=0;z<bots.length;z++){var e=bots[z];stage(e,2441,3090);e.r11.individual16.after=0;e.r11.curriculum12=null;e.r11.plan='choose';e.b.getSkills().updateCombatLevel();e.b.getSkills().setLifepoints(e.b.getSkills().getMaximumLifepoints())}
 var probe=bots[0];print('CATHERBY',JSON.stringify({at:String(probe.b.getLocation()),hp:probe.b.getSkills().getLifepoints(),combat:probe.b.getProperties().getCombatLevel(),depart:safeDeparture13(probe),eligible:eligibleActivity14(probe,'cw'),fight:safeFight20(probe.b,probe.r11),online:(!lifeEnabled13()||presenceLW14(probe.w).online),ready:free20(probe.b)}));
 if(lifeEnabled13()&&!presenceLW14(probe.w).online)expect(!lw16.party(bots,'cw'),'off-shift leader cannot organize a queue');
 // Select actual scheduled accounts at an active midday opportunity. Leave breaks and refusals intact.
 last.seconds=(Math.floor(last.seconds/86400)+1)*86400+43200;
 var choices=[];
 for(var z=0;z<4000&&choices.length<20;z++){
   var w={name:'Bay '+(10000+z),created13:0},shift=presenceLW14(w);
   if(!shift.online||shift.until<last.seconds+600)continue;
   var e=actor(w.name,0,10,40);e.w.life13=w.life13;stage(e,2441,3090);
   e.r11.plan='choose';e.r11.curriculum12=null;e.b.getSkills().updateCombatLevel();e.b.getSkills().setLifepoints(e.b.getSkills().getMaximumLifepoints());
   var profile=lw16.get(e.r11,true);profile.mind.weights=LWMind.reweight(profile.mind.weights,9,.85);choices.push(e)
 }
 print('CATHERBY',JSON.stringify({suitable:choices.length,at:last.seconds}));
 expect(choices.length>=12,'scheduled in-session CW candidates');bots=choices;
 var recruited=false;
 for(var z=0;z<6&&!recruited;z++){recruited=lw16.party(bots,'cw');if(!recruited)bots.push(bots.shift())}
 var willing=bots.filter(function(q){return !!q.invitation16});
 print('CATHERBY',JSON.stringify({cw:recruited,invited:willing.length,unified:unified14(),available:bots.filter(function(q){return safeDeparture13(q)&&eligibleActivity14(q,'cw')&&safeFight20(q.b,q.r11)}).length,stats:lw16.stats}));
 need(!!recruited&&willing.length>=8&&!gameState14(willing[0].b),'native CW invitations grant no participation');
 var tickets=rewardNative14(rowan.b,'cw'),pre=gameState14(rowan.b);
 expect(!pre,'no implied queue admission');
 stage(rowan,2442,3090);
 var gate=findPortal14(rowan.b,[CW14.joinSaradominTeamPortal],24);expect(!!gate&&Number(gate.getId())===4387,'Castle Wars portal on map, not nearby bank chest');
 var loc=gate.getLocation();stage(rowan,loc.getX(),loc.getY()-1);
var area=new (J('rs09.game.content.activity.castlewars.areas.CastleWarsWaitingArea'))();
 var wasEnabled=GW.getSettings().getEnable_castle_wars();
 expect(wasEnabled,'Castle Wars enabled on disposable boot');
 expect(rowan.b.isActive(),'pre-portal actor is still active');expect(prepareCW14(rowan),'permitted CW setup');

 var targetRoom=null,touched=false;
 for(var z=0;z<4&&!gameState14(rowan.b);z++){
  touched=approachPortal14(rowan,gate)||touched;
  if(!touched)print('CATHERBY',JSON.stringify({noDispatch:true,id:gate.getId(),near:String(rowan.b.getLocation())}));
  targetRoom=rowan.b.getProperties().getTeleportLocation();
  if(targetRoom)break;
  pulse(rowan,8)
 }
 var entered=!!gameState14(rowan.b);
 print('CATHERBY',JSON.stringify({gate:gate.getId(),touched:touched,location:String(targetRoom)}));expect(touched,'native autonomous portal route invoked the registered handler');
 print('CATHERBY',JSON.stringify({cwEnabledOnBoot:wasEnabled,handled:touched,targetRoom:String(targetRoom),current:String(rowan.b.getLocation())}));
 if(!entered){
  // The isolated pulser stops before the server's player-update teleport stage.
  // Pass only the location the real listener requested to the waiting-area handler.
  var room=targetRoom||rowan.b.getLocation();
  expect(CWW14.getSaradominWaitingRoom().insideBorder(room),'native portal selected a valid Saradomin room');
  if(targetRoom){rowan.b.setLocation(room);rowan.b.getProperties().setTeleportLocation(null)}
  rowan.b.getViewport().updateViewport(rowan.b);area.areaEnter(rowan.b)
 }
 
 var active=gameState14(rowan.b);
 print('CATHERBY',JSON.stringify({portal:gate.getId(),directTransition:entered,requestedByPortal:!!targetRoom,position:String(rowan.b.getLocation()),queue:active&&active.state,delta:rewardNative14(rowan.b,'cw')-tickets}));
 expect(active&&active.key==='cw'&&active.state==='wait','registered via native Castle Wars waiting-room handler');
 expect(rewardNative14(rowan.b,'cw')===tickets,'no tickets minted by queue');
 if(active){area.exitArea(rowan.b);print('CATHERBY',JSON.stringify({afterCancel:gameState14(rowan.b),place:String(rowan.b.getLocation())}));expect(!gameState14(rowan.b),'cancelled queue released actor')}
 expect(lw16.stats.errors===0,'Catherby owner clean');expect(!status.length,'all scenario branches '+JSON.stringify(status));print('CATHERBY_OK')
})();