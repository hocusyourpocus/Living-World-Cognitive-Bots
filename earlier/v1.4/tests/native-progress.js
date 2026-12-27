/* Only loaded by native.js in its isolated JVM. Positions, input gear,
 * target tier, banking and timing are fixtures. XP and products are native. */
(function(){
 var v=actor('skilltrip'),p=v.b,bag=p.getInventory(),sk=p.getSkills(),bank=p.getBank();
 // This detached JVM has no client or packet writer. Discard only fixture
 // notifications after validating each batch, keeping the test heap bounded.
 var messages=J('core.net.packet.PacketWriteQueue')['access$getPacketsToWrite$cp']();
 var drained=0;
 function drain(){drained+=messages.size();messages.clear()}
 drain();
 var sites=[spot,new NPC(312,spot.getLocation()),new NPC(313,spot.getLocation())],caught=0,success=0,failed=0,tries=0;
 var counts={},seen={};
 function level(s){return sk.getStaticLevel(s)}
 assert(level(10)===1&&level(7)===1,'fresh skills');
 [303,301,311].forEach(function(id){assert(bag.add(new Item(id),false),'equip')});
 while((level(10)<99||level(7)<99)&&caught<250000){
  var tier=level(10)>=76&&level(7)>=80?2:level(10)>=40&&level(7)>=40?1:0;
  var f=new FP(p,sites[tier],[FO.SMALL_NET,FO.LOBSTER_CAGE,FO.SHARK_HARPOON][tier]);
  assert(f.checkRequirements(),'fishing check');f.start();
  var prior=sk.getExperience(10),before=bag.freeSlots();
  for(var i=0;i<4096&&bag.freeSlots()===before;i++){tries++;if(f.reward())break}
  assert(bag.freeSlots()===before-1&&sk.getExperience(10)>prior,'fish '+i+' at '+caught);caught++;
  var row=LW14Outing.best(lw14FishStock(v,level(7)).bag,level(7));
  assert(row,'usable catch');seen[row[0]]=(seen[row[0]]||0)+1;
  assert(lw14Cook(v,row,{node:range}),'start cooking');
  var c=pending;pending=null;
  finishCooking14(c);
  var outcome=lw14Result(v,v.pending12);v.pending12=null;
  assert(outcome==='cooked'||outcome==='burnt','bad result at '+caught);
  var item=outcome==='cooked'?row[1]:row[4];
  if(outcome==='cooked')success++;else failed++;
  counts[item]=(counts[item]||0)+1;
  assert(lw14Move(bag,bank,item,1),'deposit '+item+' at '+caught);
  if(caught%128===0)drain();
 }
 assert(level(10)===99&&level(7)===99&&success+failed===caught,'levels');
 Object.keys(counts).forEach(function(id){assert(bank.getAmount(+id)===counts[id],'bank total '+id)});
 drain();assert(drained>0&&messages.isEmpty(),'detached queue');
 print('PASS native Fishing and Cooking 1-99 | catches '+caught+' | cooked '+success+' | burnt '+failed+' | Fishing XP '+sk.getExperience(10)+' | Cooking XP '+sk.getExperience(7)+' | rewards tried '+tries+' | test messages discarded '+drained+' | raw '+JSON.stringify(seen));
 // Exercise every recipe separately on the same level-99 character.
 LW14Outing.recipes.forEach(function(r){
  assert(bag.add(new Item(r[0]),false),'recipe setup');
  assert(lw14Cook(v,r,{node:range}),'recipe start '+r[0]);
  var pulse=pending;pending=null;
  finishCooking14(pulse);
  var result=lw14Result(v,v.pending12);v.pending12=null;
  assert(result==='cooked'||result==='burnt','recipe outcome '+r[0]);
 });
 print('PASS native recipe actions | all 15 recipes at level 99 with supplied inputs');
})();
