var rune=J('RC');
for(var i0=0;i0<100;i0++){
 var v=setup(i0),b=v.b;
 expect(v.base.rate===1&&v.base.inv.length===0&&v.base.eq.length===0&&v.base.cash===500&&v.base.xp[20]===0,'starter');
 expect(rcAccess126(b,RC12.AIR)&&rcLevel126(b,RC12.AIR)&&questAllows20(b,20),'quest or level');
 fund(v,{1265:1,1438:1});
 expect(!v.r11.want12&&v.r11.spent>0&&v.w.cash===500-v.r11.spent,'talisman & pickaxe '+JSON.stringify(totals(v)));
 place([v],3174,3453);
 var z0=JSON.parse(String(rune.test(b,i0===0?110000:250)));
 var state0={tag:v.w.name,paid:v.r11.spent,initial:v.base,now:totals(v),actions:z0};writeCase('air'+i0+'.json',state0);
 print('AIR',i0,state0.now.l[20],JSON.stringify(z0));
}