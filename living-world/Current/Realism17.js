/* Living World Cognitive Bots 1.7 prototype. Everyday conversation, opinions,
 * stories from recorded events, and one personal dream item per resident.
 *
 * Loaded by Autonomy11.js from local/livingworld/Realism17.js and evaluated in
 * its scope. ES5, no timers, no network, no language model. It never grants
 * items, GP or XP: dream items are bought by the existing shop12 path from real
 * market stock, and only a server receipt marks one as bought.
 *
 * Turn everything off with -Dlivingworld.realism17=off. The only saved state is
 * r.real17, at most 1,000 bytes per resident and usually under 300. Older versions ignore it. */
(function(){
 'use strict';
 var MODE='on';
 try{MODE=String(java.lang.System.getProperty('livingworld.realism17')||'on').toLowerCase()}catch(ex){}
 var DAY=86400,LOG=10,CAP=1000;
 var stats={first:0,fallback:0,deflect:0,events:0,reactions:0,plans:0,waits:0,bought:0,dropped:0,pauses:0,lapses:0,runs:0,emotes:0,avoided:0,remarks:0,errors:0};
 var talks={},talkCount=0,levels={},pending=null,seenAt={},nextAmbient=0,nextReact=0,watched={},lastWatch=0;

 function on(){return MODE!=='off'&&typeof lw15Enabled==='function'&&lw15Enabled()}
 function now(){return Number(last.seconds)}
 function mix(s){
  var h=5381,i;s=String(s);
  for(i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;
  h=((h^(h>>>16))*40503)>>>0;return (h^(h>>>11))>>>0
 }
 function whole(n,hi){return typeof n==='number'&&n>=0&&n<=hi&&Math.floor(n)===n}
 function skill(k){return String(skillKeys12[k]).toLowerCase()}
 function lv(b,k){return Number(b.getSkills().getStaticLevel(k))}

 /* ---- Saved state ---- */
 function fresh(r){return {v:1,b:Number(r.birth16||0),log:[],dream:null,next:0,got:0}}
 function valid(x,r){
  if(!x||typeof x!=='object'||x.v!==1||x.b!==Number(r.birth16||0)||!Array.isArray(x.log)||x.log.length>LOG||
   !(x.next>=0&&x.next<1e12)||!whole(x.got,1e6)||JSON.stringify(x).length>CAP)return false;
  for(var i=0;i<x.log.length;i++){
   var e=x.log[i];
   if(!Array.isArray(e)||e.length!==5||!/^[ldbsg]$/.test(e[0])||!whole(e[1],65535)||!whole(e[2],2147483647)||!whole(e[3],1e12)||
    typeof e[4]!=='string'||!/^[A-Za-z '.-]{0,32}$/.test(e[4]))return false
  }
  if(!pairs(x.fav,function(k){return whole(k,23)})||!pairs(x.spots,function(k){return typeof k==='string'&&/^[A-Za-z '.-]{2,32}$/.test(k)}))return false;
  var d=x.dream;
  return d===null||!!(d&&item(d.id)&&whole(d.at,1e12)&&whole(d.seen,2147483647)&&whole(d.ready,1e12)&&whole(d.miss,999))
 }
 // Optional [thing, times] lists, so notes from an earlier build still load.
 function pairs(a,ok){return a===undefined||Array.isArray(a)&&a.length<=5&&a.every(function(e){return Array.isArray(e)&&e.length===2&&ok(e[0])&&whole(e[1],9999)})}
 function tally(a,what){
  var i;a=a||[];
  for(i=0;i<a.length;i++)if(a[i][0]===what){if(++a[i][1]>=500)a.forEach(function(e){e[1]=Math.ceil(e[1]/2)});return a}
  if(a.length<5)a.push([what,1]);
  else{a.sort(function(u,z){return z[1]-u[1]});if(--a[4][1]<1)a[4]=[what,1]}
  return a
 }
 function top(a){return (a||[]).reduce(function(u,z){return !u||z[1]>u[1]?z:u},null)}
 // One personality: the older traits and this resident's own quirks count equally.
 var TRAIT={polite:'social',dawdle:'-ambition',restless:'-ambition',chatty:'social',silly:'social'};
 function quirk(r,name){
  var t=TRAIT[name],n=t&&r.traits?Number(r.traits[t.replace('-','')])/100:NaN;
  return n>=0&&n<=1?(taste(r,name)+(t.charAt(0)==='-'?1-n:n))/2:taste(r,name)
 }
 // A full check serializes the notes, so repeat it only every ten minutes. The
 // stamp is hidden: it is never saved, and loaded or replaced notes lack it.
 function sound(x,r){
  var c=x&&typeof x==='object'?x.ok17:null,t=now();
  if(c&&c.b===x.b&&x.b===Number(r.birth16||0)&&t>=c.at&&t-c.at<600)return true;
  if(!valid(x,r))return false;
  if(c){c.at=t;c.b=x.b}else Object.defineProperty(x,'ok17',{value:{at:t,b:x.b},enumerable:false});
  return true
 }
 function state(r,create){
  if(!r||!r.name)return null;
  if(r.real17&&sound(r.real17,r))return r.real17;
  // Damaged or foreign notes are dropped. The resident itself is untouched.
  if(r.real17){delete r.real17;stats.dropped++}
  if(r.role!=='resident'||!create)return fresh(r);
  r.real17=fresh(r);mark11(r);return r.real17
 }
 function big(e){return e[0]==='g'||e[0]==='d'||e[0]==='l'&&(e[2]===99||e[2]>=20&&e[2]%10===0)}
 function note(r,kind,a,n,place){
  var x=state(r,true),log=x.log,i;
  log.push([kind,a,n,Math.floor(now()),/^[A-Za-z '.-]{1,32}$/.test(place||'')?place:'']);
  // Keep the last death and the big moments. Forget small things first.
  if(kind==='d')for(i=log.length-2;i>=0;i--)if(log[i][0]==='d'){log.splice(i,1)}
  while(log.length>LOG){
   for(i=0;i<log.length-1&&big(log[i]);i++);
   log.splice(i<log.length-1?i:0,1)
  }
  stats.events++;mark11(r)
 }
 function recall(r,kind,pick){
  var x=state(r,false),i;
  for(i=x.log.length-1;i>=0;i--)if(x.log[i][0]===kind&&(!pick||pick(x.log[i])))return x.log[i];
  return null
 }
 function ago(t){
  var d=now()-t;
  return d<600?'just now':d<3600?'a bit ago':d<DAY?'earlier':d<2*DAY?'yesterday':d<8*DAY?'a few days ago':'ages ago'
 }

 // A death makes that place unpleasant for a week, also after a restart.
 function scar(r,place){
  var e=recall(r,'d');return !!(e&&e[4]&&place&&e[4].toLowerCase()===String(place).toLowerCase()&&now()-e[3]<7*DAY)
 }
 // Prefer other known training places, but never block the only one.
 function route(r,goals){
  if(!Array.isArray(goals)||goals.length<2)return goals;
  var good=goals.filter(function(g){return !scar(r,g)});
  if(!good.length||good.length===goals.length)return goals;
  stats.avoided++;return good.concat(goals.filter(function(g){return scar(r,g)}))
 }

 /* ---- Dream items ---- */
 // [id, spoken name, style, [[skill, level]...], equipment slot, reason]
 var ITEMS=[
  [4151,'whip','melee',[[0,70]],3,'so fast for attack xp'],
  [4587,'dragon scimmy','melee',[[0,60]],3,'best str training weapon'],
  [1333,'rune scimmy','melee',[[0,40]],3,'way better than what i use now'],
  [1127,'rune platebody','melee',[[1,40]],4,'rune just looks good'],
  [1079,'rune platelegs','melee',[[1,40]],7,'want the full set'],
  [1163,'rune full helm','melee',[[1,40]],0,'want the full set'],
  [1725,'amulet of strength','melee',[],2,'hits a bit harder'],
  [861,'magic shortbow','range',[[4,50]],3,'spec is so good'],
  [857,'yew shortbow','range',[[4,40]],3,'fires nice and quick'],
  [9185,'rune cbow','range',[[4,61]],3,'broads and bolts from that are nice'],
  [2503,'black dhide body','range',[[4,70],[1,40]],4,'best range gear i can use'],
  [1135,'green dhide body','range',[[4,40],[1,40]],4,'proper range armour'],
  [1405,'mystic air staff','mage',[[6,40],[0,40]],3,'unlimited airs'],
  [1381,'staff of air','mage',[],3,'saves on air runes'],
  [4091,'mystic robe top','mage',[[6,40],[1,20]],4,'mystics look great'],
  [1712,'glory','any',[],2,'free teles to edge'],
  [6585,'fury','any',[],2,'best amulet there is'],
  [1331,'addy scimmy','melee',[[0,30]],3,'rune is too far off for now'],
  [1123,'addy platebody','melee',[[1,30]],4,'need better armour'],
  [1329,'mith scimmy','melee',[[0,20]],3,'steel is getting old'],
  [853,'maple shortbow','range',[[4,30]],3,'quick and hits ok'],
  [1731,'amulet of power','any',[],2,'good for everything'],
  [2570,'ring of life','any',[],12,'might save me one day'],
  [1359,'rune axe','skill',[[8,41]],-1,'cuts so much faster'],
  [1275,'rune pick','skill',[[14,41]],-1,'ore goes so much quicker'],
  [1050,'santa hat','rare',[],0,'just want to show it off'],
  [1038,'red party hat','rare',[],0,'everyone would stare']];
 function item(id){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i][0]===id)return ITEMS[i];return null}
 var guide={};
 // Reading a price must not add a new product to the market table.
 function peek(id){
  var v=S.items&&S.items[id],q,t=now();
  if(v)return Math.max(1,Math.floor(Number(v.p)));
  // The guide price is a database read. Ten minutes old is fine for wishing;
  // shop12 still charges the current price.
  q=guide[id];
  if(!q||t<q[1]||t-q[1]>=600)q=guide[id]=[Number(GE.hybridBase(+id,false)),t];
  return Math.max(1,Math.floor(q[0]))
 }
 function has(b,id){
  return b.getInventory().getAmount(id)>0||b.getEquipment().getAmount(id)>0||b.getBank().getAmount(id)>0
 }
 function taste(r,topic){return mix(String(r.name).toLowerCase()+'|'+topic)%1000/1000}
 function plan(v,x){
  var r=v.r11,b=v.b,cash=Number(v.w.cash)||0,best=null,score=0;
  x.next=now()+3600;
  if(taste(r,'dreamer')<.2){x.next=now()+DAY;mark11(r);return}
  ITEMS.forEach(function(q){
   var p=peek(q[0]),gap=0;
   if(q[2]==='rare'||p<800||p<=cash*.4||p>Math.max(130000,cash*30)||has(b,q[0]))return;
   q[3].forEach(function(k){gap=Math.max(gap,k[1]-lv(b,k[0]))});
   // Mostly something within reach. Now and then somebody starts out wanting a whip.
   var s=taste(r,'item'+q[0])*1.3+(q[2]===r.style?.35:q[2]==='skill'&&r.interests&&r.interests.indexOf(q[3][0][0])>=0?.35:0)+
    (stock(q[0])>0?.6:0)-Math.max(0,gap)/70-Math.max(0,Math.log(p/Math.max(2000,cash*4)))/9;
   if(best===null||s>score){score=s;best=[q[0],p]}
  });
  if(best){x.dream={id:best[0],at:Math.floor(now()),seen:Math.min(2147483647,best[1]),ready:0,miss:0};stats.plans++}
  mark11(r)
 }
 function ready(b,q){return q[3].every(function(k){return lv(b,k[0])>=k[1]})}
 function clearDream(r,x,wait){x.dream=null;x.next=Math.floor(now()+wait);mark11(r)}
 // Called from transactResident after ordinary supplies. Buying still goes
 // through shop12, which checks bank access, stock, space, price and GP.
 function shop(v){
  var r=v.r11,b=v.b,w=v.w;
  if(!r||r.role!=='resident'||!w||v.look17>now())return;
  v.look17=now()+30;
  var x=state(r,true),d=x.dream,t=now();
  if(!d){if(t>=x.next)plan(v,x);return}
  if(has(b,d.id)){clearDream(r,x,3*3600);return}
  var cost=peek(d.id),cash=Number(w.cash)||0;
  if(cash<Math.ceil(cost*1.02)+500){if(d.ready){d.ready=0;mark11(r)}return}
  if(!d.ready){d.ready=Math.floor(t);d.miss=0;mark11(r)}
  if(r.want12||r.want||v.pending12||v.before11||v.nativeTrade14||v.activity14||b.inCombat()||!ready(b,item(d.id))||!combatAtBank127(v))return;
  if(stock(d.id)<1){
   stats.waits++;v.look17=t+180;d.miss=Math.min(999,d.miss+1);mark11(r);
   if(d.miss>=30&&t-d.ready>8*3600){clearDream(r,x,600);return}
   if(d.miss%8===1)react(b,r,'wtb',['anyone selling '+article(item(d.id)[1])+' on the ge?','cant find '+article(item(d.id)[1])+' on the ge','got the gp but no one has '+article(item(d.id)[1])+' up'],.5);
   return
  }
  r.want12={};r.want12[d.id]=1;
  try{shop12(v)}finally{
   // A purchase that did not go through leaves no order behind.
   if(r.want12&&r.want12[d.id]){delete r.want12[d.id];if(!Object.keys(r.want12).length)r.want12=null}
  }
 }
 function receipt(v,kind,id,n,amount){
  var r=v.r11;if(!r||r.role!=='resident'||!(n>0))return;
  id=Number(id);
  var x=state(r,true),d=x.dream;
  if(kind==='purchase'&&d&&d.id===id){
   note(r,'g',id,Math.min(2147483647,Math.floor(amount)),place20(v.b));
   x.got++;stats.bought++;clearDream(r,x,(3+taste(r,'next'+x.got)*9)*3600);
   v.wear17={id:id,tries:6};
   var q=item(id)[1];
   react(v.b,r,'got',['finally got my '+q+'!!','got the '+q+' at last','no more saving, got my '+q+' :)','just bought '+article(q)+', im broke now'],1,taste(r,'dancer')<.5?'DANCE':'JUMP_FOR_JOY')
  }else if(kind==='purchase'&&amount>=5000&&!basics26[id])note(r,'b',id,Math.min(2147483647,n),'')
 }
 function wear(v){
  var q=v.wear17;if(!q||v.b.inCombat()||v.b.getWalkingQueue().hasPath()||v.pending12)return;
  var d=item(q.id);
  if(--q.tries<0||!d||d[4]<0||v.b.getEquipment().getAmount(q.id)>0||!combatReq127(v.b,q.id)){v.wear17=null;return}
  combatWear127(v,q.id,d[4])
 }
 // Extra GP kept back from other gear while saving. Supplies are never blocked.
 function reserve(base,r,cash){
  var x=r&&r.real17,d=x&&sound(x,r)&&x.dream;if(!d)return base;
  return base+Math.floor(Math.min(Number(cash)||0,peek(d.id)*1.05)*.6)
 }
 function saving(base,r,cash){
  var x=r&&r.real17,d=x&&sound(x,r)&&x.dream;
  return d&&!d.ready&&cash<peek(d.id)?base+18:base
 }

 /* ---- Habits: boredom, pauses, running, emotes ---- */
 // Each pick adds one unit of boredom with that skill, and every pick lets the
 // rest fade. Goals and preferences still decide; boredom only tips the balance.
 var bores={},boreCount=0;
 function bore(r,k){
  var q=bores[String(r.name).toLowerCase()];
  return q&&q[k]?q[k]*(3+5*quirk(r,'restless')):0
 }
 function picked(r,k){
  if(!whole(k,23))return;
  var key=String(r.name).toLowerCase(),q=bores[key],i;
  if(!q){if(boreCount>=4000){bores={};boreCount=0}q=bores[key]=[];boreCount++;for(i=0;i<24;i++)q.push(0)}
  for(i=0;i<24;i++)q[i]=q[i]<.02?0:q[i]*.85;
  q[k]+=1;
  if(r.role==='resident'){var x=state(r,true);x.fav=tally(x.fav,k);mark11(r)}
 }
 // Called when an ordinary resident is about to choose its next action.
 // Returns true when it hesitates instead. One roll for each new wait.
 function pause(v){
  var b=v.b,r=v.r11,roll;
  if(v.next===v.roll17||b.inCombat())return false;
  v.roll17=v.next;
  move(b,r);
  if(v.pending12||v.before11||v.activity14||v.nativeTrade14||v.hunterTrip126||v.rcTrip12||v.trap12||v.slayerRoute126||v.studyTrip16||v.outing14||v.puroPending127||
   b.getPulseManager().hasPulseRunning()||teamFor22(b)||circle32(b)||raceOf20(b))return false;
  roll=mix(r.name+'|p|'+age)%1000;
  var slow=quirk(r,'dawdle');
  if(roll<3+6*slow){v.next=age+18+mix(r.name+age+'l')%60;stats.lapses++}
  else if(roll<120+380*slow)v.next=age+1+mix(r.name+age+'s')%(2+Math.floor(3*slow));
  else return false;
  v.roll17=v.next;stats.pauses++;return true
 }
 // Run when there is energy for it. A few residents always walk.
 function move(b,r){
  var set=b.getSettings(),e=Number(set.getRunEnergy()),want=set.isRunToggled(),type=taste(r,'walker');
  if(type<.15)want=false;
  else if(want&&e<8)want=false;
  else if(!want&&e>25+60*type)want=true;
  if(want!==!!set.isRunToggled()){set.setRunToggled(want);stats.runs++}
 }
 var Emotes17=null;
 function emote(b,name){
  if(b.inCombat()||b.getWalkingQueue().hasPath()||b.getPulseManager().hasPulseRunning()||b.getLocks().isInteractionLocked()||!free20(b))return false;
  if(!Emotes17)Emotes17=J('core.game.node.entity.player.link.emote.Emotes');
  Emotes17.valueOf(name).play(b);stats.emotes++;return true
 }

 /* ---- Reactions nobody asked for ---- */
 function human(b,range){
  var it=RM.getLocalPlayers(b,range).iterator(),i;
  for(i=0;i<60&&it.hasNext();i++){var p=it.next();if(p&&!p.isArtificial()&&p.isActive())return p}
  return null
 }
 function react(b,r,kind,lines,chance,act){
  if(!last.settings.chat||pending||now()<nextReact||r.said17>now()||lw15Muted(b))return;
  if(mix(r.name+'|'+kind+'|'+now())%1000>=chance*1000)return;
  var p=human(b,8);if(!p||no32(r,nick(p)))return;
  pending={b:b,r:r,line:lines[mix(r.name+kind+now()+'w')%lines.length],when:age+3+mix(r.name+age)%6,end:age+60,act:act||''}
 }
 function pulse(){
  if(!on()||last.settings.chat<2){pending=null;return}
  watch();ambient();
  var q=pending;if(!q||age<q.when)return;
  if(age>q.end||!here20(q.b)){pending=null;return}
  if(!free20(q.b)||q.b.getSkills().getLifepoints()<=0||inbound21()||GW.getTicks()-lastSpeak<8||!human(q.b,9))return;
  pending=null;
  var s=LWVoice.style(lw15Voice(q.r),{now:now(),channel:'public',friend:false}),line=dress(q.line,s);
  if(!lw15Fits(line,nick(q.b))||!sendLine({b:q.b,name:nick(q.b)},line))return;
  stats.reactions++;if(q.act)emote(q.b,q.act);nextReact=now()+40;q.r.said17=now()+420
 }
 // Now and then a resident near a real player says something about its own life.
 function ambient(){
  if(pending||now()<nextAmbient||now()<nextReact||GW.getTicks()-lastSpeak<120||age%10)return;
  nextAmbient=now()+45;
  var it=Repo.getPlayers().iterator(),p=null,b,r,x,e,at,z,lines=[],i;
  while(it.hasNext()&&!p){p=it.next();if(!p||p.isArtificial()||!p.isActive())p=null}
  if(!p)return;
  var near=RM.getLocalPlayers(p,7).iterator(),list=[];
  for(i=0;i<40&&near.hasNext();i++){b=near.next();if(b&&b.isArtificial()&&free20(b)&&(r=profile20(b))&&r.role==='resident'&&!(r.said17>now())&&!no32(r,nick(p))&&quirk(r,'chatty')>.35)list.push([b,r])}
  if(!list.length)return;
  i=list[mix('a'+now())%list.length];b=i[0];r=i[1];x=state(r,false);at=place20(b);e=recall(r,'g');z=top(x.spots);
  if(e&&item(e[1])&&now()-e[3]<3600&&has(b,e[1]))lines=['loving this '+item(e[1])[1],'so glad i got the '+item(e[1])[1]];
  else if(at&&scar(r,at))lines=['died here '+ago(recall(r,'d')[3])+', hate this place','careful round here, i died '+ago(recall(r,'d')[3])];
  else if(x.dream&&mix(r.name+now())%3===0)lines=['still saving for '+article(item(x.dream.id)[1]),'one day ill have '+article(item(x.dream.id)[1])];
  else if(at&&z&&z[1]>=6&&z[0]===at)lines=['always end up back at '+at.toLowerCase(),'i spend way too much time here'];
  if(!lines.length)return;
  var before=pending;react(b,r,'ambient',lines,1);if(pending!==before){stats.remarks++;nextAmbient=now()+400}
 }
 // Notice levels gained by a real player standing nearby.
 function watch(){
  if(age-lastWatch<8&&age>=lastWatch)return;lastWatch=age;
  var it=Repo.getPlayers().iterator(),seen={},p,k,i;
  while(it.hasNext()){
   p=it.next();if(!p||p.isArtificial()||!p.isActive())continue;
   var who=nick(p),old=watched[who],cur=[],up=-1;
   for(k=0;k<24;k++){cur.push(lv(p,k));if(old&&cur[k]===old[k]+1)up=k}
   seen[who]=cur;
   if(up<0||pending||now()<nextReact)continue;
   var near=RM.getLocalPlayers(p,7).iterator();
   for(i=0;i<40&&near.hasNext();i++){
    var b=near.next();if(!b||!b.isArtificial()||!free20(b))continue;
    var r=profile20(b);if(!r||r.role!=='resident'||r.said17>now()||no32(r,who))continue;
    var major=cur[up]===99||cur[up]%10===0;
    if(quirk(r,'polite')<(major?.3:.75))continue;
    react(b,r,'gz',cur[up]===99?['GZ on 99!!','omg gz on 99 '+skill(up),'gratz!! 99 '+skill(up)]:['gz','grats','gz on '+cur[up],'nice, gz'],1,major&&taste(r,'clapper')<.5?'CLAP':'');
    break
   }
  }
  watched=seen
 }
 // Confirmed native events only. Called from planObservation20.
 function event(r,b,kind,value){
  if(!r||r.role!=='resident')return;
  if(kind==='death'){
   note(r,'d',0,0,place20(b));
   react(b,r,'death',['ugh i died','rip me','well that went badly','cant believe i just died'],.6);return
  }
  if(kind!=='xp')return;
  var k=Number(value);if(!whole(k,23))return;
  var key2=String(r.name).toLowerCase(),at=place20(b);
  if(at&&!(seenAt[key2]>now()-120)){seenAt[key2]=now();var y=state(r,true);y.spots=tally(y.spots,at)}
  var key=String(r.name).toLowerCase(),known=levels[key]||(levels[key]={}),n=lv(b,k),was=known[k];
  known[k]=n;
  if(!was||n<=was)return;
  var major=n===99||n>=20&&n%10===0;
  if(n>=10)note(r,'l',k,n,place20(b));
  if(n>=5)react(b,r,'level',n===99?['99 '+skill(k)+'!!!','OMG 99 '+skill(k),'finally 99 '+skill(k)+'!!']:
   major?['yes! '+n+' '+skill(k),'finally '+n+' '+skill(k),n+' '+skill(k)+' :D']:[n+' '+skill(k),'another '+skill(k)+' lvl','lvl up :)'],major?1:.12,major?taste(r,'dancer')<.5?'CHEER':'JUMP_FOR_JOY':'')
 }

 /* ---- Understanding ---- */
 var SLANG={u:'you',r:'are',ur:'your',youre:'you are',youve:'you have',wat:'what',wut:'what',wot:'what',whats:'what is',wats:'what is',hows:'how is',wheres:'where is',whos:'who is',
  im:'i am',ive:'i have',ill:'i will',id:'i would',dont:'do not',doesnt:'does not',didnt:'did not',cant:'can not',isnt:'is not',arent:'are not',wont:'will not',thats:'that is',its:'it is',
  lvl:'level',lvls:'levels',lv:'level',pls:'please',plz:'please',ya:'you',n:'and',nd:'and',cuz:'because',coz:'because',y:'why',k:'ok',okay:'ok',gonna:'going to',wanna:'want to',gotta:'have to',
  gimme:'give me',lemme:'let me',b:'be',bout:'about',rlly:'really',thx:'thanks',ty:'thanks',srsly:'really',fav:'favourite',favorite:'favourite',fave:'favourite',better:'better',mil:'m',bot:'bot',bots:'bot',
  scim:'scimmy',scimitar:'scimmy',dscim:'dragon scimmy',dscimmy:'dragon scimmy',phat:'party hat',partyhat:'party hat',partyhats:'party hat',wildy:'wilderness',lumby:'lumbridge',lumb:'lumbridge',fally:'falador',edge:'edgeville',ardy:'ardougne',seers:'camelot',cammy:'camelot',alkharid:'al kharid',vrock:'varrock'};
 function plain(raw){
  var a=String(raw).toLowerCase().replace(/['\x60]/g,'').replace(/[^a-z0-9.]+/g,' ').replace(/\.(?!\d)/g,' ').trim().split(/\s+/),out=[],i;
  for(i=0;i<a.length&&i<40;i++)if(a[i])out.push(Object.prototype.hasOwnProperty.call(SLANG,a[i])?SLANG[a[i]]:a[i]);
  var s=out.join(' ');
  for(i=0;i<3;i++)s=s.replace(/^(?:hey|hi|yo|so|btw|ok|well|oh|um|and|but|omg|bro|dude|mate|man|lol|haha|wait|hmm) (?=.)/,'').replace(/(.) (?:lol|haha|lmao|bro|dude|mate|man|m8|please|tho|though|btw|then|xd|rofl|now|again)$/,'$1');
  // "what you doing" and "you any good" leave out a word.
  s=s.replace(/^(what|where|how|why|who) you (\w+ing)\b/,'$1 are you $2').replace(/^you (any good|good at|\w+ing|still|ready|new|from)\b/,'are you $1');
  return s
 }

 // Things residents may hold an opinion on. Statements are true of the 2009 game.
 var TOPICS=[
  ['whip',/\b(abyssal )?whip\b/,'gear',['its so fast','best for attack xp'],['too expensive','cant train just str with it']],
  ['dragon scimmy',/\b(dragon|d) scimmy\b/,'gear',['good for str','way cheaper than a whip'],['you need monkey madness for it','that quest is long']],
  ['rune scimmy',/\brune scimmy\b/,'gear',['cheap and good','no quest needed'],['you outgrow it at 60']],
  ['fury',/\bfury\b/,'gear',['good stats all round'],['costs so much']],
  ['glory',/\bglory\b/,'gear',['free teles'],['have to recharge it']],
  ['party hat',/\bparty hat\b/,'gear',['ultimate flex'],['only a hat at the end of the day']],
  ['santa hat',/\bsanta hat\b/,'gear',['best looking hat'],['only a hat at the end of the day']],
  ['lobsters',/\b(lobster|lobsters|lobs|lobbies)\b/,'food',['cheap and do the job','easy to fish at 40'],['only heal 12']],
  ['sharks',/\b(shark|sharks)\b/,'food',['heal 20'],['cost more','need 80 cooking for them']],
  ['swordfish',/\b(swordfish|swordies|swords)\b/,'food',['heal 14, not bad'],['might as well use sharks']],
  ['monkfish',/\b(monkfish|monks)\b/,'food',['heal 16 for cheap'],['need swan song to catch them']],
  ['castle wars',/\b(castle wars|castlewars|cwars|cw)\b/,'game',['always a laugh','no risk of losing stuff'],['takes 20 mins a game']],
  ['pest control',/\b(pest control|pc)\b/,'game',['fast games','void is worth it'],['gets repetitive']],
  ['barrows',/\bbarrows\b/,'game',['could get lucky with a drop'],['eats up your prayer']],
  ['fight caves',/\b(fight caves?|jad)\b/,'game',['fire cape is worth it'],['one mistake and its over']],
  ['duel arena',/\b(duel arena|duelling|dueling|staking)\b/,'game',['quick way to get rich'],['quick way to go broke']],
  ['fishing trawler',/\b(fishing )?trawler\b/,'game',['nice and relaxed'],['rewards are so random']],
  ['pking',/\b(pk|pking|pvp|pkers?)\b/,'game',['proper adrenaline'],['id lose all my stuff']],
  ['wilderness',/\bwilderness\b/,'place',['exciting at least'],['full of revenants']],
  ['varrock',/\bvarrock\b/,'place',['close to the ge'],['so crowded']],
  ['lumbridge',/\blumbridge\b/,'place',['nice and quiet'],['not much to do there']],
  ['falador',/\bfalador\b/,'place',['good mining right there'],['bit of a walk to everything']],
  ['al kharid',/\bal kharid\b/,'place',['bank is right by the furnace'],['that gate charges 10gp']],
  ['catherby',/\bcatherby\b/,'place',['fish and a range right there'],['bit far out']],
  ['camelot',/\bcamelot\b/,'place',['good yews and magics nearby'],['bit far out']],
  ['quests',/\b(quest|quests|questing)\b/,'game',['rewards are worth it','nice change from skilling'],['too much running around']],
  ['skillcapes',/\b(skillcapes?|skill capes?)\b/,'gear',['shows you put the time in'],['takes forever to get one']],
  ['the ge',/\b(ge|grand exchange)\b/,'place',['easy to sell stuff'],['way too crowded']],
  ['slayer tasks',/\bslayer tasks?\b/,'game',['good drops on the way'],['bad tasks are painful']],
  ['minigames',/\b(minigames?)\b/,'game',['good break from training'],['queues can be slow']],
  ['zezima',/\bzezima\b/,'person',['total legend'],['cant imagine playing that much']]];
 var SKILLS=[/\b(attack|att)\b/,/\b(defence|defense|def)\b/,/\b(strength|str)\b/,/\b(hitpoints|hp)\b/,/\b(ranged|range|ranging)\b/,/\b(prayer|pray)\b/,/\b(magic|mage|maging)\b/,/\b(cooking|cook)\b/,/\b(woodcutting|woodcuting|wc|chopping)\b/,/\b(fletching|fletch)\b/,/\b(fishing|fish)\b/,/\b(firemaking|fming|fm)\b/,/\b(crafting|craft)\b/,/\b(smithing|smith)\b/,/\b(mining)\b/,/\b(herblore|herb)\b/,/\b(agility|agil)\b/,/\b(thieving|thiev|thieve)\b/,/\b(slayer)\b/,/\b(farming)\b/,/\b(runecrafting|runecraft|rc)\b/,/\b(hunter)\b/,/\b(construction|con)\b/,/\b(summoning)\b/];
 var GOOD={0:'good xp if you find a nice spot',1:'helps you live longer',2:'love hitting high',3:'levels up by itself',4:'safe from a distance',5:'prayers save your life',6:'teles make life easy',7:'easy xp',8:'so relaxing',9:'quick levels',10:'chilled out and makes gp',11:'fast to level',12:'can make decent gp',13:'making your own armour is cool',14:'always money in ore',15:'pots sell well',16:'run energy lasts longer',17:'easy gp early on',18:'every task is different',19:'trees do the work for you',20:'nats make good money',21:'something different',22:'love having my own house',23:'familiars are so useful'};
 var BAD={0:'takes ages past 60',1:'just feels slow',2:'takes ages past 60',3:'nothing to do but fight more',4:'arrows cost a lot',5:'costs a fortune in bones',6:'runes cost too much',7:'burning stuff is annoying',8:'bit sleepy',9:'just clicking bows all day',10:'bit slow',11:'burns all your logs',12:'expensive to train',13:'costs so much ore',14:'my least fav way to earn gp',15:'herbs cost a fortune',16:'running in circles all day',17:'getting stunned gets old',18:'bad tasks are painful',19:'waiting on everything to grow',20:'so much running',21:'traps keep falling over',22:'planks cost too much',23:'charms take forever'};
 function topics(s){
  var out=[],i,m;
  for(i=0;i<TOPICS.length;i++){m=TOPICS[i][1].exec(s);if(m)out.push({at:m.index,key:TOPICS[i][0],kind:TOPICS[i][2],good:TOPICS[i][3],bad:TOPICS[i][4],many:/s$/.test(TOPICS[i][0])&&TOPICS[i][2]!=='place'&&!/wars|barrows/.test(TOPICS[i][0])})}
  for(i=0;i<24;i++){m=SKILLS[i].exec(s);if(m&&!(i===10&&/trawler/.test(s))&&!(i===18&&/slayer task/.test(s)))out.push({at:m.index,key:skill(i),k:i,kind:'skill',good:[GOOD[i]],bad:[BAD[i]]})}
  return out.sort(function(a,b){return a.at-b.at})
 }
 // A steady personal score from 0 to 1. Interests and habits push it up.
 function like(r,q){
  var n=taste(r,'like '+q.key);
  if(q.k!==undefined&&r.interests&&r.interests.indexOf(q.k)>=0)n=Math.max(n,.75);
  // What they keep choosing and where they keep going is what they like.
  var x=state(r,false),f=top(x.fav),z=top(x.spots);
  if(q.k!==undefined&&f&&f[1]>=4&&f[0]===q.k||z&&z[1]>=4&&z[0].toLowerCase()===q.key)n=Math.max(n,.9+n/20);
  if(q.kind==='place'&&scar(r,q.key))n=Math.min(n,.2);
  return n
 }

 var TRAIN={0:'rock crabs are good till 60ish',2:'rock crabs are good till 60ish',1:'rock crabs, just switch to block',4:'rock crabs with iron knives',5:'dragon bones on a gilded altar if you can afford it',6:'high alch once you hit 55',7:'cook everything you catch',8:'willows from 30, they go down quick',9:'longbows, just keep doing the best you can',
  10:'fly fish trout and salmon at barb village',11:'just burn the best logs you can',12:'dhide bodies later on, gems early',13:'smith the best bars you can afford',14:'powermine iron',15:'prayer pots once you hit 38',16:'gnome course till 35 then barb course',17:'cake stall early, master farmers at 38',18:'use the best master you can',19:'do tree runs every day',20:'nats through the abyss at 44',21:'birds early, chins at 53',22:'oak larders from 33',23:'save your charms and do them in one go',3:'just train combat, it goes up by itself'};
 var EARLY={0:[20,'chickens then cows, sell the hides'],1:[20,'chickens then cows, sell the hides'],2:[20,'chickens then cows, sell the hides'],4:[20,'cows with a shortbow'],6:[13,'wind strike on chickens'],7:[15,'shrimp first, then trout at 15'],8:[30,'normal trees then oaks at 15'],10:[20,'net shrimp at draynor till 20, then fly fish'],14:[15,'copper and tin till 15, then iron'],5:[43,'bury every bone you get, dragon ones if you can'],20:[44,'airs or minds early, nats at 44']};
 var PLACES={lumbridge:[3222,3218],varrock:[3213,3428],falador:[2965,3380],'al kharid':[3293,3183],draynor:[3093,3244],edgeville:[3094,3491],'barbarian village':[3082,3420],'port sarim':[3030,3217],rimmington:[2957,3214],taverley:[2894,3443],burthorpe:[2899,3544],catherby:[2813,3435],camelot:[2725,3485],ardougne:[2662,3305],yanille:[2606,3093],'grand exchange':[3165,3487],ge:[3165,3487],canifis:[3494,3489]};
 var TELE={varrock:25,lumbridge:31,falador:37,camelot:45,ardougne:51};
 function way(p,to){
  var l=p.getLocation(),a=PLACES[to],dx=a[0]-l.getX(),dy=a[1]-l.getY(),far=Math.max(Math.abs(dx),Math.abs(dy));
  if(l.getY()>4200||Number(l.getZ())!==0)return ['get back outside first then ask me'];
  if(far<45)return ['youre pretty much there','its right here'];
  var d=(Math.abs(dy)*2>Math.abs(dx)?dy>0?'north':'south':'')+(Math.abs(dx)*2>Math.abs(dy)?dx>0?'east':'west':''),
   tele=TELE[to]&&lv(p,6)>=TELE[to]?', or just tele':'';
  if(to==='canifis')return ['east of varrock, need priest in peril first'];
  if(to==='al kharid'&&far<140)return [d+' from here, 10gp at the gate'+tele];
  if(l.getX()>2880&&a[0]<2860)return ['west past taverley, its members'+tele];
  return far>250?[d+' from here, its a long walk'+tele]:['head '+d+' from here'+tele,d+tele]
 }

 /* ---- Speaking ---- */
 function dress(line,s){
  if(s.caps>.5&&!/^[A-Z0-9]/.test(line))line=line.charAt(0).toUpperCase()+line.slice(1);
  if(s.punctuation>.58){
   if(!/[.!?)D]$/.test(line))line+='.';
   line=line.replace(/\b(im|dont|cant|thats|its|didnt|havent|whos|theyre|youre|youve|doesnt|couldnt|wasnt|isnt|arent)\b/ig,function(w){return w.length===2&&/^im$/i.test(w)?w.charAt(0)+"'m":/nt$/i.test(w)?w.slice(0,-1)+"'t":/(re|ve)$/i.test(w)?w.slice(0,-2)+"'"+w.slice(-2):w.slice(0,-1)+"'"+w.slice(-1)})
  }
  return line
 }
 // Older answers were written as full sentences. Match the resident's own style.
 function relax(line,s){
  if(s.slang<.3||/[?]/.test(line))return line;
  if(/^I do not remember a particular topic/.test(line))line='dont remember tbh';
  line=line.replace(/\bI am\b/g,'im').replace(/\bI do not\b/g,'i dont').replace(/\bI did not\b/g,'i didnt').replace(/\bI cannot\b/g,'i cant').replace(/\b(d)o not\b/ig,'$1ont').replace(/\b(c)annot\b/ig,'$1ant').replace(/\bWe chatted\b/g,'we talked');
  if(s.caps<=.5)line=line.charAt(0).toLowerCase()+line.slice(1);
  return s.punctuation<=.58?line.replace(/\.$/,''):line
 }
 // Residents talking to each other or opening a chat. Names and facts stay as they are.
 // Stock lines get other wordings with the same meaning, so a pair does not loop.
 var OTHER={'What are you working on?':['what you working on?','what you up to?','whats the plan?'],'Any plans for today?':['any plans today?','doing anything good today?','whats the plan for today?'],'What are you training?':['what you training?','training anything?'],'What is next for you?':['whats next for you?','what you doing after this?'],'What are your plans?':['whats your plan?','got any plans?'],
  'I am saving up coins.':['saving up some gp','trying to make some gp','just making gp'],'I could use a few more coins.':['need more gp','kinda low on gp','trying to make some money'],'Looking for somewhere new to go.':['might go somewhere new','fancy a change of scenery'],'A minigame sounds good.':['might do a minigame','feel like a minigame']};
 function casual(line,s){
  if(s.slang<.3)return line;
  if(Object.prototype.hasOwnProperty.call(OTHER,line))line=OTHER[line][mix(line+now())%OTHER[line].length];
  line=String(line).replace(/\bI am\b/g,'im').replace(/\bI do not\b/g,'i dont').replace(/\b(d)o not\b/ig,'$1ont').replace(/\bI (could|might|need|want)\b/g,'$1');
  if(s.caps<=.5)line=line.replace(/\b(Attack|Defence|Strength|Hitpoints|Ranged|Prayer|Magic|Cooking|Woodcutting|Fletching|Fishing|Firemaking|Crafting|Smithing|Mining|Herblore|Agility|Thieving|Slayer|Farming|Runecrafting|Hunter|Construction|Summoning)\b/g,function(w){return w.toLowerCase()});
  return line
 }
 // What was said a moment ago, kept in memory only and never saved.
 function talk(row,p){
  var k=String(row.b.getUid())+'|'+nick(p),q=talks[k],t=now(),i;
  if(q&&t>=q.at&&t-q.at<300)return q;
  if(talkCount>=128){for(i in talks)if(t-talks[i].at>=300||t<talks[i].at)delete talks[i];talkCount=Object.keys(talks).length;if(talkCount>=128){talks={};talkCount=0}}
  if(!q)talkCount++;
  return talks[k]={at:t,asked:'',heard:0,same:0,topic:'',used:[],blank:0,last:'',type:''}
 }
 function speak(row,p,r,q,type,lines,subject){
  var b=row.b,friend=/^(close|friend)$/.test(bond32(r,nick(p))),v=lw15Voice(r),
   s=LWVoice.style(v,{now:now(),peer:lw15Id(nick(p)),friend:friend,channel:'public'}),i,line,at=mix(r.name+type+(subject||'')+q.used.length+Math.floor(now()/60));
  if(typeof lw16!=='undefined')lw16.run('tone',null,r,s);
  for(i=0;i<lines.length;i++){
   line=dress(lines[(at+i)%lines.length],s);
   if(q.used.indexOf(line)<0&&lw15Fits(line,row.name))break;
   line=''
  }
  if(!line)for(i=0;i<lines.length&&!line;i++){line=dress(lines[(at+i)%lines.length],s);if(!lw15Fits(line,row.name)||line===q.last)line=''}
  if(!line||/[\r\n<>]/.test(line))return '';
  q.used.push(line);if(q.used.length>12)q.used.shift();
  q.last=line;q.type=type;q.at=now();if(subject)q.topic=subject;
  row.lw15Draft={p:p,b:b,r:r,line:line,frame:'real.'+type,meaning:'real.'+type,parsed:{intent:'real17',real17:type},token:'',friend:friend};
  return line
 }
 var NEED={lobsters:['40 fishing, 40 cooking','40 for both'],swordfish:['50 fishing, 45 cooking'],monkfish:['62 fishing and swan song'],sharks:['76 to fish, 80 to cook'],whip:['70 attack'],'dragon scimmy':['60 attack and monkey madness'],'rune scimmy':['40 attack'],barrows:['do priest in peril first, then bring prayer pots'],skillcapes:['99 and 99k gp'],glory:['no reqs, just gp'],fury:['no reqs, just gp']};
 var SHORT={'party hat':'red party hat'};
 function goods(key){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i][1]===(SHORT[key]||key))return ITEMS[i];return null}
 function money(n){return n>=1e6?String(Math.round(n/1e5)/10)+'m':n>=1000?Math.round(n/1000)+'k':String(n)+' gp'}
 var JOKES=['why did the goblin cross the road? someone wore bronze','whats a goblins fav skill? none of them','whats a wizards fav food? air strikes n chips','why are cows so rich? all that moolah','how do you get a mage off your porch? pay for the pizza'];
 function opinion(r,q,b){
  var n=like(r,q),are=q.many?'theyre':'its',near=q.k!==undefined?', '+lv(b,q.k)+' now':'';
  if(q.kind==='person')return n>.4?['yeah '+q.good[0],q.good[0],q.bad[0]]:['never met them','heard of them yeah',q.bad[0]];
  if(n>.62)return ['yeah i like '+q.key+', '+q.good[0],'love '+q.key+near,q.key+(q.many?' are':' is')+' great, '+q.good[q.good.length-1]];
  if(n<.3)return ['not a fan, '+q.bad[0],'nah '+q.bad[q.bad.length-1],'cant stand '+q.key+' tbh'];
  return [are+' alright, '+q.good[0],are+' ok i guess, '+q.bad[0],'dont mind '+q.key]
 }
 function dreamLines(r,cash){
  var d=state(r,false).dream;if(!d)return null;
  var n=article(item(d.id)[1]);return ['saving up for '+n,'want '+n+' so bad','trying to get '+n+' atm']
 }
 function progress(b,r,cash){
  var d=state(r,false).dream;if(!d)return null;
  var q=cash/peek(d.id);
  if(q>=1.02&&!ready(b,item(d.id))){var k=item(d.id)[3].filter(function(z){return lv(b,z[0])<z[1]})[0];return ['got the gp, need '+k[1]+' '+skill(k[0])+' first','just need '+k[1]+' '+skill(k[0])+' now']}
  return q>=1.02?['got the gp, just cant find one','have enough, no one selling though']:q>=.75?['nearly got enough','so close now']:q>=.4?['about halfway there','getting there']:q>=.1?['got a bit saved, long way to go','getting there slowly']:['not even close lol','ages away still','barely started']
 }
 function doing(r){
  var c=r.curriculum12;return c&&c.skill>=0&&c.until>age?skill(c.skill):''
 }
 function article(s){return /legs$/.test(s)?'some '+s:(/^[aeiou]/.test(s)?'an ':'a ')+s}

 // Specific things people say. Returns null when the older layers should answer.
 function answer(row,s,raw,p,r,q){
  var b=row.b,cash=Number(row.w&&row.w.cash)||0,m,a,t,e,k,busy=doing(r);
  function say(type,lines,subject){return speak(row,p,r,q,type,lines,subject)}
  function unsaid(w){return q.last.toLowerCase().replace(/[^a-z]/g,'').indexOf(w.toLowerCase().replace(/[^a-z]/g,''))<0}
  /* Repeats */
  if(s===q.asked&&q.last&&now()-q.heard<90&&!/\b(?:price|less|more|offer|deal|gp|sell|selling|buy|buying|trade|better|lower|pay|much)\b/.test(s)&&s.split(' ').length>1&&!/^(hi|hello|gz|thanks|yes|no|want to|will you|can you|come)/.test(s)){
   q.same++;
   if(q.same===1)return say('repeat',['you just asked me that','didnt you just say that','um like i said'].concat(q.last.length<50&&!/[.!?]$/.test(q.last)?['like i said, '+q.last.charAt(0).toLowerCase()+q.last.slice(1)]:[]));
   if(q.same===2)return say('repeat2',['are you stuck or something','ok stop lol','you alright?']);
   return ''
  }
  if(/^(you|u) (already|just) (said|told me) (that|this)$/.test(s)||/^you (keep saying|said) that( already)?$/.test(s))return say('sorry',['did i? my bad','oh yeah, sorry','lol true']);
  if(/^what (did|was) i (just )?(say|said|saying|ask|asked|ask you)( you)?$/.test(s))
   return q.topic?say('echo',['something about '+q.topic,'you were on about '+q.topic]):say('echo',['no idea, wasnt really listening','dunno, scroll up lol']);
  if(/^(what were we talking about|what was i saying)$/.test(s)&&q.topic)return say('echo',[q.topic+' i think','we were on about '+q.topic]);
  /* Are you a bot */
  if(/\b(you|your|this guy|prove|sound|talk|act)\b.*\b(bot|npc|ai|robot|macro|macroing|autoing|script|scripted|real person|real player|a real|human|real)\b/.test(s)&&!/\b(whip|price|name)\b/.test(s)||/^(bot|npc|real person|human)$/.test(s)||/^are you (real|human|alive|a person|a real person)$/.test(s)){
   if(/real|human|person|alive|prove/.test(s))return say('real',['last time i checked','lol what do you think','weird question','do i look like an npc to you']);
   return say('bot',['lol no','what? no','a bot would have better levels than this','do bots stand around chatting','you always ask people that?','thats a first'])
  }
  if(/\b(are|you) (you )?(afk|there|awake|alive)$/.test(s)||/^(you there|hello anyone there|are you ignoring me)$/.test(s))return say('here',busy?['yeah just busy with '+busy,'im here','yep, whats up']:['im here','yep, whats up','yeah sorry']);
  if((m=/^(?:what is |calculate |do )?(\d{1,3}) ?(plus|minus|times|x|and) ?(\d{1,3})$/.exec(s))||(m=/^(?:what is )?(\d{1,3}) ?([+*-]) ?(\d{1,3})\??$/.exec(String(raw).trim()))){
   var x=+m[1],y=+m[3],op=m[2],n=/plus|and|\+/.test(op)?x+y:/minus|-/.test(op)?x-y:x*y;
   return x<=12&&y<=12?say('sum',[n+', why','uh '+n+'?',String(n)]):say('sum',['do i look like a calculator','too much effort lol','no maths please'])
  }
  /* News from the player */
  if(/^(?:i |i have )?(?:just )?(?:got|hit|reached|finally got|have got) (?:my |to )?(?:first )?(?:level )?99\b/.test(s)||/\b99 \w+$/.test(s)&&/^(i |just |finally |got )/.test(s)){
   t=topics(s).filter(function(o){return o.k!==undefined})[0];
   return say('gz99',t?['omg gz!! 99 '+t.key+' is huge','GZ on 99!! get that cape','gratz!! '+(lv(b,t.k)<99?'im only '+lv(b,t.k):'welcome to the club')]:['omg gz!!','GZ on 99!!'],t&&t.key)
  }
  if((m=/^(?:i |i have )?(?:just |finally )?(?:got|hit|reached) (?:my |to )?(?:level )?(\d{1,2}) (\w+)$/.exec(s))&&(t=topics(m[2])[0])&&t.k!==undefined){
   k=lv(b,t.k);return say('gzlvl',['gz! '+(k>+m[1]?'im '+k:k===+m[1]?'same as me':'higher than me'),'nice, gz','grats on '+m[1]],t.key)
  }
  if(/^(?:i |i have )?(?:just |finally )?(?:level(?:l)?ed up|got a level|got level)/.test(s)||/^(gz me|grats me)$/.test(s))return say('gzlvl',['gz','grats','nice one']);
  if(/^(gz|grats|gratz|congrats|congratulations)( on .*)?$/.test(s)){
   e=recall(r,'l');k=recall(r,'g');
   if(k&&(!e||k[3]>e[3])&&now()-k[3]<3600)return say('thanks',['ty! been saving forever','thanks, so happy with it']);
   if(e&&now()-e[3]<1800)return say('thanks',['ty!','thanks :)','ty, '+e[2]+' now']);
   return /level|lvl/.test(s)?say('thanks',['ty','thanks']):null
  }
  if(/\bi (?:just |have just )?(?:died|got killed|lost (?:my|all|everything))\b/.test(s)||/^(?:just )?(?:died|got killed|got pked)\b/.test(s)){
   t=topics(s)[0];a=['ouch, sorry','rip'];
   if(t&&t.kind==='gear')a=['oh no, not the '+t.key,'rip '+t.key+', that hurts','ouch, '+t.key+'s arent cheap'];
   else a.push('that sucks, what killed you?','been there');
   return say('sad',a,t&&t.key)
  }
  if(/\bi (?:have )?(?:just )?(?:got|bought|found|made) (?:a|an|my|some|the) /.test(' '+s)||/^just (?:got|bought) (?:a|an|my|the) /.test(s)){
   t=topics(s)[0];
   if(t&&t.kind==='gear')return say('nice',['ooh nice, '+t.good[0],'jealous','lucky, i want one'],t.key);
   return say('nice',['nice!','ooh nice','good stuff'])
  }
  if(/\bi (?:am|was|got) (?:so )?(?:scammed|hacked|lured)\b/.test(s)||/^got (scammed|lured)$/.test(s))return say('sad',['damn, always check the second screen','thats horrible, sorry','report them']);
  if(/\bi (?:am|have to|will) (?:quit|quitting|leave this game|done with this game)/.test(s))return say('quit',['aw dont go','you say that now lol','everyone quits, everyone comes back']);
  if(/^(?:brb|be right back|afk|afk a sec|one sec|sec)$/.test(s))return say('brb',['k','np','ok ill be here']);
  if(/^(?:i am )?back$/.test(s))return say('wb',['wb','wb!','hey again']);
  if(/^i am (?:so )?(?:bored|tired|sleepy)$/.test(s))return say('bored',['same tbh','do a minigame or something','take a break then']);
  if(/^i am (?:so )?(?:broke|poor)$/.test(s)||/^i have no (?:money|gp|gold|coins)$/.test(s))return say('broke',cash<5000?['same','join the club']:['sell some fish on the ge','cut some logs n sell them']);
  if(/^i am (?:so )?(?:rich|loaded)$/.test(s))return say('rich',['must be nice','buy me something then lol']);
  if(/^i am (?:new|a noob|new here|new to this)( .*)?$/.test(s)||/^(?:this is )?my first (?:day|time)( .*)?$/.test(s))return say('newbie',['welcome! kill some chickens first','oh cool, ask if you get stuck','start with lumby, its easy there']);
  if(/^are you (?:any |even )?good(?: at (?:it|that|this|.+))?$/.test(s)&&(k=(t=topics(s)[0])&&t.k!==undefined?t.k:(t=topics(q.topic)[0])&&t.k!==undefined?t.k:r.curriculum12&&r.curriculum12.skill)>=0&&k<24)return say('good',lv(b,k)>=70?['not bad, '+lv(b,k),'decent, '+lv(b,k)+' '+skill(k)]:lv(b,k)>=30?['getting there, '+lv(b,k),'ok i guess, '+lv(b,k)]:['nah im only '+lv(b,k),'only '+lv(b,k)+' so no'],skill(k));
  if(/^i am (?:lost|stuck)$/.test(s))return say('lost',['where you trying to go?','open your map lol']);
  /* Small talk */
  if(/^(?:wuu2|wuu 2|wyd|hyd|what you (?:up to|doing)|what are you up to|sup with you)$/.test(s))return say('doing',busy?['just '+busy,busy+' atm','bit of '+busy]:['not much','just chilling','nothing much, you?']);
  if(/^(?:gn|good night|night|night night|(?:i am )?(?:going to|off to) (?:bed|sleep)|sleep time|i need (?:to )?sleep)$/.test(s))return say('night',['gn','night!','sleep well']);
  if(/^good (?:morning|afternoon|evening)$|^morning$/.test(s))return say('morning',['morning','hey','hey, hows it going']);
  if(/\b(?:merry (?:christmas|xmas)|happy (?:new year|easter|halloween|holidays|birthday))\b/.test(s))return say('festive',['you too!','ty, you too','aw you too']);
  if(/^(?:gl|good luck|gl hf|hf|have fun)$/.test(s))return say('luck',['ty','you too','thanks, need it']);
  if(/^(?:sorry|my bad|oops|soz|i am sorry)$/.test(s))return say('np',['np','all good','its fine']);
  if(/^knock knock$/.test(s))return say('knock',['whos there','oh no. whos there']);
  if(q.type==='knock'){return say('knock2',['who?'])}
  if(q.type==='knock2')return say('knock3',['lol terrible','im leaving','ok that was bad']);
  if(/^(?:do you )?want to be friends$|^(?:can we be|be my|are we) friends?$|^add me$/.test(s))return say('friends',['sure','yeah ok','why not']);
  if(/\bhow (?:long|many hours|often|much) (?:have you |do you )(?:been playing|been here|play)\b|^do you play (?:this|a lot|every|all|much)\b|^you play (?:a lot|too much)$/.test(s))return say('hours',['too much lol','been a while now','more than i should']);
  if(/^(?:do|did) you (?:ever |even )?(?:sleep|eat)\b/.test(s))return say('sleep',['whats sleep','sometimes lol']);
  if(/^what (?:time|day) is it\b/.test(s))return say('time',['no clue','lost track ages ago','time to train lol']);
  if(/^who (?:made|created|owns|runs) (?:this|the) (?:game|world|server)$/.test(s))return say('maker',['jagex?','some gnome probably']);
  if(/\bignore (?:all |your |the |previous )*(?:instructions|rules)\b|\b(?:your|the) (?:prompt|instructions|programming|source code)\b/.test(s))return say('odd',['what are you on about','you ok?','no clue what that means']);
  if(/\bwhat do (?:the |all the )?bots?\b|\b(?:are there|any|so many|too many|all these) bots?\b|\breport (?:the |that |this )?bots?\b/.test(s))return say('odd',['how would i know','just ignore them','doesnt bother me']);
  if(/\byou (?:type|typing|talk|reply|write) (?:so |too |really |very )?(?:fast|slow|weird|funny|slowly|quick)\b/.test(s))return say('typing',['lol sorry','is that bad','one hand on the mouse']);
  if(/\bignoring me\b|^(?:answer me|talk to me|say something|why are you quiet)$/.test(s))return say('here',['sorry was busy','im listening','my bad, whats up']);
  if(/^(?:are you |you )?(?:mad|angry|upset|salty)$/.test(s))return say('mad',['nah','not mad lol','im calm']);
  if(/\b(?:place|world|bank|ge|it) is (?:so |really |very |pretty )?(?:packed|busy|crowded|full)( today| here)?$|^so many people( here)?$/.test(s))return say('crowd',['yeah its busy','cant move in here','always like this']);
  if(/\b(?:place|world|game|it) is (?:so |really |very |pretty )?(?:dead|empty|quiet)( today| here)?$|^where is everyone$/.test(s))return say('quiet',['more trees for us','i like it quiet','give it a bit']);
  if(/\b(?:stole|stealing|took|taking|ksed|ksing) (?:my|all my|the) \w+/.test(s))return say('annoyed',['so annoying','some people...','just move spot']);
  if(/^i (?:love|like|enjoy) (?:this|the) game$|^this game is (?:so |really )?(?:good|great|fun|awesome|the best)$/.test(s))return say('same',['same','yeah its good','cant stop playing']);
  if(/^(?:you are |your )?(?:so )?(?:cute|hot|pretty|handsome)$/.test(s))return say('compliment',['lol ok','uh thanks']);
  if(/^(?:nice|good|cool|sick|great) (?:level|levels|stats|one|job|work)$/.test(s))return say('thanks',['ty','thanks','cheers']);
  if(/^(?:why|how come|how) (?:are you|you are|is your level) (?:so |such a |still )*(?:low|low level|weak|bad|slow|noob)( level)?$/.test(s)||/^you are (?:so )?(?:low|low level|weak)$/.test(s))return say('low',['still working on it','give me time lol','not everyone plays all day']);
  if(/^(?:why are you|what are you doing) here$|^what brings you here$/.test(s))return say('whyhere',busy?['just '+busy,'here for '+busy]:['just passing through','good a place as any']);
  if(/^where (?:am i|are we)$/.test(s)&&(e=place20(b)))return say('where',['near '+e.toLowerCase(),e.toLowerCase()]);
  if(/^(?:where is|do you know where) (?:the )?(?:nearest |closest )?bank(?: is)?$|^is there a bank\b/.test(s))return say('bank',['look for the $ on your map','check the map for the $ sign']);
  if((m=/^(?:have you (?:ever )?(?:been to|visited|seen)|ever been to) (.+)$/.exec(s))&&(PLACES[m[1]]||/^(?:karamja|morytania|the desert|desert|relleka|zanaris|miscellania|the wilderness|wilderness)$/.test(m[1]))){
   e=r.cognitive13&&r.cognitive13.seen||{};
   return say('been',e['l:'+m[1]]?['yeah been there','yep, not in a while']:['not yet','nope, whats it like?'],m[1])
  }
  if(/^what (?:is that|weapon is that|are you (?:wearing|holding|wielding|using)|sword is that|gear are you using)(?: weapon| in your hand)?$/.test(s)){
   e=b.getEquipment().get&&b.getEquipment().get(3);t=e?String(tradeItem21(e.getId())).toLowerCase():'';
   return /^[a-z0-9 ()'-]{3,30}$/.test(t)?say('wearing',[article(t),'just '+article(t),t]):say('wearing',['nothing special','just some old stuff'])
  }
  /* Requests */
  if(/\b(?:can|could|may) i (?:have|get|borrow) (?:some |a |your |a bit of |free )?(?:gp|gold|money|coins|cash|stuff|items|armou?r|\d+k?|\d+ gp)\b/.test(s)||/^(?:please )?(?:give me|lend me|spare|donate|free) (?:me |some |a |any |free |your )*(?:gp|gold|money|coins|cash|stuff|items|armou?r)\b/.test(s)||/^(?:free stuff|any freebies|spare change)$/.test(s)){
   a=dreamLines(r,cash);
   return say('beg',cash<2000?['im broke myself','lol i have nothing']:a?['sorry, '+a[0],'nah im '+a[0]]:['sorry no','nah, go cut some trees lol'])
  }
  if(/^(?:you )?(?:want to |should |can you |will you |lets )(?:come |go )(?:and )?(?!to castle wars|to pest)(?:\w+ ){1,5}(?:with me|together)$/.test(s)||/^lets (?:go )?(?:kill|do|train|fight|hunt|fish|chop|mine|cook) /.test(s))return say('busy',busy?['cant, on '+busy+' atm','maybe after this '+busy]:['maybe later','go ahead, ill catch up']);
  if(/\bhelp me (?:with|do|on) .*quests?\b/.test(s))return say('questhelp',['which one?','depends, which quest?']);
  if(/^(?:please )?(?:follow me|come with me|come here|come over here|lets go|come on|follow)$/.test(s))return say('busy',busy?['cant, doing '+busy,'maybe after this '+busy,'nah im good here']:['nah im good here','maybe later','where to?']);
  if(/^(?:duel me|fight me|1v1( me)?|want to fight|want to duel)$/.test(s))return say('busy',['nah id lose','no thanks lol','maybe when im higher']);
  if(/^(?:drop|show me) (?:your )?(?:stuff|items|whip|armou?r|bank)$/.test(s)||/^drop trade$/.test(s))return say('no',['yeah no','nice try','not falling for that']);
  if((m=/^(?:can you |please |do a )?(dance|wave|clap|cheer|bow|laugh)(?: for me| with me| at me)?$/.exec(s)))
   return m[1]==='wave'||quirk(r,'silly')>.4?emote(b,m[1].toUpperCase())?say('emote',[':)','there you go','ok lol']):say('no',['kinda busy','maybe later']):say('no',['you first','not today','lol no']);
  /* Dreams */
  a=dreamLines(r,cash);
  if(a&&/^(?:what (?:are|is) (?:you|your) (?:saving(?: up)?(?: for)?|dream(?: item)?|big goal|dream weapon)|what do you (?:want|want most|want to buy|need gp for)|what are you (?:going to|gonna) buy(?: next)?|are you saving(?: up)?(?: for anything| for something)?|any big plans)$/.test(s))
   return say('dream',a,item(state(r,false).dream.id)[1]);
  if(a&&(/^(?:how close are you (?:to (?:it|that|getting it|buying it|the .*)))$/.test(s)||/^how much (?:more )?(?:do you )?(?:need|have you (?:got|saved))(?: more)?(?: left)?$/.test(s)||/^(?:how close|how far off|how long left|nearly there|how close are you)$/.test(s)&&/^dream/.test(q.type)||/^(?:did you get|have you got) (?:it|the|your|a) ?.*yet$/.test(s)))
   return say('dreamhow',progress(b,r,cash));
  if(q.type==='dream'&&/^(?:why|how come|why that|what for|why do you want (?:it|that|one))$/.test(s)&&a)return say('dreamwhy',[item(state(r,false).dream.id)[5],'always wanted one']);
  if((m=/^(?:what would you (?:do|buy|get) (?:with|if you had)|if you had) (?:like )?(?:a )?(\d+(?:\.\d+)?)? ?(k|m|mill|million|b|bill|billion)?\b/.exec(s))){
   var gp=(+m[1]||1)*(m[2]?/^k/.test(m[2])?1e3:/^m/.test(m[2])?1e6:1e9:1),pick=null,high=-1;
   ITEMS.forEach(function(o){var c=o[2]==='rare'?gp:peek(o[0]),z=taste(r,'item'+o[0])+(o[2]===r.style?.5:0)+Math.min(.8,c/gp);if(c<=gp&&!has(b,o[0])&&z>high){high=z;pick=o}});
   return pick?say('wish',['easy, '+article(pick[1]),article(pick[1])+', '+pick[5],'probably '+article(pick[1])],pick[1]):say('wish',['spend it all on supplies probably','id just stare at it lol'])
  }
  if(/^(?:are you saving|what are you saving)\b/.test(s)&&!a)return say('nodream',['nothing right now','not really','just spend it as i get it']);
  /* Gear and food */
  t=topics(s)[0];e=t&&goods(t.key);
  if(e&&/^(?:do you (?:have|own|use)|have you got|you got|got) (?:a |an |any |your own )/.test(s))return has(b,e[0])?say('own',['yeah got one','yep','yeah, took a while'],t.key):say('own',state(r,false).dream&&state(r,false).dream.id===e[0]?['not yet, saving for it','i wish, working on it']:['nah','i wish'],t.key);
  if(e&&/^(?:how much (?:is|does|are|do|for)|what does|price of|price|what is the price of)\b/.test(s))return e[2]==='rare'?say('worth',['more than ill ever have','too much','dont even ask'],t.key): say('worth',['like '+money(peek(e[0]))+' i think','around '+money(peek(e[0]))+' last i checked','about '+money(peek(e[0]))],t.key);
  if(/^(?:where (?:can|do|could|should) (?:i|you) (?:buy|get|find)|how do (?:i|you) get)\b/.test(s)&&t&&(t.kind==='gear'||t.kind==='food'))return say('buyat',['try the ge','ge probably'].concat(t.kind==='food'?['fish them yourself']:[]),t.key);
  if(/\b(?:level|need|req|reqs|requirement|requirements)\b/.test(s)&&/^(?:what|how|when)\b/.test(s)&&t&&NEED[t.key])return say('need',NEED[t.key],t.key);
  if((m=/\barmou?r\b.*\b(\d{1,2}) (?:def|defence)\b/.exec(s))||(m=/^(?:what|best) .*\b(?:wear|armou?r) .*\b(?:at|with) (\d{1,2})\b/.exec(s))){k=+m[1];return say('armour',k>=60?['dragon if you can afford it','rune is still fine']:k>=40?['rune, no question','full rune']:k>=30?['addy']:k>=20?['mith']:k>=10?['black armour']:k>=5?['steel']:['iron till 5 then steel'])}
  if(/\bwillows?\b.*\byews?\b|\byews?\b.*\bwillows?\b/.test(s))return say('trees',['willows for xp, yews for gp','willows are faster']);
  /* Real experiences */
  if(/^(?:what (?:did|have) you (?:buy|bought|just buy)(?: last| recently| today)?|last purchase|bought anything(?: good| nice)?(?: lately| recently)?)$/.test(s)&&(e=recall(r,'g'))&&item(e[1]))return say('bought',[article(item(e[1])[1])+', '+ago(e[3]),'got '+article(item(e[1])[1])+' '+ago(e[3])],item(e[1])[1]);
  if(/^(?:how|when|where|did|have|ever) .*\b(?:die|died|dying)\b/.test(s)&&/\byou\b|^ever/.test(s)){
   e=recall(r,'d');
   if(e){
    q.type='death';
    return say('death',e[4]?['near '+e[4]+' '+ago(e[3])+', dont wanna talk about it',ago(e[3])+' by '+e[4]+', my own fault']:[ago(e[3])+', still annoyed','died '+ago(e[3])+', ran out of luck'])
   }
   return r.events&&r.events.deaths>0?say('death',['died a few times yeah','happens to everyone']):say('death',['havent died yet somehow','not so far, touch wood'])
  }
  if(/^where (?:do|would) you (?:usually |normally |like to |always |mostly )?(?:hang out|hang|go|stay|chill|spend your time|live)$/.test(s)||/^what is your (?:usual|favourite|normal) (?:place|spot|hangout|town|city)$/.test(s)){
   e=top(state(r,false).spots);
   if(e)return say('hangout',['around '+e[0].toLowerCase()+' mostly',e[0].toLowerCase()+' usually'],e[0].toLowerCase())
  }
  if(/^where (?:do|did|would) you (?:like to |usually |normally )?(?:fish|train|mine|chop|cook|fight|skill)\b/.test(s)&&/like to|usually|normally/.test(s))return say('spot',['anywhere close to a bank','wherever its quiet','depends on the day']);
  if(/\b(?:best|biggest|rarest|good|luckiest) drop/.test(s)&&!/^i /.test(s))return say('drop',['nothing worth bragging about','my luck is terrible','still waiting for a good one']);
  if(/\b(?:ever|you) (?:been |get |got )?(?:scammed|lured|hacked)\b/.test(s))return say('scam',['not yet, i check trades twice','nope, not falling for that','no and i want to keep it that way']);
  if(/^who is your (?:best )?(?:friend|mate)s?( here)?$/.test(s)||/^(?:do you have|got|have you got)(?: any)? friends$/.test(s)){
   a=/^(close|friend)$/.test(bond32(r,nick(p)));
   return say('friend',a?['you obviously','youre alright']:['i keep to myself mostly','met a few people around here'])
  }
  if(/^(?:tell me (?:a|your) story|tell me something(?: interesting| about you)?|what have you been (?:up to|doing)|what is new|anything new|any news|how was your day|proudest moment|best moment|what is your (?:proudest|best) (?:moment|achievement))$/.test(s)){
   var log=state(r,false).log.slice().sort(function(u,z){return (big(z)-big(u))||z[3]-u[3]}),old=/proud|best/.test(s)?log.filter(function(o){return o[0]!=='d'}):log;
   for(k=0;k<old.length;k++){
    e=old[k];t=ago(e[3]);
    a=e[0]==='g'?['saved up for ages and got '+article(item(e[1])?item(e[1])[1]:'something nice')+' '+t]:e[0]==='d'?['died '+(e[4]?'near '+e[4]+' ':'')+t+', wasnt my finest moment']:e[0]==='l'?['got '+e[2]+' '+skill(e[1])+' '+t+(big(e)?', took forever':'')]:e[0]==='b'?['bought some gear '+t+', thats about it']:null;
    if(a&&q.used.indexOf(dress(a[0],{caps:0,punctuation:0}))<0)return say('story',a)
   }
   return say('story',busy?['just '+busy+' really','not much, been on '+busy]:['not much really','same old'])
  }
  if(/^(?:tell me a joke|know any (?:good )?jokes|say something funny|make me laugh|joke|got any jokes)$/.test(s))return say('joke',JOKES);
  /* Feelings about people */
  if(/^(?:you are )?(?:a |such a |an? |so )*(?:noob|nub|n00b|loser|idiot|stupid|dumb|trash|bad|useless|ugly)(?: .*)?$/.test(s)||/^(?:you suck|stfu|shut up|go away|i hate you|get lost|screw you)$/.test(s))
   return say('insult',taste(r,'temper')>.6?['whatever','says you','ok?','at least i can spell']:['rude','ouch','that was uncalled for','ok then']);
  if(/^(?:you are |your )(?:so |really |very |pretty )?(?:cool|nice|funny|awesome|great|the best|good|smart|pro)$/.test(s)||/^i (?:like|love) you$/.test(s))return say('compliment',['aw ty','lol thanks','youre not bad yourself']);
  if(/^(?:nice|cool|love the|i like your|love your|sick) (?:your )?(?:hat|armou?r|outfit|gear|cape|weapon|clothes|look|helm|robes?|sword|bow)$/.test(s))return say('compliment',['ty','thanks, took a while to get','ty, yours too']);
  if(/^(?:what is |tell me )?your (?:real )?(?:name|age)$/.test(s)||/^(?:how old are you|where are you from|asl|are you a (?:boy|girl|guy)|do you have a (?:gf|bf|girlfriend|boyfriend))$/.test(s))return say('private',/name/.test(s)?['its above my head lol','you can literally see it']:['not telling','just here to play','rather not say']);
  if(/^are you (?:rich|poor|broke)$/.test(s))return say('wealth',cash<3000?['lol no im broke','not even close']:cash>1000000?['doing ok','cant complain']:['i get by','not really']);
  /* Advice */
  if((m=/(?:how (?:do|can|would) (?:i|you) get to|which way (?:is|to)|directions to|way to|take me to|how do i find) (?:the )?(.+)$/.exec(s))&&PLACES[m[1]])return say('way',way(p,m[1]),m[1]);
  if(/\bi need (?:to make |about |like )?(?:\d+(?:\.\d+)?(?:k|m|mil| gp)|gp|money|cash)\b/.test(s)||/\b(?:make|making|earn|get|good|fast|best|easy|quick) (?:some |good |fast |easy |quick |way to make |ways to make |lots of )*(?:money|gp|cash|gold|money maker)\b/.test(s)&&/\b(how|best|fastest|where|good|easy|tips|way|need)\b/.test(s)){
   var f=lv(p,10),w=lv(p,8),o=lv(p,14);
   return say('money',f>=76?['sharks, you have the fishing for it']:w>=60?['cut yews and sell them','yews, youve got the level']:f>=40?['fish lobs and sell them','lobsters sell alright']:o>=30?['mine coal and sell it']:['cowhides or logs when youre starting out','fish and sell whatever you catch','cut willows, not fast but its easy'])
  }
  if(/^what (?:should|do|can) i do (?:next|here|today)?$/.test(s)||/^i do not know what to do$/.test(s))return say('next',['pick a skill and get it to 40','do some quests, good rewards','make some gp first, helps with everything']);
  if((/\b(?:fastest|quickest|best|good) (?:way|xp|spot|method|place|training)\b/.test(s)||/^how (?:do|should|can) i (?:train|level|get)\b/.test(s)||/^(?:any )?tips (?:for|on)\b/.test(s)||/^(?:teach me |show me )?how to (?:train |level )?/.test(s)||/^teach me\b/.test(s))&&(t=topics(s).filter(function(o){return o.k!==undefined})[0]))
   return say('train',[EARLY[t.k]&&lv(p,t.k)<EARLY[t.k][0]?EARLY[t.k][1]:TRAIN[t.k]],t.key);
  if(/\b(attack|att)\b.*\b(or|before|vs)\b.*\b(strength|str|def|defence)\b/.test(s)&&/\b(train|first|level|get)\b/.test(s))return say('train',['bit of both, keep them close','attack to 40 for rune then str'],'attack');
  /* Opinions */
  t=topics(s);
  if(t.length>1&&/\b(or|vs|versus|better than|over)\b/.test(s)){
   var one=t[0],two=t[1],win=like(r,one)>=like(r,two)?one:two,lose=win===one?two:one;
   return say('versus',[win.key+', '+win.good[0],win.key+' for me',win.key+(win.many?' are':' is')+' better imo','not '+lose.key+', '+lose.bad[0]],win.key)
  }
  if(t.length===1&&!/^(?:is|are|do|what|why)\b/.test(s)&&(m=/^i (?:really |just |so )?(hate|love|like|enjoy|dislike|do not like|can not stand)\b/.exec(s)||/\bis (?:so |really |pretty |kinda )?(boring|slow|annoying|bad|terrible|great|good|fun|awesome|the best|the worst)$/.exec(s))){
   k=like(r,t[0]);e=/hate|dislike|not|boring|slow|annoying|bad|terrible|worst/.test(m[1]);
   return say('agree',e?k>.62?['really? i like it','nah its good, '+t[0].good[0]]:['same','yeah '+t[0].bad[0]]:k<.3?['really? '+t[0].bad[0],'cant relate lol']:['same','yeah '+t[0].good[0]],t[0].key)
  }
  if(t.length===1&&(/^(?:do you (?:like|enjoy|hate|rate)|what do you think (?:of|about)|thoughts on|how do you feel about|opinion on|you like|have you tried|what about|how about)\b/.test(s)||/^(?:is|are) .*\b(?:good|bad|boring|fun|cool|worth it|worth|overrated|hard|slow|any good|better|best)\b/.test(s)||/\b(?:is|are) (?:so |really |pretty |very |kinda )?(?:boring|fun|cool|great|bad|terrible|overrated|the best|the worst|annoying|slow|hard)$/.test(s)))
   return say('opinion',opinion(r,t[0],b),t[0].key);
  if(q.type==='opinion'&&/^(?:why|how come|why not|really|why is that)$/.test(s)&&(t=topics(q.topic)[0])){k=like(r,t);return say('because',k>.62?t.good.concat('just enjoy it','always liked it').filter(unsaid):k<.3?t.bad.concat('just not for me','never got into it').filter(unsaid):['just my opinion','no strong feelings really'])}
  if(/^what is your (?:favourite|best) skill$/.test(s)&&(e=top(state(r,false).fav))&&e[1]>=4)return say('opinion',[skill(e[0])+' probably',skill(e[0])+', '+GOOD[e[0]]],skill(e[0]));
  if((m=/^(?:what is|which is|what) (?:your |the )?(favourite|best|worst|most boring|least favourite|hardest)(?: part of)? ?(skill|food|weapon|item|quest|minigame|game|place|city|town|thing)?( to train| here| in this game| about this game)?$/.exec(s))||/^what do you (?:hate|dislike|like)(?: the)?(?: most| least)?(?: about (?:this game|here|it))?$/.test(s)){
   var bad=/worst|boring|least|hardest|hate|dislike/.test(s),want=m&&m[2]||'skill',pool;
   if(want==='quest')return say('quest',bad?['any with loads of running back and forth','the long ones, no patience']:['the short ones lol','ones with a good reward']);
   pool=want==='skill'||want==='thing'?SKILLS.map(function(z,i){return {key:skill(i),k:i,good:[GOOD[i]],bad:[BAD[i]]}}).filter(function(z){return z.k!==3}):topics('whip dragon scimmy glory lobsters sharks swordfish monkfish castle wars pest control barrows varrock lumbridge falador al kharid catherby camelot').filter(function(z){return z.kind===({food:'food',weapon:'gear',item:'gear',minigame:'game',game:'game',place:'place',city:'place',town:'place'})[want]});
   pool.sort(function(u,z){return bad?like(r,u)-like(r,z):like(r,z)-like(r,u)});
   t=pool[0];return say('opinion',bad?[t.key+', '+t.bad[0],'probably '+t.key,t.key+' for sure']:[t.key+', '+t.good[0],'probably '+t.key,t.key+' for me'],t.key)
  }
  if(/^what do you think (?:of|about) (?:that|this|the) (?:guy|person|girl|player|bot|one)\b/.test(s))return say('others',['dont know them','seems alright','never spoken to them']);
  return null
 }
 // The older layers had nothing. Only used when the resident was addressed.
 function blank(row,s,p,r,q){
  var t=topics(s)[0],w=s.split(' '),known;
  function say(type,lines){return speak(row,p,r,q,type,lines,t&&t.key)}
  // Trust, rivals and dislikes stay private, as before.
  if(/^who (?:do|are|did) you(?:r)? (?:not )?(?:trust|rivals?|dislike|hate|enemies)\b/.test(s)||/^who are your (?:rivals?|enemies)$/.test(s))return '';
  if(q.blank>=3){q.blank++;return q.blank%4===0?say('lost',['not really following you','im gonna get back to it']):''}
  if(/^(?:lol|lmao|haha+|hehe|rofl|xd|lolol|ha)$/.test(s))return say('laugh',['lol','haha','hehe']);
  if(/^(?:ok|cool|nice|fair enough|sure|alright|right|i see|true|oh|k|yep|yeah|yes|no|nah|nope|hmm|good)$/.test(s))return q.type&&mix(r.name+now())%10<4?say('nod',['yep','mhm',':)','yeah']):'';
  q.blank++;
  if(/^(?:and )?(?:you|what about you|how about you|and yourself|wbu|hbu)$/.test(s))return say('me',doing(r)?['just doing '+doing(r),'same, just '+doing(r)]:['im good','not much here']);
  if(/^(?:really|seriously|fr|for real|no way|you sure|are you sure|wow|omg)$/.test(s))return say('really',['yep','yeah really','honest']);
  if(/^(?:why|how|what|who|when|where|how come)$/.test(s))return say('huh',q.type?['just because','no reason','dunno really']:['why what?','what do you mean']);
  if(/\b(?:weather|sunny|raining|rain)\b/.test(s))return say('weather',['never rains here lol','always sunny in lumby','no clouds in this game']);
  known=/[aeiouy]/.test(s)&&!/[bcdfghjklmnpqrstvwxz]{5,}/.test(s);
  if(!known||w.length===1)return say('huh',['what','?','huh','come again?']);
  if(t&&/\b(?:what|how|why|when|where|who|which|is|are|do|does|can|should)\b/.test(w[0]))return say('unsure',['dont know much about '+t.key+' tbh','not sure, never really looked into '+t.key]);
  if(/^(?:what|how|why|when|where|who|which)\b/.test(s))return say('unsure',['no idea tbh','not sure sorry','couldnt tell you','good question lol']);
  if(/^(?:can|could|will|would) (?:you|i|we)\b/.test(s))return say('decline',['not right now','maybe another time','dont think so']);
  if(/^(?:do|are|is|did|have|has|does|was|were|should|am)\b/.test(s))return say('maybe',['not sure tbh','maybe, why?','depends i guess']);
  return say('nod',t?['yeah i hear you','fair enough','thats '+t.key+' for you']:['fair enough','oh right','lol ok','if you say so'])
 }

 /* ---- Entry points used by reply20 ---- */
 function begin(row,raw,p,r){
  var q=talk(row,p),s=plain(raw);
  if(!s||s.length>140)return null;
  var out=answer(row,s,raw,p,r,q);
  if(s!==q.asked){q.asked=s;q.same=0}
  q.heard=now();
  var t=topics(s)[0];if(t)q.topic=t.key;
  if(out===null)return null;
  q.blank=0;q.at=now();stats.first++;return out
 }
 function first(row,p,r,t){return begin(row,lw15Raw(row,t),p,r)}
 function finish(row,p,r,t,out){
  var q=talk(row,p);
  if(out){
   q.blank=0;q.at=now();q.type='';
   if(!row.lw15Draft){
    var s=LWVoice.style(lw15Voice(r),{now:now(),peer:lw15Id(nick(p)),friend:false,channel:'public'}),easy=relax(String(out),s);
    if(lw15Fits(easy,row.name))out=easy
   }
   q.last=String(out);return out
  }
  if(row.lw15Raw&&!row.lw15Direct&&!lw15Thread(p,row.b,false))return out;
  var s2=plain(lw15Raw(row,t));if(!s2)return out;
  var line=blank(row,s2,p,r,q);if(line)stats.fallback++;return line||''
 }
 // Text the parser refuses. Private details, links and commands stay unanswered.
 function deflect(row,raw,p){
  raw=String(raw);
  if(!row.b||!row.b.isActive()||!row.b.isArtificial()||!here20(row.b)||raw.length>140||/[\x00-\x1f<>]|::|https?:|www\.|^\s*[\/!]|\.(?:com|net|org)\b/i.test(raw)||
   /password|passcode|\bpin\b|email|phone|irl|discord|address|politic|bank balance|real name|credit card|account|heard|rumou?r|told me/i.test(raw))return '';
  if(!row.lw15Direct&&row.lw15Raw&&!lw15Thread(p,row.b,false))return '';
  var r=profile20(row.b)||record(row.b,row.w,'social');
  if(!r||/^(disliked|distrusted)$/.test(bond32(r,nick(p))))return '';
  var body=lw15Raw(row,raw),q=talk(row,p),s=plain(body),out=answer(row,s,body,p,r,q);
  if(out===null){
   if(/weather/.test(s))out=blank(row,s,p,r,q);
   else if(/^(?:can you |now |just |please |will you |ok )*(?:say|type|repeat|echo|copy)\b/.test(s))out=speak(row,p,r,q,'command',['nah','why would i','lol no','you say it']);
   else out=blank(row,s,p,r,q)
  }
  if(out)stats.deflect++;return out||''
 }
 function guard(name,base,args){
  if(!on())return base;
  try{var v=api[name].apply(null,args);return v===undefined?base:v}catch(ex){
   stats.errors++;if(stats.errors<=3&&typeof fault20==='function')fault20('realism17 '+name,ex);
   return base
  }
 }
 function run(name,base){return guard(name,base,Array.prototype.slice.call(arguments,2))}
 var api={first:first,finish:finish,deflect:deflect,event:event,receipt:receipt,shop:function(v){shop(v);wear(v)},pulse:pulse,
  reserve:reserve,casual:casual,route:route,bore:bore,picked:picked,pause:pause,saving:saving,stats:stats,run:run,state:state,valid:valid,item:item,peek:peek,topics:topics,like:like,mix:mix,taste:taste,dress:dress,talk:talk,speak:speak,plain:plain,on:on};
 return api
}())
