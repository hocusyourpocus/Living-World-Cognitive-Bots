'use strict';
// Transform the verified copy in memory. A changed or ambiguous hook is an
// integration error, never grounds for silently skipping or duplicating it.
module.exports=function journey(source){
 function replace(find,put){
  const i=source.indexOf(find);
  if(i<0||source.indexOf(find,i+1)!==-1)throw Error('Journey hook mismatch: '+find.slice(0,70));
  source=source.slice(0,i)+put+source.slice(i+find.length);
 }
 function after(anchor,extra){replace(anchor,anchor+extra)}
 function before(anchor,extra){replace(anchor,extra+anchor)}
 // Study navigation. No extra graph nodes, direct movement or XP.
 after('function route20(r,s,from,known,maps){',
  'var blocked14=lw14Enabled()?LW14Journey.blocked(r,last.seconds,from,maps.nodes):{};');
 replace('trainingGraph16.find(maps.nodes,maps.graph,from,goals,{},230)',
  'trainingGraph16.find(maps.nodes,maps.graph,from,goals,blocked14,230)');
 replace('trainingGraph16.find(maps.nodes,maps.graph,from,known,{},230)',
  'trainingGraph16.find(maps.nodes,maps.graph,from,lw14Enabled()?LW14Journey.alternatives(r,s,known,last.seconds):known,blocked14,230)');
 replace('if(d<=max){score[n.name]=d;open[n.name]=1}',"if(d<=max&&!(blocked&&(blocked['@>'+n.name]||blocked['!>'+n.name]))){score[n.name]=d;open[n.name]=1}");
 replace("if(blocked&&blocked[best+'>'+e.to])return;", "if(blocked&&(blocked[best+'>'+e.to]||blocked['!>'+e.to]))return;");
 after('function studyStop16(v,success){var t=v.studyTrip16,r=v.r11;if(!t)return false;',
  'var interrupted14=lw14Enabled()&&!success&&LW14Journey.interrupted(v,t);if(lw14Enabled()&&!success&&!interrupted14)LW14Journey.leg(v,t,false);');
 before('endRoute20(v,t,success);',
  'if(interrupted14){v.next=age+8;return true;}');
 replace('if(d<=8){t.i++;t.legAt=age;', 'if(d<=8){if(lw14Enabled()){LW14Journey.leg(v,t,true);v.studyNav17=null;}t.i++;t.legAt=age;');
 after('function studyWalk17(v,dest){var b=v.b,l=b.getLocation(),distance=dist(l,dest),key=String(dest),state=v.studyNav17;',
  'if(lw14Enabled())LW14Journey.beginLeg(v,l);');
 before('if(age-state.progress>140){navMetrics17.stalled++;',
  'if(lw14Enabled()&&LW14Journey.doorway(v,dest,state))return true;');
 // studyStop16 clears the same navigation record. Keep it until the failure
 // observer can distinguish attempted movement from a path-budget wait.
 replace('navMetrics17.stalled++;v.studyNav17=null;return studyStop16(v,false)',
  'navMetrics17.stalled++;if(!lw14Enabled())v.studyNav17=null;return studyStop16(v,false)');
 replace('while(state.cursor<state.tiles.length&&attempts<3){if(!path())break;',
  'while(state.cursor<state.tiles.length&&attempts<3){if(!path()){if(lw14Enabled()&&!attempts){state.wait14=true;state.progress=Math.min(age,state.progress+8);}break;}if(lw14Enabled())state.attempts14=(state.attempts14||0)+1;');
 // A blocked surveyed staircase/ladder should not repeat until a long timeout.
 before('slayerOption127(b,o,a[4]);r.nav=null;r.linkAt=age+20;',
  'if(lw14Enabled()&&!LW14Journey.permitLink(r,a,l.getZ(),last.seconds)){var deny14=v.slayerDenied126||(v.slayerDenied126={});deny14[r.key]=age+1200;slayerMetrics126.blocked++;return false;}');
 // Death event and recovery. No native transaction or skill pulse is replayed.
 after('planner19.observe(r,kind,value,now,place);',
  "if(lw14Enabled()&&kind==='death'&&r.role==='resident')LW14Journey.death(r,now,hazardKey13(b));");
 after('function safeFight20(b,r){',
  'if(lw14Enabled()&&LW14Journey.safeUntil(r,last.seconds,hazardKey13(b))>last.seconds)return false;');
 after('if(b.inCombat()){combatDecision(v);return}if(observeOutcome12(v))return;',
  'if(lw14Enabled()&&LW14Journey.recover(v))return;');
 after('if(r.slayerUsed126&&slayerFinishCombat126(v))return true;',
  'if(lw14Enabled())return LW14Journey.defend(v);');
 replace("if(cognitiveEnabled13()&&cognition13.shouldAvoid(r,last.seconds,hazardKey13(n))){r.goal='Recover and choose safer fights';",
  "if(cognitiveEnabled13()&&(cognition13.shouldAvoid(r,last.seconds,hazardKey13(n))||lw14Enabled()&&LW14Journey.safeUntil(r,last.seconds,hazardKey13(n))>last.seconds)){r.goal='Recover and choose safer fights';");
 // Operate on native requirement-filtered IDs only. Never assume an issued
 // request has actually transferred or equipped anything.
 before('if(best&&(!combatAtBank127(v)||age<(v.gearUpgrade127||0)))return best;',
  'if(lw14Enabled())return LW14Journey.gear(v,eligible,style,false);');
 replace('if(bag.getAmount(id)>=4)return {id:id,req:{}}}',
  'if(bag.getAmount(id)+(lw14Enabled()?eq.getAmount(id):0)>=4)return {id:id,req:{}}}'+
  'if(lw14Enabled()){var bb14=LW14Journey.bankAmmo(v,ids);if(bb14)return bb14;}');
 before('return slots.contains(java.lang.Integer.valueOf(id))&&combatReq127(b,id)',
  'if(lw14Enabled()&&LW14Journey.wearBlocked(v,id))return false;');
 after('function combatSupply127(v,req){',
  'if(lw14Enabled()){withdrawReserve15(v,req);if(Object.keys(req).every(function(k){return has12(v.b,+k,req[k]);}))return true;}');
 replace('if(!fallback&&supplyPossible126(v,req))fallback={spell:sp,req:req}',
  'if(!fallback&&(lw14Enabled()?LW14Journey.affordable(v,req)>=0:supplyPossible126(v,req)))fallback={spell:sp,req:req}');
 before('if(!op)return false;new ScriptAPI(b).interact(b,item,op);combatMetrics127.wear++;',
  'if(lw14Enabled()&&!LW14Journey.requestWear(v,id,slot,!!op))return false;');
 replace('if(s===18&&combatArmorWear127(v,style,task))return null;',
  'if(lw14Enabled()?LW14Journey.armour(v,style,task):s===18&&combatArmorWear127(v,style,task))return null;');
 return source;
};
