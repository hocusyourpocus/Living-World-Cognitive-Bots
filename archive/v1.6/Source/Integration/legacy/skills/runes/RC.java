import core.game.node.entity.player.Player;
import core.game.node.entity.skill.Skills;
import core.game.node.scenery.*;
import core.game.node.item.*;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.gather.mining.*;
import content.global.skill.runecrafting.*;
public class RC {
 static void ck(boolean a,String msg){if(!a)throw new IllegalStateException(msg);}
 static long ms(){return System.nanoTime()/1000000;}
 public static String test(Player p,int max){
  Container bag=p.getInventory(),bank=p.getBank();Skills s=p.getSkills();
  ck(bag.getAmount(1265)==1&&bag.getAmount(1438)==1,"tools");int n=0,ess=0,pure=0,total=0,tries=0;long start=ms();
  MiningNode node=MiningNode.RUNE_ESSENCE;
  Scenery rock=new Scenery(node.getId(),new Location(3175,3453,0));
  PulseRunner orig=GameWorld.getPulser();GameWorld.setPulser(new PulseRunner());
  try{
   while(n<max&&s.getStaticLevel(20)<99){
    int count=0;
    while(bag.freeSlots()>1&&count<24){
     int free=bag.freeSlots();double old=s.getExperience(14);
     MiningSkillPulse pulse=new MiningSkillPulse(p,rock);pulse.start();ck(pulse.checkRequirements(),"mine requirements "+node+" "+node.getId());
     for(int i=0;i<2048&&bag.freeSlots()==free;i++){tries++;if(pulse.reward())break;}
     ck(bag.freeSlots()==free-1&&s.getExperience(14)>old,"mine did not reward");
     count++;
    }
    int first=bag.getAmount(1436),second=bag.getAmount(7936);ess+=first;pure+=second;
    ck(first+second==count,"unexpected mining reward "+count+" "+first+" "+second);
    double xp=s.getExperience(20);
    for(int id:new int[]{1436,7936})if(bag.getAmount(id)>0){
     RuneCraftPulse rc=new RuneCraftPulse(p,bag.getItem(new Item(id,1)),Altar.AIR,false,null);
     ck(rc.checkRequirements(),"altar requirements");rc.start();
     boolean done=false;for(int i=0;i<150;i++)if(rc.reward()){done=true;break;}
     ck(done,"unfinished");
    }
    int amt=bag.getAmount(556);
    ck(amt>=count&&bag.getAmount(1436)+bag.getAmount(7936)==0&&s.getExperience(20)>xp,"craft failed "+amt+" "+count+" "+s.getExperience(20));
    total+=amt;Earn.move(bag,bank,556,amt);n++;
    if(n%16==0){GameWorld.setPulser(new PulseRunner());Earn.notifications.clear();}
    if(n%20000==0)System.out.println("ACC "+p.getUsername()+" "+n+" "+s.getStaticLevel(20)+" "+(ms()-start));
   }
   ck(bank.getAmount(556)==total,"deposit");
  }finally{GameWorld.setPulser(orig);}
  return "{\"runs\":"+n+",\"normal\":"+ess+",\"pure\":"+pure+",\"air\":"+total+",\"mineTries\":"+tries+",\"ms\":"+(ms()-start)+"}";
 }
}