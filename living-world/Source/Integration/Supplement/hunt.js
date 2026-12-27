var h=setup(4),pl=h.b;
expect(h.base.rate===1&&h.base.inv.length===0&&h.base.eq.length===0&&h.base.cash===500,'starter');
fund(h,{10006:1});print('SNARE',h.w.cash,pl.getInventory().getAmount(10006),JSON.stringify(h.r11.want12));
expect(!h.r11.want12&&h.r11.spent>0&&h.w.cash===500-h.r11.spent,'snare purchase');
place([h],3174,3453);
var worker=new (J('Hunt'))(pl),reached=false;
for(var batchNo=0;batchNo<128;batchNo++){
 var tally=JSON.parse(String(worker.run(batchNo===0?1000:32000,reached))),data=snapshot(h);
 data.evidence=tally;
 print('SNARE_RESULT',batchNo,data.now.l[21],data.now.l[5],JSON.stringify(tally));
 writeCase('latest.json',data);
 if(!reached&&data.now.l[21]===99){
  reached=true;writeCase('hunter.json',data)
 }
 if(data.now.l[5]===99){writeCase('prayer.json',data);break}
 if(reached&&(tally.retained>0||tally.ms>990000||batchNo===5&&tally.ms>105000))break;
 if(fs0.exists(P0.get('../stop-at-checkpoint'))||tally.ms>=989990)break
}
