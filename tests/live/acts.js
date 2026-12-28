function labScenario(t,live,p){
 var z=lab,S18=lw18,N=nick(p);function said(from,b,re){return lab.lines.slice(from).filter(function(q){return (!b||q[1]===nick(b))&&re.test(q[2])})[0]}
 if(!z.ph){z.ph='greet';z.v=live.filter(function(v){return free20(v.b)})[0];var r=z.v.r11;for(var k=0;k<6;k++)social19.meet(r,N,0,k?'talk':'help','Varrock');
  var c=r.cognitive13.relationships['p:'+N];c.spoke=-90000;S18.note(r,N,'w','whip',0);S18.person(r,N,false).at=0;last.seconds+=9000;S18.person(r,N,false).f[0][3]=1;z.from=0;z.at=t;labSay('NOTE',['bond',bond32(r,N)]);live.forEach(function(q){if(q!==z.v)q.r11.said17=last.seconds+900})}
 if(z.ph==='greet'){z.v.next=age+9;labMove(p,z.v.b);var a=said(0,z.v.b,/wb|back|hey/i);
  if(a||t-z.at>90){labOK(!!a,'log-in greeting: '+(a?a[2]:'none')+' '+S18.stats.greeted);z.ph=a&&/whip|saving/i.test(a[2])?'yes':'events';z.at=t;z.from=lab.lines.length;if(z.ph==='yes'){lastSpeak=0;labHear('yes')}}return true}
 if(z.ph==='yes'){z.v.next=age+9;if(t-z.at>10){a=said(z.from,z.v.b,/./);labOK(a&&/gz|jealous|nice/i.test(a[2]),'bare "yes" is understood: '+(a&&a[2]));z.ph='events';z.at=t}return true}
 if(z.ph==='events'){
  var pr=null;live.forEach(function(a){live.forEach(function(b){if(!pr&&a!==b&&dist(a.b.getLocation(),b.b.getLocation())<=8&&a.b.getLocation().getZ()===b.b.getLocation().getZ())pr=[a,b]})});if(!pr)return true;
  var key18=function(s){return String(s).toLowerCase()},knows=function(k,who){return S18.state(pr[1].r11,false).t.some(function(e){return e[0]===k&&e[1]===key18(who)&&e[5]===0})};
  planObservation20(pr[0].r11,pr[0].b,'death',0);labOK(knows('d',pr[0].r11.name),'a bystander saw the death');
  labMove(p,pr[1].b);activity6(p,'SelfDeathEvent',null);labOK(knows('d',N),'and saw the player die');
  var G=J('core.game.node.item.GroundItemManager'),n=S18.town().news.length;G.create(new Item(4151),p.getLocation(),p);activity6(p,'NPCKillEvent',null);z.pr=pr;z.ph='drop';z.at=t;z.from=lab.lines.length;return true}
 if(z.ph==='drop'){labMove(p,z.pr[1].b);z.pr[1].next=age+9;z.pr[1].r11.said17=0;if(t-z.at<5)return true;if(t-z.at===5){labOK(S18.town().news.some(function(e){return e[0]==='r'&&e[1]===N&&e[2]===4151}),'the whip drop became news: '+JSON.stringify(S18.town().news))}
  if(t-z.at>30){a=said(z.from,null,/whip/i);labSay('NOTE',['reaction',a||'none']);
   J('core.game.node.item.GroundItemManager').getItems().toArray().forEach?0:0;
   var id=[379,453,444,536,1515,563,561,560].filter(function(i){return S.items[i]})[0];if(id){S18.town().px[id]=Math.floor(S.items[id].p/2);S18.town().pxAt=0;last.seconds+=86400;S18.market();labOK(S18.town().news.some(function(e){return e[0]==='p'&&e[2]===id&&e[1]==='up'}),'price jump became news: '+S18.say(null,S18.town().news.filter(function(e){return e[0]==='p'})[0]))}
   z.ph='bye';z.at=t}return true}
 if(z.ph==='bye'){ // The life schedule says this resident is about to stop playing.
  if(!z.g){z.g=live.filter(function(v){return free20(v.b)&&safeDeparture13(v)&&!v.activity14})[0];if(!z.g)return true;z.end=last.seconds+60;z.name=z.g.w.name;z.pres=presenceLW14;presenceLW14=function(w){var q=z.pres(w);return w.name===z.name?{online:true,until:last.seconds+50}:q};z.from=lab.lines.length;z.at=t;z.life=lifeEnabled13();z.gb=z.g.b;labSay('NOTE',['life',z.life,!!z.g.w.life13])}
  if(!z.bye){z.g.next=age+5;z.g.r11.said17=0;live.forEach(function(q){if(q!==z.g)q.r11.said17=last.seconds+900});labMove(p,z.gb);}
  a=said(z.from,z.gb,/gtg|cya|bye|off/i);if(a&&!z.bye){z.bye=t;labOK(true,'said goodbye: '+a[2])}
  if(z.bye&&!here20(z.gb)){labOK(true,'and logged off '+(t-z.bye)+' ticks later, profile kept: '+!!last.ai11.profiles['p_'+z.name.toLowerCase()]);z.ph='fight';z.at=t}
  else if(t-z.at>260){labOK(false,'goodbye '+JSON.stringify([z.bye,z.life,S18.stats]));z.ph='fight';z.at=t}return true}
 if(z.ph==='fight'){
  if(!z.f){z.f=live.filter(function(v){return free20(v.b)&&!v.activity14&&!v.pending12&&!v.studyTrip16&&!v.follow18&&!v.logout13})[0];if(!z.f)return true;labSay('NOTE',['fighter',z.f.w.name]);var b=z.f.b,M=null;
   [[2673,3712],[3253,3266],[2910,4450],[3295,3180]].forEach(function(q){if(M)return;p.setLocation(new L(q[0],q[1],0));RM.move(p);if(p.getProperties().isMultiZone())M=q});labSay('NOTE',['multi',M]);
   if(!M){z.ph='end';return true}
   b.getPulseManager().clear();b.getWalkingQueue().reset();b.setLocation(new L(M[0]+2,M[1],0));RM.move(b);z.f.r11.traits.social=80;z.f.r11.traits.risk=60; // Fixture: put both in a multi-combat area.
   z.npc=J('core.game.node.entity.npc.NPC').create(41,new L(M[0]+1,M[1]+2,0));z.npc.init();S18.follow(z.f,p,true);z.f.next=0;z.at=t;z.hp=-1;return true}
  if(t-z.at>=3&&!p.getProperties().getCombatPulse().getVictim()){p.getSkills().setLevel(3,99);p.getSkills().setLifepoints(99);p.getProperties().getCombatPulse().attack(z.npc)}if((t-z.at)%3===0&&t-z.at<16)labSay('NOTE',[t-z.at,String(p.getProperties().getCombatPulse().getVictim()),!!z.f.follow18,z.f.b.getLocation()+'',z.f.next-age,z.f.b.inCombat(),z.f.b.getWalkingQueue().hasPath(),!!z.f.studyTrip16,z.f.activity14||0,p.isActive(),p.getLocation()+'']);
  if(S18.stats.assists){labOK(true,'joined the fight '+(t-z.at)+' ticks in, target '+z.npc.getName());z.ph='end'}
  else if(t-z.at>60){labOK(false,'assist '+JSON.stringify([z.npc.isActive(),z.f.b.getProperties().isMultiZone(),z.npc.getProperties().isMultiZone(),String(p.getProperties().getCombatPulse().getVictim()),!!z.f.follow18,z.f.b.getLocation()+'']));z.ph='end'}return true}
 if(z.ph==='end'){labOK(S18.stats.errors===0,'module errors '+S18.stats.errors);labSay('NOTE',S18.stats);labEnd()}
 return true
}
