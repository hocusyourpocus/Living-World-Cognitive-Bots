import core.game.node.entity.player.Player;
import core.game.node.entity.skill.Skills;
import core.game.node.scenery.*;
import core.game.node.item.*;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.gather.woodcutting.*;
import content.global.skill.gather.mining.*;
import content.global.skill.firemaking.*;
import java.util.*;
public final class Grow {
 static void require(boolean b,String label){if(!b)throw new IllegalStateException(label);}
 static int[] logs={1511,1521,1519,1517,1515,1513},ores={436,440,453,447,449,451};
 static WoodcuttingNode[] trees=new WoodcuttingNode[6];
 static MiningNode[] veins=new MiningNode[6];
 static {
  for(int i=0;i<6;i++){
   for(WoodcuttingNode n:WoodcuttingNode.values())if(!n.isFarming()&&n.getReward()==logs[i]){trees[i]=n;System.out.println("TREE "+i+" "+n+" id "+n.getId()+" lvl "+n.getLevel()+" xp "+n.getExperience());break;}
   for(MiningNode n:MiningNode.values())if(n.getReward()==ores[i]){veins[i]=n;System.out.println("VEIN "+i+" "+n+" id "+n.getId()+" lvl "+n.getLevel()+" xp "+n.getExperience());break;}
   require(trees[i]!=null&&veins[i]!=null,"resource "+i);
  }
 }
 static void deposit(Container bag,Container bank){
  for(Item item:bag.toArray())if(item!=null){
   int id=item.getId();if(id==1351||id==590||id==1265)continue;
   int quantity=bag.getAmount(id);if(quantity>0)Earn.move(bag,bank,id,quantity);
  }
 }
 static void clear(Player p,Location loc){
  Earn.notifications.clear();
  RegionManager.getRegionChunk(loc).resetFlags();
  p.getWalkingQueue().reset();
  for(GroundItem g:new ArrayList<>(GroundItemManager.getItems()))if(g.getLocation().equals(loc))GroundItemManager.destroy(g);
  GameWorld.setPulser(new PulseRunner());
 }
 static long now(){return System.nanoTime()/1000000;}
 public static String run(Player p,int maxCut,int maxMine){
  require(p.isActive(),"inactive");
  Container bag=p.getInventory(),bank=p.getBank(); Skills sk=p.getSkills();
  require(bag.getAmount(1351)==1&&bag.getAmount(1265)==1&&bag.getAmount(590)==1,"gear");
  Location tile=p.getLocation(), source=new Location(tile.getX()+1,tile.getY(),tile.getZ());
  require(RegionManager.getObject(tile)==null&&RegionManager.getObject(source)==null,"tiles occupied at "+tile+" "+source);
  long t0=now(),t1,t2;
  int[] cut=new int[6],lit=new int[6],dug=new int[6];
  int n=0,m=0,fire=0; long wcTries=0,fireTries=0,mineTries=0;
  PulseRunner original=GameWorld.getPulser();
  try {
   GameWorld.setPulser(new PulseRunner());
   int tier=0;
   while(n<maxCut&&(sk.getStaticLevel(8)<99||sk.getStaticLevel(11)<99)){
    while(tier<5&&sk.getStaticLevel(8)>=trees[tier+1].getLevel()&&sk.getStaticLevel(11)>=Log.forId(logs[tier+1]).getLevel())tier++;
    WoodcuttingNode tr=trees[tier];int id=logs[tier];
    require(bag.getAmount(id)==0,"old log");
    Scenery tree=new Scenery(tr.getId(),source);
    WoodcuttingSkillPulse pulse=new WoodcuttingSkillPulse(p,tree);
    pulse.start(); require(pulse.checkRequirements(),"chop requirements");
    double x=sk.getExperience(8);int k=0;
    do{
     wcTries++;if(++k>65536)throw new IllegalStateException("chop stalled "+tr+" "+sk.getStaticLevel(8));
     if(pulse.reward())break;
    }while(sk.getExperience(8)==x);
    require(sk.getExperience(8)>x&&bag.getAmount(id)==1,"chop XP or log");
    n++;cut[tier]++;
    if(sk.getStaticLevel(11)<99){
     x=sk.getExperience(11);Item log=bag.getItem(new Item(id,1));
     require(log!=null&&log.getAmount()==1,"no real log");
     FireMakingPulse burn=new FireMakingPulse(p,log,null);
     require(burn.checkRequirements(),"burn requirements");
     require(bag.getAmount(id)==0,"unconsumed log");
     boolean done=false;
     for(k=0;k<512;k++){fireTries++;if(burn.reward()){done=true;break;}}
     require(done&&sk.getExperience(11)>x,"burn XP stalled");
     Scenery blaze=RegionManager.getObject(tile);
     require(blaze!=null&&blaze.getId()==Log.forId(id).getFireId(),"missing fire");
     require(SceneryBuilder.remove(blaze),"expire fire");
     p.getWalkingQueue().reset();GameWorld.setTicks(GameWorld.getTicks()+10);
     fire++;lit[tier]++;
    }else{Earn.move(bag,bank,id,1);}
    if((n&63)==0)clear(p,tile);
    if((n%20000)==0&&p.getUsername().endsWith("1000"))System.out.println("CUT "+n+" lvls "+sk.getStaticLevel(8)+"/"+sk.getStaticLevel(11)+" attempts "+wcTries+" elapsed "+(now()-t0));
   }
   clear(p,tile);t1=now();tier=0;
   for(int i=0;i<6;i++)require(cut[i]==lit[i]+bank.getAmount(logs[i]),"log totals");
   while(m<maxMine&&sk.getStaticLevel(14)<99){
    while(tier<5&&sk.getStaticLevel(14)>=veins[tier+1].getLevel())tier++;
    MiningNode rock=veins[tier];int id=ores[tier];
    Scenery resource=new Scenery(rock.getId(),source);
    MiningSkillPulse pulse=new MiningSkillPulse(p,resource);
    pulse.start();require(pulse.checkRequirements(),"mining requirements");
    double x=sk.getExperience(14);int k=0,old=bag.getAmount(id);
    do{
     mineTries++;if(++k>65536)throw new IllegalStateException("mine stalled "+rock+" "+sk.getStaticLevel(14));
     if(pulse.reward())break;
    }while(sk.getExperience(14)==x);
    require(sk.getExperience(14)>x&&bag.getAmount(id)==old+1,"mining XP or ore");
    m++;dug[tier]++;
    if(bag.freeSlots()<3)deposit(bag,bank);
    if((m&127)==0)clear(p,tile);
    if(m%30000==0&&p.getUsername().endsWith("1000"))System.out.println("ORE "+m+" lvl "+sk.getStaticLevel(14)+" attempts "+mineTries+" elapsed "+(now()-t1));
   }
   deposit(bag,bank);clear(p,tile); t2=now();
   for(int i=0;i<6;i++)require(dug[i]==bank.getAmount(ores[i]),"ore totals");
  } finally {GameWorld.setPulser(original);}
  return "{\"cut\":"+Arrays.toString(cut)+",\"lit\":"+Arrays.toString(lit)+",\"dug\":"+Arrays.toString(dug)+",\"attempts\":["+wcTries+","+fireTries+","+mineTries+"],\"timing\":["+(t1-t0)+","+(t2-t1)+"]}";
 }
}
