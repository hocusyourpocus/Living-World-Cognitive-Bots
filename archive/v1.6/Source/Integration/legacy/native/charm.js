// Cross-check native team, group and activity eligibility with the 1.4 charm route.
// Route fields are staged, no route completion, rewards or XP inferred.
(function(){
 if(typeof lw14Enabled!=='function'||!lw14Enabled())return;
 var actor=extraRoster[220],b=actor.b,r=actor.r11,bag=b.getInventory();
 function ticket(){return {at:age,when:last.seconds,attempts:0,returning:false}}
 var prior=bag.getAmount(12158),money=actor.w.cash;
 function conserved(){
  expect(bag.getAmount(12158)===prior&&actor.w.cash===money,'no charm or GP granted during a blocked route')
 }
 expect(!questAllows20(b,23),'fresh test actor lacks Wolf Whistle');
 actor.charmTrip14=ticket();
 expect(!lw14Charm(actor)&&!actor.charmTrip14&&actor.charmRetry14===age+300,'quest access revocation releases pending charm trip');
 conserved();
 var start=initResident19(actor,r);
 expect(start&&start.completed===start.implemented&&start.summoning>=4&&questAllows20(b,23),'native normal resident Summoning prerequisite');
 r.plan='train';r.planUntil=last.seconds+500;r.intention19.pick=5;r.targetSkill=5;r.curriculum12={skill:23,until:age-1};
 actor.charmRetry14=0;
 actor.charmTrip14=ticket();
 expect(protectedLW14(actor)&&!safeDeparture13(actor)&&!chooseActivity14(actor)&&!actor.activity14,'charm trip blocks minigame recruitment and automatic departure');
 actor.pending12={s:23};
 expect(!lw14Charm(actor)&&actor.charmTrip14&&actor.pending12.s===23,'pending native pulse cannot start charm route');
 actor.pending12=null;
 actor.nativeTrade14={};
 expect(!lw14Charm(actor)&&actor.charmTrip14,'native trade cannot start charm purchase');
 actor.nativeTrade14=null;
 actor.charmTrip14.at=age+1;
 expect(!lw14Charm(actor)&&!actor.charmTrip14,'clock rollback releases charm reservation');
 actor.charmRetry14=0;
 actor.charmTrip14=ticket();
 actor.charmTrip14.when=last.seconds-2101;
 expect(!lw14Charm(actor)&&!actor.charmTrip14,'stale charm trip expires');
 actor.charmRetry14=0;
 p.setLocation(b.getLocation());
 expect(mayInviteTeam22(b,p,5),'idle actor can accept player training');
 actor.charmTrip14=ticket();
 var race=readyRace20(b,p,5);
 expect(!race&&!ok32(b,5)&&!mayInviteTeam22(b,p,5),'charm gate blocks conflicting Prayer race, group and pair');
 actor.pending12={s:23};
 expect(nativeTradeStart14(p,b)&&!tradeModule14(b)&&!tradeModule14(p)&&actor.pending12.s===23,'busy action handles player request without opening escrow');
 actor.pending12=null;
 actor.studyTrip16={s:23,at:age,legAt:age,target:'shop:6971',route:[{x:2931,y:3448}],i:0};
 var invite=mayInviteTeam22(b,p,5);
 print('ROUTE_GATE',JSON.stringify({team:!!invite,race:!!race,group:!!ok32(b,5),goal:r.curriculum12.skill,trip:actor.studyTrip16.s}));
 var joined=startTeam22(b,p,5,teamGoal22(b,p,5));
 print('ROUTE_OVERLAP',!!joined,!!actor.charmTrip14,!!actor.studyTrip16);
 expect(!joined&&!invite&&!ok32(b,5),'charm study route rejects conflicting team');
 actor.charmTrip14=null;
 expect(!mayInviteTeam22(b,p,5)&&!ok32(b,5),'other-skill study route blocks recruitment');
 actor.studyTrip16=null;
 actor.outing14={at:last.seconds,checked:last.seconds,until:last.seconds+150,phase:'travel'};
 expect(!mayInviteTeam22(b,p,5)&&!ok32(b,5)&&!readyRace20(b,p,5),'active cooking trip rejects conflicting Prayer');
 actor.outing14=null;
 actor.summonOrder126={12158:1};
 expect(!mayInviteTeam22(b,p,5)&&!ok32(b,5)&&!readyRace20(b,p,5),'Summoning order rejects conflicting Prayer');
 actor.summonOrder126=null;
 actor.studyTrip16=null;
 actor.charmTrip14=null;
 if(!joined)expect(startTeam22(b,p,5,teamGoal22(b,p,5)),'can join after charm route ends');
 actor.charmTrip14=ticket();
 expect(!lw14Charm(actor)&&!actor.charmTrip14&&teamFor22(p)&&teamFor22(p).s===5,'player training commitment takes priority over stale charm trip');
 finishTeam22(teamFor22(p),'reset');
 conserved();
 mark11(r);transaction();expect(last&&!err&&!brainStats20.errors,'save route probe');
})();