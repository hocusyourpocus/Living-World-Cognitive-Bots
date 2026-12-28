(function(){
 var enabled=mode16==='C',observe=mode16==='O';
 if(mode16!=='A')expect(lw16On()===enabled,'expected decision owner');
 last.ai11.world16='wproof16';
 var sample=[];
 for(var i=0;i<12;i++){
  var u=actor('Sample '+(200+i),0,10,1);
  u.r11.curriculum12=null;
  var t=chooseSkill12(u);sample.push(t);
  expect(t>=0&&t<=23&&questAllows20(u.b,t),'legal native choice '+i);
  expect(!!u.r11.individual16===enabled,'only enabled owner saves '+i)
 }
 print('PLAN16',JSON.stringify(sample));if(enabled)expect(sample.filter(function(k,j){return sample.indexOf(k)===j}).length>=3,'distinct resident decisions');
 var first=ask('what motivates you?');ask('why?');ask('fav color?');
 ask('any setbacks?');ask('what did you buy last?');
 if(enabled){
  expect(first&&r.individual16,'native motive and voice');
  planObservation20(r,b,'blocked',10);
  var setback=ask('any setbacks?');expect(/fishing/i.test(setback),'verified blocked training recall');
  ask('why?');ask('who do you trust?',{silent:true});
  expect(!lw16.stats.errors&&lw16.stats.decisions>=12,'no adapter faults')
 }else expect(!r.individual16,'no added data during off or observation');
 if(observe)expect(lw16.stats.observed>=12,'shadow proposals collected')
})();