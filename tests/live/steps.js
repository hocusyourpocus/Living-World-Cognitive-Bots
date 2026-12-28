function labSpoke(from,b,re){return lab.lines.slice(from).filter(function(q){return (!b||q[1]===nick(b))&&re.test(q[2])})[0]}
function labScenario(t,live,p){
 var z=lab;if(z.step===undefined||!z.phase)z.phase='level';
 function next(n){z.phase=n;z.at=t;z.v=null;z.from=lab.lines.length}
 function calm(v){return !v.b.inCombat()&&free20(v.b)&&!v.b.getWalkingQueue().hasPath()&&!v.b.getPulseManager().hasPulseRunning()&&!(v.r11.said17>last.seconds)&&!lw17.state(v.r11,true).used}
 if(t%10===0&&z.v)labMove(p,z.v.b);
 if(z.phase==='level'){
  if(!z.v){z.v=live.filter(calm)[0];if(!z.v)return true;var sk=z.v.b.getSkills();labMove(p,z.v.b);if(!z.near){z.near=t}if(t-z.near<4){z.v=null;return true}
   planObservation20(z.v.r11,z.v.b,'xp',10);var need=sk.getExperienceByLevel(20)-Number(sk.getExperience(10))+1,rate=Number(sk.getExperienceMultiplier?sk.getExperienceMultiplier():1)||1;
   sk.addExperience(10,need/rate,false);labMove(p,z.v.b);z.at=t;labSay('NOTE',['level now',sk.getStaticLevel(10)])}
  var hit=labSpoke(0,z.v.b,/20 fishing/);
  if(hit){labOK(true,'real XP event produced: '+hit[2]);labSay('NOTE',['emotes',lw17.stats.emotes]);next('gz')}
  else if(t-z.at>120){labOK(false,'level reaction');next('gz')}
  return true}
 if(z.phase==='gz'){
  if(t-z.at<90)return true;
  if(!z.g||t-z.g>50){if(z.tries>=5){labOK(false,'no gz after 5 levels');next('emote');return true}
   z.tries=(z.tries||0)+1;z.g=t;var c=live.filter(function(v){return free20(v.b)&&!(v.r11.said17>last.seconds)}).sort(function(a,b){function q(v){return RM.getLocalPlayers(v.b,7).size()}return q(b)-q(a)});z.v=c[0]||live[0];p.getSkills().setStaticLevel(8,z.tries*10-1)}
  if(t%2===0)labMove(p,z.v.b);
  if(t-z.g===12)p.getSkills().setStaticLevel(8,z.tries*10);
  var g=labSpoke(z.from,null,/gz|grats/i);
  if(g){labOK(true,'someone nearby noticed the player level: '+g[1]+': '+g[2]);next('emote')}
  return true}
 if(z.phase==='emote'){
  if(!z.v){z.v=live.filter(calm)[0];if(!z.v)return true;z.e=lw17.stats.emotes;labMove(p,z.v.b);labHear(nick(z.v.b)+', wave');z.at=t}
  if(lw17.stats.emotes>z.e){labOK(true,'waved when asked');next('death')}else if(t-z.at>60){z.k=(z.k||0)+1;if(z.k>5){labOK(false,'wave');next('death')}else next('emote')}
  return true}
 if(z.phase==='death'){
  if(!z.v){z.v=live.filter(calm)[0];if(!z.v)return true;z.d=z.v.r11.events?z.v.r11.events.deaths:0;z.v.b.getSkills().setLifepoints(1);z.v.b.getImpactHandler().manualHit(z.v.b,20,J('core.game.node.entity.combat.ImpactHandler$HitsplatType').NORMAL);z.at=t;z.first=lw17.state(z.v.r11,true)}
  var x=lw17.state(z.v.r11,true);
  if(x.log.some(function(e){return e[0]==='d'})){labOK(true,'native death remembered '+JSON.stringify(x.log));next('free')}
  else if(t-z.at>120){labOK(false,'native death');next('free')}
  return true}
 if(t%40===0&&live.length)labMove(p,live[Math.floor(t/40)%live.length].b);
 if(t%50===0){var walk=live.filter(function(v){return v.b.getWalkingQueue().hasPath()});z.w=(z.w||0)+walk.length;z.r=(z.r||0)+walk.filter(function(v){return v.b.getSettings().isRunToggled()}).length}
 if(t===labTicks-1){labSay('MOVE',['moving samples',z.w,'running',z.r]);labOK(!lw17.stats.errors,'no module errors')}
 return false
}
