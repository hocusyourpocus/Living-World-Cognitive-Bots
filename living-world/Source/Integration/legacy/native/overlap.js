// Use a live 1.3 five-member consented training group. Only the training focus
// is perturbed. No manually granted gains or supplies are used by this probe.
(function(){
 var enabled=typeof lw14Enabled==='function'&&lw14Enabled();
 var original=gprofile.curriculum12,demand=gprofile.want12;
 expect(chosenSkill===5,'fixture prayer cohort');
 if(enabled){
  expect(lw14Committed(gBot),'signed group counts as commitment');
  expect(!safeDeparture13(gBot),'population scheduler cannot force departure during group');
 }
 gprofile.curriculum12={skill:8,until:age+20};gprofile.want12=null;
 expect(select20(gBot)===(enabled?chosenSkill:8),'social goal overrides idle plan only when enabled');
 gprofile.curriculum12={skill:8,until:age+20};gprofile.want12={1511:1};
 expect(select20(gBot)===8&&gprofile.want12[1511]===1,'group does not erase a pending order');
 gprofile.curriculum12={skill:7,until:age+20};
 expect(tradePurpose22(gprofile,317)==='Cooking','legacy raw shrimp trade purpose');
 expect((tradePurpose22(gprofile,383)==='Cooking')===enabled,'expanded fish purpose respects switch');
 gprofile.curriculum12=original;gprofile.want12=demand;
 [15,20,23].forEach(function(skill){
  var quest=J('content.data.Quests')[skill===15?'DRUIDIC_RITUAL':skill===20?'RUNE_MYSTERIES':'WOLF_WHISTLE'];
  expect(!!questAllows20(gb,skill)===!!api12.isQuestComplete(gb,quest),'actual quest permission '+skill);
 });
})();