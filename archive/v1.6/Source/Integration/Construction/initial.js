var v=setup(15),b=v.b,bag=b.getInventory(),sk=b.getSkills(),hm=b.getHouseManager();
stockEarn(v,150000);
print('START',JSON.stringify(snapshot(v)).slice(0,550));
localGE(v,function(){[960,8778,8780,8782,1539,383,8794,2347].forEach(function(id){print('UNIT',id,price(id).p,projected13(id,100),oldBasic13(id),oldStarter13(id))})});
houseChairs127.forEach(function(d){print('CHAIR',String(d),JSON.stringify(houseNeeds127(d,1)),d.getLevel())});
provision([v],{2347:1,8794:1,960:6,1539:18},{311:1,590:1,946:1,1265:1,1351:1});
place([v],2981,3370);
batch([v],22,135,function(a){return a.b.getHouseManager().hasHouse()});
expect(hm.hasHouse(),'house purchase');
print('HOME',v.w.cash,JSON.stringify(items11(bag)));
place([v],2950,3222);
v.houseTraining127=true;
batch([v],22,196,function(a){return gain(a,22)>0});
print('INITIAL',v.w.cash,JSON.stringify(items11(bag)),sk.getExperience(22),hm.isInHouse(b),String(b.getLocation()),JSON.stringify(houseMetrics127));
writeCase('initial.json',snapshot(v));


;(function(){
print("STEP",String(b.getLocation()),hm.isInHouse(b),gain(v,22),v.w.cash,v.r11.spent,v.r11.earned);
worktime(18,[v]);
batch([v],22,100,function(a){return gain(a,22)>=174});
print("STEP",gain(v,22),v.w.cash,JSON.stringify(items11(bag)),JSON.stringify(houseMetrics127),hm.isInHouse(b));writeCase("more.json",snapshot(v));
})();

;(function(){
leave([v]);expect(!hm.isInHouse(b),'exit');
place([v],3182,3438);
print('STEP',v.w.cash,gain(v,22),JSON.stringify(items11(bag)));
fund(v,{960:14,1539:30,2347:1,8794:1});
print('SHOP',v.w.cash,bag.getAmount(960),bag.getAmount(1539),JSON.stringify(v.r11.want12));
writeCase('restock.json',snapshot(v));
})();

;(function(){
v.localGE.S.seconds+=86400;
fund(v,{960:14,1539:30,2347:1,8794:1});
print('SHOP',v.w.cash,bag.getAmount(960),bag.getAmount(1539),JSON.stringify(v.r11.want12));
writeCase('restock2.json',snapshot(v));
place([v],2950,3222);
v.houseTraining127=true;
batch([v],22,370,function(a){return gain(a,22)>=580});
print("STEP",gain(v,22),sk.getStaticLevel(22),v.w.cash,JSON.stringify(items11(bag)),JSON.stringify(houseMetrics127),hm.isInHouse(b));writeCase("round2.json",snapshot(v));
})();

;(function(){
leave([v]);expect(!hm.isInHouse(b),'exit2');
place([v],3182,3438);
print('STEP',v.w.cash,gain(v,22),JSON.stringify(items11(bag)),v.r11.earned,v.r11.spent,JSON.stringify(v.fish));
v.r11.produced[383]=Number(v.r11.produced[383]||0);additionalCatch(v,12);writeCase('sale2.json',snapshot(v)); print('SHOP',v.w.cash,JSON.stringify(items11(bag)))
})();

;(function(){
var trace=[],prior=sk.getExperience(22),stagnant=0,tDays=0;
for(var round=0;round<55;round++){
 if(hm.isInHouse(b))leave([v]);expect(!hm.isInHouse(b),'exit');
 place([v],3182,3438);
 if(v.w.cash<2800 && bag.freeSlots()>=12 && !bag.getAmount(383)){
   v.r11.produced[383]=Number(v.r11.produced[383]||0);
   additionalCatch(v,12);
 }
 if((v.w.cash<500||bag.getAmount(383)||b.getBank().getAmount(383)>0)&&v.fish.sold>=60){print("BLOCK",round,v.w.cash,bag.getAmount(383));break}
 var request={960:15,1539:31,2347:1,8794:1};
 for(var rr=0;rr<5;rr++){
  fund(v,request);
  if(!v.r11.want12)break;
  if(v.w.cash<220)break;
  v.localGE.S.seconds+=86400;tDays++;
 }
 var pre=bag.getAmount(960),pins=bag.getAmount(1539);
 if(pre<3||pins<5){print("BLOCK",round,v.w.cash,pre,pins);break}
 place([v],2950,3222);
 v.houseTraining127=true;
 batch([v],22,500,function(a){return bag.getAmount(960)<(sk.getStaticLevel(22)<8?2:3)||bag.getAmount(1539)<5});
 var xp=sk.getExperience(22);
 var row={round:round,xp:xp,level:sk.getStaticLevel(22),gained:xp-prior,coins:v.w.cash,planksUsed:pre-bag.getAmount(960),nailsUsed:pins-bag.getAmount(1539),placed:houseMetrics127.built,days:tDays};
 trace.push(row);print('STEP',JSON.stringify(row));writeCase('series.json',trace);writeCase('last.json',snapshot(v));
 if(xp===prior)break;prior=xp;
}
print('PROOF',v.w.cash,sk.getExperience(22),JSON.stringify(houseMetrics127));
})();

;(function(){
print('STEP',v.w.cash,JSON.stringify(items11(bag)),JSON.stringify(items11(b.getBank())).slice(0,180),JSON.stringify(v.r11.vault));
localGE(v,function(){print('SHOP',stock(383),spec[383][1],stock(377),spec[377]&&spec[377][1],price(377).p,stock(301),projected13(301,1));});
expect(b.getBank().getAmount(383)>=12&&v.r11.earned===60*704,'verified full market');writeCase('blocked.json',snapshot(v));
})();

;(function(){
fund(v,{301:1});expect(bag.getAmount(301)===1,'withdraw own lobster cage');
var FishingPulse=J('content.global.skill.gather.fishing.FishingPulse'),Opt=J('content.global.skill.fishing.FishingOption');
var spot=new (J('core.game.node.entity.npc.NPC'))(312,new L(3239,3150,0));place([v],3238,3150);
var befX=sk.getExperience(10),befC=v.w.cash;
for(var j=0;j<12;j++){
 var fp=new FishingPulse(b,spot,Opt.LOBSTER_CAGE);expect(fp.checkRequirements(),'owned cage');fp.start();
 for(var t=0;t<4096&&bag.getAmount(377)===j;t++){if(fp.reward())break}
 expect(bag.getAmount(377)===j+1,'earned lobster '+j)
}
expect(sk.getExperience(10)===befX+1080,'lobster xp');
v.r11.produced[377]=12;
writeCase('lobsters.json',snapshot(v));
place([v],3182,3438);localGE(v,function(){readyBank(v);print('SHOP',v.w.cash,stock(383),stock(377),bag.getAmount(377),v.r11.earned)});
expect(v.w.cash===befC+2112&&b.getBank().getAmount(383)>=12,'new sale');
writeCase('alternative.json',snapshot(v));
v.localGE.S.seconds+=86400;fund(v,{960:12,1539:23,2347:1,8794:1});
place([v],2950,3222);v.houseTraining127=true;
batch([v],22,370,function(a){return bag.getAmount(960)<3||bag.getAmount(1539)<5});
print('PROOF',sk.getExperience(22),v.w.cash,JSON.stringify(houseMetrics127));
writeCase('reentered.json',snapshot(v));
})();

;(function(){
expect(sk.getExperience(22)>12000 && sk.experienceMultiplier===1&&houseMetrics127.built>=125&&houseMetrics127.removed+1===houseMetrics127.built,'native chair ledger');
leave([v]);expect(!hm.isInHouse(b),'leave');
expect(500+v.r11.earned-v.r11.spent===v.w.cash&&v.w.cash>=100&&b.getBank().getAmount(383)>=12,'ending GP and catch ledger');
var endReport=snapshot(v);endReport.construction=houseMetrics127;
writeCase('complete.json',endReport);print('PROOF',endReport.name,JSON.stringify(houseMetrics127));

})();
