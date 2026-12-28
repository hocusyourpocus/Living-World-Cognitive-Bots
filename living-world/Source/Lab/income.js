// Test only. Loot pickup, alchemy, general store sales and GP accounting on a live server.
var iS=0,iV=null,iW=0,iC0=0,iR={},iGM=J('core.game.node.item.GroundItemManager');
var iB0=null;function iBook(){var a=S.income19||{coins:0,alch:0,store:0,spent:0};return a.coins+a.alch+a.store-a.spent}
var iQ=[],iRun=lw19.run;lw19.run=function(n){if(n==='shop'&&iQ.length){iQ.forEach(function(q){put(q[0],q[1])});iQ=[]}if(n==='shop'&&arguments[2]===iV&&iV.r11.pile19&&age%5===0)labSay('SHOP',[age,iV.r11.bankReady,age-iV.r11.atBank,iV.pileAt19,!!iV.pending12,!!iV.activity14,!!iV.nativeTrade14,String(iV.b.getLocation()),iV.b.getInventory().freeSlots(),stock(561),stock(554)]);return iRun.apply(lw19,arguments)};function putQ(a,b){iQ.push([a,b])}
function iNext(n){iS=n;iW=0}
function labScenario(t,live,p){
 if(t<3)return false;iW++;
 var v=iV,b=v&&v.b;
 if(iS===0){
  v=iV=live.filter(function(q){return !q.pending12&&!q.b.inCombat()&&q.b.getLocation().getZ()===0&&!q.studyTrip16&&lw19.run('hold',false,q)===false})[0];if(!v)return false;b=v.b;
  // Fixture: a kill with coins, a rune item and a trap laid beside it.
  iC0=v.w.cash;var l=b.getLocation(),at=null;[[2,0],[-2,0],[0,2],[0,-2],[1,1]].some(function(d){var q=l.transform(d[0],d[1],0);if(ground(q)&&PF.find(l,q).isSuccessful()){at=q;return true}});if(!at)return false;
  b.getPulseManager().clear();b.getWalkingQueue().reset();
  while(b.getInventory().freeSlots()<9){var z=Java.from(b.getInventory().toArray()).filter(function(x){return x})[0];b.getInventory().remove(z,false)}
  iB0=JSON.parse(JSON.stringify(S.income19||{coins:0,alch:0,store:0,spent:0}));iR.at=at;
  iR.other=iGM.create(new Item(995,777),at,live.filter(function(q){return q!==v})[0].b);
  iGM.create(new Item(995,1234),at,b);iGM.create(new Item(1127,1),at,b);iGM.create(new Item(10006,1),at,b);iGM.create(new Item(1127,1),at.transform(0,0,0),p);
  planObservation20(v.r11,b,'kill',0);iNext(1);return false}
 if(iS===1){
  if(v.r11.carry19&&v.r11.carry19[1127]&&S.income19&&S.income19.coins>iB0.coins){
   labOK(b.getInventory().getAmount(1127)>=1,'picked up own rune platebody');
   labOK(S.income19.coins-iB0.coins>=1234,'coins reached the purse and the book');labOK(b.getInventory().getAmount(995)===0,'no coins left in the bag');
   iNext(2)}
  else if(iW>80){labOK(false,'loot pickup timed out '+JSON.stringify([v.loot19&&v.loot19.length,v.next-age,v.r11.goal,lw19.stats]));iNext(2)}
  return false}
 if(iS===2){var mine=0,his=0,trap=0,it=iGM.getItems().iterator();while(it.hasNext()){var g=it.next();if(!g.getLocation().equals(iR.at))continue;if(g.getId()===995)his++;if(g.getId()===10006)trap++;if(g.getId()===1127)mine++}
  labOK(his===1,"another resident's coins were left alone");labOK(trap===1,'a trap was left alone');labOK(mine===1,"a player's item was left alone");
  // Fixture: put the resident at a bank with 60 Magic and enough GP for runes.
  var sk=b.getSkills();sk.setStaticLevel(6,60);sk.setLevel(6,60);v.w.cash+=5000;iR.gift=5000;putQ(561,20);putQ(554,200);putQ(1127,5);
  b.getProperties().setTeleportLocation(new L(3185,3440,0));v.studyTrip16=null;v.next=age+3;iNext(3);return false}
 if(iS===3){if(iW<5)return false;var sc=scene(b),q=sc&&nearest(b,sc.bank,99,6);
  if(!q){if(iW>60){labOK(false,'no bank nearby');iNext(9)}return false}
  if(!iR.stand){iR.stand=1;var o=q.node.getLocation(),c=[[1,0],[-1,0],[0,1],[0,-1]].map(function(d){return o.transform(d[0],d[1],0)}).filter(function(x){return ground(x)&&metal20.touch(x,q.node)})[0];if(c)b.getProperties().setTeleportLocation(c);v.next=age+3;return false}
  if(!iR.dep){v.pending12=null;v.studyTrip16=null;b.getPulseManager().clear();b.getWalkingQueue().reset();if(iW<10)return false;iR.dep=1;iR.alch=S.income19.alch;iR.stand2=b.getLocation();iR.cash=v.w.cash;b.getWalkingQueue().reset();bankHandle(v,{node:q.node,d:1});b.getWalkingQueue().reset();labOK(v.r11.pile19&&v.r11.pile19[1127]>=1||v.r11.vault&&v.r11.vault[1127]>=1,'platebody went to the bank');iNext(4)}
  return false}
 if(iS===4){
  if(S.income19.alch-iR.alch>=39000){labOK(true,'High Alchemy paid '+(S.income19.alch-iR.alch));labOK(b.getSkills().getExperience(6)>0,'magic xp came from the spell');iNext(5)}
  else if(iW>70){labOK(false,'alchemy timed out '+JSON.stringify([v.cast19,v.r11.pile19,v.r11.vault,v.w.cash,stock(561),lw19.stats,guide19(1127),v.r11.goal]));iNext(5)}
  return false}
 if(iS===5){
  if(iW===1){v.studyTrip16=null;v.pending12=null;b.getPulseManager().clear();b.getProperties().setTeleportLocation(iR.stand2)}
  if(iW<5){v.next=age+3;return false}
  // Fixture: low magic, some steel items at the Varrock west bank.
  var sk=b.getSkills();sk.setStaticLevel(6,20);sk.setLevel(6,20);iR.store=S.income19.store;iR.items=0;
  b.getBank().add(new Item(1105,3));v.r11.reserve15=v.r11.reserve15||{};v.r11.reserve15[1105]=(v.r11.reserve15[1105]||0)+3;v.r11.pile19=v.r11.pile19||{};v.r11.pile19[1105]=3;
  putQ(1105,50);var sc=scene(b);iR.p2=1;v.r11.bankReady=true;v.r11.atBank=age;v.storeAt19=0;v.pileAt19=0;v.pending12=null;b.getPulseManager().clear();v.next=age+8;iNext(6);return false}
 if(iS===6){
  if(!v.sell19&&!iR.trip&&iW<40&&!iR.sold){if(iW===1){b.getWalkingQueue().reset();v.spot19=b.getLocation()}v.r11.bankReady=true;v.r11.atBank=age;v.pending12=null;v.studyTrip16=null;v.next=Math.max(v.next,age+2)}
  if(v.sell19)iR.trip=1;
  if(S.income19.store>iR.store){labOK(true,'general store paid '+(S.income19.store-iR.store));iNext(9)}
  else if(iW>330){labOK(false,'store trip timed out '+JSON.stringify([iR.trip,v.sell19&&v.sell19.site,String(b.getLocation()),v.r11.pile19,v.r11.carry19,lw19.stats]));iNext(9)}
  return false}
 if(iS===9){labSay('INCOME',[S.income19,lw19.stats,stockShop()]);iS=10;labEnd()}
 return false
}
function guide19(id){return [lw17.peek(id),stock(id),S.gp]}
function stockShop(){try{return J('core.game.shops.Shops').getShopsById().get(I.valueOf(9))+''}catch(e){return ''}}
