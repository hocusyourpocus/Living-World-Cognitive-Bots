var subject=setup(5),resident=subject.b,api16=J('content.global.skill.slayer.SlayerUtils').INSTANCE;
expect(subject.base.rate===1&&subject.base.cash===500&&subject.base.inv.length===0&&subject.base.eq.length===0,'combat starter');
fund(subject,{1277:1,303:1,301:1,311:1});
expect(!subject.r11.want12&&subject.r11.spent>0&&subject.w.cash===500-subject.r11.spent&&resident.getInventory().getAmount(1277)===1,'sword purchase');
for(var tryWear=0;tryWear<5&&resident.getEquipment().getAmount(1277)===0;tryWear++){
 combatWear127(subject,1277,3);worktime(10,[subject]);
}
expect(resident.getEquipment().getAmount(1277)===1&&resident.getInventory().getAmount(1277)===0&&combatReq127(resident,1277),'wield');
subject.fish=JSON.parse(String(J("Earn").fish(resident,3000,0)));
expect(subject.fish.caught===subject.fish.cooked+subject.fish.burnt,'earned meals');
print('FISH',JSON.stringify(subject.fish));
print('SWORD',subject.w.cash,JSON.stringify(items11(resident.getEquipment())));
place([subject],3233,3295);
var mgr16=slayerManager126(resident);
expect(!mgr16.hasTask()&&api16.canBeAssigned(resident,SlayerTasks126.BIRDS),'eligible native contract');
assignBird(subject);
var fighter=new (J('Fight'))(resident),batch=0;
do{
 var tally16=JSON.parse(String(fighter.run(batch===0?4000:64000,360000))),out16=snapshot(subject);
 out16.evidence=tally16;
 print('COMBAT_RESULT',batch,JSON.stringify(tally16));
 writeCase('combat.json',out16);
 if(fs0.exists(P0.get('../stop-at-checkpoint')))break;
 batch++;
}while(batch<300&&tally16.reason==='running');