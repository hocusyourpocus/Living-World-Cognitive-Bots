// Trigger the actual command handler and the commit point. These trips are synthetic.
(function(){
 if(typeof lw14Enabled!=='function'||!lw14Enabled())return;
 var charmer=extraRoster[189],cook=extraRoster[190],other=extraRoster[191],oldCount=studyTrips16;
 var owned={317:2},independent={1511:1};
 cook.outing14={phase:'travel',at:last.seconds,checked:last.seconds,until:last.seconds+120,order:owned};
 cook.r11.want12=owned;cook.outingTeam14={at:last.seconds};
 cook.studyTrip16={s:7,at:age,legAt:age,target:'cook:3181:3410',route:[{x:3181,y:3410}],i:0};
 charmer.charmTrip14={at:age,when:last.seconds,attempts:0,returning:false};
 charmer.studyTrip16={s:23,at:age,legAt:age,target:'shop:6971',route:[{x:2931,y:3448}],i:0};
 var foreignRoute={s:8,at:age,legAt:age,target:'GE',route:[{x:3166,y:3488}],i:0};
 var nativePending={s:8,at:age};
 other.studyTrip16=foreignRoute;other.pending12=nativePending;
 studyTrips16+=3;
 other.r11.want12=independent;
 var stats=lw14Counts.plans,oldSlots=charmer.b.getInventory().getAmount(12158);
 function toggle(mode){
  describe20(p,'botcognition',['botcognition',mode],function(line){print('TOGGLE',line)});
  transaction();
  expect(!!last&&!err&&lw14Enabled()===(mode==='on'),'runtime command '+mode);
 }
 toggle('off');
 var flags={charm:!!charmer.charmTrip14,charmRoute:!!charmer.studyTrip16,cooking:!!cook.outing14,cookRoute:!!cook.studyTrip16,owner:!!cook.outingTeam14,order:cook.r11.want12===owned,slots:studyTrips16-oldCount-1};
 print('OFF_FLAGS',JSON.stringify(flags));
 expect(!flags.charm&&!flags.cooking&&!flags.owner&&!flags.order,'cognition off releases v1.4 reservations and ownership');
 expect(!flags.charmRoute&&!flags.cookRoute&&flags.slots===0,'cognition off counts each owned route exactly once');
 expect(other.studyTrip16===foreignRoute&&other.pending12===nativePending,'unrelated study trip and pending pulse survive toggle');
 expect(!lw14Charm(charmer)&&charmer.b.getInventory().getAmount(12158)===oldSlots,'disabled charm acquisition inert');
 expect(lw14Counts.plans===stats&&other.r11.want12===independent,'unrelated order and decision count preserved while off');
 toggle('on');
 print('ON_FLAGS',!!charmer.charmTrip14,!!cook.outing14,cook.r11.want12===owned);
 expect(!charmer.charmTrip14&&!cook.outing14&&!cook.r11.want12&&!charmer.studyTrip16&&!cook.studyTrip16,'re-enable cannot resurrect stale trips');
 other.studyTrip16=null;other.pending12=null;
 cook.r11.want12=null;other.r11.want12=null;studyTrips16=oldCount;
 mark11(charmer.r11);mark11(cook.r11);mark11(other.r11);transaction();
 expect(last&&!err&&lw14Enabled(),'runtime settings saved');
})();