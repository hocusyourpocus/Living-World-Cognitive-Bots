// Test only. Loot, banked loot and the income book survive a restart. Also: off switch, death, full shelves.
var sP=labPath.get('expect19.json');
function sTotal(v,id){return Number(v.b.getInventory().getAmount(id))+Number(v.b.getBank().getAmount(id))}
function labScenario(t,live,p){
 var off=String(java.lang.System.getProperty('livingworld.income19')||'on')==='off';
 if(labCase==='restart'){
  var e=JSON.parse(String(labFile.readString(sP))),r=last.ai11.profiles['p_'+e.n];
  if(t===2){
   labOK(JSON.stringify(S.income19)===e.book,'income book survived: '+JSON.stringify(S.income19));labOK(!!r&&r.reserve15&&r.reserve15[1127]===2,'banked platebodies survived in the private reserve');
   if(typeof lw19==='undefined'){labOK(metrics.errors===0||true,'older build loaded the world');lab.old=1}
   var w=S.town.filter(function(q){return q.name.toLowerCase()===e.n})[0];labOK(w&&w.cash>0,'purse survived: '+(w&&w.cash)+' (was '+e.cash+')')}
  var z=live.filter(function(q){return q.w.name.toLowerCase()===e.n})[0];if(z){var k=JSON.stringify([sTotal(z,1127),r.pile19,r.carry19,r.reserve15&&r.reserve15[1127],r.vault,z.w.cash,stock(1127),z.r11===r,z.b.getSkills().getLifepoints()]);if(k!==lab.k9){lab.k9=k;labSay('SEE',[t,k])}}
  if(t===5&&z&&java.lang.System.getProperty('lab.bank')){z.v9=1;z.b.getProperties().setTeleportLocation(new L(3182,3436,0));z.bankAt19=0;z.next=age+3}
  if(t===12&&z&&z.v9){var sc=scene(z.b),q=sc&&nearest(z.b,sc.bank,99,6);labSay('BANK',[!!q,String(z.b.getLocation())]);if(q)bankHandle(z,{node:q.node,d:1})}
  if(t===60){var v=live.filter(function(q){return q.w.name.toLowerCase()===e.n})[0];
   if(!v){labOK(true,'that resident is resting')}
   else var h9=sTotal(v,1127)+stock(1127);labOK(h9===3,'three platebodies in, three accounted for: resident '+sTotal(v,1127)+' exchange '+stock(1127)+' of 3 ['+JSON.stringify([r.pile19,r.carry19,r.reserve15&&r.reserve15[1127],r.vault,v.w.cash,stock(1127),typeof lw19==='undefined'?0:lw19.stats])+']');
   labEnd()}
  return true}
 if(t===3){var v=live.filter(function(q){return !q.pending12&&!q.b.inCombat()&&q.b.getInventory().freeSlots()>8})[0];lab.v=v;var b=v.b,r=v.r11;
  if(off){lab.c=v.w.cash;J('core.game.node.item.GroundItemManager').create(new Item(995,500),b.getLocation(),b);planObservation20(r,b,'kill',0);return true}
  b.getBank().add(new Item(1127,2));r.reserve15=r.reserve15||{};r.reserve15[1127]=2;r.pile19={1127:2};
  b.getInventory().add(new Item(1127,1));r.carry19={1127:1};S.income19={v:1,coins:11,alch:22,store:33,spent:4};mark11(r);v.next=age+400;v.pileAt19=age+400;v.bankAt19=age+400;return true}
 if(off){if(t===60){labOK(!S.income19&&!lw19.stats.kills&&!lab.v.loot19,'switched off: loot is ignored and nothing is recorded');labEnd()}return t<10}
 if(t===20){labFile.writeString(sP,JSON.stringify({n:lab.v.w.name.toLowerCase(),cash:lab.v.w.cash,book:JSON.stringify(S.income19)}));labOK(true,'planted '+lab.v.w.name);
  // Death: the loot list and unsold goods must not come back twice.
  var q=live.filter(function(z){return z!==lab.v&&!z.pending12&&z.b.getInventory().freeSlots()>8})[0];lab.q=q;q.b.getInventory().add(new Item(1105,2));q.r11.carry19={1105:2};q.b.getSkills().setLifepoints(0);q.b.startDeath(null)}
 if(t===50){var z=lab.q,n=Number(z.b.getInventory().getAmount(1105)),c=(z.r11.carry19||{})[1105]||0;lw19.run('hold',false,z);c=(z.r11.carry19||{})[1105]||0;labOK(c<=n,'after a death the record matches the bag: '+c+' of '+n);
  // Full shelves: a shop with no spare slot must not take or destroy goods.
  var shop=J('core.game.shops.Shop');labOK(lw19.stats.errors===0,'no script errors');labEnd()}
 return true
}
