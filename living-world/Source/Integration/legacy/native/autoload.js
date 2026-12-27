function rosterTrial(){
 var v=null,step=0;
 function worldpulse(){
  GW.setTicks(GW.getTicks()+1);GW.getPulser().updateAll();
  residents.slice().forEach(function(w){
   if(!w||!activeWorker(w))return;
   var eb=w.b,task=eb.getPulseManager().getCurrent();if(task&&task.isRunning())task.update();
   eb.tick();eb.reset();
  });
 }
 while(step<260&&!v){
  step++;worldpulse();
  for(var i=0;i<residents.length;i++){
   var w=residents[i];
   if(w===victim&&activeWorker(w)&&w.r11&&w.b.isActive()&&w.b.isPlaying()&&!w.b.getInterfaceManager().isOpened()){v=w;break;}
  }
 }
 ok(v&&v===victim,'same staged actor active before repeat death');
 var b=v.b,r=v.r11,sk=b.getSkills(),im=b.getInterfaceManager();
 var row=out.roster={startupTicks:step,activeAtStart:b.isActive(),playingAtStart:b.isPlaying(),beforeTile:point(b.getLocation()),startAge:age};
 print('AUTO Before',JSON.stringify(row));
 var priorDeath=+r.events.deaths,priorTime=Number(last.seconds);
 row.priorDeaths=priorDeath;
 capture(b,r,true,true);sk.setLifepoints(0);b.startDeath(null);
 for(var n=1;n<=360;n++){
  worldpulse();
  if(!b.isPlaying()||!b.isActive()){row.departedAt=n;break;}
  last.seconds=Math.max(Number(last.seconds),priorTime+Math.floor(n*0.6));
  var open=im.isOpened()?im.getOpened().getId():0;
  if(open===153&&!row.openAt)row.openAt=n;
  if(row.openAt&&open!==153&&!row.dismissedAt)row.dismissedAt=n;
  if(r.events.deaths>priorDeath&&n%3===0&&sk.getLifepoints()>0){
   v.next=age;pathsLeft=12;sceneBudget=12;supplyBudget12=12;
   autonomous(v,residents.indexOf(v))
  }
  if(r.events.deaths>priorDeath&&sk.getLifepoints()>0&&row.dismissedAt&&r.journey14&&r.journey14.phase==='rest'){
   row.restSeen=n;
   last.seconds=Math.max(Number(last.seconds),r.journey14.restUntil+1);
   LW14Journey.recover(v);ticks(v,8);LW14Journey.recover(v);ticks(v,4);
   row.skippedRest=true;
  }
  if(r.events.deaths>priorDeath&&sk.getLifepoints()>0&&row.dismissedAt&&r.journey14&&r.journey14.phase==='ready'){row.readyAt=n;break;}
  if(n%120===0)print('AUTO Tick',n,age,open,r.journey14&&r.journey14.phase);
 }
 row.finalOpen=im.isOpened()?im.getOpened().getId():0;row.finalPhase=r.journey14&&r.journey14.phase;
 row.deaths=r.events&&r.events.deaths;row.steps=n;row.endAge=age;row.hp=sk.getLifepoints();row.afterTile=point(b.getLocation());
 print('AUTO Result',JSON.stringify(row));
 ok(row.deaths===priorDeath+1&&row.hp>0&&row.readyAt>1&&row.openAt<row.dismissedAt&&row.dismissedAt<=row.readyAt&&!row.finalOpen,'repeat death and recovery cannot accept stale ready flag');
}
rosterTrial();