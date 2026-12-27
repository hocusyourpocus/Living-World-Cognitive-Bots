var GW=J('core.game.world.GameWorld');
var out={mode:'native Java 11 synthetic actors',artificialDeathTrigger:true,doorStallPrecondition:true,seededWeapon:1277};
function ok(cond,name){if(!cond)throw Error(name);print('MC_PASS',name)}
function ticks(v,n){
 var b=v.b;
 for(var i=0;i<n;i++){
  var before=age;
  GW.setTicks(GW.getTicks()+1);
  var p=b.getPulseManager().getCurrent();if(p&&p.isRunning())p.update();b.tick();b.reset();
  if(age===before)age++;
 }
}
function create(i,l){
 var b=new AI(l),name='Maris '+(attempt*40+i);
 nameField.set(b,new java.lang.String(name));
 var w={name:name,job:0,skill:8,cash:500,xp:0,gear:0,game:0,trips:0,sales:0,beginner13:true,created13:Math.floor(last.seconds/86400)};
 print('NEW',i,b.isActive(),b.isPlaying());var v={b:b,w:w,next:age,road:['Varrock',3184,3437,3186,3438],side:1};
 spawned(v,i);v.next=age+100000;residents.push(v);byUid11[b.getUid()]={role:'resident',v:v,w:w};
 b.getInventory().clear();b.getEquipment().clear();print('SPAWNED',i,b.isActive(),b.isPlaying());ticks(v,2);print('READY',i,b.isActive(),b.isPlaying());ok(b.isActive()&&b.isPlaying(),'active artificial player');
 return v;
}
function point(l){return [l.getX(),l.getY(),l.getZ()]}
function snapshot(v){
 var b=v.b;
 return {active:b.isActive(),loc:point(b.getLocation()),playing:b.isPlaying(),hp:b.getSkills().getLifepoints(),status:!!b.getAttribute('state:death'),eq:items11(b.getEquipment()),inv:items11(b.getInventory()),event:v.r11.events&&v.r11.events.deaths,j:v.r11.journey14};
}
function march(v,t,n){
 var b=v.b,row=[point(b.getLocation())],steps=0;
 for(var i=0;i<n&&dist(b.getLocation(),t)>0;i++){
  if(!b.getWalkingQueue().hasPath()){pathsLeft=5;studyWalk17(v,t);}
  var prev=b.getLocation();ticks(v,1);var pos=b.getLocation(),delta=dist(prev,pos);
  if(delta>2||delta&&!ground(pos))throw Error('non-contiguous movement '+prev+' to '+pos);
  if(delta){steps+=delta;row.push(point(pos));}
 }
 print('MARCH',String(t),JSON.stringify(row));
 ok(b.isActive()&&b.isPlaying(),'active walker');return {active:b.isActive(),playing:b.isPlaying(),steps:steps,locations:row,reached:dist(b.getLocation(),t)===0};
}
ok(lw14Enabled(),'enabled');
var walker=create(1,new L(3166,3488,0));
out.open=march(walker,new L(3176,3488,0),24);
ok(out.open.reached&&out.open.steps>=10,'native study walk');
var victim=create(2,new L(3184,3437,0)),b=victim.b,sk=b.getSkills(),eq=b.getEquipment(),bag=b.getInventory(),r=victim.r11,id=1277;
ok(bag.add(new Item(id,1)),'weapon fixture');
combatWear127(victim,id,3);ticks(victim,8);
print('GEAR',JSON.stringify(snapshot(victim)));
ok(b.isActive()&&b.isPlaying()&&eq.getAmount(id)===1&&bag.getAmount(id)===0,'native wield');
capture(b,r,true,true);
out.before=snapshot(victim);
out.deathTile=hazardKey13(b);
sk.setLifepoints(0);b.startDeath(null);ticks(victim,20);
var q=r.journey14;
print('DEATH',JSON.stringify(snapshot(victim)));
ok(q&&q.deaths===1&&q.phase==='respawn'&&r.events.deaths===1,'native death hook');
ok(b.isActive()&&b.isPlaying()&&eq.getAmount(id)===0&&bag.getAmount(id)===1&&sk.getLifepoints()>0&&!b.getAttribute('state:death'),'native respawn');
out.afterDeath=snapshot(victim);out.afterDeath.j=JSON.parse(JSON.stringify(q));
ok(LW14Journey.safeUntil(r,last.seconds,out.deathTile)>last.seconds,'hazard warning');

out.initialInterface=b.getInterfaceManager().isOpened()?b.getInterfaceManager().getOpened().getId():0;
ok(out.initialInterface===153,'death interface initially visible');
last.seconds=Math.max(last.seconds,q.deadAt+7);
victim.next=age;pathsLeft=12;sceneBudget=12;supplyBudget12=12;
autonomous(victim,residents.indexOf(victim));ticks(victim,3);
out.autonomousDismissal=!b.getInterfaceManager().isOpened();ok(out.autonomousDismissal,'normal resident decision dismissed only the death screen');
for(var probe=0;probe<3;probe++){
 if(q.phase!=='rest')LW14Journey.recover(victim);ticks(victim,3);
 if(!b.getInterfaceManager().isOpened()&&q.phase==='rest')break;
}
out.remainingInterface=b.getInterfaceManager().isOpened()?b.getInterfaceManager().getOpened().getId():0;
ok(out.remainingInterface===0,'native death screen dismissed by the recovery hook');
out.phaseAfterDismissal=q.phase;
print('RECOVER',JSON.stringify(snapshot(victim)));
ok(q.phase==='rest','recovery waits for rest');
last.seconds=Math.max(last.seconds,q.restUntil+1);
LW14Journey.recover(victim);ticks(victim,8);LW14Journey.recover(victim);ticks(victim,4);
out.refit=snapshot(victim);print('REFIT',JSON.stringify(out.refit));
ok(b.isActive()&&b.isPlaying()&&q.phase==='ready'&&eq.getAmount(id)===1&&bag.getAmount(id)===0,'recovery with no added item');
function doors(){
 var dirs=[[-1,0],[0,1],[1,0],[0,-1]],candidates=0;
 var bases=[[3079,3500],[3213,3426],[3220,3218],[3094,3244],[3091,3492],[3265,3396],[2964,3381],[3156,3406],[3037,3361],[3261,3165],[3246,3261],[3080,3424],[2808,3435],[3018,3212]];
 for(var k=0;k<bases.length;k++)for(var x=-24;x<=24;x++)for(var y=-24;y<=24;y++){
  var a=new L(bases[k][0]+x,bases[k][1]+y,0);
  var obj=RM.getObject(a);
  if(!obj||!obj.isActive()||!obj.isRenderable()||obj.getType()!==0||!/^(door|gate|wooden door|wooden gate)$/i.test(String(obj.getDefinition().getName())))continue;
  if(!defOption(obj,'open')||!option(obj,'open'))continue;
  var offset=dirs[obj.getRotation()],c=a.transform(offset[0],offset[1],0);
  if(!ground(a)||!ground(c)||!plunderTouch127(c,obj))continue;
  var initial=PF.find(c,a);
  if(initial&&initial.isSuccessful()&&initial.getPoints().size()<=2)continue;
  print('FOUND',obj.getId(),obj.getDefinition().getName(),c,a,obj.getRotation());var runner=create(10+candidates,c);
  var nav=runner.studyNav17={key:String(a),cursor:0,attempts14:3,progress:age-16,tiles:[],best:1,seen:{}};
  var oldflag=RM.getClippingFlag(a),oid=obj.getId(),before=initial&&initial.isSuccessful()?initial.getPoints().size():-1;
  pathsLeft=5;studyWalk17(runner,a);
  ticks(runner,10);
  var newflag=RM.getClippingFlag(a),post=PF.find(c,a),after=post&&post.isSuccessful()?post.getPoints().size():-1;
  print('DOOR',String(c),String(a),oid,before,after,oldflag,newflag,nav.doorTries14,String(runner.b.getLocation()));
  if(nav.doorTries14===1&&after>0&&after<=2&&newflag!==oldflag&&dist(runner.b.getLocation(),c)===0){
   var motion=march(runner,a,6);
   if(motion.reached)return {door:oid,from:point(c),to:point(a),beforePathPoints:before,afterPathPoints:after,clipBefore:oldflag,clipAfter:newflag,tries:nav.doorTries14,movement:motion};
  }
  if(++candidates>=10)return null;
 }
 return null;
}
out.door=doors();
ok(out.door&&out.door.movement.reached,'native door interaction and crossing');
print('MECH_DONE '+JSON.stringify(out));