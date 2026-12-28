import core.game.node.entity.player.Player;
import core.game.node.entity.npc.NPC;
import core.game.node.entity.skill.Skills;
import core.game.node.entity.combat.DeathTask;
import core.game.node.entity.combat.equipment.WeaponInterface;
import core.game.node.item.GroundItemManager;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.slayer.*;
import java.util.*;
import java.sql.*;
public final class Fight {
 final Player p;
 final Skills s;
 final SlayerManager sm;
 final int contract;
 final core.game.bots.ScriptAPI eater;
 int ate=0,meals=0,withdrawals=0,rests=0;
 final int[] ration={379,315,319,385};
 final int[] skills={0,1,2,3,18};
 final int[] styles={WeaponInterface.STYLE_ACCURATE,WeaponInterface.STYLE_DEFENSIVE,WeaponInterface.STYLE_AGGRESSIVE};
 final double[] start=new double[5],credit=new double[5];
 final int[] events=new int[5];
 final List<NPC> flock=new ArrayList<>();
 final long since;
 int seenKills=0,clicks=0,ticks=0,stalled=0,damage=0,received=0,style=-1,successTick=0;
 String reason="running";
 static void check(boolean ok,String cause){if(!ok)throw new IllegalStateException(cause);}
 public Fight(Player player){
  p=player;eater=new core.game.bots.ScriptAPI(player);s=p.getSkills();sm=SlayerManager.getInstance(p);
  for(int i=0;i<skills.length;i++){start[i]=s.getExperience(skills[i]);check(start[i]==(i==3?1154:0),"start XP");}
  check(s.experienceMultiplier==1&&p.getEquipment().getAmount(1277)==1,"rate or sword");
  check(sm!=null&&sm.hasTask()&&sm.getTask()==Tasks.BIRDS&&sm.getMaster()==Master.TURAEL,"contract");
  contract=sm.getAmount();check(contract>0&&contract<250,"native task count");
  Location centre=new Location(3234,3296,0);
  for(NPC n:RegionManager.getLocalNpcs(centre,17)){
   if(n!=null&&n.isActive()&&(n.getId()==41||n.getId()==1017)&&n.getSkills().getLifepoints()>0)flock.add(n);
  }
  flock.sort(Comparator.comparingDouble(n->n.getLocation().getDistance(p.getLocation())));
  check(!flock.isEmpty(),"no native spawns");
  while(flock.size()>3)flock.remove(flock.size()-1);
  for(NPC n:flock)System.out.println("MOB "+n.getId()+" "+n.getName()+" "+n.getLocation()+" "+n.getSkills().getLifepoints()+" "+n.isRespawn());
  System.out.println("CONTRACT "+contract);
  for(int id:ration)meals+=p.getBank().getAmount(id);
  check(meals>100,"missing earned supply");
  since=System.nanoTime();
 }
 long ms(){return (System.nanoTime()-since)/1000000;}
 int choose(){
  if(s.getStaticLevel(0)<2)return 0;
  if(s.getStaticLevel(2)<2)return 2;
  if(s.getStaticLevel(1)<2)return 1;
  if(s.getStaticLevel(0)<5)return 0;
  if(s.getStaticLevel(2)<5)return 2;
  if(s.getStaticLevel(1)<5)return 1;
  if(s.getStaticLevel(2)<15)return 2;
  if(s.getStaticLevel(0)<15)return 0;
  if(s.getStaticLevel(1)<15)return 1;
  if(s.getStaticLevel(2)<99)return 2;
  if(s.getStaticLevel(0)<99)return 0;
  if(s.getStaticLevel(1)<99)return 1;
  return -1;
 }
 int food(){
  for(int id:ration)if(p.getInventory().getAmount(id)>0)return id;
  return -1;
 }
 void recover(){
  if(p.getLocks().isInteractionLocked())return;
  if(food()<0&&!p.inCombat()&&!p.getProperties().getCombatPulse().isAttacking()){
   for(int id:ration){
    int n=Math.min(p.getBank().getAmount(id),Math.min(20,p.getInventory().freeSlots()));
    if(n>0){Earn.move(p.getBank(),p.getInventory(),id,n);withdrawals+=n;break;}
   }
  }
  int id=food();
  if(id>0&&s.getLifepoints()<=Math.ceil(s.getMaximumLifepoints()*0.70)){
   int prev=p.getInventory().getAmount(id);
   eater.eat(id);int consumed=prev-p.getInventory().getAmount(id);
   check(consumed==0||consumed==1,"bad food debit");ate+=consumed;
  }
 }
 void click(){
  if(p.getProperties().getCombatPulse().isAttacking()||p.getLocks().isInteractionLocked()||p.getWalkingQueue().hasPath())return;
  if(s.getLifepoints()<Math.max(8,Math.ceil(s.getMaximumLifepoints()*.65))){rests++;return;}
  NPC target=null;double min=17;
  for(NPC n:flock){
   if(!n.isActive()||n.inCombat()||n.getRespawnTick()>GameWorld.getTicks()||DeathTask.isDead(n)||n.getSkills().getLifepoints()<=0)continue;
   double d=n.getLocation().getDistance(p.getLocation());
   if(d<min){target=n;min=d;}
  }
  if(target==null)return;
  int next=choose();if(next<0){reason="melee 99";return;}
  if(style!=next){
   for(var a:WeaponInterface.getWeaponInterface(p.getEquipment().get(3)).getAttackStyles()){
    if(a!=null&&a.getStyle()==styles[next]){
     p.getProperties().setAttackStyle(a);p.getProperties().getCombatPulse().updateStyle();style=next;break;
    }
   }
   check(style==next,"weapon style "+next);
   System.out.println("STYLE "+style+" "+ticks+" "+s.getStaticLevel(0)+" "+s.getStaticLevel(1)+" "+s.getStaticLevel(2));
  }
  p.attack(target);clicks++;
 }
 final int[] before={0,0,0};
 void step(){
  check(s.getLifepoints()>0&&p.isActive()&&s.experienceMultiplier==1,"inactive or modified rate");
  if(ticks%2==0){recover();click();}
  if(!"running".equals(reason))return;
  int hp=s.getLifepoints();
  for(int k=0;k<flock.size();k++)before[k]=Math.max(0,flock.get(k).getSkills().getLifepoints());
  ticks++;GameWorld.setTicks(GameWorld.getTicks()+1);
  GameWorld.getPulser().updateAll();
  p.tick();
  for(NPC n:flock)if(n.isActive())n.tick();
  p.reset();
  for(int k=0;k<flock.size();k++){
   NPC n=flock.get(k);
   if(n.isActive())n.reset();
   int db=before[k]-Math.max(0,n.getSkills().getLifepoints());
   if(db>0)damage+=db;
  }
  received+=Math.max(0,hp-s.getLifepoints());
  GroundItemManager.pulse();
  for(int i=0;i<skills.length;i++){
   double diff=s.getExperience(skills[i])-start[i]-credit[i];
   if(diff>1e-6){credit[i]+=diff;events[i]++;successTick=ticks;}
   else check(Math.abs(diff)<1e-6,"XP decreased");
  }
  if((ticks&31)==0){
   Earn.notifications.clear();
   RegionManager.getRegionChunk(p.getLocation()).resetFlags();
   for(NPC n:flock)RegionManager.getRegionChunk(n.getLocation()).resetFlags();
  }
  if(ticks-successTick>1600)reason="stalled";
  if(ticks<=512&&(ticks&63)==0)System.out.println("FIGHT_TICK "+ticks+" "+clicks+" "+p.getLocation()+" "+damage+" "+Arrays.toString(credit));
 }
 public String run(int count,int budget)throws Exception{
  final Throwable[] fault={null};
  core.api.utils.PlayerStatsCounter.Companion.getDb().run(c->{
   try{
    check(c.getAutoCommit(),"unexpected shared SQL");c.setAutoCommit(false);
    for(int j=0;j<count&&"running".equals(reason);j++){
     if(ms()>budget){reason="time budget";break;}
     step();
     if((ticks&2047)==0)c.commit();
    }
    c.commit();
    try(Statement q=c.createStatement();ResultSet rs=q.executeQuery("SELECT entity_id,kills FROM kills")){
     int sum=0;
     while(rs.next()){
      check(rs.getInt(1)==41||rs.getInt(1)==1017,"unknown kill");
      sum+=rs.getInt(2);
     }
     check(sum>=seenKills,"kill count decreased");
     seenKills=sum;
    }
   }catch(Throwable problem){fault[0]=problem;try{c.rollback();}catch(Exception ex){problem.addSuppressed(ex);}}
   finally{try{c.setAutoCommit(true);}catch(Exception ex){fault[0]=ex;}}
   return kotlin.Unit.INSTANCE;
  });
  if(fault[0]!=null)throw new IllegalStateException("combat exception",fault[0]);
  int total=0;for(int id:ration)total+=p.getBank().getAmount(id)+p.getInventory().getAmount(id);
  check(total+ate==meals,"ration ledger");
  return "{\"meals\":"+meals+",\"ate\":"+ate+",\"withdrawals\":"+withdrawals+",\"rests\":"+rests+",\"reason\":\""+reason+"\",\"ticks\":"+ticks+",\"ms\":"+ms()+",\"clicks\":"+clicks+",\"kills\":"+seenKills+",\"damage\":"+damage+",\"received\":"+received+",\"hp\":"+s.getLifepoints()+",\"contract\":"+contract+",\"remaining\":"+sm.getAmount()+",\"earnedXP\":"+Arrays.toString(credit)+",\"events\":"+Arrays.toString(events)+"}";
 }
}