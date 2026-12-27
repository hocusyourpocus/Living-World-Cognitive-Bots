import core.game.node.entity.player.Player;
import core.game.node.entity.skill.Skills;
import core.game.node.scenery.*;
import core.game.node.item.*;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.gather.woodcutting.*;
import content.global.skill.fletching.log.*;
import java.util.*;
public class Fletching {
 static void ck(boolean cond,String msg){if(!cond)throw new IllegalStateException(msg);}
 static final int[] logs={1511,1521,1519,1517,1515,1513};
 static final WoodcuttingNode[] trees=new WoodcuttingNode[6];
 static {for(int i=0;i<6;i++){for(WoodcuttingNode t:WoodcuttingNode.values())if(!t.isFarming()&&t.getReward()==logs[i]){trees[i]=t;break;}ck(trees[i]!=null,"tree "+i);}}
 static final LogCraftInfo[] options=LogCraftInfo.values();
 static int tier(int id){for(int i=0;i<logs.length;i++)if(id==logs[i])return i;return -1;}
 public static String run(Player p,int total){
  long start=System.nanoTime();
  Container bag=p.getInventory(),bank=p.getBank();Skills sk=p.getSkills();
  ck(bag.getAmount(1351)==1&&bag.getAmount(946)==1,"starter axe and knife");
  ck(sk.getExperience(9)==0&&sk.getExperience(8)==0,"pretrained");
  Location tile=p.getLocation(),source=new Location(tile.getX()+1,tile.getY(),tile.getZ());
  ck(RegionManager.getObject(source)==null,"tile occupied");
  int count=0,attempts=0,actions=0;
  double earnF=0,earnWC=0;
  Map<Integer,Integer> products=new TreeMap<>(),recipes=new TreeMap<>();
  PulseRunner original=GameWorld.getPulser();
  try{
   GameWorld.setPulser(new PulseRunner());
   LogCraftInfo prev=null;
   while(sk.getStaticLevel(9)<99&&count<total){
    LogCraftInfo choice=null;
    for(LogCraftInfo o:options){
     int tier=tier(o.getLogItemId());
     if(tier<0||trees[tier].getLevel()>sk.getStaticLevel(8)||o.getLevel()>sk.getStaticLevel(9))continue;
     if(choice==null||choice.getExperience()<o.getExperience())choice=o;
    }
    ck(choice!=null,"no craftable recipe");
    if(prev!=choice||count%25000==0)System.out.println("STEP "+count+" "+choice+" "+sk.getStaticLevel(8)+" "+sk.getStaticLevel(9)+" "+((System.nanoTime()-start)/1000000));
    prev=choice;
    int id=choice.getLogItemId(),made=choice.getFinishedItemId();
    WoodcuttingNode tree=trees[tier(id)];
    ck(bag.getAmount(id)==0&&bag.getAmount(made)==0,"unclaimed supplies");
    WoodcuttingSkillPulse chop=new WoodcuttingSkillPulse(p,new Scenery(tree.getId(),source));
    chop.start();ck(chop.checkRequirements(),"woodcutting check");
    double old=sk.getExperience(8);
    for(int j=0;j<65536&&bag.getAmount(id)==0;j++){attempts++;if(chop.reward())break;}
    ck(sk.getExperience(8)>old&&bag.getAmount(id)==1,"woodcutting reward");
    earnWC+=tree.getExperience();
    old=sk.getExperience(9);
    new CraftItemWithLogScript(p,choice,1).invoke();
    for(int j=0;j<32&&bag.getAmount(made)==0;j++){
     GameWorld.setTicks(GameWorld.getTicks()+1);GameWorld.getPulser().updateAll();
     p.tick();p.reset();actions++;
    }
    int quantity=bag.getAmount(made);
    if(quantity<=0||bag.getAmount(id)>0||sk.getExperience(9)<=old)throw new IllegalStateException("Fletching failed on "+choice+" action "+count+" before "+old+" after "+sk.getExperience(9)+" bag "+bag.getAmount(id)+" -> "+quantity);
    earnF+=choice.getExperience();
    ck(Math.abs(sk.getExperience(9)-earnF)<0.5&&Math.abs(sk.getExperience(8)-earnWC)<0.5,"balanced XP");
    Earn.move(bag,bank,made,quantity);
    products.merge(made,quantity,Integer::sum);recipes.merge(made,1,Integer::sum);
    count++;
    if((count&127)==0){Earn.notifications.clear();RegionManager.getRegionChunk(tile).resetFlags();p.getWalkingQueue().reset();GameWorld.setPulser(new PulseRunner());}
   }
   for(var entry:products.entrySet())ck(bank.getAmount(entry.getKey())==entry.getValue(),"product reconciliation");
   ck(bag.getAmount(1351)==1&&bag.getAmount(946)==1,"lost tool");
  }finally{GameWorld.setPulser(original);}
  return "{\"logs\":"+count+",\"woodcuttingAttempts\":"+attempts+",\"fletchingTicks\":"+actions+",\"earnedWC\":"+earnWC+",\"earnedF\":"+earnF+",\"recipes\":\""+recipes+"\",\"products\":\""+products+"\",\"elapsedMs\":"+((System.nanoTime()-start)/1000000)+"}";
 }
}