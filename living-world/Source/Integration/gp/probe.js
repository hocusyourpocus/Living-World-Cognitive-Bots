var p=testPlayer,m16=J('core.game.system.MoneyPouch'),max16=100000000000000,seq16=0;
var issues16=[];function check16(x,k){if(!x){issues16.push(k);log16('issue '+k);return;}seq16++;print('GP16 pass '+k)}
function ask16(a){return String(m16.process(p,Java.to(a,'java.lang.String[]')))}
function log16(k){print('GP16 info',k,Number(m16.balanceLong(p)),Number(m16.ownedLong(p)),m16.snapshot(p),m16.available(p),m16.room(p))}
var inv16=p.getInventory(),bank16=p.getBank();
print('GP16 actor',p.isArtificial(),p.isActive(),p.getDetails().getUid(),p.getBankPinManager().isUnlocked(),m16.enabled(p),m16.auto(p),inv16.getListeners().size());
inv16.clear();bank16.clear();log16("initial");
check16(m16.balance(p)===0&&Number(m16.ownedLong(p))===0,'initial empty');
check16(m16.giveLong(p,2147483648,'Fixture')&&Number(m16.balanceLong(p))===2147483648,'cross signed boundary');
check16(m16.giveLong(p,max16-2147483648,'Fixture')&&Number(m16.balanceLong(p))===max16,'exact 100T');
check16(!m16.giveLong(p,1,'Fixture')&&m16.room(p)===0,'over 100T refused');
check16(ask16(['gp16','12345678'])==='LW16|P|100000000000000|100000000000000|OK|12345678','exact private output');
check16(m16.withdraw(p,100)&&Number(m16.balanceLong(p))===max16-100&&inv16.getAmount(995)===100,'withdraw');
check16(m16.deposit(p,100)&&Number(m16.balanceLong(p))===max16,'deposit');
check16(m16.take(p,1,'Purchase')&&m16.give(p,1,'Pickup')&&Number(m16.balanceLong(p))===max16,'one GP spend fill');
check16(!inv16.add(new Item(995,1))&&!bank16.add(new Item(995,1)),'physical external cap');
var bot16=new AI(p.getLocation());nameField.set(bot16,new java.lang.String('Lab Money'));
var worker16={name:'Lab Money',cash:max16-1,home6:{bank:0},job:0};
bot16.getInventory().clear();bot16.getBank().clear();bot16.getSkills().setLifepoints(95);
record(bot16,worker16,'resident');
print('GP16 bot',Number(m16.balanceLong(bot16)),Number(m16.ownedLong(bot16)),JSON.stringify(worker16));
check16(m16.giveLong(bot16,1,'Fixture')&&Number(worker16.cash)===max16,'worker cash cap');
check16(!m16.giveLong(bot16,1,'Fixture'),'worker credit refused');
print('GP16 primary checks',seq16);