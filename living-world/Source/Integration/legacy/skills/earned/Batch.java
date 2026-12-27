import core.game.node.entity.player.Player;
import core.game.container.Container;
import content.global.skill.gather.fishing.FishingPulse;
import content.global.skill.cooking.StandardCookingPulse;
import core.game.node.entity.skill.Skills;
public final class Batch {
 static void need(boolean ok,String why){if(!ok)throw new IllegalStateException(why);}
 public static String fish(Player p,int cap,int reserve){
  long start=System.nanoTime();int caught=0,cooked=0,lost=0,tries=0,kept=0;
  Container bag=p.getInventory(),bank=p.getBank();Skills s=p.getSkills();
  int[] raw=Earn.raw,food=Earn.food,burnt=Earn.burnt,counts=new int[8],initial=new int[8];
  for(int i=0;i<4;i++){initial[i]=bank.getAmount(food[i]);initial[i+4]=bank.getAmount(burnt[i]);}
  need(p.isActive()&&bag.getAmount(303)==1&&bag.getAmount(301)==1&&bag.getAmount(311)==1,"actor or gear");
  for(int i:raw)need(bag.getAmount(i)==0,"leftover fish");
  int loads=0;
  while(caught<cap&&(s.getStaticLevel(10)<99||s.getStaticLevel(7)<99||kept<reserve)){
   int fLv=s.getStaticLevel(10),cLv=s.getStaticLevel(7),tier=fLv>=76&&cLv>=80?2:fLv>=40&&cLv>=40?1:0;
   FishingPulse f=new FishingPulse(p,Earn.spots[tier],Earn.options[tier]);
   need(f.checkRequirements(),"fish requirements");f.start();
   int free=bag.freeSlots();double fx=s.getExperience(10);
   int desired=Math.min(cap-caught,free);
   for(int k=0;k<4096*desired&&free-bag.freeSlots()<desired;k++){tries++;if(f.reward())break;}
   int landed=free-bag.freeSlots();
   need(landed>0&&landed<=desired&&s.getExperience(10)>fx,"no catch");
   caught+=landed;
   if(tier==2&&kept<reserve)kept=Math.min(reserve,bag.getAmount(383));
   int balanced=0;
   for(int j=tier==2?3:tier==1?2:0;j<=(tier==2?3:tier==1?2:1);j++){
    int n=bag.getAmount(raw[j])-(j==3?kept:0);if(n<=0)continue;
    StandardCookingPulse c=new StandardCookingPulse(p,Earn.range,raw[j],food[j],n);
    need(c.checkRequirements(),"cook requirements");c.start();
    boolean done=false;for(int t=0;t<20*n+10;t++)if(c.pulse()){c.stop();done=true;break;}
    need(done&&bag.getAmount(raw[j])==(j==3?kept:0),"unresolved cooking");
    int good=bag.getAmount(food[j]),bad=bag.getAmount(burnt[j]);
    need(good+bad==n,"outcome count");
    if(good>0){Earn.move(bag,bank,food[j],good);counts[j]+=good;cooked+=good;}
    if(bad>0){Earn.move(bag,bank,burnt[j],bad);counts[j+4]+=bad;lost+=bad;}
    balanced+=good+bad;
   }
   need(caught==cooked+lost+kept,"balance");
   if((++loads&7)==0)Earn.notifications.clear();
  }
  for(int i=0;i<4;i++)need(initial[i]+counts[i]==bank.getAmount(food[i])&&initial[i+4]+counts[i+4]==bank.getAmount(burnt[i]),"bank total");
  Earn.notifications.clear();
  return "{\"caught\":"+caught+",\"cooked\":"+cooked+",\"burnt\":"+lost+",\"kept\":"+kept+",\"tries\":"+tries+",\"loads\":"+loads+",\"ms\":"+((System.nanoTime()-start)/1000000)+"}";
 }
}