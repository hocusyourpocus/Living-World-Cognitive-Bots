(function(){
 var v=group[69],b=v.b,inv=b.getInventory(),bank=b.getBank(),keys=[1379,556,558];
 if(!v||gain(v,6)>0)return;
 place([v],3182,3438);worktime(25,[v]);feed([v]);
 var held=keys.map(function(k){return bank.getAmount(k)}),deb=v.w.cash;
 keys.forEach(function(id){expect(lw14Held(v,id)===0&&bank.getAmount(id)>0&&inv.getAmount(id)===0,'untracked stock precondition '+id)});
 fund(v,{1379:1,556:10,558:10});
 var bought=[1,10,10];
 keys.forEach(function(id,k){expect(bank.getAmount(id)===held[k]&&inv.getAmount(id)===bought[k],'protected stock and eligible purchase '+id)});
 expect(v.w.cash<deb,'paid stock');
 print('UNTRACKED STOCK CHECK',v.i,deb-v.w.cash,JSON.stringify(held),v.w.cash);
 for(var i=0;i<6&&!gain(v,6);i++){
  if(i>0){
   place([v],3182,3438);worktime(25,[v]);feed([v]);
   var need={};if(!inv.getAmount(1379)&&!b.getEquipment().getAmount(1379))need[1379]=1;
   if(inv.getAmount(556)<4||inv.getAmount(558)<4){need[556]=10;need[558]=10}
   if(Object.keys(need).length)fund(v,need);
  }
  skirmish([v]);finish([v],'staff-retry')
 }
 print('STOCK RETRY END',v.i,gain(v,6),v.w.cash,bank.getAmount(1379));
})();
