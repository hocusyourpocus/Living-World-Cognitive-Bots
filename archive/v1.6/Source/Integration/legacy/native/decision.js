// Real 1.3 planner entry point, including the shared 1.4 override when enabled.
(function(){
 var configured=typeof lw14Configured!=='undefined';
 var enabled=configured&&lw14Enabled();
 expect(enabled===EXPECT14,'1.4 switch matches selected branch');
 var before=configured?lw14Counts.plans:0;
 for(var k=30;k<190;k+=20){
  var actor=extraRoster[k],sk=actor.b.getSkills(),lv=[];
  for(var i=0;i<24;i++)lv.push(+sk.getStaticLevel(i));
  actor.r11.curriculum12=null;
  var chosen=chooseSkill12(actor);
  expect(chosen>=0&&chosen<24&&lv[chosen]<99&&questAllows20(actor.b,chosen),'eligible selection '+k);
  expect(enabled?!!(actor.r11.worldSkills14&&actor.r11.worldSkills14.turn>0):!actor.r11.worldSkills14,'planner history '+k);
  print('SELECT14',nick(actor.b),chosen);mark11(actor.r11);
 }
 expect((configured?lw14Counts.plans:0)-before===(enabled?8:0),'1.4 decisions only on enabled branch');
 expect(!brainStats20.errors,'integrated planner clean');
 print('V14_MODE','MODE15');
})();