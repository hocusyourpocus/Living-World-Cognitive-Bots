function expect(t,m){if(!t)throw Error(m)}
function actor(i,l){
 var b=new AI(l),name='Jade '+(1000+i);nameField.set(b,new java.lang.String(name));
 var id=hash(name),job=[0,1,4,6,8,11,14,15,33,36][id%10];
 var w={name:name,job:job,skill:jobs[job][4],cash:500,xp:0,gear:0,game:Math.floor(id/10)%3,trips:0,sales:0,beginner13:true,created13:Math.floor(last.seconds/86400)}
 var v={b:b,w:w,next:age,road:['Varrock',3184,3437,3186,3438],side:1};
 spawned(v,i);v.i=i;v.base=totals(v)
 return v
}
function totals(v){
 var b=v.b,s=b.getSkills(),l=[],xp=[];for(var j=0;j<24;j++){l.push(s.getStaticLevel(j));xp.push(Number(s.getExperience(j)))}
 return {i:v.i,l:l,xp:xp,cash:v.w.cash,inv:items11(b.getInventory()),eq:items11(b.getEquipment()),loc:String(b.getLocation()),rate:s.experienceMultiplier}
}
function worktime(n,list){for(var j=0;j<n;j++){
 GW.setTicks(GW.getTicks()+1);GW.getPulser().updateAll()
 for(var i=0;i<list.length;i++){var b=list[i].b,p=b.getPulseManager().getCurrent();if(p&&p.isRunning())p.update();b.tick();b.reset()}
}}
function budget(){pathsLeft=120;sceneBudget=120;supplyBudget12=120;}
function buy(v,req){budget();if(need12(v,req))return true;shop12(v);return !v.r11.want12}

function at(v,x,y,z){var b=v.b;b.getPulseManager().clear();b.getWalkingQueue().reset();b.teleport(new L(x,y,z||0));v.pending12=null;v.before11=null;v.next=0;v.training11=null;v.hunterJourney126=null;v.hunterTrip126=null;v.slayerRoute126=null;v.rcTrip12=null;v.rcWay126=null;v.rcNav126=null;v.trap12=null;v.r11.want12=null;v.r11.bankReady=false;}
function place(list,x,y,z){list.forEach(function(v){at(v,x,y,z)});worktime(5,list);budget()}
function near(v,key){var sc=scene(v.b),q=sc&&nearest(v.b,sc[key],1,35);return q&&q.node.getLocation()}
function visit(v){budget();var sc=scene(v.b),q=sc&&nearest(v.b,sc.bank,99,2);if(q){bankHandle(v,q);transactResident(v);return true}return false}
function gain(v,s){return Number(v.b.getSkills().getExperience(s))-v.base.xp[s]}
function spend(v,req){if(!visit(v))throw Error('bank missing '+v.b.getLocation());budget();var ok=buy(v,req);return ok}
function result(v,s){var b=v.b;return [v.i,v.w.cash,String(b.getLocation()),s,gain(v,s),v.r11.want12,v.r11.produced,items11(b.getInventory())]}
function act(v,s){
 var b=v.b;
 if(v.next>age||b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked()||observeOutcome12(v))return false;
 if(v.before11){collect(v);if(b.getPulseManager().hasPulseRunning())return false;v.before11=null;}
 if(b.getPulseManager().hasPulseRunning())return false;
 budget();v.r11.curriculum12={skill:s,until:age+3000};
 return [8,10,14].indexOf(s)>=0?gatherGoal15(v,s):nativeSkill12(v,s);
}
function batch(list,s,n,until){
 for(var t=0;t<n;t++){
  var active=0;list.forEach(function(v){if(until&&until(v)){if(v.before11)collect(v);return}active++;if(t%3===0)act(v,s)});
  if(!active)break;
  worktime(1,list);
 }
 list.forEach(function(v){collect(v);if(v.pending12)observeOutcome12(v)});
}

function settleNow(fn){
 expect(!db,"db re-entry");var err0=null;
 DB.run(new (Java.extend(J('kotlin.jvm.functions.Function1'),{invoke:function(c){
  db=c;try{expect(c.getAutoCommit(),'busy');c.setAutoCommit(false);readStock();fn();flush();c.commit()}catch(ex){c.rollback();err0=ex}finally{c.setAutoCommit(true);db=null}return UNIT
 }}))());
 if(err0)throw err0
}
function bankTrip(l,needs){
 place(l,3182,3438);settleNow(function(){
 l.forEach(function(v){v.r11.want12=null;expect(visit(v),'no bank');for(var k=0;k<4;k++)transactResident(v);if(needs){for(var k=0;k<3;k++)if(buy(v,needs))break;}})
 })
}

function localGE(v,fn){
 expect(!db,'db nested');
 var original=[S,last,book,dirty],err0=null;
 DB.run(new (Java.extend(J('kotlin.jvm.functions.Function1'),{invoke:function(c){
   db=c;
   try{
    expect(c.getAutoCommit(),'busy');
    if(!v.localGE){S=fresh();migrate();S.settings=JSON.parse(JSON.stringify(last.settings));S.settings.industry=1;S.settings.finite13=1;S.settings.reserve=1;v.localGE={S:S,book:{},dirty:{}}}
    var q=v.localGE;
    S=q.S;book=q.book;dirty=q.dirty;
    var before=v.w.cash;fn();
    expect(v.w.cash===500+v.r11.earned-v.r11.spent+(v.coinsSpent||0),'cash discrepancy '+[v.i,before,v.w.cash,v.r11.earned,v.r11.spent])
   }catch(ex){err0=ex}
   finally{S=original[0];last=original[1];book=original[2];dirty=original[3];db=null}
   return UNIT
 }}))());
 if(err0)throw err0
}
function readyBank(v){
 var b=v.b;budget();var sc=scene(b),q=sc&&nearest(b,sc.bank,99,2);
 if(!q)throw Error('Missing bank '+v.i+' '+b.getLocation());
 v.r11.want12=null;v.before11=null;v.pending12=null;
 bankHandle(v,q);for(var k=0;k<5;k++)transactResident(v)
}
function fund(v,req){
 localGE(v,function(){readyBank(v);for(var t=0;t<6;t++)if(buy(v,req))break;});
}
function snapshot(v){
 return {id:v.i,name:v.w.name,start:v.base,now:totals(v),spentCoins:v.coinsSpent||0,earned:v.r11.earned,spent:v.r11.spent,fish:v.fish||null,ledger:v.localGE&&v.localGE.S.ledger,bank:items11(v.b.getBank()),active:activeWorker(v),fails:v.fails||[]}
}
function stockEarn(v,cap){
 var b=v.b;
 var s=b.getSkills();
 expect(v.base.rate===1&&v.base.eq.length===0&&v.base.inv.length===0&&v.base.cash===500&&v.base.xp[10]===0&&v.base.xp[7]===0,'bad start');
 fund(v,{303:1,301:1,311:1,1351:1,590:1,1265:1,946:1});
 expect(activeWorker(v)&&!v.r11.want12,'loadout '+v.i+' '+JSON.stringify(v.r11.want12));
 var z=JSON.parse(String(J("Earn").fish(b,cap,12)));v.fish=z;
 expect(z.kept===b.getInventory().getAmount(383),'bank raw '+v.i);
 v.r11.produced=v.r11.produced||{};v.r11.produced[383]=z.kept;
 localGE(v,function(){readyBank(v)});
 expect(v.r11.earned===z.kept*704 && s.getStaticLevel(10)===99&& s.getStaticLevel(7)===99&&s.experienceMultiplier===1,'native fish shortfall '+v.i);
 print('PAID99',v.i,z.ms,v.w.cash,z.caught,s.getExperience(10),s.getExperience(7));writeCase('earned-'+v.i+'.json',snapshot(v))
}
function setup(i){
 var v=actor(i,new L(3182,3438,0));group.push(v);
 worktime(1,[v]);
 return v
}
function nextFish(n){
 for(var k=0;k<n;k++){
 var v=setup(group.length);
 stockEarn(v,150000);
 if(fs0.exists(P0.get('../takebreak')))break;
 }
}

function deposit(v,keep){
 var b=v.b,bank=b.getBank(),bag=b.getInventory(),keys={};
 items11(bag).forEach(function(a){var k=a[1];if(!keep[k]&&k!==995)keys[k]=1});
 Object.keys(keys).forEach(function(id){var n=bag.getAmount(+id);if(n>0){J('Earn').move(bag,bank,+id,n);if(v.r11.produced&&v.r11.produced[id])v.r11.produced[id]=Math.max(0,v.r11.produced[id]-n)}});
}
function provision(ls,needs,keep){
 place(ls,3182,3438);
 ls.forEach(function(v){
  expect(activeWorker(v),'inactive '+v.i);
  var hm=v.b.getHouseManager();
  expect(!hm.isInHouse(v.b),'resident still home '+v.i);
  if(keep)deposit(v,keep);fund(v,needs);
  if(v.r11.want12)print('DEFICIT',v.i,JSON.stringify(v.r11.want12));
 });
}
function trail(ls,s,x,y,n,until){
 var a=ls.filter(function(v){return gain(v,s)===0});if(!a.length)return;
 if(s===11){a.forEach(function(v,j){at(v,x+Math.floor(j/3)*3,y+j%3*3)});worktime(5,a)}else place(a,x,y);
 batch(a,s,n,until||function(v){return gain(v,s)>0});
 print('TRIAL',s,a.map(function(v){return gain(v,s)}).join(','),String(a[0].b.getLocation()),JSON.stringify(a[0].r11.want12));
}
function finish(ls,tag){
 var sums=[];
 ls.forEach(function(v){
  var q=snapshot(v);writeCase('observed-'+v.i+'.json',q);
  for(var s=0;s<24;s++){var old=sums[s]||0;sums[s]=old+Number(gain(v,s)>0)}
 });
 print('COVERED',tag,ls[0].i,ls.length,JSON.stringify(sums));
}
function leave(ls){
 for(var j=0;j<70;j++){
  var a=ls.filter(function(v){return v.b.getHouseManager().isInHouse(v.b)});if(!a.length)return;
  if(j%5===0)a.forEach(function(v){budget();if(!v.b.getWalkingQueue().hasPath()&&!v.b.getLocks().isInteractionLocked()&&!v.b.getPulseManager().hasPulseRunning())houseLeave127(v)});
  worktime(1,ls)
 }
}
function houses(ls){
 leave(ls);
 var a=ls.filter(function(v){return gain(v,22)===0});
 if(!a.length)return;
 provision(a,{2347:1,8794:1,960:4,1539:12},{590:1,946:1,1265:1,1351:1});
 place(a,2981,3370);
 batch(a,22,90,function(v){return v.b.getHouseManager().hasHouse()});
 var visitable=a.filter(function(v){return v.b.getHouseManager().hasHouse()});
 if(visitable.length){
  place(visitable,2950,3222);
  visitable.forEach(function(v){v.houseTraining127=true});
  batch(visitable,22,165,function(v){return gain(v,22)>0});
  leave(visitable);
 }
 print('HOUSING',a.length,visitable.length,a.map(function(v){return gain(v,22)}).join(','),JSON.stringify(houseMetrics127))
}
var keepTools={590:1,946:1,1265:1,1351:1};
function basicRun(ls){
 houses(ls);
 finish(ls,'H');
 provision(ls,{1438:1,1436:12},keepTools);
 trail(ls,20,2983,3291,100);
 finish(ls,'R');
 provision(ls,{1511:1,1733:1,1734:2,1741:2,436:1,438:1,199:1,526:3},keepTools);
 [[9,3186,3441],[12,3187,3441],[15,3185,3442],[5,3185,3442],[13,3226,3255],[16,2474,3436],[17,3222,3218]].forEach(function(a){trail(ls,a[0],a[1],a[2],75)});
 finish(ls,'P');
 trail(ls,8,3178,3453,125);trail(ls,8,3178,3453,95);trail(ls,8,3178,3453,95);
 trail(ls,11,3174,3453,100);
 trail(ls,14,3283,3364,130);trail(ls,14,3283,3364,90);
 finish(ls,'G');
}

function npctick(list,x,y,r,allowed){
 worktime(1,list);
 Java.from(RM.getLocalNpcs(new L(x,y,0),r).toArray()).forEach(function(n){if(n.isActive()&&(!allowed||allowed(n))){n.tick();n.reset()}});
}
function hunterTrial(ls){
 var a=ls.filter(function(v){return gain(v,21)===0});if(!a.length)return;
 a.forEach(function(v,j){at(v,2601+2*(j%4),2886+3*Math.floor(j/4))});worktime(5,a);
 for(var t=0;t<190;t++){
  var done=true;
  for(var j=0;j<a.length;j++){
   var v=a[j];if(gain(v,21))continue;done=false;if(t%4===0)act(v,21)
  }
  if(done)break;
  npctick(a,2603,2890,18);
 }
 print('HUNTINGS',a.map(function(v){return gain(v,21)}).join(','));
 a.forEach(function(v){var h=HunterMgr126.getInstance(v.b);if(h&&!h.getTraps().isEmpty())h.logout(v.b)});
}
function assignBird(v){
 var sm=slayerManager126(v.b);
 if(sm.hasTask()&&!sm.isCompleted())return;
 var M=SlayerMaster126.TURAEL,T=SlayerTasks126.BIRDS;
 if(!M.hasRequirements(v.b)||!T.hasQuestRequirements(v.b)||T.levelReq>v.b.getSkills().getStaticLevel(18))throw Error('Slayer gate');
 var contract=Java.from(M.tasks.toArray()).filter(function(t){return t.task===T})[0];
 expect(!!contract,'no Birds contract');var before=gain(v,18);
 J('content.global.skill.slayer.SlayerUtils').INSTANCE.assign(v.b,contract,M);
 expect(sm.hasTask()&&sm.getTask()===T&&gain(v,18)===before,'bad contract');
}
function skirmish(ls){
 ls.forEach(function(v,j){at(v,3233+j%3,3295+Math.floor(j/3))});worktime(5,ls);
 ls.forEach(assignBird);
 var roles=[0,1,2,4,6,18];
 for(var t=0;t<300;t++){
  var done=true;
  for(var j=0;j<ls.length;j++){
   var v=ls[j],b=v.b,s=-1;
   for(var k=0;k<roles.length;k++)if(!gain(v,roles[k])){s=roles[k];break}
   if(s<0&&!b.inCombat())continue;
   done=false;
   if(s>=0&&t%4===0&&v.next<=age&&!b.inCombat()&&!b.getWalkingQueue().hasPath()&&!b.getLocks().isInteractionLocked()&&!observeOutcome12(v)){
    budget();v.r11.curriculum12={skill:s,until:age+700};combatGoal12(v,s)
   }
  }
  if(done)break;
  npctick(ls,3234,3296,24,function(n){return n.getId()===41||n.getId()===1017});
 }
 print('SKIRMISH',t,ls.map(function(v){return roles.map(function(s){return gain(v,s)}).join('/')}).join(','));
}
function wolf(ls){
 var a=ls.filter(function(v){return gain(v,23)===0});if(!a.length)return;
 place(a,2931,3448);var npc=Java.from(RM.getLocalNpcs(a[0].b,30).toArray()).filter(function(n){return n.getId()===6971})[0];
 expect(npc,'No native Pikkupstix');
 for(var t=0;t<65;t++){
  var left=false;a.forEach(function(v){var b=v.b;if(has12(b,12158,1))return;left=true;if(t%3!==0||b.getWalkingQueue().hasPath())return;
   budget();if(farmSeedReach22(v,npc)){
    var w=SlayerWallet126.available(b),cash=v.w.cash,spent=v.r11.spent;
    if(lw14Charm(v)&&has12(b,12158,1)){
     var finalW=SlayerWallet126.available(b);v.coinsSpent=(v.coinsSpent||0)+w-finalW;
     print("CHARMPAID",v.i,cash-v.w.cash,w-finalW,v.r11.spent-spent);expect(cash-v.w.cash+w-finalW===v.r11.spent-spent&&v.r11.spent>spent,'shop debit');
    }
   }
  });
  if(!left)break;worktime(1,a)
 }
 place(a,2715,3211); a.forEach(function(v){if(v.charmTrip14)lw14Charm(v)});trail(a,23,2715,3211,86);
}
function more(ls){
 provision(ls,{10006:1,5341:1,5343:1,5318:3,12183:7,12155:1,2859:1,1277:1,841:1,882:18,1379:1,556:14,558:14},keepTools);
 trail(ls,19,3054,3310,90);
 hunterTrial(ls);
 wolf(ls);
 finish(ls,'B');
 for(var i=0;i<ls.length;i+=5){skirmish(ls.slice(i,i+5));}
 finish(ls,'V');
}

