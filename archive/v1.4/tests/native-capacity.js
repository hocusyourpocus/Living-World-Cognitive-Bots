// Native containers and option definitions, isolated stock and visibility.
var S={gp:250000,seconds:1},shelf14=50,interrupt14=false;
function stock(){return shelf14}
function put(id,n){shelf14=n;if(interrupt14){interrupt14=false;throw Error('fixture interruption')}}
var nativeFish17=J('content.global.skill.fishing.FishingSpot');
var RM={getLocalNpcs:function(){
 var once=true;
 return {iterator:function(){return {hasNext:function(){return once},next:function(){
  once=false;return {getName:function(){return 'Fishing spot'},isActive:function(){return true},
   getId:function(){return 316},getLocation:function(){return spot.getLocation()}};
 }}}};
}};
function option(){return true}
function supplyPossible126(){return false}
(function(){
 var counted=0,filled=0;
 function checkSpace(free,id,n){
  var v=actor('stock'+counted),bag=v.b.getInventory(),bank=v.b.getBank();
  v.w.name='fixture';v.w.cash=1000;S.seconds++;
  if(free<28)assert(bag.add(new Item(1511,28-free),false),'fill fixture');
  assert(bag.freeSlots()===free,'free slots');
  var expected=free>=(id===313?1:n)?n:0;
  var got=lw14Exchange(v,id,id,5,n,false,false);
  assert(got===expected&&bag.getAmount(id)===expected&&stock()===50-got,'stock '+id+' x'+n+' free '+free+' got '+got);
  assert(v.w.cash===1000-5*got&&S.gp===250000+5*got,'gp');
  if(got){
   assert(lw14Move(bag,bank,id,got),'bank deposit '+id+' x'+got);
   assert(!lw14Move(bank,bag,id,got+1),'overdraw');
   assert(lw14Move(bank,bag,id,got)&&lw14Move(bag,bank,id,got),'bank return');
   assert(lw14Exchange(v,id,id,5,got,false,true)===got,'sale');filled++;
  }
  assert(!bag.getAmount(id)&&!bank.getAmount(id)&&bag.freeSlots()===free,'inventory delta');
  assert(v.w.cash===1000&&S.gp===250000&&stock()===50,'balances');
  counted++;
 }
 for(var slots=0;slots<=28;slots++){
  [1,3,12].forEach(function(n){checkSpace(slots,317,n);checkSpace(slots,313,n)});
 }
 var v=actor('rollback'),b=v.b,bag=b.getInventory();v.w.name='local';v.w.cash=1000;
 interrupt14=true;
 try{lw14Exchange(v,317,317,5,3,false,false);throw Error('interruption missed')}
 catch(e){assert(String(e).indexOf('fixture interruption')>=0,'rollback exception '+e)}
 assert(bag.getAmount(317)===0&&stock()===50&&v.w.cash===1000&&S.gp===250000,'rollback');
 v.outing14=LW14Outing.start(last.seconds,last.seconds+420);v.w.cash=0;
 assert(!tierFish17(v,1),'no free tools');
 assert(b.getBank().add(new Item(303),false),'net stock');v.r11.reserve15[303]=1;
 var pick=tierFish17(v,1);assert(pick&&pick.needs[303]===1,'banked net');
 assert(lw14Bank(v,pick.needs)==='ready'&&tierFish17(v,1).ready,'ready net');
 assert(bag.add(new Item(317,27),false)&&!bag.freeSlots(),'full bag');
 step(v);
 assert(bag.getAmount(317)===26&&!bag.freeSlots()&&bag.getAmount(7954)+bag.getAmount(315)===1,'full bag cook');
 for(var q=1;q<=28;q++){
  var batch=actor('portions'+q),items=batch.b.getInventory();
  assert(items.add(new Item(317,q),false),'batch setup');
  batch.r11.produced[317]=q;step(batch);
  assert(items.getAmount(317)===q-1&&batch.r11.produced[317]===q-1&&
    items.getAmount(7954)+items.getAmount(315)===1,'one portion from '+q);
 }
 print('PASS native containers | '+counted+' capacity cases | '+filled+' full round trips | interrupted stock change rolled back | stored net, full bag and 28 Cooking batch sizes');
})();
