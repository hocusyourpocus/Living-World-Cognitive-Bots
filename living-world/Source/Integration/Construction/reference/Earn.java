import core.game.node.entity.player.Player;
import core.game.node.entity.npc.NPC;
import core.game.node.scenery.Scenery;
import core.game.node.item.Item;
import core.game.container.Container;
import core.game.world.map.Location;
import content.global.skill.gather.fishing.FishingPulse;
import content.global.skill.fishing.FishingOption;
import content.global.skill.cooking.StandardCookingPulse;
import core.game.node.entity.skill.Skills;
import java.util.*;
public final class Earn {
 static void need(boolean ok,String label){if(!ok)throw new IllegalStateException(label);}
 static final NPC[] spots = {new NPC(316,new Location(3239,3150,0)),new NPC(312,new Location(3239,3150,0)),new NPC(313,new Location(3239,3150,0))};
 static final FishingOption[] options={FishingOption.SMALL_NET,FishingOption.LOBSTER_CAGE,FishingOption.SHARK_HARPOON};
 static final Scenery range=new Scenery(2728,new Location(3240,3150,0));
 static final List<?> notifications;
 static {
  try{notifications=(List<?>)core.net.packet.PacketWriteQueue.class.getMethod("access$getPacketsToWrite$cp").invoke(null);}catch(Exception e){throw new RuntimeException(e);}
 }
 public static void move(Container from,Container to,int id,int amount){
   Item it=new Item(id,amount);int a=from.getAmount(id),b=to.getAmount(id);
   need(a>=amount&&to.hasSpaceFor(it)&&from.remove(it,false)&&to.add(it,false)&&from.getAmount(id)==a-amount&&to.getAmount(id)==b+amount,"bank move "+id);
 }
 static final int[] raw={317,321,377,383}, food={315,319,379,385}, burnt={7954,323,381,387};
 public static String fish(Player p,int cap,int reserve){
   long start=System.nanoTime();int caught=0,cooked=0,lost=0,tries=0;Container bag=p.getInventory(),bank=p.getBank();Skills s=p.getSkills();
   int[] counts=new int[8],initial=new int[8];for(int i=0;i<4;i++){initial[i]=bank.getAmount(food[i]);initial[i+4]=bank.getAmount(burnt[i]);}
   need(p.isActive(),"actor");
   need(bag.getAmount(303)==1 && bag.getAmount(301)==1 && bag.getAmount(311)==1,"gear");
   for(int i:raw)need(bag.getAmount(i)==0,"leftover fish");
   int kept=0;
   while(caught<cap&&(s.getStaticLevel(10)<99||s.getStaticLevel(7)<99||kept<reserve)){
    int fLv=s.getStaticLevel(10),cLv=s.getStaticLevel(7),tier=fLv>=76&&cLv>=80?2:fLv>=40&&cLv>=40?1:0;
    FishingPulse f=new FishingPulse(p,spots[tier],options[tier]);
    need(f.checkRequirements(),"fish requirements");f.start();
    int free=bag.freeSlots();double fx=s.getExperience(10);
    for(int i=0;i<4096&&bag.freeSlots()==free;i++){tries++;if(f.reward())break;}
    need(bag.freeSlots()==free-1&&s.getExperience(10)>fx,"no catch");
    caught++;
    int j=tier==2?3:tier==1?2:bag.getAmount(317)>0?0:1;
    need(bag.getAmount(raw[j])>0,"wrong fish");
    if(tier==2&&kept<reserve){kept++;continue;}
    StandardCookingPulse c=new StandardCookingPulse(p,range,raw[j],food[j],1);
    need(c.checkRequirements(),"cook requirements");c.start();
    boolean done=false;for(int t=0;t<20;t++)if(c.pulse()){c.stop();done=true;break;}
    need(done&&bag.getAmount(raw[j])==(j==3?kept:0),"unresolved cooking");
    if(bag.getAmount(food[j])==1){move(bag,bank,food[j],1);counts[j]++;cooked++;}
    else {move(bag,bank,burnt[j],1);counts[j+4]++;lost++;}
    if((caught&127)==0)notifications.clear();
   }
   need(caught==cooked+lost+kept,"balance");
   for(int i=0;i<4;i++){need(initial[i]+counts[i]==bank.getAmount(food[i])&&initial[i+4]+counts[i+4]==bank.getAmount(burnt[i]),"bank total");}
   notifications.clear();
   return "{\"caught\":"+caught+",\"cooked\":"+cooked+",\"burnt\":"+lost+",\"kept\":"+kept+",\"tries\":"+tries+",\"ms\":"+((System.nanoTime()-start)/1000000)+"}";
 }
}