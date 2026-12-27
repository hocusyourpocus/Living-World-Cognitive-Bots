unifiedSweep14=function(){};requests.worldTarget=0;requests.population=0;requests.industry=0;
print('READY',last.settings.worldTarget,age,S.gp);
eval(sourceOf('progress.js'));
for(var late15=0;late15<8;late15++){
 var retry15=group.filter(function(v){return !gain(v,21)||needsCombat(v)});
 if(!retry15.length)break;
 place(retry15,3182,3438);worktime(55,retry15);feed(retry15);
 retry15.filter(needsCombat).forEach(function(v){
  var b=v.b,req={};
  if(!gain(v,4)&&b.getEquipment().getAmount(841)+b.getInventory().getAmount(841)<1)req[841]=1;
  if(!gain(v,6)&&b.getEquipment().getAmount(1379)+b.getInventory().getAmount(1379)<1)req[1379]=1;
  if(!gain(v,4)&&b.getEquipment().getAmount(884)+b.getInventory().getAmount(884)<6)req[884]=24;
  if(!gain(v,6)&&(b.getInventory().getAmount(556)<4||b.getInventory().getAmount(558)<4)){req[556]=10;req[558]=10}
  if(Object.keys(req).length){
   var wallet=v.w.cash;
   var protectedItems=Object.keys(req).map(function(k){var n=b.getBank().getAmount(+k);return n&&!lw14Held(v,+k)?[+k,n]:null;});
   fund(v,req);
   protectedItems.forEach(function(a){if(a){expect(b.getBank().getAmount(a[0])===a[1],'wrong storage consumed');print('RESERVE_PRESERVED',v.i,a[0],a[1]);}});
   expect(v.w.cash<=wallet,'bad resupply credit');
   print('RESTOCK RETRY',v.i,wallet-v.w.cash,JSON.stringify(req),v.w.cash);
  }
  skirmish([v])
 });
 var missing15=retry15.filter(function(v){return !gain(v,21)});
 if(missing15.length){
  provision(missing15,{10006:1},keepTools);
  missing15.forEach(function(v){hunterTrial([v])});
 }
 finish(retry15,'late-retry');
}
// Keep terminal observations independent from a still-running final fight or death task.
var expired16=group.filter(function(v){return !v.b.getSkills().getLifepoints()||v.b.getAttribute('state:death')});
if(expired16.length){worktime(90,expired16);finish(expired16,'post-recovery')}
eval(sourceOf('observe.js'));
var probe=actor(201,new L(3182,3438,0));worktime(1,[probe]);
fund(probe,{303:1,301:1,311:1,1351:1,590:1,1265:1,946:1});
expect(probe.w.cash===431&&probe.r11.spent===69,'starter debit');
probe.fish=JSON.parse(String(J('Earn').fish(probe.b,150000,12)));
probe.r11.curriculum12={skill:7,until:age+300};
expect(lw14Keep(probe.r11,383)===3,'protected shark reserve');
probe.r11.produced=probe.r11.produced||{};
probe.r11.produced[383]=probe.fish.kept;
localGE(probe,function(){readyBank(probe)});
var startSale=JSON.parse(JSON.stringify(snapshot(probe))), firstSold=probe.r11.earned/704;
expect(firstSold===6&&probe.fish.kept===12,'first reserve');
additionalCatch(probe,6);
expect(probe.fish.retained===6&&probe.fish.sold===12&&probe.r11.earned===8448&&probe.w.cash===8879,'reserve receipt');
print('RESERVE_REGRESSION',probe.i,firstSold,probe.fish.sold,probe.fish.retained,probe.w.cash);
writeCase('reserve-regression.json',{id:probe.i,before:startSale,firstSold:firstSold,after:snapshot(probe)});

// The separate reserve regression actor has just sold its own fish. Purchase
// the exact ammunition requested after an observed native shortage.
var beforeAmmo15=probe.w.cash;
expect(!probe.b.getInventory().getAmount(884),'no starter arrows');
fund(probe,{884:24});
expect(probe.b.getInventory().getAmount(884)===24 && beforeAmmo15>probe.w.cash,'paid arrow restock');
print('AMMO_RESUPPLY',probe.i,beforeAmmo15-probe.w.cash,probe.b.getInventory().getAmount(884),probe.w.cash);