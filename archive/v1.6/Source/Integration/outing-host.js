
 // At an actual stop, consider only fish the host can use. An invitation can
 // influence a plan but does not perform a teleport or enroll the resident.
 function outing(v,invitation,atBank,preview){
  if(!v||!v.r11||!v.b||v.r11.role!=='resident'||v.pending12||v.activity14||v.nativeTrade14||v.outing14||v.studyTrip16||v.logout13)return null;
  var b=v.b,r=v.r11,sk=b.getSkills(),bag=b.getInventory(),t=now(),x=get(r,true),id=0;
  if(!x||b.inCombat()||!b.isActive()||teamFor22(b)||circle32(b)||raceOf20(b)||r.want12)return null;
  var m=x.mind,items=LW14Outing.recipes,recipe=null;
  for(var j=0;j<items.length;j++)if(bag.getAmount(items[j][0])>0){recipe=items[j];id=recipe[0];break}
  if(!id)return null;
  var cash=wallet(v),end=expiry(v,x,t);
  var canCook=Number(sk.getStaticLevel(7))>=recipe[2]&&Number(sk.getLevel(7))>=recipe[2]&&canPick20(r,7,t)&&questAllows20(b,7);
  var canSell=!!atBank&&lw14Surplus(r,id,Number(bag.getAmount(id)))>0;
  var game=invitation&&invitation.kind==='cw'&&invitation.until>t&&invitation.allowed===true&&invitation.slot===true&&invitation.consent===true;
  var bankPlan=opt('bank-sell',11,9),cookPlan=opt('range',1,9),playPlan=opt('castle-wars',3,7);
  bankPlan.allowed=canSell; cookPlan.allowed=canCook;playPlan.allowed=!!game;
  playPlan.group=true;playPlan.slot=!!game;playPlan.consent=!!game;playPlan.duration=240;playPlan.trust=game?invitation.trust||0:0;
  var goal=m.goals[0];
  if(goal){
   if(goal.type==='wealth'||goal.type==='equipment')bankPlan.goal=goal.id;
   if(goal.target==='s7')cookPlan.goal=goal.id;
   if(goal.type==='minigame'||goal.type==='social')playPlan.goal=goal.id
  }
  var s=snap(x,[bankPlan,cookPlan,playPlan],Math.min(100,Math.floor(100*Number(sk.getLifepoints())/Math.max(1,Number(sk.getMaximumLifepoints())))),cash,end);
  var p=decide(x,s);if(!p)return null;
  if(!preview){
   if(p.action==='range'&&canCook&&(!r.curriculum12||r.curriculum12.until<=age||r.curriculum12.skill===10||r.curriculum12.skill===7)){
    r.curriculum12={skill:7,until:age+35};mark11(r)
   }
  }
  return p.action
 }
 function visit(v,desk){
  var b=v.b,invite=v.invitation16;
  if(!desk||b.getPulseManager().hasPulseRunning()||b.getWalkingQueue().hasPath())return false;
  if(invite&&(!games[invite.key]||invite.until<=now()||!unified14()||!eligibleActivity14(v,invite.key)||!safeDeparture13(v)||!safeFight20(b,v.r11)))invite=null;
  var plan=outing(v,invite,true,false);
  if(plan!=='bank-sell'&&plan!=='castle-wars')return false;
  if(!bankHandle(v,desk))return false;
  if(plan==='bank-sell')upgradeGoal(v);
  if(plan==='castle-wars'&&desk.d<=2&&invite===v.invitation16)invite.prepared=true;
  return true
 }
 function sortRoute(r,goals){
  if(!Array.isArray(goals)||goals.length<2)return goals;
  var x=get(r,false);if(!x)return goals;
  var preferred=x.place,at=-1;
  for(var i=0;i<goals.length;i++)if(code(goals[i])===preferred){at=i;break}
  if(at<=0)return goals;
  var h=x.mind.habits.filter(function(e){return e.key===preferred&&e.field==='spot'})[0];if(!h||h.count<1||h.until>now())return goals;
  var copy=goals.slice();copy.unshift(copy.splice(at,1)[0]);return copy
 }
 function stop(v){
  if(!v||!v.r11||!v.w)return;
  var x=get(v.r11,true);if(!x)return;
  signal(x,null,null,'session',0,'stop',!v.r11.want12);mark11(v.r11)
 }
 function afterGroup(r,k,done){
  var x=get(r,false);if(!x)return;
  event(x,'activity',k,done?'settled':'cancelled',false);mark11(r)
 }
