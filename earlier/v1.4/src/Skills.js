/* An overlay on the existing resident planner. All observed levels and gains
 * come from the host, never from an expected recipe yield or a scheduled job. */
var LW14Skills = (function () {
 'use strict';
 var method=['accurate','defensive','aggressive','combat','ranged','bury','cast','range','tree',
  'carve','spot','light','leather','smelt','ore','herbs','obstacle','pickpocket','assignment',
  'patch','altar','trap','house','pouch'];
 var gates={15:'DRUIDIC_RITUAL',20:'RUNE_MYSTERIES',23:'WOLF_WHISTLE'};
 var danger={0:1,1:1,2:1,3:1,4:1,6:1,18:1};
 var help={7:10,9:8,11:8,13:14};
 var area={morytania:'PRIEST_IN_PERIL',etceteria:'THE_FREMENNIK_TRIALS',lletya:'MOURNINGS_END_PART_I',
           ancient:'DESERT_TREASURE',garden:'PRINCE_ALI_RESCUE',dragon:'DRAGON_SLAYER',scimitar:'MONKEY_MADNESS'};
 function valid(i){return typeof i==='number' && (i|0)===i && i>=0 && i<24}
 function allowed(i,has,place){
  if(!valid(i))return false;
  if(gates[i]&&(!has||!has(gates[i])))return false;
  if(place&&(!Object.prototype.hasOwnProperty.call(area,place)||!has||!has(area[place])))return false;
  return true;
 }
 function state(r,now){
  var p=r.worldSkills14;
  if(!p || p.v!==1)p=r.worldSkills14={v:1,turn:0,at:now,rows:{},resume:-1,until:0,last:''};
  if(now<p.at){
   p.resume=-1;p.until=0;
   Object.keys(p.rows).forEach(function(k){var o=p.rows[k];o.retry=0;o.fail=0;o.when=now});
  }
  p.at=now;return p;
 }
 function row(p,i){
  return p.rows[i]||(p.rows[i]={seen:p.turn,used:p.turn,fail:0,retry:0,highest:0,when:0});
 }
 function blocked(r,i,now,why){
  if(!valid(i)||['budget','pending','busy','in-transit','scene-pending'].indexOf(why)>=0)return;
  var p=state(r,now),a=row(p,i);
  if(a.fail&&now-a.when<6)return;
  a.fail=Math.min(6,a.fail+1);a.when=now;a.retry=now+Math.min(240,10*Math.pow(2,a.fail-1));
  a.reason=String(why||'blocked').slice(0,36);p.last=method[i]+' / '+a.reason;
  if(why==='supplies'&&help[i]!==undefined){p.resume=i;p.until=now+300}
 }
 function earned(r,i,now,delta,level){
  if(!valid(i)||!(delta>0&&isFinite(delta))||!(level>=1&&level<=99))return false;
  var p=state(r,now),a=row(p,i);
  a.when=now;a.highest=Math.max(a.highest,level);a.fail=0;a.retry=0;delete a.reason;
  if(i===p.resume){p.resume=-1;p.until=0}
  if(help[p.resume]===i)a.supported=now;
  return true;
 }
 // ids have passed server eligibility and the existing skill cooldowns.
 function pick(r,now,ids,lv,base,ctx){
  var p=state(r,now),win=-1,score=-Infinity,seen={},i,priority;
  if(p.until<=now)p.resume=-1;
  if(ctx.busy)return -1;
  p.turn++;
  for(var k=0;k<ids.length;k++){
   i=ids[k];
   if(!valid(i)||seen[i]||!(lv[i]>=1&&lv[i]<99)||(!ctx.safe&&danger[i])||
      !allowed(i,ctx.hasQuest))continue;
   seen[i]=true;
   var a=row(p,i),gap=p.turn-a.used;
   if(a.retry>now)continue;
   var material=ctx.material&&ctx.material[i];
   // Personality and the original planner break ties. A difficult skill
   // cannot permanently starve, even with a full inventory of other inputs.
   priority=(i===base?30:0)+(i===ctx.focus?12:0)+(material?22:0)+Math.min(28,gap)-a.fail*4;
   if(p.resume===i&&material)priority+=90;
   if(p.resume>=0&&help[p.resume]===i&&!(ctx.material&&ctx.material[p.resume]))priority+=45;
   if(gap>=36)priority=500+gap+(i===base?0.1:0);
   if(i===ctx.agreed)priority=1000000+gap;
   if(priority>score){win=i;score=priority}
  }
  if(win<0){p.last='deferred';return -1}
  row(p,win).used=p.turn;p.last=method[win];
  return win;
 }
 function summarize(r){
  var p=r.worldSkills14;
  if(!p)return 'Awaiting training';
  var keys=Object.keys(p.rows),blocked=0,earned=0;
  keys.forEach(function(k){var q=p.rows[k];if(q.retry>p.at)blocked++;if(q.highest)earned++});
  return p.last+' | XP observed in '+earned+' skills | cooling down '+blocked;
 }
 return {method:method,gates:gates,allowed:allowed,blocked:blocked,earned:earned,pick:pick,summary:summarize};
})();
