(function(){
var v=setup(0),b=v.b;
expect(v.base.rate===1&&v.base.inv.length===0&&v.base.eq.length===0&&v.base.cash===500,'untouched');
fund(v,{1351:1,946:1});
expect(!v.r11.want12&&v.r11.spent>0&&v.w.cash===500-v.r11.spent,'starter debit');
place([v],3174,3453);
var evidence=JSON.parse(String(J('Fletching').run(b,300000)));
var z=snapshot(v);
z.evidence=evidence;
print('FLETCH_END',z.now.l[8],z.now.l[9],JSON.stringify(evidence));
writeCase('fletch.json',z);

})();
(function(){
var v=setup(1),b=v.b,metals=J('Metals');
expect(v.base.rate===1&&v.base.inv.length===0&&v.base.eq.length===0&&v.base.cash===500,'starter');
stockEarn(v,150000);
print('SALE',v.w.cash);
var needs={1592:1,1595:1,1734:8,1733:1};
fund(v,needs);
print('MOULDS',v.w.cash,JSON.stringify(items11(b.getInventory())),JSON.stringify(v.r11.want12));
for(var h=0;h<12&&b.getSkills().getStaticLevel(12)<5;h++){
 if(h&&h%4===0){v.localGE.S.seconds+=86400;print('ACTIVE_MARKET_DAY',v.localGE.S.seconds)}
 fund(v,{1741:3}); print("PRE",v.w.cash,b.getInventory().getAmount(1741),b.getBank().getAmount(1741),JSON.stringify(v.r11.want12));
 for(var g=0;g<10&&b.getSkills().getStaticLevel(12)<5;g++){if(!metals.leather(b))break;}
 print('LEATHER',v.w.cash,b.getSkills().getStaticLevel(12),JSON.stringify(items11(b.getInventory())));
}
expect(b.getSkills().getStaticLevel(12)>=5,'jewelry gate');place([v],3174,3453);
var ev=JSON.parse(String(metals.run(b,1200000)));
var z=snapshot(v);z.evidence=ev;
print('METAL_END',z.now.l[12],z.now.l[13],z.now.l[14],JSON.stringify(ev));
writeCase('metals.json',z);
})();