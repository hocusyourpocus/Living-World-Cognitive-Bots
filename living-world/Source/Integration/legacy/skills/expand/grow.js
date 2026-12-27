var cfg=JSON.parse(sourceOf('case.json')),Grow=J('Grow');
for(var index=0;index<cfg.n;index++){
 var v=setup(index),b=v.b;
 expect(v.base.rate===1&&v.base.inv.length===0&&v.base.eq.length===0&&v.base.cash===500,'founder');
 [8,11,14].forEach(function(s){expect(v.base.l[s]===1&&v.base.xp[s]===0,'starting skill '+s)});
 fund(v,{1351:1,590:1,1265:1});
 expect(!v.r11.want12&&v.r11.spent>0&&v.w.cash===500-v.r11.spent,'tools debit');
 place([v],3174,3453);
 if(index===0)print('START',JSON.stringify(totals(v)));
 var evidence=JSON.parse(String(Grow.run(b,cfg.cut,cfg.mine)));
 var result0=snapshot(v);result0.evidence=evidence;
 writeCase('grow-'+index+'.json',result0);
 print('FINISHED',index,result0.now.l[8],result0.now.l[11],result0.now.l[14],JSON.stringify(evidence));
 if(fs0.exists(P0.get('../takebreak')))break;
}