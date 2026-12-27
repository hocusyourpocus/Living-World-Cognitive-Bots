import core.game.node.entity.player.Player;
import core.game.node.entity.skill.Skills;
import core.game.node.item.Item;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.hunter.*;
import content.global.skill.prayer.BoneBuryListener;
import java.lang.reflect.*;
import java.util.*;
public final class Hunt {
 final Player p; final Skills s; final Container bag,bank; final Location loc;
 final Traps kind=Traps.BIRD_SNARE;final HunterManager manager;
 final Method bury;final Object fn;final long started;
 final Map<Integer,Integer> birds=new TreeMap<>(),stock=new TreeMap<>();
 long tenthHunter=0;int tried,won,bones,prayers,held,prayerFailure;
 static void ck(boolean ok,String msg){if(!ok)throw new IllegalStateException(msg);}
 public Hunt(Player player)throws Exception{
  p=player;bag=p.getInventory();bank=p.getBank();s=p.getSkills();loc=p.getLocation();
  ck(s.getExperience(21)==0&&s.getExperience(5)==0&&s.getStaticLevel(21)==1&&s.getStaticLevel(5)==1,"starting XP");
  ck(bag.getAmount(10006)==1&&bag.getAmount(526)==0&&bank.getAmount(526)==0,"starting tools");
  ck(RegionManager.getObject(loc)==null,"occupied tile");
  if(HunterManager.getInstance(p)==null)new HunterManager().login(p);
  manager=HunterManager.getInstance(p);ck(manager!=null,"manager");
  Class<?> h=Class.forName("content.global.skill.prayer.BoneBuryListener$defineListeners$1");
  Constructor<?> c=h.getDeclaredConstructor(BoneBuryListener.class);
  c.setAccessible(true);fn=c.newInstance(new BoneBuryListener());
  bury=h.getDeclaredMethod("invoke",Player.class,core.game.node.Node.class);bury.setAccessible(true);
  started=System.nanoTime();
 }
 void tick(boolean actor){
  GameWorld.setTicks(GameWorld.getTicks()+1);GameWorld.getPulser().updateAll();
  if(actor){p.tick();p.reset();}
 }
 long millis(){return (System.nanoTime()-started)/1000000;}
 void move(int id,int n){Earn.move(bag,bank,id,n);stock.merge(id,n,Integer::sum);}
 void pray()throws Exception{
  ck(bag.getAmount(526)==1,"bone not earned");
  GameWorld.setTicks(GameWorld.getTicks()+10);
  double prev=s.getExperience(5);
  if(prayerFailure==0){
   bury.invoke(fn,p,bag.get(bag.getSlot(new Item(526))));
   for(int i=0;i<12&&bag.getAmount(526)==1;i++)tick(true);
  }
  if(bag.getAmount(526)==0){
   ck(s.getExperience(5)-prev==4.5,"prayer XP");prayers++;
  }else{
   ck(s.getExperience(5)==prev,"bone retained after payout");
   if(prayerFailure++==0)System.out.println("BURIAL_DEFERRED "+won);move(526,1);held++;
  }
  ck(prayers+held==bones&&s.getExperience(5)==4.5*prayers,"bone reconciliation");
 }
 void single()throws Exception{
  p.getWalkingQueue().reset();p.setLocation(loc);GameWorld.setTicks(GameWorld.getTicks()+12);
  ck(p.isActive()&&s.getLifepoints()>0&&manager.getTraps().isEmpty()&&!p.getLocks().isInteractionLocked(),"invalid state "+tried);
  TrapNode prey=null;
  for(TrapNode t:kind.getNodes()){
   int id=t.getNpcIds()[0];
   if(id!=5073&&id!=5076&&id!=5072)continue;
   if(s.getStaticLevel(21)>=99&&id!=5073)continue;
   if(t.getLevel()<=s.getStaticLevel(21)&&t.getLevel()<=s.getLevel(21)&&(prey==null||t.getExperience()>prey.getExperience()))prey=t;
  }
  ck(prey!=null&&bag.getAmount(10006)==1&&kind.getSettings().hasItems(p),"snare unavailable "+tried);
  Item tool=bag.get(bag.getSlot(new Item(10006)));
  TrapCreatePulse make=new TrapCreatePulse(p,tool,kind);
  ck(make.checkRequirements(),"trap requirements "+tried);
  make.start();ck(bag.getAmount(10006)==0,"no debit");
  boolean complete=false;for(int i=0;i<32&&!complete;i++){GameWorld.setTicks(GameWorld.getTicks()+1);complete=make.reward();}
  ck(complete&&manager.getTraps().size()==1,"no trap");
  TrapWrapper w=manager.getTraps().get(0);
  ck(w.getPlayer()==p&&manager.isOwner(w.getObject())&&w.getObject().getLocation().equals(loc),"unexpected identity");
  int npcId=prey.getNpcIds()[0];
  HunterNPC npc=new HunterNPC(npcId,loc,kind,prey);
  ck(prey.canCatch(w,npc)&&kind.getSettings().canCatch(w,npc),"level gate "+npcId);
  npc.updateLocation(loc);tried++;
  for(int i=0;i<5;i++)tick(false);
  boolean success=w.isCaught();
  ck(!w.isBusy()&&(success||w.isFailed()),"missing catch roll "+tried);
  ck(!success||w.getReward()==prey,"prey mismatch");
  TrapDismantlePulse collect=new TrapDismantlePulse(p,w.getObject(),w);
  ck(collect.checkRequirements(),"collect gate");
  collect.start();complete=false;
  for(int i=0;i<32&&!complete;i++){GameWorld.setTicks(GameWorld.getTicks()+1);complete=collect.reward();}
  ck(complete&&manager.getTraps().isEmpty()&&bag.getAmount(10006)==1,"snare return "+tried);
  if(success){
   won++;birds.merge(npcId,1,Integer::sum);tenthHunter+=Math.round(prey.getExperience()*10);
   if(won<4)System.out.println("CATCH "+tried+" "+npcId+" "+s.getExperience(21)+" "+bag.getAmount(526));
   ck(bag.getAmount(526)==1&&bag.getAmount(9978)==1,"missing native products "+npcId);
   int id=prey.getRewards()[0].getId();ck(bag.getAmount(id)==8,"feather quantity "+tried);
   move(id,8);move(9978,1);bones++;pray();
  }else ck(bag.getAmount(526)==0,"bone without catch");
  ck(Math.abs(s.getExperience(21)-tenthHunter/10.0)<0.05,"hunter XP "+won+" "+s.getExperience(21)+" expected "+(tenthHunter/10.0));
  if((tried&63)==0){Earn.notifications.clear();RegionManager.getRegionChunk(loc).resetFlags();p.reset();GameWorld.setPulser(new PulseRunner());}
 }
 // Keep the isolated kill ledger open while invoking its original synchronous
 // counter. Batch disk commits only. All NPC deaths must match persisted counts.
 public String run(int n,boolean aimPrayer)throws Exception{
  final String[] response={null};final Throwable[] fault={null};
  core.api.utils.PlayerStatsCounter.Companion.getDb().run(c->{
   try{
    ck(c.getAutoCommit(),"unexpected shared SQL");
    c.setAutoCommit(false);
    response[0]=runChunk(n,aimPrayer,c);
    c.commit();
    try(java.sql.Statement q=c.createStatement();java.sql.ResultSet rs=q.executeQuery("SELECT entity_id, kills FROM kills")){
     Map<Integer,Integer> nativeCounts=new TreeMap<>();
     while(rs.next())nativeCounts.put(rs.getInt(1),rs.getInt(2));
     ck(birds.equals(nativeCounts),"kill table "+nativeCounts+" rewards "+birds);
    }
   }catch(Throwable problem){fault[0]=problem;try{c.rollback();}catch(Exception ex){problem.addSuppressed(ex);}}
   finally{try{c.setAutoCommit(true);}catch(Exception ex){fault[0]=ex;}}
   return kotlin.Unit.INSTANCE;
  });
  if(fault[0]!=null)throw new IllegalStateException("kill audit",fault[0]);
  return response[0];
 }
 private String runChunk(int n,boolean aimPrayer,java.sql.Connection c)throws Exception{
  PulseRunner previous=GameWorld.getPulser();
  try{
   GameWorld.setPulser(new PulseRunner());
   for(int i=0;i<n&&millis()<990000;i++){
    if(s.getStaticLevel(21)>=99&&(!aimPrayer||s.getStaticLevel(5)>=99||prayerFailure>0))break;
    single();if((tried&1023)==0)c.commit();
   }
   for(var e:stock.entrySet())ck(bank.getAmount(e.getKey())==e.getValue(),"bank reconciliation");
   ck(bag.getAmount(10006)==1&&bank.getAmount(9978)==won,"tool and meat");
   return "{\"tried\":"+tried+",\"caught\":"+won+",\"nodes\":\""+birds+"\",\"hunterXP\":"+s.getExperience(21)+",\"bones\":"+bones+",\"buried\":"+prayers+",\"retained\":"+held+",\"prayerXP\":"+s.getExperience(5)+",\"banked\":\""+stock+"\",\"ms\":"+millis()+"}";
  }finally{GameWorld.setPulser(previous);}
 }
}