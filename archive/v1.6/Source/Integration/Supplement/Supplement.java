import core.game.node.entity.player.Player;
import core.game.node.entity.npc.NPC;
import core.game.node.entity.skill.Skills;
import core.game.node.scenery.Scenery;
import core.game.node.item.Item;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.thieving.*;
import content.global.skill.agility.*;
import java.lang.reflect.*;
import java.util.*;
public final class Supplement {
 static void ck(boolean yes,String why){if(!yes)throw new IllegalStateException(why);}
 static void tick(Player p,boolean pulse){
  GameWorld.setTicks(GameWorld.getTicks()+1);GameWorld.getPulser().updateAll();if(pulse){p.tick();p.reset();}
 }
 static void log(String key,int count,int level,double xp,long since){
  System.out.println(key+" "+count+" "+level+" "+xp+" "+((System.nanoTime()-since)/1000000));
 }
 static void bank(Player p,Map<Integer,Integer> sums){
  Container c=p.getInventory();
  for(Item it:c.toArray())if(it!=null){
   int id=it.getId(),qty=c.getAmount(id);
   if(qty>0){Earn.move(c,p.getBank(),id,qty);sums.merge(id,qty,Integer::sum);}
  }
 }
 static int count(Container c){
  int n=0;for(Item it:c.toArray())if(it!=null)n+=it.getAmount();return n;
 }
 public static String thief(Player p)throws Exception{
  long since=System.nanoTime();Skills s=p.getSkills();Container bag=p.getInventory();
  ck(s.getStaticLevel(17)==1&&s.getExperience(17)==0&&count(bag)==0&&count(p.getBank())==0,"thief start");
  Class<?> listener=Class.forName("content.global.skill.thieving.ThievingListeners$defineListeners$1");
  Field f=listener.getDeclaredField("INSTANCE");f.setAccessible(true);Object owner=f.get(null);
  Method pick=listener.getDeclaredMethod("invoke",Player.class,core.game.node.Node.class);pick.setAccessible(true);
  Pickpockets men=Pickpockets.MAN;
  NPC target=new NPC(men.getIds()[0],p.getLocation().transform(1,0,0));
  PulseRunner old=GameWorld.getPulser();
  int attempts=0,hits=0,tries=0,successes=0,output=0;
  double xp=0;
  Map<String,Integer> stalls=new TreeMap<>();Map<Integer,Integer> deposited=new TreeMap<>();
  try{
   GameWorld.setPulser(new PulseRunner());
   while(s.getStaticLevel(17)<2&&attempts<150){
    for(int wait=0;s.getLifepoints()<=2&&wait<2000;wait++)tick(p,true);
    ck(s.getLifepoints()>=2&&p.isActive()&&!p.getLocks().isInteractionLocked(),"unsafe "+attempts+" hp "+s.getLifepoints());
    double prev=s.getExperience(17);pick.invoke(owner,p,target);attempts++;
    if(s.getExperience(17)>prev){xp+=men.getExperience();hits++;}
    for(int i=0;i<21;i++)tick(p,true);
    ck(Math.abs(xp-s.getExperience(17))<0.015,"pickpocket XP");
   }
   ck(s.getStaticLevel(17)>=2&&p.isActive()&&s.getLifepoints()>0,"unlock stalls");
   log("MEN",attempts,s.getStaticLevel(17),xp,since);bank(p,deposited);
   Stall[] legal={Stall.VEGETABLE_STALL,Stall.BAKER_STALL,Stall.SILK_STALL,Stall.FUR_STALL,Stall.SILVER_STALL,Stall.SPICE_STALL,Stall.GEM_STALL};
   Stall previous=null;Location source=p.getLocation().transform(0,1,0);
   ck(RegionManager.getObject(source)==null,"fixture tile occupied");
   while(s.getStaticLevel(17)<99&&tries<300000){
    Stall def=null;
    for(Stall o:legal)if(s.getStaticLevel(17)>=o.getLevel()&&s.getLevel(17)>=o.getLevel())def=o;
    ck(def!=null&&p.isActive()&&s.getLifepoints()>0,"stall threshold");
    if(previous!=def||tries%25000==0){log("STALL "+def,tries,s.getStaticLevel(17),xp,since);previous=def;}
    if(bag.freeSlots()<6)bank(p,deposited);
    Scenery full=new Scenery(def.getFullIDs().get(0),source);
    StallThiefPulse action=new StallThiefPulse(p,full,def);
    ck(!p.getLocks().isInteractionLocked(),"stall timing");action.start();ck(action.checkRequirements(),"stall gate "+def);
    double before=s.getExperience(17);int n=count(bag);tries++;
    boolean done=false;
    for(int i=0;i<4&&!done;i++){GameWorld.setTicks(GameWorld.getTicks()+1);done=action.reward();}
    ck(done,"stall completion");
    if(s.getExperience(17)>before){
     xp+=def.getExperience();successes++;stalls.merge(def.name(),1,Integer::sum);
     ck(count(bag)>n,"no item from "+def);output+=count(bag)-n;
    }else ck(count(bag)==n,"unsettled loot");
    ck(Math.abs(xp-s.getExperience(17))<0.015,"stall XP");
    GameWorld.setTicks(GameWorld.getTicks()+Math.max(4,def.getDelay()+1));
    if((tries&127)==0){Earn.notifications.clear();RegionManager.getRegionChunk(p.getLocation()).resetFlags();p.reset();GameWorld.setPulser(new PulseRunner());}
   }
   bank(p,deposited);
   for(var e:deposited.entrySet())ck(p.getBank().getAmount(e.getKey())==e.getValue(),"bank amount "+e.getKey());
   log("THIEF_END",tries,s.getStaticLevel(17),xp,since);
   return "{\"attempts\":"+attempts+",\"successfulPickpockets\":"+hits+",\"stallAttempts\":"+tries+",\"successfulStalls\":"+successes+",\"stalls\":\""+stalls+"\",\"products\":"+output+",\"deposits\":\""+deposited+"\",\"earnedXP\":"+xp+"}";
  }finally{GameWorld.setPulser(old);}
 }
 public static String course(Player p)throws Exception{
  long since=System.nanoTime();Skills s=p.getSkills();
  ck(s.getStaticLevel(16)==1&&s.getExperience(16)==0,"agility start");
  GnomeStrongholdCourse course=new GnomeStrongholdCourse();
  int[][] steps={{2295,2474,3436,0,2474,3435},{2285,2473,3427,0,2473,3426},{35970,2473,3423,1,2473,3422},
   {2312,2477,3420,2,2478,3420},{2314,2485,3420,2,2486,3420},{2286,2485,3425,0,2485,3426},{154,2484,3431,0,2484,3432}};
  double[] expected={7.5,7.5,5,7.5,5,7.5,46.5};
  Scenery[] nodes=new Scenery[7];Location[] entry=new Location[7];
  for(int k=0;k<7;k++){
   int[] q=steps[k];entry[k]=new Location(q[1],q[2],q[3]);nodes[k]=new Scenery(q[0],new Location(q[4],q[5],q[3]));
  }
  PulseRunner old=GameWorld.getPulser();int laps=0,actions=0,ticks=0;double xp=0;
  try{
   GameWorld.setPulser(new PulseRunner());
   while(s.getStaticLevel(16)<99&&laps<167500){
    for(int k=0;k<7;k++){
     ck(p.isActive()&&s.getLifepoints()>0,"actor inactive");p.getWalkingQueue().reset();
     p.setLocation(entry[k]);GameWorld.setTicks(GameWorld.getTicks()+20);
     double before=s.getExperience(16);
     ck(course.handle(p,nodes[k],"use"),"obstacle "+k);
     int n=0;
     while(s.getExperience(16)==before&&n<64){tick(p,k==6);n++;ticks++;}
     double gained=s.getExperience(16)-before;
     if(laps==0)System.out.println("OBSTACLE "+k+" "+n+" "+gained+" "+p.getLocation());
     ck(gained==expected[k],"course XP k="+k+" lap="+laps+" gained="+gained);
     actions++;xp+=expected[k];ck(Math.abs(s.getExperience(16)-xp)<0.015,"agility XP");
    }
    laps++;
    if((laps&63)==0){Earn.notifications.clear();p.reset();GameWorld.setPulser(new PulseRunner());}
    if(laps%20000==0)log("LAPS",laps,s.getStaticLevel(16),xp,since);
   }
   log("AGILITY_END",laps,s.getStaticLevel(16),xp,since);
   return "{\"actions\":"+actions+",\"laps\":"+laps+",\"ticks\":"+ticks+",\"earnedXP\":"+xp+"}";
  }finally{GameWorld.setPulser(old);}
 }
}
