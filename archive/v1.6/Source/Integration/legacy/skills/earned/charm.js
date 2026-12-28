function lw14Charm(v){
 if(!lw14Enabled()||!v||!v.r11||!v.w||!v.b||!v.b.isArtificial())return false;
 var b=v.b,r=v.r11,l=b.getLocation(),trip=v.charmTrip14,now=last.seconds;
 function cancel(reason){
  v.charmTrip14=null;v.charmRetry14=age+300;
  if(reason){r.goal='Reconsider Summoning';qaReport(v,'charm_deferred',reason);mark11(r)}
  return false
 }
 if(!questAllows20(b,23)||b.getSkills().getStaticLevel(23)<4||l.getZ()!==0||
    b.getSkills().getLifepoints()<1||b.inCombat())return cancel('access');
 if(trip&&(age<trip.at||age-trip.at>3400||now<trip.when||now-trip.when>2100))return cancel('expired');
 if((!trip&&waitingLW14(v.charmRetry14,300))||v.activity14||v.nativeTrade14||v.pending12||
    v.before11||v.outing14||v.summonOrder126||v.rcTrip12||v.hunterTrip126||v.slayerRoute126||
    b.isTeleporting()||counter18.waiting(v)||b.getPulseManager().hasPulseRunning()||
    b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked()||
    r.want12&&Object.keys(r.want12).length)return false;
 var c=teamFor22(b)||lw14Circle(b)||raceOf20(b);
 if(c&&c.s!==23)return cancel('other goal');
 if(v.studyTrip16)return false;
 var bag=b.getInventory(),owned=bag.getAmount(12158)>0;
 if(!trip&&(owned||lw14Held(v,12158)>0))return false;
 if(!owned&&(!bag.hasSpaceFor(new Item(12158))||Number(v.w.cash)+Number(SlayerWallet126.available(b))<600))return cancel('budget or space');
 if(!trip)trip=v.charmTrip14={at:age,when:now,attempts:0,returning:false};
 if(owned)trip.returning=true;
 if(trip.returning&&!owned)return cancel('consumed');
 var target=trip.returning?{name:'obelisk:2716:3211',x:2715,y:3211,charm:true}:{name:'shop:6971',x:2931,y:3448,charm:true};
 if(trip.returning&&lw14Near(b,target)){
  v.charmTrip14=null;
  r.plan='train';r.curriculum12={skill:23,until:age+180};r.goal='Infuse a pouch';mark11(r);return false;
 }
 var npc=trip.returning?null:farmNpc24(b,function(n){return n.getId()===6971&&!n.isInvisible()});
 r.goal=trip.returning?'Take charm to the obelisk':'Buy a gold charm from Pikkupstix';mark11(r);
 if(!npc){
  if(lw14Near(b,target)||!lw14Travel(v,23,target))return cancel('route or vendor');
  return true
 }
 var oldBudget=budgetMiss19;
 if(!farmSeedReach22(v,npc)){
  if(b.getWalkingQueue().hasPath()||oldBudget!==budgetMiss19){v.next=age+5;return true}
  if(++trip.attempts>=3)return cancel('approach');
  v.next=age+8;return true
 }
 if(!slayerShop126(v,npc,12158))return cancel('shop');
 trip.returning=true;v.next=age+8;return true
}

