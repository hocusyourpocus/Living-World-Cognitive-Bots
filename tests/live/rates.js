// Test only. Average each monster's loot from the server's own drop tables.
function labScenario(t,live,p){if(t<2)return false;
 var N=20000,D=J('core.cache.def.impl.NPCDefinition'),I2=J('core.cache.def.impl.ItemDefinition'),G=J('core.game.ge.GrandExchange');
 var F=[[3,'Chicken',41],[3,'Goblin',100],[8,'Cow',81],[12,'Man',1],[20,'Barbarian',12],[32,'Guard',9]],
  T=[[1,'Goblin',100],[5,'Crawling Hand',1648],[10,'Cave crawler',1600],[15,'Banshee',1612],[25,'Cockatrice',1620],[30,'Pyrefiend',1633],[40,'Basilisk',1616],[45,'Infernal Mage',1643],[50,'Bloodveld',1618],[55,'Turoth',1626],[60,'Aberrant spectre',1604],[70,'Kurask',1608],[75,'Gargoyle',1610],[80,'Nechryael',1613],[85,'Abyssal demon',1615]];
 function avg(q){var d=D.forId(q[2]),tb=d.getDropTables().table,cfg=d.getConfiguration('lifepoints',I.valueOf(0)),c=0,a=0,casts=0,other=0,goods={},pick=0;
  for(var i=0;i<N;i++){var it=tb.roll(p,1).iterator();while(it.hasNext()){var x=it.next(),id=Number(x.getId()),n=Number(x.getAmount()),e=I2.forId(id);if(id===995){c+=n;continue}if(!e||!e.isTradeable())continue;if(!e.isUnnoted()){id=Number(e.getNoteId());e=I2.forId(id)}
   var v=Number(e.getValue()),h=Number(e.getAlchemyValue(true)),g=Math.max(Number(lw17.peek(id))||0,h);if(g*n<40)continue;
   if(spec[id])goods[id]=(goods[id]||0)+n;else if(h>=600&&!e.isStackable()){a+=h*n;casts+=n}else other+=v*n}}
  var r=function(z,k){return Math.round(z/N*k)/k};
  return [q[0],Number(cfg),r(c,100),r(a,100),r(casts,10000),r(other,100),Object.keys(goods).map(function(k){return [+k,r(goods[k],10000),Number(I2.forId(+k).getValue())]}).filter(function(z){return z[1]>=.002})]}
 [['FIELD',F],['SLAYER',T]].forEach(function(z){labSay('RATES',[z[0],z[1].map(function(q){try{return [String(D.forId(q[2]).getName()),avg(q)]}catch(e){return [q[1],String(e)]}})])});labEnd();return true}
