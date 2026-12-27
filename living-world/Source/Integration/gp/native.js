function save16(k){
 var raw=String(new (J('core.game.node.entity.player.info.login.PlayerSaver'))(p).populate().toJSONString());
 J('java.nio.file.Files').writeString(J('java.nio.file.Path').of('data/players/'+k+'.json'),raw);
}
function condition16(){return {balance:Number(m16.balanceLong(p)),owned:Number(m16.ownedLong(p)),bag:inv16.getAmount(995),bank:bank16.getAmount(995)}}
var pickup16=J('core.game.global.action.PickupHandler');
check16(!pickup16.room27(p,new Item(995,1))&&!pickup16.loot27(p,new Item(995,1)),'no pickup room at cap');
check16(m16.take(p,1,'Supplies')&&pickup16.room27(p,new Item(995,1))&&pickup16.loot27(p,new Item(995,1)),'pickup one');
check16(Number(m16.balanceLong(p))===max16,'pickup exactly full');
check16(m16.withdraw(p,100),'withdraw for banking');
var slot16=inv16.getSlot(new Item(995,1));
bank16.addItem(slot16,100);
log16('after bank');
check16(inv16.getAmount(995)===0&&bank16.getAmount(995)===100&&Number(m16.ownedLong(p))===max16,'bank at capacity');
bank16.takeItem(bank16.getSlot(new Item(995)),100);
check16(inv16.getAmount(995)===100&&bank16.getAmount(995)===0&&Number(m16.ownedLong(p))===max16,'bank withdrawal');
check16(m16.deposit(p,100)&&Number(m16.ownedLong(p))===max16,'full return');
for(var x16=0;x16<28;x16++)check16(inv16.add(new Item(1511,1)),'fill bag '+x16);
check16(!m16.withdraw(p,1)&&Number(m16.balanceLong(p))===max16,'inventory full withdrawal refused');
check16(m16.take(p,1,'Shop purchase')&&pickup16.loot27(p,new Item(995,1))&&Number(m16.balanceLong(p))===max16,'full inventory auto deposit');
inv16.clear();
check16(m16.give(p,21,'Quest')&&m16.give(p,31,'Reward')&&Number(m16.balanceLong(p))===max16,'deferred payouts');
check16(Number(m16.claimDue(p))===0&&m16.take(p,52,'Shop purchase')&&Number(m16.claimDue(p))===52&&Number(m16.claimDue(p))===0&&Number(m16.balanceLong(p))===max16,'redeemed once');
print('GP16 state',JSON.stringify(condition16()));
var packet16=ask16(['gp16','12345680']);check16(packet16.indexOf('|OK|')>0,'challenge');
check16(ask16(['gp16','12345680','withdraw','4','100000000000000'])==='LW16|P|99999999999996|100000000000000|OK|12345680','withdraw protocol');
check16(ask16(['gp16','12345680','withdraw','4','99999999999996'])==='LW16|P|-1|-1|LOCK|12345680'&&Number(m16.balanceLong(p))===max16-4,'no replay');
packet16=ask16(['gp16','12345681']);
check16(ask16(['gp16','12345681','deposit','4','99999999999996'])==='LW16|P|100000000000000|100000000000000|OK|12345681','return to cap');
p.getBankPinManager().setPin('2468');p.getBankPinManager().setUnlocked(false);
print('GP16 PIN',p.getBankPinManager().isUnlocked(),ask16(['gp16','12345682']));
check16(ask16(['gp16','12345682'])==='LW16|P|-1|-1|PIN|12345682','actual pin lock');p.getBankPinManager().setUnlocked(true);
var before16=String(m16.snapshot(p));p.getSkills().setLifepoints(0);
check16(ask16(['gp16','12345683'])==='LW16|P|-1|-1|LOCK|12345683'&&!m16.withdraw(p,1)&&String(m16.snapshot(p))===before16,'dead access locked');
p.getSkills().setLifepoints(95);
print('GP16 new checks',seq16);
var ge16=J('core.game.ge.GrandExchange').Companion,rec16=J('core.game.ge.GrandExchangeRecords').getInstance(p),of16=J('core.game.ge.GrandExchangeOffer'),st16=J('core.game.ge.OfferState'),sm16=J('content.global.handlers.iface.ge.StockMarket');
function order16(sale,item,qty,price,bot){
 var o=new of16();o.setItemID(item);o.setAmount(qty);o.setOfferedValue(price);o.setSell(sale);o.setIndex(0);
 o.setBot(!!bot);o.setOfferState(st16.REGISTERED);o.setPlayerUID(p.getDetails().getUid());o.setTimeStamp(12345670);
 if(!bot){o.setPlayer(p);o.writeNew();rec16.getOfferRecords()[0]=new (J('core.game.ge.GrandExchangeRecords$OfferRecord'))(o.getUid(),0)}
 return o
}
function trace16(o){print('GP16 GE',sm16.currentOffer27(p,o),o.getUid(),o.getOfferState(),o.getCompletedAmount(),o.getWithdraw()[0],o.getWithdraw()[1],Number(m16.held(o)),Number(m16.ownedLong(p)),Number(m16.saleRoom(o)))}
try{
 var debit16=m16.take(p,500,'GE purchase'),bo16=order16(false,1511,10,50,false);trace16(bo16);
 check16(debit16&&Number(m16.ownedLong(p))===max16&&!m16.give(p,1,'Pickup'),'GE buy escrow counted');
 var mkt16=new sm16();mkt16.abortOffer(p,bo16);trace16(bo16);
 check16(!bo16.isActive()&&Number(m16.held(bo16))===500,'GE abort refundable');
 var row16=bo16.getWithdraw()[0];check16(row16&&row16.getId()===995,'refund item');
 var snap16=m16.snapshot(p);
 if(row16)sm16.withdraw(p,bo16,0,196);
 trace16(bo16);log16('after GE refund');
 check16(Number(m16.balanceLong(p))===max16&&Number(m16.ownedLong(p))===max16,'GE refund returned');
 check16(!m16.claim(p,row16,bo16)&&Number(m16.resumeCollection(p))===0,'duplicate GE refused');
 var saved16=m16.snapshot(p);m16.restore(p,snap16);
 check16(Number(m16.resumeCollection(p))===500&&Number(m16.resumeCollection(p))===0&&Number(m16.balanceLong(p))===max16,'recover interrupted claim once');
 var sale16=order16(true,1511,1,2,false),other16=order16(false,1511,1,2,true);
 trace16(sale16);ge16.exchange(sale16,other16);trace16(sale16);
 check16(sale16.getCompletedAmount()===0&&other16.getCompletedAmount()===0,'GE at cap refuses incoming');
 m16.take(p,1,'Shop purchase');ge16.exchange(sale16,other16);
 check16(sale16.getCompletedAmount()===0&&other16.getCompletedAmount()===0,'GE one short refuses incoming');
 m16.take(p,1,'Shop purchase');print('GP16 eligibility',m16.exchange(sale16,other16),m16.saleRoom(sale16));
 ge16.exchange(sale16,other16);trace16(sale16);
 check16(sale16.getCompletedAmount()===1&&Number(m16.held(sale16))===2&&Number(m16.ownedLong(p))===max16,'GE pending sale');
 save16('before16');if(sale16.getWithdraw()[0])sm16.withdraw(p,sale16,0,196);save16('after16');
 check16(Number(m16.balanceLong(p))===max16,'GE sale credited once');
}catch(gErr16){print('GP16 GE error',String(gErr16),gErr16.stack);issues16.push('GE error')}

function run16(label,fn){try{fn()}catch(e){print('GP16 error '+label,String(e),e.stack);issues16.push(label+' error')}}
run16('trade',function(){
 var q=new (J('core.game.node.entity.player.Player'))(new (J('core.game.node.entity.player.info.PlayerDetails'))('gp partner'));
 q.getDetails().accountInfo.setUid(1234567);q.getDetails().setSession(J('core.game.bots.ArtificialSession').getSingleton());J('core.game.world.repository.Repository').getPlayers().add(q);q.setActive(true);q.setLocation(p.getLocation());q.setAttribute('tutorial:complete',true);q.getSkills().setLifepoints(95);
 var t=J('core.game.node.entity.player.link.request.trade.TradeModule'),qbag=q.getInventory();qbag.clear();q.getBank().clear();
 function cycle(allow){
  var a=new t(p,q);a.open(p,q);var x=t.getExtension(p),y=t.getExtension(q);
  print('GP16 trade',x,y,x.getStage(),y.getStage(),qbag.getAmount(995));
  y.getContainer().offer(qbag.getSlot(new Item(995)),3);
  check16(Number(m16.ownedLong(q))===3&&qbag.getAmount(995)===0&&y.getContainer().getAmount(995)===3,'trade held '+allow);
  for(var i=0;i<2;i++){
   if(!t.getExtension(q))break;
   x.setAccepted(true,true);y.setAccepted(true,true);print('GP16 stage',x.getStage(),y.getStage(),qbag.getAmount(995),inv16.getAmount(995));
  }
  if(t.getExtension(q))x.decline();
  check16(Number(m16.ownedLong(p))===max16&&qbag.getAmount(995)===(allow?0:3)&&inv16.getAmount(995)===(allow?3:0),'native trade result '+allow);
 }
 qbag.add(new Item(995,3));
 var a=new t(p,q);a.open(p,q);
 var xa=t.getExtension(p),ya=t.getExtension(q);
 check16(!m16.withdraw(p,1),'pouch blocked while trade open');xa.decline();
 check16(m16.withdraw(p,4),'trade cancel initial coins');a.open(p,q);xa=t.getExtension(p);ya=t.getExtension(q);
 xa.getContainer().offer(inv16.getSlot(new Item(995)),4);xa.setAccepted(true,true);ya.setAccepted(true,true);
 q.setActive(false);xa.setAccepted(true,true);ya.setAccepted(true,true);if(t.getExtension(p))xa.decline();
 q.setActive(true);
 check16(inv16.getAmount(995)===4&&qbag.getAmount(995)===3&&Number(m16.ownedLong(p))===max16,'trade disconnect refund at cap');
 if(inv16.getAmount(995)===4)m16.deposit(p,4);
 cycle(false);m16.take(p,3,'Shop purchase');cycle(true);
 if(inv16.getAmount(995)===3)m16.deposit(p,3)
});
run16('shop',function(){
 var methods=J('core.game.shops.Shop').class.getDeclaredMethods(),f,g;
 for(var i=0;i<methods.length;i++){var m=methods[i];if(String(m.getName())==='charge27')f=m;else if(String(m.getName())==='settle27')g=m}
 f.setAccessible(true);g.setAccessible(true);var cost=new Item(995,10),log=new Item(1511),dest=bot16.getInventory();dest.clear();inv16.add(log);
 check16(!g.invoke(null,p,log,cost,dest,1511)&&inv16.getAmount(1511)===1,'shop at cap returns item');
 check16(f.invoke(null,p,cost,log)&&Number(m16.balanceLong(p))===max16-10,'shop debit');
 check16(g.invoke(null,p,log,cost,dest,1511)&&inv16.getAmount(1511)===0&&Number(m16.balanceLong(p))===max16,'shop sale credit');
});


run16('raw save',function(){
 var saver=J('core.game.node.entity.player.info.login.PlayerSaver'),parser=J('core.game.node.entity.player.info.login.PlayerSaveParser');
 var input=String(new saver(p).populate().toJSONString());
 var actor=new (J('core.game.node.entity.player.Player'))(new (J('core.game.node.entity.player.info.PlayerDetails'))('gp reader'));
 actor.getDetails().setSession(J('core.game.bots.ArtificialSession').getSingleton());actor.setActive(true);actor.setLocation(p.getLocation());actor.getSkills().setLifepoints(95);
 var loader=new parser(actor);loader.setSaveFile(new (J('org.json.simple.parser.JSONParser'))().parse(input));loader.parseAttributes();
 check16(String(m16.snapshot(actor))===String(m16.snapshot(p))&&Number(m16.balanceLong(actor))===max16,'native serializer and parser 100T');
 // A legacy fixture predates receipts. Give it a distinct database UID.
 actor.getDetails().accountInfo.setUid(7654321);m16.restore(actor,'');
 var inherited='{"v":1,"collect":true,"log":[],"gp":100000000000000}',retained=['0','1','2147483647','2147483648','99999999999999','100000000000000'];
 for(var j=0;j<retained.length;j++){
  var s='{"v":1,"collect":true,"log":[],"gp":'+retained[j]+'}';m16.restore(actor,s);
  check16(String(m16.balanceLong(actor))===retained[j]&&String(m16.snapshot(actor))===s,'legacy raw '+retained[j]);
 }
 m16.restore(actor,inherited);
 var bad=['-1','0.1','100000000000001','-0.1','true','null','1E3','"0123"'];
 for(var k=0;k<bad.length;k++){
  var refused=false;
  try{m16.restore(actor,'{"v":1,"collect":true,"log":[],"gp":'+bad[k]+'}')}catch(e){refused=true}
  check16(refused&&String(m16.snapshot(actor))===String(inherited),'reject invalid '+k)
 }
});
run16('physical',function(){
 var n=2147483647;
 check16(m16.withdraw(p,n)&&inv16.getAmount(995)===n&&Number(m16.balanceLong(p))===max16-n,'max loose stack');
 check16(!m16.withdraw(p,1)&&Number(m16.ownedLong(p))===max16&&inv16.getAmount(995)===n,'native stack overflow denied');
 check16(m16.deposit(p,n)&&Number(m16.balanceLong(p))===max16,'deposit max loose');
 check16(m16.takeLong(p,max16,'Boundary')&&Number(m16.balanceLong(p))===0&&!m16.takeLong(p,1,'Boundary'),'entire 100T spendable');
 check16(m16.giveLong(p,max16,'Fixture')&&Number(m16.balanceLong(p))===max16,'one high credit');
 check16(m16.takeLong(bot16,max16,'Boundary')&&!m16.takeLong(bot16,1,'Boundary')&&Number(worker16.cash)===0,'resident entire balance use');
 check16(m16.giveLong(bot16,max16-2,'Fixture')&&bot16.getInventory().add(new Item(995,2))&&!bot16.getBank().add(new Item(995,1))&&Number(m16.ownedLong(bot16))===max16,'resident split ownership');
 check16(!gp16Room(worker16,1,bot16)&&!gp16Room({cash:max16-1},1,null),'no unlinked near-cap credit');
});
run16('death',function(){
 var death=J('core.game.node.entity.combat.DeathTask'),task=death.getSingleton(),previous=String(m16.snapshot(p));
 p.getSkills().setLifepoints(0);task.start(p,p);
 check16(death.isDead(p)&&!m16.withdraw(p,1)&&String(m16.snapshot(p))===previous,'native death start');
 task.stop(p,p);
 print('GP16 recovery',p.getSkills().getLifepoints(),death.isDead(p),m16.balanceLong(p),m16.ownedLong(p));
 check16(!death.isDead(p)&&String(m16.snapshot(p))===previous&&Number(m16.ownedLong(p))===max16,'native death respawn keeps pouch');
});
print('GP16 aggregate',seq16,JSON.stringify(issues16));
