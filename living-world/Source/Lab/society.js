// Cognitive Bots 1.8: rules checked in the server, then real chat through the real ingress.
function labScenario(t,live,p){
 var z=lab,S18=lw18;
 function calm(v){return free20(v.b)&&!S18.busy(v.b)&&!v.pending12&&!v.activity14&&!v.nativeTrade14&&!v.studyTrip16&&!v.logout13&&!v.follow18&&!v.go18}
 function hush(){live.forEach(function(v){if(z.v&&v!==z.v&&dist(v.b.getLocation(),p.getLocation())<12)v.r11.said17=last.seconds+600})}
 if(!z.ph){z.ph='rules';z.only=String(java.lang.System.getProperty('lab.only')||'')}
 if(z.ph==='rules'){
  labOK(S18.on()&&S18.stats.errors===0,'module is on');
  var r=live[0].r11,x=live[1].r11,n=last.seconds,i,e=S18.about('d',r.name,'Varrock',0),bad=0,worse=0;
  labOK(!r.soc18||S18.valid(r.soc18,r),'state valid');
  // Damage
  r.soc18={v:1,b:'junk',t:[[1]]};S18.state(r,false);labOK(r.soc18===undefined,'damaged notes are dropped, resident kept');
  r.soc18={v:1,b:Number(r.birth16||0),t:[],p:[],own:[],d:[99,0,0,0],dt:0,buy:0};S18.state(r,false);labOK(r.soc18===undefined,'out of range personality change is dropped');
  // Size
  for(i=0;i<60;i++)S18.learn(r,['d','a_long_name'+(i%20),'Barbarian Village',0,Math.floor(n),1,'another_long_n']);
  for(i=0;i<6;i++){S18.note(r,'some_player'+i,'w','dragon scimmy',0);S18.note(r,'some_player'+i,'g',10,80)}
  var st=S18.state(r,true);labOK(JSON.stringify(st).length<=900&&S18.valid(JSON.parse(JSON.stringify(st)),r)&&st.t.length<=5&&st.p.length===3,'fullest notes are '+JSON.stringify(st).length+' bytes, '+[st.t.length,st.p.length,S18.valid(JSON.parse(JSON.stringify(st)),r)]);delete r.soc18;
  // Rumours
  for(i=0;i<400;i++){var k='dlbrs'[i%5],q=[k,'bob',k==='l'?10:k==='d'?'Varrock':k==='s'?'':1333,k==='l'?50:k==='d'||k==='s'?0:40000,Math.floor(n),0,''],f=S18.retell(live[i%live.length].r11,q);
   if(f[0]!==q[0]||f[1]!=='bob'||f[4]!==q[4]||f[5]!==1||!f[6])bad++;if(f[2]!==q[2]||f[3]!==q[3])worse++;if(f[0]==='l'&&f[3]>98)bad++}
  labOK(bad===0&&worse>20&&worse<200,'retelling never changes who or what kind of event; '+worse+' of 400 got details wrong');
  for(i=0;i<5;i++)S18.learn(x,['s','bob','',0,Math.max(0,Math.floor(n)-i*31),1,'z']);
  labOK(S18.heard(x,'bob')===-.4&&!no32(x,'bob'),'five bad rumours only nudge ('+S18.heard(x,'bob')+') and never cause a refusal');delete x.soc18;
  // Places
  r.traits.risk=20;S18.learn(r,['d','bob','Varrock',0,Math.floor(n),1,'z']);
  labOK(JSON.stringify(S18.run('route',0,r,['Varrock','Falador']))==='["Falador","Varrock"]'&&JSON.stringify(S18.run('route',0,r,['Varrock']))==='["Varrock"]','a place someone died at moves to the back, the only place stays');delete r.soc18;
  // Drift
  var old=r.traits.social,ls=last.seconds;for(i=0;i<40;i++){last.seconds+=7*3600;S18.drift(r,0,1)}last.seconds=ls;
  labOK(r.traits.social-old<=12&&r.traits.social-old>=Math.min(12,100-old)-1,'personality moved '+(r.traits.social-old)+' points in 40 chances');
  r.traits.social=old;delete r.soc18;for(i=0;i<9;i++)S18.drift(r,0,1);labOK(r.traits.social===old+1,'only one step in six hours');r.traits.social=old;delete r.soc18;
  // Money
  var m={};live.forEach(function(v){var w=S18.wallet(v.r11);m[w]=(m[w]||0)+1});labOK(Object.keys(m).length>=3,'money types '+JSON.stringify(m));
  // Clans
  var c=S18.found(live[2].b,live[3].b,live[2].r11,live[3].r11);labOK(c&&/^[A-Z]\w+ [A-Z]\w+$/.test(c.name)&&S18.clanOf(live[2].r11.name)===c,'clan founded: '+(c&&c.name));
  for(i=0;i<40;i++)S18.enroll(c,{name:'fake'+i});labOK(c.m.length===25,'clan stops at 25');c.m.slice(2).forEach(function(q){S18.leave(c,q)});labOK(c.m.length===2,'members can leave');
  z.clan=c;z.script=null;z.ph=z.only||'pick';z.set=0;z.at=t;return true
 }
 var SETS=[
  {n:'gossip',prep:function(v){S18.learn(v.r11,['d','zed_the_bold','Varrock',0,Math.floor(last.seconds)-300,1,'old_mate']);S18.learn(v.r11,['l','rosie','10'*1,60,Math.floor(last.seconds)-200,0,''])},
   q:[['any gossip?',/60 fishing/i],['really?',/saw|there|yep/i],['any other news?',/died/i],['who told you that?',/old.?mate/i],['is that true?',/said|think/i],['where was it',/varrock/i],['what do people say about me',/./],['do you know rosie',null],['what do you spend money on',/./]]},
  {n:'memory',q:[['im saving for a whip',/./],['do you remember me',/whip/i],['im going for 70 fishing',/./],['do you remember what i said',null],['what are you training?',/./],['how are you?',/./]]},
  {n:'wait',q:[['wait here',/ok|sure|cant/i,function(v){return !!v.wait18}]]},
  {n:'follow',prep:function(v){v.wait18=null;v.r11.traits.social=80},q:[['follow me',/lead|sure|behind/i,function(v){return !!v.follow18}]],walk:1},
  {n:'stop',same:1,prep:function(v){},q:[['stop following me',/ok|alright/i,function(v){return !v.follow18}]]},
  {n:'clan',clan:1,prep:function(v){v.r11.traits.social=80},q:[['are you in a clan?',/yeah|of us|[A-Z]/],['who is in your clan?',/./],['can i join your clan?',/sure|yeah|welcome/i,function(){return z.clan.pl.indexOf(nick(p))>=0}],['can i join your clan',/already/i],['i am leaving the clan',/ok/i,function(){return z.clan.pl.length===0}]]},
  {n:'train',prep:function(v){v.r11.traits.social=80;v.r11.traits.patience=80},q:[['want to train fishing together?',/./],['lets train woodcutting',/./]]},
  {n:'game',game:1,prep:function(v){v.r11.traits.social=80},q:[['wanna do castle wars?',/yeah|sure|omw/i,function(v){z.g=v;return !!v.go18}]],go:1}];
 if(java.lang.System.getProperty('lab.follow')){var F2=SETS.filter(function(q){return q.n==='follow'||q.n==='stop'});SETS=[];for(var q9=0;q9<7;q9++)SETS=SETS.concat(F2)}
 if(z.v&&!z.walk&&z.ph==='talk'){if(!z.v.follow18)z.v.next=age+12;if(t%3===0)labMove(p,z.v.b);hush()}
 if(z.ph==='pick'){
  var s=SETS[z.set];if(!s){z.ph='buy';z.at=t;z.v=null;return true}
  if(!s.same){var c=live.filter(function(v){return calm(v)&&(!s.game||S18.canPlay(v,'cw'))&&(!s.clan||S18.clanOf(v.r11.name)===z.clan)&&(s.clan||!z.used||z.used.indexOf(v.w.name)<0||s.game)});
   if(!c.length){if(t-z.at>450){labOK(false,'nobody free for '+s.n);z.set++;z.at=t}return true}z.v=c[0];(z.used=z.used||[]).push(z.v.w.name)}
  z.s=s;if(s.prep)s.prep(z.v);z.script=s.q.slice();z.q=null;z.wait=0;z.ph='talk';labMove(p,z.v.b);labSay('NOTE',['---',s.n,z.v.w.name]);return true}
 if(z.ph==='talk'){
  if(t<z.wait)return true;
  if(z.q){var got=lab.lines.slice(z.from).filter(function(q){return q[1]===nick(z.v.b)}),a=got.length?got[0][2]:'';labSay('CHAT',[z.v.w.name,z.q[0],a||'(silence)']);
   if(z.q[1]){labOK(a&&z.q[1].test(a)&&(!z.q[2]||z.q[2](z.v)),z.s.n+': "'+z.q[0]+'" -> '+(a||'(silence)'))}z.q=null}
  if(!z.script.length){z.at=t;
   if(z.s.walk){z.walk=1;z.ph='walk';z.pos=[z.v.b.getLocation().getX(),z.v.b.getLocation().getY()];return true}
   if(z.s.go){z.ph='go';return true}
   z.set++;z.ph='pick';return true}
  z.q=z.script.shift();labMove(p,z.v.b);z.from=lab.lines.length;lastSpeak=0;labHear(nick(z.v.b)+', '+z.q[0]);z.wait=t+9;return true}
 if(z.ph==='walk'){ // The player moves nine tiles away on reachable ground, the bot has to walk there.
  if(!z.dest){var l=z.v.b.getLocation(),i,m,d;for(i=0;i<16&&!z.dest;i++){d=new L(l.getX()+[9,-9,0,0,7,-7,7,-7,5,-5,0,0,4,4,-4,-4][i],l.getY()+[0,0,9,-9,7,-7,-7,7,0,0,5,-5,4,-4,4,-4][i],l.getZ());m=PF.find(l,d);var e9=m&&m.getPoints().peekLast();if(e9&&e9.getX()===d.getX()&&e9.getY()===d.getY())z.dest=d}
   if(!z.dest){labSay('NOTE','no reachable spot');z.walk=0;z.set++;z.ph='pick';return true}
   p.setLocation(z.dest);RM.move(p);z.at=t;z.v.next=0;z.max=0;z.lx=null;return true}
  var h=dist(z.v.b.getLocation(),p.getLocation()),lx=z.lx;if(t-z.at>9&&t-z.at<18){var pm=PF.find(z.v.b.getLocation(),p.getLocation()),pts=pm?Java.from(pm.getPoints().toArray()).map(function(q){return q.getX()+','+q.getY()}):0;labSay('NOTE',['step',t-z.at,z.v.b.getLocation()+'',p.getLocation()+'',z.v.b.getWalkingQueue().hasPath(),pm&&pm.isSuccessful(),pts,z.v.next-age,z.v.b.getWalkingQueue().isRunning(),z.v.b.getPulseManager().hasPulseRunning()])}if((t-z.at)%6===1&&t-z.at>6)labSay('NOTE',['walk',z.v.w.name,t-z.at,h,z.v.follow18&&[z.v.follow18.until-age,z.v.follow18.lost],z.v.next-age,z.v.pending12||0,!!z.v.nativeTrade14,!!z.v.activity14,!!z.v.studyTrip16,!!z.v.logout13,z.v.b.inCombat(),z.v.b.getWalkingQueue().hasPath(),z.v.b.getLocks().isInteractionLocked(),counter18.waiting(z.v),z.v.b.getLocks().isMovementLocked(),z.v.b.getLocation()+'',p.getLocation()+'',pathsLeft]);z.lx=[z.v.b.getLocation().getX(),z.v.b.getLocation().getY()];if(lx)z.max=Math.max(z.max,Math.abs(lx[0]-z.lx[0]),Math.abs(lx[1]-z.lx[1]));
  if(h<=2||t-z.at>60){labOK(h<=2&&z.max<=2,'it walked over on foot in '+(t-z.at)+' ticks, now '+h+' tiles away, fastest step '+z.max);z.walk=0;z.dest=null;z.set++;z.ph='pick'}return true}
 if(z.ph==='go'){var g=z.g||z.v;if(g.activity14&&g.activity14.key==='cw'&&!z.went){z.went=t;labOK(true,'it set off for castle wars '+(t-z.at)+' ticks after agreeing')}
  if(z.went&&(dist(g.b.getLocation(),new L(gameDefs14.cw.location[0],gameDefs14.cw.location[1],0))<30||g.activity14&&(g.activity14.joined||g.activity14.live))){labOK(true,'and arrived '+(t-z.went)+' ticks later');z.set++;z.ph='pick';z.at=t}
  else if(t-z.at>700){labOK(false,'castle wars promise: '+JSON.stringify([z.went,g.activity14,g.b.getLocation()+'',S18.stats]));z.set++;z.ph='pick';z.at=t}return true}
 if(z.ph==='buy'){
  // Fixture: goods on the market and some savings. The bot decides, shop12 settles.
  if(!z.b){var b=live.filter(function(v){return calm(v)&&S18.wallet(v.r11)==='impulse buyer'&&!v.before11&&!v.training11&&combatAtBank127(v)&&v.b.getInventory().freeSlots()>5})[0];
   if(!b){if(t-z.at>500){labSay('NOTE','no impulse buyer near a bank');z.ph='brb';z.at=t}return true}
   z.b=b;b.w.cash=60000;b.r11.want12=null;b.r11.want=null;[1137,1101,1059,1712,1704,1725,1067,1191,1333,1061].forEach(function(id){put(id,3)});b.r11.bankReady=true;b.r11.atBank=age;S18.state(b.r11,true).buy=0;last.seconds+=601;z.gp=labGP();z.n0=S.town.length;z.at=t;labSay('NOTE',[Object.keys(S.items).length].concat([1137,1101,1059,1712,1704,1725,1067,1191,1333,1061].map(function(id){return [id,S.items[id]&&S.items[id].p,stock(id),combatReq127(b.b,id),String(J('core.cache.def.impl.ItemDefinition').forId(id).getConfiguration('equipment_slot',-1)),lw17.taste(b.r11,'i'+id)]})));return true}
  var v=z.b;if(S18.stats.buys){labOK(true,'impulse purchase settled, cash left '+v.w.cash);labOK(Math.abs(labGP()-z.gp-500*(S.town.length-z.n0))<1e-6,'no GP created or lost: '+(labGP()-z.gp)+' with '+(S.town.length-z.n0)+' new residents');z.ph='brb';z.at=t;return true}
  if(t%5===0&&!v.pending12){if((t-z.at)%50===0)labSay('NOTE',['why',S18.state(v.r11,false).buy,last.seconds,v.w.cash,v.r11.want12,v.r11.want,!!v.pending12,!!v.before11,!!v.activity14,v.b.inCombat(),v.b.getInventory().freeSlots(),combatAtBank127(v),S18.wallet(v.r11)]);v.look18=0;v.r11.bankReady=true;v.r11.atBank=age;v.next=age+6;S18.run('shop',null,v)}
  if(t-z.at>250){labOK(false,'no purchase '+JSON.stringify([[S18.state(v.r11,false).buy,last.seconds,v.r11.want12,v.r11.want,!!v.pending12,!!v.before11,!!v.activity14,v.b.inCombat(),v.b.getInventory().freeSlots(),combatAtBank127(v),v.look18],v.w.cash,S18.stats,v.r11.want12]));z.ph='brb';z.at=t}return true}
 if(z.ph==='brb'){
  if(!z.w){var q=live.filter(calm)[0];if(!q)return true;z.w=q;q.b.getWalkingQueue().reset();q.brb18={until:age+40};q.r11.said17=last.seconds+240;z.at=t;z.v=null;labMove(p,q.b);z.from=lab.lines.length;z.spot=String(q.b.getLocation());return true}
  if(t-z.at===10){z.spot=String(z.w.b.getLocation());labHear(nick(z.w.b)+', hello');z.from=lab.lines.length}
  if(t-z.at===35){labOK(!lab.lines.slice(z.from).some(function(q){return q[1]===nick(z.w.b)}),'silent while away');labOK(String(z.w.b.getLocation())===z.spot&&!!z.w.brb18,'and standing still')}
  if(t-z.at>35)labMove(p,z.w.b);
  if(t-z.at>110||t-z.at>42&&lab.lines.slice(z.from).some(function(q){return q[1]===nick(z.w.b)&&/back/i.test(q[2])})){labOK(!z.w.brb18&&lab.lines.slice(z.from).some(function(q){return q[1]===nick(z.w.b)&&/back/i.test(q[2])}),'said it was back after '+(t-z.at)+' ticks');z.ph='end'}
  return true}
 if(z.ph==='pairs'){ // Two residents meet in front of the player, through the real meeting code.
  if(!z.pa){var best=null,i,j;for(i=0;i<live.length;i++)for(j=0;j<live.length;j++)if(i!==j&&calm(live[i])&&calm(live[j])&&dist(live[i].b.getLocation(),live[j].b.getLocation())<=4&&(!z.met||!z.met[live[i].w.name+live[j].w.name]))best=[live[i],live[j]];
   if(!best&&t-z.at>25){var fr=live.filter(calm).filter(function(v){return !z.met||!Object.keys(z.met).some(function(k){return k.indexOf(v.w.name)===0})});if(fr.length>1){fr[1].b.getWalkingQueue().reset();fr[1].b.setLocation(fr[0].b.getLocation());RM.move(fr[1].b);best=[fr[0],fr[1]]}}
   if(!best){if(t-z.at>300){labOK(z.talks>2,'conversations between residents '+(z.talks||0)+', only '+(z.talks||0)+' pairs met');z.ph='end'}return true}
   z.pa=best;(z.met=z.met||{})[best[0].w.name+best[1].w.name]=1;var a=best[0],b=best[1];[[a,b],[b,a]].forEach(function(q){for(var k=0;k<5;k++)social19.meet(q[0].r11,q[1].r11.name,last.seconds-900+k*100,'help','Varrock')});
   a.r11.traits.social=b.r11.traits.social=70;S18.state(a.r11,true).t=[];S18.state(b.r11,true).t=[];
   if((z.talks||0)%2===0)S18.learn(a.r11,[['d','zed','Varrock',0,Math.floor(last.seconds),0,''],['l','zed',10,70,Math.floor(last.seconds),0,''],['b','zed',1333,40000,Math.floor(last.seconds),0,'']][(z.talks||0)/2%3]);
   labMove(p,a.b);socialPending13=null;reply=null;lastSpeak=GW.getTicks()-300;z.from=lab.lines.length;z.pt=t;follow22=null;[[a,b],[b,a]].forEach(function(q){var c=q[0].r11.cognitive13;delete c.pairAt19;Object.keys(c.relationships).forEach(function(k){delete c.relationships[k].pair});c.emotion&&(c.emotion.fear=0)});a.b.getPulseManager().clear();b.b.getPulseManager().clear();pair20(a.b,b.b,a.r11,b.r11,true);
   if(!socialPending13||!socialPending13.lines||!socialPending13.lines.ticket19||!socialPending13.lines.ticket19.soc18)labSay('NOTE',['ordinary or none',!!socialPending13,free20(a.b),free20(b.b),lab.lines.length-z.from]);return true}
  z.pa.forEach(function(v){v.next=age+5});
  if(t-z.pt>55){var LL=lab.lines.slice(z.from).filter(function(q){return q[1]===nick(z.pa[0].b)||q[1]===nick(z.pa[1].b)});LL.forEach(function(q){labSay('CHAT',[q[1],q[2]])});labSay('CHAT',['--']);if(LL.length>=3)z.talks=(z.talks||0)+1;z.pa=null;z.at=t;if(z.talks>=5){labOK(S18.stats.told>0&&S18.stats.chains>=4,'5 longer conversations, news passed on '+S18.stats.told+' times');z.ph='end'}}
  return true}
 if(z.ph==='end'){labOK(S18.stats.errors===0,'module errors '+S18.stats.errors);labSay('NOTE',S18.stats);labEnd();return true}
 return true
}
