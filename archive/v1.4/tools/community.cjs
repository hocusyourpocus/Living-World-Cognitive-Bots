'use strict';
// Apply only to the inspected script in the staging process. Never reads or
// writes an archive. The caller supplies LW14Community and both feature gates.
module.exports = function community(source) {
  function edit(before, after) {
    const index = source.indexOf(before);
    if (index < 0 || index !== source.lastIndexOf(before))
      throw Error('Community: missing or ambiguous anchor ' + before.slice(0, 75));
    source = source.slice(0,index) + after + source.slice(index + before.length);
  }
  if (source.includes('function presenceLW14(')) throw Error('Community hooks already present');
  const marker = 'function eligible13(w){if(!lifeEnabled13())return true;';
  edit(marker, `
function presenceLW14(w){
 var a=lifeAccount13(w);
 if(a.id!==String(w.name).toLowerCase())return {online:false,reason:'identity'};
 return LW14Community.presence(a,last.seconds,population13,13)
}
// Relative scheduler deadlines do not survive a reset of host age.
function waitingLW14(until,span){return age<until&&until-age<=span}
function protectedLW14(v){
 return !!(lw14Committed(v)||v.studyTrip16||v.hunterTrip126||v.rcTrip12||v.trap12||
     v.slayerRoute126||v.summonOrder126||v.nativeTrade14||v.activity14||
     v.r11&&(v.r11.farmTrip25||v.r11.essenceTrip127||v.r11.rcAbyss127))
}
function enterLW14(list){
 var next=LW14Community.entry(list,entryCursor13,
  function(i){return !residents[i]&&!reserved[i]&&!(volunteers[i]>age)},
  function(w){return w&&w.name&&eligible13(w)&&!occupiedName12(w.name,null)});
 entryCursor13=next.next;
 if(next.index<0)entryRetry13=age+(list.length>256?1:10);
 return next.index
}
function resumeLW14(w){
 var profiles=last.ai11&&last.ai11.profiles,who=String(w.name).toLowerCase(),r=profiles&&profiles['p_'+who];
 if(r&&String(r.name).toLowerCase()===who&&LW14Community.finish(r,'interrupted',last.seconds))mark11(r)
}
` + marker + 'if(lw14Enabled())return presenceLW14(w).online;');
  edit('function login13(w){if(lifeEnabled13())', 'function login13(w){if(lw14Enabled())resumeLW14(w);if(lifeEnabled13())');
  edit('function safeDeparture13(v){if(!v||!activeWorker(v)||counter18.waiting(v)||activityBusy14(v))return false;',
    'function safeDeparture13(v){if(!v||!activeWorker(v)||counter18.waiting(v)||activityBusy14(v)||lw14Enabled()&&protectedLW14(v))return false;');
  edit('if(eligible13(v.w)){v.logout13=false;continue}v.logout13=true;',
    'if(eligible13(v.w)||lw14Enabled()&&(protectedLW14(v)||v.b.inCombat())){v.logout13=false;continue}v.logout13=true;');
  edit('!lifeEnabled13()||age<lifeAt13||!residents.length',
    '!lifeEnabled13()||(lw14Enabled()?waitingLW14(lifeAt13,5):age<lifeAt13)||!residents.length');
  edit('if(!len||lifeEnabled13()&&age<entryRetry13)return -1;for(var j=0;j<len;j++)',
    'if(!len||lifeEnabled13()&&(lw14Enabled()?waitingLW14(entryRetry13,10):age<entryRetry13))return -1;if(lw14Enabled()&&lifeEnabled13())return enterLW14(list);for(var j=0;j<len;j++)');

  // Keep one native queue and execute the normal portal/gangplank/boat
  // options. Never remove a queued resident until the server confirms exit.
  const root = 'function eligibleActivity14(v,k){';
  edit(root, `
function rangeLW14(k,l){
 return lw14Enabled()?(l.getZ()===0?LW14Community.radius(k):-1):60
}
function claimTrawlLW14(v){
 // The native roll remains valid. Failure to reach the net cannot tie up
 // a resident indefinitely or interrupt a social commitment.
 if(protectedLW14(v)||v.b.inCombat()||waitingLW14(v.retryNet14,100))return false;
 var b=v.b,l=b.getLocation();
 if(l.getZ()!==0||dist(l,new L(2666,3162,0))>LW14Community.radius('trawl'))return false;
 if(v.netUntil14===undefined||v.netUntil14-age>200)v.netUntil14=age+200;
 if(age<v.netUntil14&&(b.isTeleporting()||b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked()))return true;
 if(age<v.netUntil14&&trawlClaim15(v)){
  if(!trawlRolls15(b))v.netUntil14=undefined;
  return true
 }
 v.retryNet14=age+100;v.netUntil14=undefined;return false
}
function exitQueueLW14(v,a,s){
 if(waitingLW14(a.leaving14,60))return;
 var b=v.b;
 if(b.inCombat()||b.isTeleporting()||b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked())return;
 if(!a.leaving14)spotlight14.signal(spotState14(),s.key,last.seconds,'wait');
 a.leaving14=age+60;
 if(s.key==='cw'){
  var portal=findPortal14(b,[CW14.saradominLeaveLobbyPortal,CW14.zamorakLeaveLobbyPortal],20);
  if(portal)approachPortal14(v,portal)
 }else{
  var act=s.key==='trawl'?Act.getActivity('fishing trawler'):pcAct14(s.key);
  if(act){if(s.key==='trawl')act.removePlayer(b);else act.leave(b,false)}
 }
}
` + root);
  edit('dist(l,new L(d.location[0],d.location[1],0))<=60)activityPopulation14[k]',
    'dist(l,new L(d.location[0],d.location[1],0))<=rangeLW14(k,l))activityPopulation14[k]');
  edit('dist(l,new L(d.location[0],d.location[1],0))<=60&&(c.online||0)<d.limit',
    'dist(l,new L(d.location[0],d.location[1],0))<=rangeLW14(k,l)&&(c.online||0)<d.limit');
  edit("q.online++;q[s.state==='wait'?'waiting':'live']++}}catch(e){unifiedStats14.errors++}});",
    "q.online++;q[s.state==='wait'?'waiting':'live']++;if(lw14Enabled()&&s.state==='wait')activityPopulation14[s.key]=(activityPopulation14[s.key]||0)+1}}catch(e){unifiedStats14.errors++}});");
  edit('var a=spotlight14.update(spotState14(),last.seconds,choices,13);',
    'var a=lw14Enabled()?LW14Community.rotate(spotState14(),last.seconds,choices):spotlight14.update(spotState14(),last.seconds,choices,13);');
  edit('if(age-lastSpotScan14>=50){','if(age-lastSpotScan14>=50||lw14Enabled()&&age<lastSpotScan14){');
  edit('age<(v.rejoin14||0)','(lw14Enabled()?waitingLW14(v.rejoin14,200):age<(v.rejoin14||0))');
  edit('var r=v.r11,b=v.b,s=spotState14().active,keys=Object.keys(gameDefs14),best=null,score=0;',
    `var r=v.r11,b=v.b,s=spotState14().active,keys=Object.keys(gameDefs14),best=null,score=0;
 if(lw14Enabled()){
  // A match may have finished while the feature was disabled. Safe
  // departure above has already ruled out active queues or live rounds.
  if(LW14Community.finish(r,'interrupted',last.seconds)){mark11(r);return false}
  if(v.logout13||waitingLW14(v.bidLW14,69)||!safeFight20(b,r))return false;
  v.bidLW14=age+45+Math.abs(hash(r.name))%25;
  var windowLW=lifeEnabled13()?presenceLW14(v.w):{online:true};
  if(!windowLW.online||!LW14Community.ready(r,last.seconds,windowLW.until))return false;
  if(s&&(s.from>last.seconds||s.until<=last.seconds||last.settings.spotlight14===0))s=null
 }`);
  edit('var q=spotlight14.preference(input);if(q>score)',
    'var q=spotlight14.preference(input);if(lw14Enabled())q=LW14Community.interest(r,k,input,q,d.minimum,activityPopulation14[k]);if(q>score)');
  edit('v.activity14={key:best,at:age,next:age,joined:false,live:false};',
    'if(lw14Enabled()&&!LW14Community.begin(r,best,last.seconds))return false;v.activity14={key:best,at:age,next:age,joined:false,live:false};');
  edit("var key=v.activity14.key;v.activity14=null;if(key==='cw')recoverCWGear14(v);v.rejoin14=age+200;v.r11.goal='Resume training';v.r11.planUntil=0;v.r11.curriculum12=null;",
    `var ended=v.activity14,key=ended.key;v.activity14=null;if(key==='cw')recoverCWGear14(v);v.rejoin14=age+200;
 if(!lw14Enabled()||!LW14Community.finish(v.r11,ended.earned14?'earned':ended.live?'no reward':ended.joined?'queue exit':'unreachable',last.seconds)){
  v.r11.goal='Resume training';v.r11.planUntil=0;v.r11.curriculum12=null
 }`);
  edit("}else if(age-a.at>1800&&s.key!=='cw'){var act=pcAct14(s.key);",
    "}else if(lw14Enabled()&&age-a.at>1800){exitQueueLW14(v,a,s)}else if(age-a.at>1800&&s.key!=='cw'){var act=pcAct14(s.key);");
  edit('if(trawlRolls15(b)>0&&trawlClaim15(v))return true;',
    'if(trawlRolls15(b)>0&&(lw14Enabled()?claimTrawlLW14(v):trawlClaim15(v)))return true;');
  edit('if(age<a.next)return true;a.next=age+10;var s=gameState14(b);',
    `if(lw14Enabled()&&age<a.at){a.at=age;a.next=age;delete a.leaving14}
 if(age<a.next)return true;a.next=age+10;var s=gameState14(b);`);
  edit('if(a.joined&&a.live){observeMatch14(b,null,v);finishActivity14(v);return true}',
    'if(a.joined&&(a.live||lw14Enabled())){observeMatch14(b,null,v);finishActivity14(v);return true}');

  // Use native deltas, not lobby entries or travel. Allow only a verified
  // participant from the original match to receive the bonus.
  edit("if(completed&&active&&v&&v.r11)planObservation20(v.r11,b,'success',0);",
    `if(lw14Enabled()){
    delete rounds14[uid];
    completed=LW14Community.earned(x,delta,String(b.getUsername()).toLowerCase());
    if(completed&&v&&v.activity14&&v.activity14.key===x.key)v.activity14.earned14=true
   }
   if(completed&&active&&v&&v.r11)planObservation20(v.r11,b,'success',0);`);
  edit('var n=spotlight14.award(spotState14(),{account:String(b.getUsername()),match:x.match,key:x.key,verified:true,active:active,base:Math.min(20,delta),now:last.seconds});',
    `var claimLW={account:String(b.getUsername()),match:x.match,key:x.key,verified:true,active:active,base:Math.min(20,delta),now:last.seconds,started:x.started14};
   var n=lw14Enabled()?(last.settings.spotlight14===0?0:LW14Community.bonus(spotState14(),spotlight14,claimLW,
      function(){return rewardNative14(b,x.key)},function(amount){grantNative14(b,x.key,amount)})):spotlight14.award(spotState14(),claimLW);`);
  edit('if(n&&grantNative14(b,x.key,n)){unifiedStats14.bonuses+=n;',
    'if(n&&(lw14Enabled()||grantNative14(b,x.key,n))){unifiedStats14.bonuses+=n;');
  edit('q.plays++;q.rewards+=Math.max(0,Math.min(20,delta));mark11(v.r11)',
    'if(!lw14Enabled()||completed){q.plays++;q.rewards+=Math.max(0,Math.min(20,delta))}mark11(v.r11)');
  edit("moves:0,combat:false,at:''}}", "moves:0,combat:false,at:''};if(lw14Enabled()){x.account14=String(b.getUsername()).toLowerCase();x.started14=last.seconds}}");
  return source;
};
