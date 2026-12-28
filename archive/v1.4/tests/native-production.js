/* In-memory native handlers only. Synthetic starter supplies and access,
 * with no live altar, quest, map or player interaction. */
(function(){
 var Soft=J('content.global.skill.crafting.armour.SoftCraftPulse'),Leather=J('content.global.skill.crafting.armour.LeatherCrafting$SoftLeather');
 var Smelt=J('content.global.skill.smithing.smelting.SmeltingPulse'),Bar=J('content.global.skill.smithing.smelting.Bar');
 var altar=J('content.global.skill.runecrafting.Altar'),rc=J('content.global.skill.runecrafting.RuneCraftPulse');
 var p,bag,sk;
 function add(id,n){
  assert(bag.add(new Item(id,n),false),'material '+id);
  for(var i=0;i<28;i++)if(bag.get(i)&&bag.get(i).getId()===id)return bag.get(i);
  throw Error('missing '+id);
 }
 function run(s,f,output,qty){
  var before=sk.getExperience(s),n=bag.getAmount(output);
  assert(f.checkRequirements(),'requirements '+s);f.start();
  for(var i=0;i<128;i++)if(f.reward())break;
  assert(i<128&&sk.getExperience(s)>before&&bag.getAmount(output)-n===qty,'pulse '+s);
 }
 for(var j=0;j<100;j++){
  p=actor('supply'+j).b;bag=p.getInventory();sk=p.getSkills();
  add(1733,1);add(1734,2);run(12,new Soft(p,add(1741,2),Leather.GLOVES,1),1059,1);
  assert(bag.getAmount(1741)===1,'leather');
  add(438,1);run(13,new Smelt(p,add(436,1),Bar.BRONZE,1),2349,1);
  assert(!bag.getAmount(436)&&!bag.getAmount(438),'ores');
  run(20,new rc(p,add(1436,5),altar.AIR,false,null),556,5);
  assert(!bag.getAmount(1436),'essence');
 }
 print('PASS native production | 100 detached actors | 100 leather gloves, 100 bronze bars, 500 air runes | inputs, outputs and XP verified');
})();
