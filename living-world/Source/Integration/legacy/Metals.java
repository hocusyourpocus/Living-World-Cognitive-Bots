import core.game.node.entity.player.Player;
import core.game.node.entity.skill.Skills;
import core.game.node.scenery.*;
import core.game.node.item.*;
import core.game.container.Container;
import core.game.world.*;
import core.game.world.map.*;
import content.global.skill.gather.mining.*;
import content.global.skill.smithing.smelting.*;
import content.global.skill.crafting.jewellery.*;
import content.global.skill.crafting.jewellery.JewelleryCrafting.JewelleryItem;
import content.global.skill.crafting.armour.*;
import content.global.skill.crafting.armour.LeatherCrafting.SoftLeather;
import java.util.*;
public class Metals {
 static void ck(boolean cond,String msg){if(!cond)throw new IllegalStateException(msg);}
 static MiningNode rock(int id){for(MiningNode m:MiningNode.values())if(m.getReward()==id)return m;throw new IllegalStateException("ore "+id);}
 static int tries,smelts,rings,gloves,bronze,gold,amulets;
 static double xpMine,xpForge,xpCraft;
 static final MiningNode copper=rock(436),tin=rock(438),rich=rock(444);
 public static boolean leather(Player p){
  SoftLeather g=SoftLeather.GLOVES; Container bag=p.getInventory();
  if(bag.getAmount(1741)<1||bag.getAmount(1733)<1||bag.getAmount(1734)<1)return false;
  int before=bag.getAmount(1741);
  SoftCraftPulse mk=new SoftCraftPulse(p,bag.getItem(new Item(1741)),g,1);
  mk.start();ck(mk.checkRequirements(),"leather requirements");
  for(int j=0;j<48;j++)if(mk.reward())break;
  int id=g.getProduct().getId();
  ck(bag.getAmount(1741)==before-1&&bag.getAmount(id)==1,"leather debit");
  Earn.move(bag,p.getBank(),id,1);gloves++;xpCraft+=g.getExperience();
  return true;
 }
 static void mine(Player p,MiningNode m,Location at){
  Container bag=p.getInventory();
  MiningSkillPulse pl=new MiningSkillPulse(p,new Scenery(m.getId(),at));
  pl.start();if(!pl.checkRequirements()) throw new IllegalStateException("mine requirements "+m+" lvl "+p.getSkills().getStaticLevel(14)+" slots "+bag.freeSlots()+" bars "+smelts);
  for(int i=0;i<8192&&bag.getAmount(m.getReward())==0;i++){tries++;if(pl.reward())break;}
  ck(bag.getAmount(m.getReward())==1,"mining");
  xpMine+=m.getExperience();
 }
 public static String run(Player p,int cap){
  long start=System.nanoTime();
  Skills sk=p.getSkills(); Container bag=p.getInventory(),bank=p.getBank();
  Location loc=p.getLocation(),at=new Location(loc.getX()+1,loc.getY(),loc.getZ());
  ck(sk.getExperience(13)==0&&sk.getExperience(14)==0&&bag.getAmount(1265)==1,"mine and forge start");
  ck(Math.abs(sk.getExperience(12)-xpCraft)<0.01,"craft start");
  PulseRunner original=GameWorld.getPulser();
  try{
   GameWorld.setPulser(new PulseRunner());
   boolean canCraft=bag.getAmount(1592)>0&&sk.getStaticLevel(12)>=JewelleryItem.GOLD_RING.getLevel();
   while((sk.getStaticLevel(13)<99||(canCraft&&sk.getStaticLevel(12)<99))&&smelts<cap){
    boolean high=sk.getStaticLevel(13)>=Bar.GOLD.getLevel()&&sk.getStaticLevel(14)>=rich.getLevel();
    Bar b=high?Bar.GOLD:Bar.BRONZE;
    if(high){mine(p,rich,at);gold++;}else{mine(p,copper,at);mine(p,tin,at);bronze++;}
    SmeltingPulse forge=new SmeltingPulse(p,bag.getItem(new Item(high?444:436)),b,1);
    forge.start();ck(forge.checkRequirements(),"smelt requirements");
    for(int j=0;j<64;j++)if(forge.reward())break;
    int id=b.getProduct().getId();
    ck(bag.getAmount(436)+bag.getAmount(438)+bag.getAmount(444)==0&&bag.getAmount(id)==1,"one bar");
    xpForge+=b.getExperience();smelts++;
    if(canCraft&&high&&sk.getStaticLevel(12)<99){
     boolean advanced=bag.getAmount(1595)>0&&sk.getStaticLevel(12)>=JewelleryItem.GOLD_AMULET.getLevel();
     JewelleryItem k=advanced?JewelleryItem.GOLD_AMULET:JewelleryItem.GOLD_RING;
     JewelleryPulse make=new JewelleryPulse(p,bag.getItem(new Item(id)),k,1);
     make.start();ck(make.checkRequirements(),"craft requirements "+k);
     for(int j=0;j<64;j++)if(make.reward())break;
     ck(bag.getAmount(id)==0&&bag.getAmount(k.getSendItem())==1,"craft debit "+k);
     xpCraft+=k.getExperience();id=k.getSendItem();if(advanced)amulets++;else rings++;
    }
    Earn.move(bag,bank,id,1);
    if(bag.freeSlots()<6)for(Item it:bag.toArray())if(it!=null){
     int gem=it.getId();if(gem==1265||gem==1592||gem==1595)continue;
     int n=bag.getAmount(gem);if(n>0) Earn.move(bag,bank,gem,n);
    }
    if((smelts&255)==0){
     Earn.notifications.clear();RegionManager.getRegionChunk(loc).resetFlags();p.getWalkingQueue().reset();GameWorld.setPulser(new PulseRunner());
     ck(Math.abs(sk.getExperience(13)-xpForge)<0.5&&Math.abs(sk.getExperience(14)-xpMine)<0.5&&Math.abs(sk.getExperience(12)-xpCraft)<0.5,"XP account "+smelts);
    }
    if(smelts%100000==0)System.out.println("METAL "+smelts+" "+sk.getStaticLevel(13)+" "+sk.getStaticLevel(12)+" "+((System.nanoTime()-start)/1000000));
   }
   ck(bank.getAmount(Bar.GOLD.getProduct().getId())==gold-rings-amulets&&bank.getAmount(Bar.BRONZE.getProduct().getId())==bronze,"bank reconciliation");
   ck(bank.getAmount(JewelleryItem.GOLD_RING.getSendItem())==rings&&bank.getAmount(JewelleryItem.GOLD_AMULET.getSendItem())==amulets,"crafted products");
  }finally{GameWorld.setPulser(original);}
  return "{\"bronze\":"+bronze+",\"gold\":"+gold+",\"miningAttempts\":"+tries+",\"bars\":"+smelts+",\"rings\":"+rings+",\"amulets\":"+amulets+",\"gloves\":"+gloves+",\"xpForge\":"+xpForge+",\"xpMine\":"+xpMine+",\"xpCraft\":"+xpCraft+",\"elapsedMs\":"+((System.nanoTime()-start)/1000000)+"}";
 }
}