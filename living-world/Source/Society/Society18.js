/* Living World Cognitive Bots 1.8 prototype. Gossip and reputation, money
 * personalities, clans, memories of players, doing things together, words that
 * match actions, and slow personality change.
 *
 * Loaded by Autonomy11.js from local/livingworld/Society18.js after
 * Realism17.js, and evaluated in the same scope. ES5, no timers, no network, no
 * language model. It never grants items, GP or XP and never teleports anyone:
 * purchases go through shop12, minigames through the resident's normal trip,
 * and training through the existing team checks.
 *
 * Turn everything off with -Dlivingworld.society18=off. Saved state is r.soc18
 * (at most 900 bytes per resident, created only when there is something to keep)
 * and one shared list, last.ai11.town18. Older versions ignore both. */
(function(){
 'use strict';
 var MODE='on';
 try{MODE=String(java.lang.System.getProperty('livingworld.society18')||'on').toLowerCase()}catch(ex){}
 var HOUR=3600,DAY=86400,CAP=900,TALES=5,NAME=/^[a-z0-9 _-]{1,24}$/,TEXT=/^[A-Za-z0-9 '.()-]{0,32}$/;
 var stats={tales:0,told:0,garbled:0,moments:0,buys:0,looks:0,chains:0,lines:0,remembered:0,greeted:0,brb:0,gtg:0,follows:0,assists:0,waits:0,together:0,kept:0,broken:0,joined:0,clans:0,left:0,drift:0,avoided:0,answers:0,errors:0,dropped:0};
 var MONEY=['saver','bargain hunter','impulse buyer','collector','steady'];
 var L17=lw17,members={},owner=null,chain=null,queue=[],nextSay=0,nextIdle=0,seen={},firstScan=true,levels={},away={},kills=[],fell={},humans=[],following=[];

 function on(){return MODE!=='off'&&L17.on()}
 function now(){return Number(last.seconds)}
 function mix(s){return L17.mix(s)}
 function pick(list,salt){return list[mix(String(salt)+'|'+now())%list.length]}
 function chance(salt,p){return mix(salt)%1000<p*1000}
 function whole(n,hi){return typeof n==='number'&&n>=0&&n<=hi&&Math.floor(n)===n}
 function lv(b,k){return Number(b.getSkills().getStaticLevel(k))}
 function skill(k){return String(skillKeys12[k]).toLowerCase()}
 function skillId(s){for(var i=0;i<24;i++)if(skill(i)===s)return i;var t=L17.topics(s)[0];return t&&t.k!==undefined?t.k:-1}
 function key(name){return String(name).toLowerCase()}
 function shown(name){return String(name).replace(/_/g,' ')}
 function money(n){return n>=1e6?String(Math.round(n/1e5)/10)+'m':n>=1000?Math.round(n/1000)+'k':n+' gp'}
 function article(s){return /(?:legs|boots|gloves|chaps)$/.test(s)?'some '+s:(/^[aeiou]/.test(s)?'an ':'a ')+s}
 function goods(id){var q=L17.item(id),s=q?q[1]:String(tradeItem21(id)).toLowerCase();return /^[a-z0-9 '()-]{2,30}$/.test(s)&&!/^item\b/.test(s)?s:''}
 function trait(r,k){var t=social19.traits31(r)[k];return typeof t==='number'?t:r.traits&&Number(r.traits[k])||50}
 function friendly(r,who){return /^(friend|close|partner)$/.test(bond32(r,who))}
 function knows(r,who){return /^(friend|close|partner|rival|familiar)$/.test(bond32(r,who))}
 function rowOf(b){var q=b&&b.isArtificial()&&byUid11[b.getUid()];return q&&q.role==='resident'&&q.v&&q.v.b===b&&q.v.r11?q.v:null}

 /* ---- Saved state ---- */
 function fresh(r){return {v:1,b:Number(r.birth16||0),t:[],p:[],own:[],d:[0,0,0,0],dt:0,buy:0}}
 // A tale: [kind, about, thing, number, when, retellings, heard from]
 function tale(e){
  return Array.isArray(e)&&e.length===7&&/^[dlbrpcsh]$/.test(e[0])&&typeof e[1]==='string'&&(e[1]===''||NAME.test(e[1]))&&
   (whole(e[2],65535)||typeof e[2]==='string'&&TEXT.test(e[2]))&&whole(e[3],1e14)&&whole(e[4],1e12)&&whole(e[5],3)&&typeof e[6]==='string'&&(e[6]===''||NAME.test(e[6]))
 }
 function fact(f){return Array.isArray(f)&&f.length===4&&/^[wgxl]$/.test(f[0])&&(whole(f[1],23)||typeof f[1]==='string'&&TEXT.test(f[1]))&&whole(f[2],99)&&whole(f[3],1e12)}
 function valid(x,r){
  if(!x||typeof x!=='object'||x.v!==1||x.b!==Number(r.birth16||0)||!Array.isArray(x.t)||x.t.length>TALES||!x.t.every(tale)||
   !Array.isArray(x.p)||x.p.length>3||!Array.isArray(x.own)||x.own.length>8||!x.own.every(function(n){return whole(n,65535)})||
   !Array.isArray(x.d)||x.d.length!==4||!x.d.every(function(n){return typeof n==='number'&&Math.abs(n)<=12&&Math.floor(n)===n})||
   !whole(x.dt,1e12)||!whole(x.buy,1e12)||JSON.stringify(x).length>CAP)return false;
  if(x.ch!==undefined&&!(Array.isArray(x.ch)&&x.ch.length===3&&whole(x.ch[0],23)&&whole(x.ch[1],23)&&whole(x.ch[2],1e12)))return false;
  return x.p.every(function(q){return q&&NAME.test(q.n)&&whole(q.at,1e12)&&Array.isArray(q.f)&&q.f.length<=2&&q.f.every(fact)})
 }
 function state(r,create){
  if(!r||!r.name)return null;
  var x=r.soc18;
  if(x){
   var c=typeof x==='object'?x.ok18:null,t=now();
   if(c&&c.b===Number(r.birth16||0)&&t>=c.at&&t-c.at<600)return x;
   if(valid(x,r)){
    if(c){c.at=t;c.b=x.b}else Object.defineProperty(x,'ok18',{value:{at:t,b:x.b},enumerable:false});
    return x
   }
   // Damaged notes are dropped. The resident itself is untouched.
   delete r.soc18;stats.dropped++
  }
  if(r.role!=='resident'||!create)return fresh(r);
  r.soc18=fresh(r);mark11(r);return state(r,true)
 }
 function fit(x){
  while(JSON.stringify(x).length>CAP-20){if(x.t.length)x.t.shift();else if(x.p.length>1)x.p.pop();else break}
 }
 function town(){
  var a=last.ai11,t=a.town18;
  if(owner!==a){
   owner=a;members={};seen={};firstScan=true;queue=[];chain=null;away={};kills=[];levels={};fell={};following=[];
   if(!t||t.v!==1||!Array.isArray(t.clans)||t.clans.length>40||!t.px||typeof t.px!=='object'||!Array.isArray(t.news)||t.news.length>8||!t.news.every(tale)||
    !t.clans.every(function(c){return c&&whole(c.id,1e9)&&typeof c.name==='string'&&/^[A-Za-z ]{3,24}$/.test(c.name)&&Array.isArray(c.m)&&c.m.length<=25&&c.m.every(function(n){return NAME.test(n)})&&Array.isArray(c.pl)&&c.pl.length<=5&&c.pl.every(function(n){return NAME.test(n)})&&whole(c.at,1e12)&&typeof c.s==='number'&&whole(c.until,1e12)}))
    t=a.town18={v:1,next:1,clans:[],news:[],px:{},pxAt:0};
   index()
  }
  return t
 }
 function index(){
  members={};last.ai11.town18.clans.forEach(function(c){c.m.forEach(function(n){members[n]=c});c.pl.forEach(function(n){members['p:'+n]=c})})
 }

 /* ---- Tales: what a resident saw or was told ---- */
 function live(x){var t=now();return x.t.filter(function(e){return e[4]<=t&&t-e[4]<3*DAY})}
 function same(a,b){return a[0]===b[0]&&a[1]===b[1]&&Math.abs(a[4]-b[4])<30&&(a[0]!=='l'||a[2]===b[2])}
 function learn(r,e){
  if(!r||r.role!=='resident'||key(r.name)===e[1])return false;
  var x=state(r,true),i;x.t=live(x);
  for(i=0;i<x.t.length;i++)if(same(x.t[i],e)){
   // Seeing it, or hearing it from someone closer to it, replaces a vaguer version.
   if(x.t[i][5]<=e[5])return false;
   x.t.splice(i,1);break
  }
  if(x.t.length>=TALES)x.t.shift();
  x.t.push(e.slice());fit(x);mark11(r);stats.tales++;return true
 }
 // Everyone standing close enough to see it. At most eight remember.
 function witness(at,e,range){
  var it=RM.getLocalPlayers(at,range||10).iterator(),n=0,i,b,r;
  for(i=0;i<60&&n<8&&it.hasNext();i++){
   b=it.next();if(!b||b===at||!b.isActive()||!b.isArtificial())continue;
   r=profile20(b);if(r&&r.role==='resident'&&learn(r,e))n++
  }
  return n
 }
 function moment(e){var t=town();t.news=t.news.filter(function(q){return now()-q[4]<3*DAY&&!same(q,e)});t.news.push(e);if(t.news.length>8)t.news.shift();stats.moments++;interactionsDirty21=true}
 function about(kind,who,thing,n){return [kind,key(who),thing,Math.max(0,Math.floor(n||0)),Math.floor(now()),0,'']}
 // Stories get worse as they travel. The person and the kind of event never
 // change, so nobody is blamed for something another player did.
 var PLACES=['Varrock','Falador','Lumbridge','Edgeville','Draynor','Al Kharid','Catherby','Camelot'];
 function retell(r,e){
  var q=e.slice(),roll=mix(r.name+'|'+e[1]+'|'+e[4]+'|'+e[5]),slip=roll%100<(trait(r,'patience')<40?34:20);
  q[5]=Math.min(3,e[5]+1);q[6]=key(r.name);
  if(!slip)return q;
  if(q[0]==='l'&&q[3]<98)q[3]=Math.min(98,q[3]+1+roll%6);
  else if(q[0]==='b'||q[0]==='r')q[3]=Math.floor(q[3]*(1.2+roll%9/10));
  else if(q[0]==='d'&&typeof q[2]==='string')q[2]=PLACES[roll%PLACES.length];
  else return q;
  stats.garbled++;return q
 }
 // Something this resident knows and the other one does not.
 function news(r,x){
  var mine=live(state(r,false)),theirs=live(state(x,false)),i,e;
  for(i=mine.length-1;i>=0;i--){
   e=mine[i];
   if(e[5]<3&&e[1]!==key(x.name)&&!theirs.some(function(q){return same(q,e)}))return e
  }
  return null
 }
 function who(r,e){return e[6]&&e[5]===1?shown(e[6]):''}
 function say(r,e,brief){
  var n=shown(e[1]),from=e[5]===0?'':who(r,e),lead=e[5]===0?'':from?from+' said ':'heard ',item=typeof e[2]==='number'&&/[brp]/.test(e[0])?goods(e[2]):'';
  if(e[0]==='d')return e[5]===0?['saw '+n+' die'+(e[2]?' near '+e[2].toLowerCase():''),'i watched '+n+' die'+(e[2]?' at '+e[2].toLowerCase():'')]:[lead+n+' died'+(e[2]?' near '+e[2].toLowerCase():'')];
  if(e[0]==='l')return [lead+n+' got '+e[3]+' '+skill(e[2])];
  if(e[0]==='b')return item?[lead+n+' bought '+article(item)+(e[5]?' for like '+money(e[3]):'')]:[];
  if(e[0]==='r')return item?[lead+n+' got '+article(item)+' drop']:[];
  if(e[0]==='p')return item?[item+(e[1]==='up'?' went up to ':' dropped to ')+money(e[3])]:[];
  if(e[0]==='c')return [lead+n+' started a clan called '+e[2]];
  if(e[0]==='s')return e[5]===0?[n+' tried to short me on a trade']:[lead+n+' tried to short someone on a trade'];
  return e[5]===0?[n+' helped me out before']:[lead+n+' is pretty helpful']
 }
 function fits(lines,name){return lines.filter(function(s){return s&&s.length<=74&&lw15Fits(s,name)})}
 var AFTER={d:['oof','rip','what were they doing there','thats rough'],l:['nice, good for them','wow ok','they never stop'],b:['must be nice','rich lol','wish i could'],r:['no way','so lucky','wish that was me'],
  p:['really? might check the ge','huh, didnt know that'],c:['oh cool','who else is in it?'],s:['wow, ill watch out','not surprised'],h:['aw thats nice','good to know']};

 /* ---- Reputation ---- */
 // What was heard only nudges. What a resident lived through itself decides.
 function heard(r,name){
  if(!r.soc18)return 0;
  var n=0,k=key(name);
  live(state(r,false)).forEach(function(e){if(e[1]===k)n+=e[0]==='s'?-.2:e[0]==='h'?.2:e[0]==='l'||e[0]==='r'?.06:0});
  return Math.max(-.4,Math.min(.4,n))
 }
 function bias(base,r,name){
  var c=members[key(r.name)],n=heard(r,name);
  if(c&&members[key(name)]===c)n+=.35;
  return base+n
 }
 function opinion(r,name){
  var b=bond32(r,name),n=heard(r,name);
  if(b==='close')return ['one of my best mates','always good fun'];
  if(b==='friend'||b==='partner')return ['theyre cool','yeah good person','we get on'];
  if(b==='rival')return ['we compete a lot, theyre good','annoyingly good'];
  if(b==='disliked'||b==='distrusted')return ['id rather not talk about them'];
  if(n<=-.15)return ['heard a few things, id be careful','not sure i trust them tbh'];
  if(n>=.15)return ['heard good things','people say theyre nice'];
  return b==='stranger'?['dont think ive met them','no idea who that is']:['seem alright','dont know them that well']
 }

 /* ---- Money personalities ---- */
 var kinds={};
 function wallet(r){
  var k=key(r.name),q=kinds[k],t=r.traits||{},f,p,i;
  if(q)return q;
  f=Number(t.frugality)||50;p=Number(t.risk)||50;
  q=[f*.9+L17.taste(r,'m0')*40,f*.45+trait(r,'commerce')*.45+L17.taste(r,'m1')*40,(100-f)*.55+p*.35+L17.taste(r,'m2')*40,trait(r,'curiosity')*.5+Number(t.ambition||50)*.3+L17.taste(r,'m3')*40,62+L17.taste(r,'m4')*22];
  for(p=0,i=1;i<5;i++)if(q[i]>q[p])p=i;
  return kinds[k]=MONEY[p]
 }
 function reserve(base,r,cash){
  var m=wallet(r);return m==='saver'?base+Math.floor((Number(cash)||0)*.3):base
 }
 function saving(base,r){var m=wallet(r);return m==='saver'?base+10:m==='impulse buyer'?Math.max(5,base-8):base}
 // Collectors stick to one kind of thing.
 var THEMES=[['hats',0,/hat|cap$|coif|hood|beret|mask/],['capes',1,/cape|cloak/],['jewellery',2,/amulet|necklace/],['swords',3,/sword|scimitar|dagger/],['shields',5,/shield|defender/],['boots',10,/boots/]];
 function theme(r){return THEMES[mix(key(r.name)+'|theme')%THEMES.length]}
 function slotOf(id){try{var n=J('core.cache.def.impl.ItemDefinition').forId(id).getConfiguration('equipment_slot',-1);return n===null?-1:Number(n)}catch(ex){return -1}}
 // Wearable goods that are really on the market, looked up again every ten minutes.
 var shelf=[],shelfAt=-1,slots={};
 function goodsOnSale(){
  var t=now();if(shelfAt>=0&&t>=shelfAt&&t-shelfAt<600)return shelf;
  shelfAt=t;shelf=[];
  Object.keys(book).forEach(function(k){
   var id=Number(k);if(!(book[k]>0)||id===995||basics26[id])return;
   if(slots[id]===undefined)slots[id]=goods(id)?slotOf(id):-1;
   if(slots[id]>=0)shelf.push(id)
  });
  return shelf
 }
 function owned(b,id){return b.getInventory().getAmount(id)>0||b.getEquipment().getAmount(id)>0||b.getBank().getAmount(id)>0}
 function browse(v){
  var r=v.r11,b=v.b,w=v.w,m,x,cash,ids,i,id,p,base,name,best=null,score=0,s,t=now(),slot;
  if(!r||r.role!=='resident'||!w||v.look18>t)return;
  v.look18=t+90+mix(r.name)%60;m=wallet(r);
  if(m==='saver'||m==='steady')return;
  cash=Number(w.cash)||0;x=state(r,false);
  if(cash<3000||x.buy>t||r.want12||r.want||v.pending12||v.before11||v.nativeTrade14||v.activity14||b.inCombat()||b.getInventory().freeSlots()<4||!combatAtBank127(v))return;
  stats.looks++;ids=goodsOnSale();if(!ids.length)return;
  for(i=0;i<Math.min(40,ids.length);i++){
   id=ids[(mix(r.name+t)+i)%ids.length];if(stock(id)<1||x.own.indexOf(id)>=0||m==='bargain hunter'&&!S.items[id])continue;
   p=L17.peek(id);if(p<200||p>cash*(m==='impulse buyer'?.25:.15))continue;
   name=goods(id);slot=slots[id];if(owned(b,id)||!combatReq127(b,id))continue;
   if(m==='collector'){var th=theme(r);if(slot!==th[1]||!th[2].test(name)||x.own.length>=8)continue;s=1+L17.taste(r,'c'+id)}
   else if(m==='bargain hunter'){base=Number(GE.hybridBase(id,false));if(!(base>0)||p>base*.85)continue;s=1+(base-p)/base}
   else s=L17.taste(r,'i'+id)+([0,1,9,10].indexOf(slot)>=0?.4:0);
   if(s>score){score=s;best=[id,p,slot]}
  }
  if(!best)return;
  v.buy18=best;r.want12={};r.want12[best[0]]=1;
  try{shop12(v)}finally{
   // A purchase that did not go through leaves no order behind.
   if(r.want12&&r.want12[best[0]]){delete r.want12[best[0]];if(!Object.keys(r.want12).length)r.want12=null}
   v.buy18=null
  }
 }
 function receipt(v,kind,id,n,amount){
  var r=v.r11;if(kind!=='purchase'||!r||r.role!=='resident'||!(n>0))return;
  id=Number(id);amount=Math.floor(Number(amount)||0);
  var mine=v.buy18&&v.buy18[0]===id,name=goods(id);
  if(mine){
   var x=state(r,true),m=wallet(r),slot=v.buy18[2];
   x.buy=Math.floor(now()+(m==='impulse buyer'?2:m==='collector'?4:5)*HOUR*(1+L17.taste(r,'pace')));
   if(m==='collector')x.own.push(id);
   mark11(r);stats.buys++;
   if([0,1,9,10].indexOf(slot)>=0&&!v.b.getEquipment().get(slot))v.wear18={id:id,slot:slot,tries:4};
   if(name)speak(v.b,r,m==='collector'?['one more for the collection, got '+article(name),'got '+article(name)+' for my collection']:m==='bargain hunter'?['got '+article(name)+' cheap','nice, '+name+' was cheap today']:['bought '+article(name)+' for no reason lol','didnt need '+article(name)+' but oh well'],.7)
  }
  if(name&&amount>=20000&&!basics26[id]){
   var e=about('b',r.name,id,amount);witness(v.b,e);if(amount>=100000)moment(e)
  }
 }
 function wear(v){
  var q=v.wear18;if(!q||v.b.inCombat()||v.pending12||v.b.getWalkingQueue().hasPath())return;
  if(--q.tries<0||v.b.getEquipment().getAmount(q.id)>0){v.wear18=null;return}
  combatWear127(v,q.id,q.slot)
 }

 /* ---- Slow change ---- */
 var TRAITS=['social','frugality','ambition','risk'];
 // One small step in six hours, never more than 12 points from where they began.
 function drift(r,i,step){
  var x=state(r,true),t=now(),n;
  if(!r.traits||x.dt&&t-x.dt<6*HOUR||t<x.dt)return;
  n=x.d[i]+step;if(Math.abs(n)>12)return;
  var old=Number(r.traits[TRAITS[i]]),next=old+step;
  if(!(old>=0)||next<0||next>100)return;
  r.traits[TRAITS[i]]=next;x.d[i]=n;x.dt=Math.floor(t);delete kinds[key(r.name)];stats.drift++;mark11(r)
 }
 function mastered(r,k){
  if(!r.interests||r.interests.indexOf(k)<0)return;
  var fav=(L17.state(r,false).fav||[]).slice().sort(function(a,b){return b[1]-a[1]}),i,next=-1;
  for(i=0;i<fav.length&&next<0;i++)if(r.interests.indexOf(fav[i][0])<0&&!(r.levels&&r.levels[fav[i][0]]>=99))next=fav[i][0];
  for(i=0;i<24&&next<0;i++){var c=(mix(r.name+k)+i)%24;if(c!==3&&r.interests.indexOf(c)<0&&!(r.levels&&r.levels[c]>=99))next=c}
  if(next<0)return;
  r.interests[r.interests.indexOf(k)]=next;state(r,true).ch=[k,next,Math.floor(now())];stats.drift++;mark11(r)
 }

 /* ---- Confirmed events ---- */
 function event(r,b,kind,value){
  if(!r||r.role!=='resident')return;
  var at,e,k,n,known,was;
  if(kind==='death'){
   at=place20(b);drift(r,3,-1);
   if(fell[key(r.name)]>now())return;fell[key(r.name)]=now()+300;
   witness(b,about('d',r.name,/^[A-Za-z '.-]{1,32}$/.test(at||'')?at:'',0));return
  }
  if(kind==='kill'){if(mix(r.name+Math.floor(now()/HOUR))%5===0)drift(r,3,1);if(kills.length<8)kills.push({p:b,at:age+2,who:r.name});return}
  if(kind!=='xp')return;
  k=Number(value);if(!whole(k,23))return;
  known=levels[key(r.name)]||(levels[key(r.name)]={});n=lv(b,k);was=known[k];known[k]=n;
  if(!was||n<=was)return;
  if(n===99){e=about('l',r.name,k,99);witness(b,e,14);moment(e);mastered(r,k);drift(r,2,-2)}
  else if(n>=40&&n%10===0){witness(b,about('l',r.name,k,n));drift(r,2,1)}
 }
 // A valuable item on the ground right after a kill, dropped for the killer.
 function drops(){
  if(!kills.length||kills[0].at>age)return;
  var q=kills.shift(),l,it,i,g,best=null,value=0,p;
  if(!q.p||!q.p.isActive())return;
  l=q.p.getLocation();it=J('core.game.node.item.GroundItemManager').getItems().iterator();
  for(i=0;i<4000&&it.hasNext();i++){
   g=it.next();if(!g||g.isRemoved()||!g.droppedBy(q.p)||g.isAutoSpawn()||dist(l,g.getLocation())>8)continue;
   if(q.old&&q.old[g.getId()]||Number(g.getDefinition().getValue())<4000)continue;
   p=L17.peek(g.getId());if(p>=30000&&p>value){value=p;best=Number(g.getId())}
  }
  if(!best||!goods(best))return;
  var e=about('r',q.who,best,value);if(state17(q.who+best))return;
  witness(q.p,e,12);moment(e);
  if(!q.p.isArtificial())nearby(q.p,7,function(b,r){speak(b,r,['omg '+goods(best)+'!!','no way, '+article(goods(best))+'!','gz on the '+goods(best)],2);return true})
 }
 var recentDrops={};
 function state17(k){var t=now(),old=recentDrops[k]>t-600;recentDrops[k]=t;return old}
 function nearby(p,range,fn){
  var it=RM.getLocalPlayers(p,range).iterator(),i,b,r;
  for(i=0;i<60&&it.hasNext();i++){b=it.next();if(!b||!b.isArtificial()||!free20(b))continue;r=profile20(b);if(r&&r.role==='resident'&&!no32(r,nick(p))&&!busy(b)&&fn(b,r))return b}
  return null
 }
 // Events for real players. The controller reports them to every listener.
 function human(p,kind,e){
  if(!on()||!p||p.isArtificial()||!last||!last.ai11)return;
  if(kind==='SelfDeathEvent'){
   // Only residents know place names, so ask one who was there.
   var near=null,it=RM.getLocalPlayers(p,10).iterator(),b;while(!near&&it.hasNext()){b=it.next();if(b&&b.isArtificial())near=b}
   if(!near)return;
   var at=place20(near);witness(p,about('d',nick(p),/^[A-Za-z '.-]{1,32}$/.test(at||'')?at:'',0));return
  }
  if(kind==='NPCKillEvent'&&kills.length<8){
   // Items the player already carried are not a drop.
   var old={};Java.from(p.getInventory().toArray()).forEach(function(i){if(i)old[i.getId()]=1});
   kills.push({p:p,at:age+2,who:nick(p),old:old})
  }
 }
 // Prices of things people talk about, compared once a day.
 var WATCH=[4151,4587,1333,1127,1712,6585,379,385,7946,1515,1513,453,444,2353,560,561,563,536,1725,2503];
 function market(){
  var t=town(),n=now();if(n<t.pxAt)t.pxAt=0;
  if(n-t.pxAt<DAY)return;t.pxAt=Math.floor(n);
  WATCH.forEach(function(id){
   var q=S.items&&S.items[id],p=q?Math.floor(Number(q.p)):0,old=t.px[id];if(!(p>0))return;t.px[id]=p;
   if(old>0&&goods(id)&&(p>=old*1.2&&p-old>20||p<=old*.8&&old-p>20))moment(['p',p>old?'up':'down',id,p,Math.floor(n),0,''])
  });
  interactionsDirty21=true
 }
 // News travels round a town: people at a market see prices, everyone online
 // sees a 99, and the rest is passed on by someone who was there.
 function spread(){
  var t=town();if(!t.news.length||!list11.length)return;
  var e=t.news[mix('n'+age)%t.news.length],b=list11[mix('b'+age)%list11.length],r;
  if(!b||!here20(b)||now()-e[4]>2*DAY)return;r=profile20(b);
  if(!r||r.role!=='resident')return;
  if(e[0]==='l'&&e[3]===99||e[0]==='p'&&canAdvertise25({b:b}))learn(r,e)
 }

 /* ---- Speaking without being asked ---- */
 function busy(b){var v=rowOf(b);return !!(v&&v.brb18&&v.brb18.until>age)}
 // Lines wait their turn. Nothing is said over a player's question.
 function speak(b,r,lines,p,then,talkTo){
  lines=fits(lines,nick(b));
  if(!lines.length||last.settings.chat!==2||queue.length>=6||p<1&&!chance(r.name+age+lines[0],p)||lw15Muted(b))return false;
  if(!talkTo&&p<2&&(now()<nextSay||r.said17>now()))return false;
  queue.push({b:b,r:r,line:lines[mix(r.name+age)%lines.length],when:age+3+mix(r.name+age)%5,end:age+50,then:then||null,to:talkTo||null});return true
 }
 function audience(b){
  var i,p;for(i=0;i<humans.length;i++){p=humans[i];if(p.isActive()&&dist(p.getLocation(),b.getLocation())<=9&&Number(p.getLocation().getZ())===Number(b.getLocation().getZ())&&!no32(profile20(b)||{},nick(p)))return p}
  return null
 }
 function clear(){return !inbound21()&&GW.getTicks()-lastSpeak>=7}
 function voice(b,r,line){
  var s=LWVoice.style(lw15Voice(r),{now:now(),channel:'public',friend:false}),out=L17.dress(line,s);
  if(!lw15Fits(out,nick(b)))out=line;
  if(!lw15Fits(out,nick(b))||/[\r\n<>]/.test(out)||!sendLine({b:b,name:nick(b)},out))return false;
  stats.lines++;return true
 }
 function flush(){
  for(var i=0;i<queue.length;i++){
   var q=queue[i];
   if(age>q.end||!here20(q.b)){queue.splice(i--,1);continue}
   if(age<q.when||!clear()||!free20(q.b)||q.b.getSkills().getLifepoints()<=0||(q.to?dist(q.to.getLocation(),q.b.getLocation())>9:!audience(q.b)))continue;
   queue.splice(i,1);
   if(voice(q.b,q.r,q.line)){if(!q.to){nextSay=now()+45;q.r.said17=now()+240}if(q.then)q.then()}
   return
  }
 }

 /* ---- Longer conversations between residents ---- */
 function talkable(e){return e&&fits(say(null,e),'').length>0}
 function script(a,b,r,x){
  var e=news(r,x),d=L17.state(r,false).dream,y=L17.state(x,false).dream,k,m,n,roll=mix(r.name+x.name+Math.floor(now()/60))%100,mine,like,q,c=members[key(r.name)],other=members[key(x.name)];
  if(!c&&!other&&roll<30&&friend32(r,x.name)&&friend32(x,r.name)&&trait(r,'social')>=50&&r.traits.ambition>=45&&town().clans.length<40)
   return {kind:'found',lines:['we should start a clan','yeah im in','sweet, ill think of a name']};
  if(c&&!other&&c.m.length<25&&trait(x,'social')>=35&&(friend32(x,r.name)||knows(x,r.name)&&roll<40)&&roll<70)
   return {kind:'join',clan:c.id,lines:['you should join '+c.name,roll%3?'yeah ok why not':'sure, whos in it?',roll%3?'nice, welcome':c.m.length+' of us so far']};
  if(e&&roll<75){
   n=fits(say(r,e),nick(a));
   if(n.length){
    mine=e[0]==='d'?trait(r,'risk')<60&&e[2]?['im staying away from '+e[2].toLowerCase()+' for a bit','probably smart']:['happens to everyone','true']:
     e[0]==='l'?['im only '+lv(a,e[2])+' lol',lv(b,e[2])>lv(a,e[2])?'im '+lv(b,e[2]):'youll get there']:
     e[0]==='s'?['yeah double check everything','always do']:e[0]==='b'&&d?['im still saving for '+article(L17.item(d.id)[1]),'gl with that']:[];
    return {kind:'gossip',e:e,lines:[pick(['did you hear? ','hey, ',''],r.name)+n[mix(r.name)%n.length],pick(AFTER[e[0]],x.name)].concat(mine)}
   }
  }
  if(c&&c===other&&c.s>=0&&c.until>now()&&roll<60)return {kind:'clan',lines:['clan is doing '+skill(c.s)+' today',lv(b,c.s)>=99?'already 99 lol':'yeah im '+lv(b,c.s),lv(a,c.s)>lv(b,c.s)?'im '+lv(a,c.s)+', keep up lol':'nice, im only '+lv(a,c.s)]};
  if(y&&roll<45){q=L17.item(y.id);m=Number(x.cash)||0;n=m/Math.max(1,L17.peek(y.id));
   return {kind:'dream',lines:['you saving for anything?','yeah, '+article(q[1]),'how close are you?',n>=1?'got the gp now actually':n>=.6?'over halfway':n>=.2?'got a bit so far':'nowhere near lol','gl, '+q[5]]}}
  if(roll<72){k=r.curriculum12&&r.curriculum12.until>age&&r.curriculum12.skill>=0?r.curriculum12.skill:r.interests&&r.interests[0];
   if(whole(k,23)&&k!==3){m=lv(a,k);n=lv(b,k);return {kind:'levels',lines:['whats your '+skill(k)+'?',n+', you?',m+(m<n?', still catching up':m>n?' :)':', same'),m===n?'haha snap':m<n?'youll get there':'show off']}}}
  if(roll<90){q=L17.topics(['whip','lobsters','pest control','castle wars','quests','varrock','glory','barrows'][mix(r.name+age)%8])[0];n=L17.like(x,q);like=L17.like(r,q);
   return {kind:'opinion',lines:['do you like '+(q.key==='whip'?'whips':q.key==='glory'?'glories':q.key)+'?',n>.55?'yeah, '+q.good[0]:'not really, '+q.bad[0],(n>.55)===(like>.55)?'same':like>.55?'really? i like it':'eh not for me']}}
  return null
 }
 // Called while two residents are about to talk. True cancels the exchange.
 function pair(a,b,r,x,lines,visible){
  if(busy(a)||busy(b))return true;
  var t=lines.ticket19;if(!t||t.contest>=0||t.circle32||t.shared22||r.role!=='resident'||x.role!=='resident')return false;
  var q=script(a,b,r,x);if(!q||q.lines.length<2||!fits([q.lines[0]],nick(a)).length||!fits([q.lines[1]],nick(b)).length)return false;
  lines[0]=q.lines[0];lines[1]=q.lines[1];t.study=-1;t.level=0;t.subject='';t.followup='';t.soc18=q;return false
 }
 function told(a,b,r,x,visible,ticket){
  var q=ticket&&ticket.soc18;
  if(!q){var e=news(r,x);if(e&&friend32(x,r.name)&&chance(r.name+x.name+now(),.3)&&learn(x,retell(r,e)))stats.told++;return}
  if(q.kind==='gossip'){if(learn(x,retell(r,q.e)))stats.told++}
  else if(q.kind==='found')found(a,b,r,x);
  else if(q.kind==='join')enroll(clanBy(q.clan),x);
  if(visible&&q.lines.length>2){chain={a:a,b:b,r:r,x:x,lines:q.lines,i:2,when:age+6+mix(r.name+age)%4,end:age+60};stats.chains++}
  if(mix(r.name+x.name+Math.floor(now()/DAY))%3===0)drift(r,0,1)
 }
 function converse(){
  var c=chain;if(!c||age<c.when)return;
  if(age>c.end||c.i>=c.lines.length||!free20(c.a)||!free20(c.b)||busy(c.a)||busy(c.b)||dist(c.a.getLocation(),c.b.getLocation())>6||!audience(c.a)){chain=null;return}
  if(!clear())return;
  var first=c.i%2===0;if(!voice(first?c.a:c.b,first?c.r:c.x,c.lines[c.i])){chain=null;return}
  c.i++;c.when=age+6+c.lines[Math.min(c.i,c.lines.length-1)].length/8;if(c.i>=c.lines.length)chain=null
 }

 /* ---- Clans ---- */
 var FIRST=['Iron','Lobster','Rune','Misty','Lucky','Golden','Silent','Barbarian','Asgarnian','Midnight','Wandering','Royal','Mithril','Yew','Dragon','Crimson','Lazy','Northern'],LAST=['Guard','Company','Crew','Order','Club','Legion','Hunters','Traders','Union','Circle','Guild','Rovers'];
 function clanBy(id){return town().clans.filter(function(c){return c.id===id})[0]||null}
 function found(a,b,r,x){
  var t=town(),i,name,n=mix(r.name+x.name+now());
  if(members[key(r.name)]||members[key(x.name)]||t.clans.length>=40)return null;
  for(i=0;i<216;i++){name=FIRST[(n+i)%18]+' '+LAST[(Math.floor(n/18)+Math.floor(i/18))%12];if(!t.clans.some(function(c){return c.name===name}))break}
  var c={id:t.next++,name:name,m:[key(r.name),key(x.name)],pl:[],at:Math.floor(now()),s:-1,until:0};
  t.clans.push(c);index();stats.clans++;interactionsDirty21=true;witness(a,about('c',r.name,name,0));
  speak(a,r,['calling it '+name],2);return c
 }
 function enroll(c,x){
  if(!c||c.m.length>=25||members[key(x.name)])return false;
  c.m.push(key(x.name));members[key(x.name)]=c;stats.joined++;interactionsDirty21=true;return true
 }
 function leave(c,name){
  var i=c.m.indexOf(key(name));if(i<0)return;c.m.splice(i,1);delete members[key(name)];stats.left++;interactionsDirty21=true;
  if(c.m.length<2){last.ai11.town18.clans=last.ai11.town18.clans.filter(function(q){return q!==c});index()}
 }
 // One clan at a time, every few minutes: choose what to train, and let people drift away.
 function clans(){
  var t=town();if(!t.clans.length)return;
  var c=t.clans[mix('c'+Math.floor(age/300))%t.clans.length],n=c.m[mix('m'+age)%c.m.length],r=last.ai11.profiles['p_'+n],on=[],k;
  if(!r){leave(c,n);return}
  if(c.m.length<3&&now()-c.at>7*DAY){leave(c,n);return}
  if(now()-c.at>DAY&&(trait(r,'social')<30&&chance(n+age,.2)||!c.m.some(function(q){return q!==n&&knows(r,q)})&&chance(n+age,.3))){leave(c,n);return}
  if(c.until>now()&&c.until-now()<=3*HOUR)return;
  // The clan follows a member who is online now.
  c.m.forEach(function(q){var z=last.ai11.profiles['p_'+q];if(z&&z.curriculum12&&z.curriculum12.skill>=0&&z.curriculum12.until>age&&now()-z.seen<120)on.push(z.curriculum12.skill)});
  if(on.length<2)return;
  k=on[mix(c.name+now())%on.length];c.s=k;c.until=Math.floor(now()+2*HOUR);interactionsDirty21=true
 }
 function pull(r,k){
  var c=members[key(r.name)],n=0;
  if(c&&c.s===k&&c.until>now())n+=6;
  if(r.plan18&&r.plan18.k===k&&r.plan18.until>now()&&r.plan18.at<=now())n+=22;
  return n
 }
 function route(r,goals){
  if(!Array.isArray(goals)||goals.length<2||!r.soc18||trait(r,'risk')>=60)return goals;
  var t=now(),bad={},good;
  live(state(r,false)).forEach(function(e){if(e[0]==='d'&&e[2]&&t-e[4]<DAY)bad[String(e[2]).toLowerCase()]=1});
  good=goals.filter(function(g){return !bad[String(g).toLowerCase()]});
  // Never block the only place.
  if(!good.length||good.length===goals.length)return goals;
  stats.avoided++;return good.concat(goals.filter(function(g){return bad[String(g).toLowerCase()]}))
 }

 /* ---- Memories of a player ---- */
 function person(r,name,create){
  var x=state(r,create),k=key(name),i,q;
  for(i=0;i<x.p.length;i++)if(x.p[i].n===k)return x.p[i];
  if(!create||!NAME.test(k))return null;
  q={n:k,at:Math.floor(now()),f:[]};x.p.unshift(q);
  if(x.p.length>3){x.p.sort(function(a,b){return b.at-a.at});x.p.pop()}
  return q
 }
 function note(r,name,kind,thing,n){
  var q=person(r,name,true);if(!q)return;
  q.f=q.f.filter(function(f){return f[0]!==kind});q.f.push([kind,thing,n||0,Math.floor(now())]);if(q.f.length>2)q.f.shift();
  fit(state(r,true));stats.remembered++;mark11(r)
 }
 function forget(r,name,kind){var q=person(r,name,false);if(q){q.f=q.f.filter(function(f){return f[0]!==kind});mark11(r)}}
 // A question about something the player said earlier.
 function recall(r,p,wait){
  var q=person(r,nick(p),false),t=now(),i,f;if(!q)return null;
  for(i=q.f.length-1;i>=0;i--){
   f=q.f[i];if(t-f[3]<(wait||600)||t-f[3]>30*DAY)continue;
   if(f[0]==='w')return {ask:'got',f:f,lines:['did you get that '+f[1]+' yet?','hows the saving going, got the '+f[1]+'?']};
   if(f[0]==='g'){var have=lv(p,f[1]);return have>=f[2]?{ask:'',f:f,done:true,lines:['you got '+f[2]+' '+skill(f[1])+', gz!!']}:{ask:'goal',f:f,lines:['still going for '+f[2]+' '+skill(f[1])+'?','hows '+f[2]+' '+skill(f[1])+' coming?']}}
   if(f[0]==='x')return {ask:'',f:f,done:true,lines:['hope you got over that death lol','no more dying i hope']}
  }
  return null
 }
 function answered(r,p,q){if(q.done)forget(r,nick(p),q.f[0]);else{q.f[3]=Math.floor(now());mark11(r)}}
 var asks={}; // who was asked what a moment ago, by resident. Never saved.
 function ask(b,p,data){asks[b.getUid()+'|'+nick(p)]={at:now(),d:data};prompt22={actor:p,who:nick(p),bot:b.getUid(),name:nick(b),at:now(),topic:'mood',skill:-1}}
 function pending(b,p){var k=b.getUid()+'|'+nick(p),q=asks[k];if(!q)return null;delete asks[k];return now()-q.at<=90&&now()>=q.at?q.d:null}
 // Real players who just logged in.
 function arrivals(){
  var it=Repo.getPlayers().iterator(),p,now2={},list=[],n=0;
  while(it.hasNext()){p=it.next();if(p&&!p.isArtificial()&&p.isActive()){list.push(p);now2[nick(p)]=seen[nick(p)]||{at:age,done:false}}}
  humans=list;seen=now2;
  list.forEach(function(p){
   var q=seen[nick(p)];if(q.done||age-q.at<12||n++)return;
   if(age-q.at>400){q.done=true;return}
   if(quiet22(greetings22(),'p:'+nick(p),now())){q.done=true;return}
   var name=shown(p.getUsername());
   nearby(p,8,function(b,r){
    var old=social19.meet&&r.cognitive13&&r.cognitive13.relationships['p:'+nick(p)],mine=person(r,nick(p),false),since=now()-Math.max(old&&old.spoke||0,mine&&mine.at||0);
    if(!old||!knows(r,nick(p))&&!mine||since<HOUR)return false;
    var m=recall(r,p,HOUR),lines=m?['wb '+name+'! '+m.lines[0]]:since>2*DAY?[name+'! havent seen you in days','look whos back, hey '+name]:['wb '+name,'hey '+name+', wb'];
    if(!speak(b,r,lines,1,function(){stats.greeted++;var z=person(r,nick(p),true);if(z)z.at=Math.floor(now());if(m){answered(r,p,m);if(m.ask)ask(b,p,m)}mark11(r)},p))return false;
    q.done=true;return true
   })
  })
 }

 /* ---- Words that match actions ---- */
 var GAMES={cw:/\b(castle wars|castlewars|cwars|cw)\b/,trawl:/\b(fishing )?trawler\b/,pc:/\b(pest control|pc)\b/},GAME={cw:'castle wars',trawl:'fishing trawler',pc:'pest control',pci:'pest control',pcv:'pest control'};
 function gameFor(v,s){
  if(GAMES.cw.test(s))return 'cw';if(GAMES.trawl.test(s))return 'trawl';
  if(!GAMES.pc.test(s))return '';
  return ['pcv','pci','pc'].filter(function(k){return gameDefs14[k]&&eligibleActivity14(v,k)})[0]||'pc'
 }
 function sessionEnd(v){
  if(!lifeEnabled13()||!v.w||!v.w.life13)return 0;
  var c=presenceLW14({name:v.w.name,life13:JSON.parse(JSON.stringify(v.w.life13))});return c&&c.online&&c.until?Number(c.until):0
 }
 function canPlay(v,k){
  if(!lw14Enabled()||!unified14()||!gameDefs14[k]||v.activity14||v.studyTrip16||v.logout13||waitingLW14(v.rejoin14,200)||teamFor22(v.b)||raceOf20(v.b)||circle32(v.b)||!safeFight20(v.b,v.r11)||!eligibleActivity14(v,k)||k==='trawl'&&!trawlEligible15(v))return false;
  var end=sessionEnd(v);return LW14Community.ready(v.r11,now(),end||undefined)
 }
 // The same steps an ordinary minigame trip takes, for one chosen game.
 function depart18(v,k){
  var r=v.r11;
  if(!canPlay(v,k)||!safeDeparture13(v)||k==='trawl'&&!trawlPrep15(v)||!LW14Community.begin(r,k,now()))return false;
  v.activity14={key:k,at:age,next:age,joined:false,live:false};r.goal='Travel to '+gameDefs14[k].name;r.plan='minigame';r.planUntil=now()+180;r.gameGoal12=k;mark11(r);
  var q=activityCounts14[k]||(activityCounts14[k]={online:0,waiting:0,live:0});q.online++;stats.kept++;return true
 }
 function promise(v,k){v.go18={k:k,until:age+150};stats.together++}
 function train(v,k){
  var r=v.r11,b=v.b;
  if(!canPick20(r,k,now())||!questAllows20(b,k)||lv(b,k)>=99||[0,1,2,3,4,6,18].indexOf(k)>=0&&!safeFight20(b,r)||v.activity14||v.studyTrip16||v.outing14||teamFor22(b)||circle32(b)||raceOf20(b))return false;
  if(!(r.curriculum12&&r.curriculum12.skill===k&&r.curriculum12.until>age)){r.curriculum12={skill:k,until:age+170};r.want12=null}
  r.plan='train';r.planUntil=now()+300;r.targetSkill=k;r.plan18={k:k,at:Math.floor(now()),until:Math.floor(now()+600)};mark11(r);return true
 }
 function follow(v,p,assist){v.b.getWalkingQueue().reset();v.next=age+1;v.follow18={p:p,until:age+(assist?1000:300),assist:!!assist,lost:0};v.wait18=null;if(following.indexOf(v)<0)following.push(v);stats.follows++}
 // A resident whose play time is over stops following and says so.
 function followers(){
  following=following.filter(function(v){
   if(!v.follow18)return false;if(!v.logout13&&here20(v.b))return true;
   endFollow(v,['gtg sorry, cya','ive gotta go, cya']);return false
  })
 }
 function endFollow(v,lines){var f=v.follow18;v.follow18=null;if(f&&lines&&here20(f.p))speak(v.b,v.r11,lines,1,null,f.p)}
 // The path finder may stop short at a wall and still call it a success, so the
 // last step must be the tile that was asked for. False means no path budget is left.
 function routeTo(l,t){
  var i,to,m,end;
  for(i=0;i<3;i++){
   to=i?t.transform(i===1?(l.getX()<t.getX()?-1:1):0,i===2?(l.getY()<t.getY()?-1:1):0,0):t;
   if(!ground(to))continue;if(!path())return false;
   m=PF.find(l,to);end=m&&m.getPoints().peekLast();
   if(end&&end.getX()===to.getX()&&end.getY()===to.getY())return m
  }
  return null
 }
 // Runs where an ordinary resident would choose its next action.
 function hold(v){
  var b=v.b,r=v.r11,q,t,l,m,d;
  if(!on()||!r)return false;
  if(b.inCombat())return assist(v);
  q=v.go18;
  if(q){
   if(age>q.until||v.logout13){v.go18=null;stats.broken++;speak(b,r,['sorry, cant make it after all','ah i cant come, sorry'],2)}
   else if(!v.pending12&&!v.nativeTrade14){
    // Drop what it was doing, then set off.
    b.getPulseManager().clear();v.training11=null;v.before11=null;
    if(depart18(v,q.k)){v.go18=null;return true}
   }
  }
  q=v.brb18;
  if(q){
   if(age<q.until){v.next=age+5;return true}
   v.brb18=null;speak(b,r,['back','ok back','im back'],2);return false
  }
  q=v.wait18;if(q){if(age<q){v.next=age+4;return true}v.wait18=null}
  q=v.follow18;if(!q)return false;
  if(v.pending12||v.activity14||v.studyTrip16||v.nativeTrade14){if(v.activity14||v.studyTrip16)v.follow18=null;return false}
  if(age>q.until){endFollow(v,['right im gonna get back to it','ok ive got stuff to do, cya']);return false}
  if(!here20(q.p)){v.follow18=null;return false}
  if(q.p.isTeleporting()){v.next=age+2;return true}
  if(wilderness6.isInZone(q.p)){endFollow(v,['not going in there lol']);return false}
  l=b.getLocation();t=q.p.getLocation();d=dist(l,t);
  if(d>24||Number(l.getZ())!==Number(t.getZ())){endFollow(v,null);speak(b,r,['lost them lol'],.5);return false}
  v.next=age+2;b.getPulseManager().clear();v.training11=null;
  if(q.assist&&assist(v))return true;
  if(d>2){
   m=routeTo(l,t);
   if(m){m.walk(b);q.lost=0}else if(m===null&&++q.lost>8){endFollow(v,['cant get to you','how did you get over there']);return false}
  }
  return true
 }
 // Help with a fight only where several players may attack the same monster.
 function assist(v){
  var q=v.follow18,b=v.b,n,sk=b.getSkills();if(!q||!q.assist||!here20(q.p)||age>q.until)return false;
  if(Number(sk.getLifepoints())<.55*Number(sk.getMaximumLifepoints()))return false;
  n=q.p.getProperties().getCombatPulse().getVictim();
  if(!n||!(n instanceof J('core.game.node.entity.npc.NPC'))||!n.isActive()||dist(b.getLocation(),n.getLocation())>10||!b.getProperties().isMultiZone()||!n.getProperties().isMultiZone())return false;
  if(b.getProperties().getCombatPulse().getVictim()===n)return true;
  b.getProperties().getCombatPulse().attack(n);stats.assists++;v.next=age+4;return true
 }
 // The scheduler asks whether an account may be online.
 function gone(w){var t=w&&w.name&&away[key(w.name)];if(!t)return false;if(t>now()&&t-now()<=HOUR)return true;delete away[key(w.name)];return false}
 // Nobody walks away from a price they just gave someone.
 function dealing(b){return tradeQuotes22.some(function(q){return q.b===b})}
 function idle(){
  if(now()<nextIdle||!humans.length||queue.length||chain||!clear())return;nextIdle=now()+20;
  var p=humans[mix('h'+age)%humans.length];if(!here20(p)||quiet22(greetings22(),'p:'+nick(p),now()))return;
  var name=nick(p);
  nearby(p,7,function(b,r){
   var v=rowOf(b),roll=mix(r.name+'idle'+age)%100,end,k,m;
   if(!v||v.activity14||v.follow18||v.brb18||v.go18||r.said17>now())return false;
   end=sessionEnd(v);
   // Its login is about to end, so it says goodbye and really leaves.
   if(end&&end-now()<70&&safeDeparture13(v))return speak(b,r,['gtg, cya','right im off, cya','gtg now, bye'],1,function(){away[key(v.w.name)]=now()+900;v.next=age+200;stats.gtg++});
   if(roll<4&&safeDeparture13(v)&&!v.pending12&&!dealing(b))return speak(b,r,['brb','brb a min','afk a sec'],1,function(){v.brb18={until:age+70+mix(r.name+age)%150};r.said17=now()+240;stats.brb++});
   if(!friendly(r,name)||recent22(now(),v.asked18,1200))return false;
   m=recall(r,p,1800);
   if(m&&roll<45)return speak(b,r,m.lines,1,function(){v.asked18=now();answered(r,p,m);if(m.ask)ask(b,p,m)},p);
   if(roll<62){
    k=['cw','trawl','pcv','pci','pc'].filter(function(g){return canPlay(v,g)&&Number(p.getProperties().getCombatLevel())>=gameDefs14[g].requirement})[0];
    if(k)return speak(b,r,['wanna do '+GAME[k]+'?',shown(p.getUsername())+', '+GAME[k]+'?'],1,function(){v.asked18=now();ask(b,p,{ask:'game',k:k})},p)
   }
   if(roll<78&&(k=partnerSkill22(r))>=0&&mayInviteTeam22(b,p,k))return speak(b,r,['wanna train '+skill(k)+' together?'],1,function(){v.asked18=now();ask(b,p,{ask:'train',k:k})},p);
   m=news(r,{name:p.getUsername(),role:'player'});
   if(m&&roll<92)return speak(b,r,fits(say(r,m),nick(b)),1,function(){v.asked18=now()},p);
   return false
  })
 }
 // Say what it is about to do, once the choice is made.
 function plans(v,k){
  var r=v.r11;if(v.last18===k)return;var had=v.last18!==undefined;v.last18=k;
  if(!had||!whole(k,23)||!humans.length||!audience(v.b))return;
  speak(v.b,r,['gonna do some '+skill(k),'time for some '+skill(k),'right, '+skill(k)+' time'],.35)
 }

 /* ---- Answering a player ---- */
 function first(row,p,r,t){
  var b=row.b,v=rowOf(b),q=L17.talk(row,p),raw=lw15Raw(row,t),s=/^\s*wait (?:here|there|for me|up)\W*$/i.test(raw)?'wait here':L17.plain(raw),a,d,e,k,m,c,f,name=nick(p),mine=members[key(r.name)];
  if(busy(b))return '';
  if(!s||s.length>140)return null;
  function out(type,lines,subject){
   lines=fits(lines,row.name);if(!lines.length)return null;
   var line=L17.speak(row,p,r,q,type,lines,subject);if(line){stats.answers++;q.asked=s;q.same=0;q.heard=now();q.blank=0;var z=r.soc18&&person(r,name,false);if(z)z.at=Math.floor(now())}
   return line||null
  }
  function yes(){return /^(?:yes|yeah|yep|yup|ya|sure|ok|k|alright|lets go|yes please|sounds good|why not|go on)\b/.test(s)}
  function no(){return /^(?:no|nah|nope|not yet|not now|no thanks|maybe later|later|busy)\b/.test(s)}
  function play(k){
   if(!v||!k)return out('busy',['maybe later']);
   if(no32(r,name))return out('busy',['nah im good']);
   if(v.activity14)return out('busy',v.activity14.key===k?['already on my way there']:['im on my way to '+(GAME[v.activity14.key]||'something')+' atm']);
   if(!canPlay(v,k)||trait(r,'social')<20&&!friendly(r,name))return out('busy',['cant right now','not atm sorry']);
   a=out('together',['yeah ok, meet you there','sure, see you there','ok omw'],GAME[k]);if(a)promise(v,k);return a
  }
  function study(k){
   if(!v||v.logout13||no32(r,name)||trait(r,'social')<20&&!friendly(r,name)||!train(v,k))return out('busy',lv(b,k)>=99?['already 99 lol']:['cant do '+skill(k)+' right now','not feeling '+skill(k)+' atm']);
   stats.together++;
   if(mayInviteTeam22(b,p,k)&&(a=teamChat22(row,'train with me in '+skill(k),p,r,now())))return a;
   return out('together',['sure, lets do some '+skill(k),'ok, '+skill(k)+' it is'],skill(k))
  }
  // Our own question first.
  d=pending(b,p);
  if(d){
   if(d.ask==='game'&&yes())return play(d.k);
   if(d.ask==='train'&&yes())return study(d.k);
   if(/game|train/.test(d.ask)&&no())return out('fine',['np','ok maybe later','all good']);
   if(d.ask==='got'&&(yes()||/^(?:i )?(?:got|bought) it/.test(s))){forget(r,name,'w');return out('nice',['nice!! gz','finally! gz','jealous lol'])}
   if(d.ask==='got'&&no())return out('soon',['youll get there','not long now hopefully','same boat lol']);
   if(d.ask==='goal'&&yes())return out('soon',['gl, not far off','nice, keep at it']);
   if(d.ask==='goal'&&no()){forget(r,name,'g');return out('fine',['fair enough','what you doing instead?'])}
   if(d.ask==='want'&&(k=L17.topics(s).filter(function(z){return z.kind==='gear'})[0])){note(r,name,'w',k.key,0);return out('nice',['nice, '+k.good[0],'good choice, gl'],k.key)}
   if(d.ask==='skill'&&(k=skillId(s.replace(/^(?:i am )?(?:just )?(?:training|doing|on) /,'')))>=0)return out('compare',lv(b,k)>lv(p,k)?['nice, im '+lv(b,k),'cool, '+lv(b,k)+' here']:['nice, youre ahead of me','im only '+lv(b,k)],skill(k));
   if(d.ask==='want'&&/^(?:nothing|no|nah|not really|idk|dunno)\b/.test(s))return out('fine',['fair, just enjoy it','lol same sometimes'])
  }
  /* Things a player says about themselves */
  if((m=/^i (?:am )?(?:saving|save)(?: up)?(?: for)? (?:a |an |the |some )?(.+)$/.exec(s)||/^i (?:really )?want (?:to (?:get|buy) )?(?:a |an |the |some )(.+)$/.exec(s))&&(k=L17.topics(m[1]).filter(function(z){return z.kind==='gear'})[0])){
   note(r,name,'w',k.key,0);d=L17.state(r,false).dream;
   return out('want',d?['nice, im saving for '+article(L17.item(d.id)[1]),'gl, '+k.good[0]]:['nice, '+k.good[0],'gl, takes a while'],k.key)
  }
  if((m=/^i (?:am )?(?:going|aiming|want|trying) (?:for|to get|to reach|to hit) (?:level )?(\d{1,2}) (\w+)$/.exec(s))&&(k=skillId(m[2]))>=0&&+m[1]>1){
   note(r,name,'g',k,+m[1]);return out('goalof',lv(p,k)>=+m[1]?['youre already '+lv(p,k)+' lol']:[(+m[1]-lv(p,k))+' to go then, gl','nice, im '+lv(b,k)],skill(k))
  }
  if(/\bi (?:just )?(?:died|got killed)\b/.test(s)){note(r,name,'x','',0);return null}
  if(/^do you remember (?:me|what i (?:said|told you))$|^remember me$/.test(s)&&(f=person(r,name,false))&&f.f.length){
   e=f.f[f.f.length-1];return out('remember',e[0]==='w'?['yeah, you wanted '+article(e[1]),'course, you were saving for '+article(e[1])]:e[0]==='g'?['yeah, you were going for '+e[2]+' '+skill(e[1])]:['yeah, you died last time lol'])
  }
  /* Gossip */
  if(/^(?:any|any other|any more|got any more|heard any|got any|what is the|have you got any|know any) (?:other |good )?(?:gossip|news|rumou?rs?|drama)(?: lately| recently| today)?$|^(?:have you )?heard (?:anything|any news|the news)(?: else| new| interesting| lately)?$|^(?:anything else|what else(?: have you heard)?)$|^what (?:is happening|is going on|happened)(?: around here| today| lately)?$/.test(s)){
   m=live(state(r,false)).filter(function(z){return z[1]!==name&&fits(say(r,z),row.name).length});
   for(k=m.length-1;k>=0;k--)if((q.told18||[]).indexOf(m[k][1]+m[k][4])<0){(q.told18||(q.told18=[])).push(m[k][1]+m[k][4]);q.tale18=m[k];a=out('gossip',say(r,m[k]),shown(m[k][1]));if(a)return a}
   return out('nogossip',m.length?['thats all i know','nothing else']:['nothing really, been quiet','not that ive heard'])
  }
  e=q.tale18;
  if(e&&now()-q.at<120){
   if(/^(?:who (?:told you|said)(?: that| so)?|how do you know(?: that)?|says who|where did you hear that)$/.test(s))return out('source',e[5]===0?['saw it myself','i was there']:e[6]?[shown(e[6])+' told me','got it from '+shown(e[6])]:['just heard it around']);
   if(/^(?:really|no way|is that true|are you sure|for real|seriously|you sure)$/.test(s))return out('sure',e[5]===0?['yep, saw it','yeah i was right there']:e[5]===1?['thats what they said','i think so']:['no idea, just what i heard','could be made up tbh']);
   if(/^(?:where|where was (?:that|it)|when|when was (?:that|it))$/.test(s))return out('detail',/^where/.test(s)?[typeof e[2]==='string'&&e[0]==='d'&&e[2]?'near '+e[2].toLowerCase():'not sure where']:[now()-e[4]<HOUR?'just a bit ago':now()-e[4]<DAY?'earlier today':'a day or two ago'])
  }
  if(/^(?:what (?:do|have) (?:people|they|you) (?:say|heard|think) (?:about|of) me|what is my reputation|have you heard (?:of|about) me|do people like me|do you trust me|do you like me)$/.test(s)){
   m=live(state(r,false)).filter(function(z){return z[1]===name});c=bond32(r,name);
   if(c==='distrusted')return out('rep',['after that trade? no','not really, no']);if(c==='disliked')return out('rep',['not much tbh']);
   if(m.length&&!/trust|like/.test(s)){e=m[m.length-1];a=e[0]==='d'?'heard you died'+(e[2]?' near '+e[2].toLowerCase():''):e[0]==='l'?'heard you got '+e[3]+' '+skill(e[2]):e[0]==='r'?'heard you got '+article(goods(e[2])+' drop'):e[0]==='s'?'heard you tried to short someone on a trade':'heard youre pretty helpful';return out('rep',[a])}
   return out('rep',/friend|close|partner/.test(c)?['youre one of the good ones','yeah youre cool']:['dont know you that well yet','heard nothing bad'])
  }
  if((m=/^(?:what do you think (?:of|about)|do you know|who is|have you met|do you like|do you trust|tell me about|what about|have you heard of) ([a-z0-9 _-]{2,24})$/.exec(s))&&(k=last.ai11.profiles['p_'+m[1]]||last.ai11.profiles['p_'+m[1].replace(/ /g,'_')])&&k.role==='resident'){
   if(k===r)return out('me2',['thats me lol']);
   e=live(state(r,false)).filter(function(z){return z[1]===key(k.name)}).pop();q.tale18=e||null;c=opinion(r,k.name);
   return out('person',e&&bond32(r,k.name)==='stranger'?say(r,e):c.concat(e?say(r,e):[]),shown(k.name))
  }
  if((m=/^(?:do you know|who is|have you heard of|what about|tell me about) ([a-z0-9 _-]{2,24})$/.exec(s))&&(e=live(state(r,false)).filter(function(z){return shown(z[1])===m[1].replace(/_/g,' ')&&fits(say(r,z),row.name).length}).pop())){q.tale18=e;return out('person',say(r,e),m[1])}
  if(/^what (?:skill )?are you (?:doing|training|working on|up to)(?: today| atm| at the moment)?$/.test(s)&&v){
   if(v.follow18)return out('doing',['following you lol']);if(v.activity14&&GAME[v.activity14.key])return out('doing',['going to do '+GAME[v.activity14.key],GAME[v.activity14.key]+' next']);
   k=r.curriculum12&&r.curriculum12.until>age&&r.plan==='train'?r.curriculum12.skill:-1;
   if(whole(k,23)){a=out('doing',['training '+skill(k)+', '+lv(b,k)+' atm','bit of '+skill(k)+', im '+lv(b,k),skill(k)+' atm'],skill(k));return a?finish(row,p,r,t,a):a}
   k=whole(r.targetSkill,23)&&r.targetSkill!==3?r.targetSkill:r.interests&&r.interests[0];
   if(whole(k,23)&&lv(b,k)<99){a=out('doing',['not much atm, might do some '+skill(k),'nothing really, thinking about '+skill(k)],skill(k));return a?finish(row,p,r,t,a):a}
  }
  /* Clans */
  if(/^(?:are you in a clan|do you have a clan|what clan(?: are you in)?|what is your clan|you in a clan|which clan)(?: called)?$/.test(s))return out('clan',mine?['yeah, '+mine.name,mine.name+', '+mine.m.length+' of us']:['nah not in one','no clan atm']);
  if(/^(?:who is in your clan|who else is in (?:it|your clan)|how many (?:are )?in your clan)$/.test(s)&&mine){m=mine.m.filter(function(n){return n!==key(r.name)});return out('clanlist',[shown(m[0])+(m[1]?', '+shown(m[1]):'')+(m.length>2?' and '+(m.length-2)+' more':'')])}
  if(/^(?:can|could|may) i join(?: your clan)?$|^(?:invite me to|let me join|i want to join) your clan$/.test(s)&&(/clan/.test(s)||q.type==='clan'||q.type==='clanlist')){
   if(!mine)return out('clan',['im not in one lol']);if(mine.pl.indexOf(name)>=0)return out('clan',['youre already in lol']);
   if(no32(r,name))return out('clan',['dont think so']);if(!knows(r,name)&&trait(r,'social')<70)return out('clan',['maybe once we know you better','hang out with us a bit first']);
   if(members['p:'+name])return out('clan',['arent you in '+members['p:'+name].name+'?']);if(mine.pl.length>=5)return out('clan',['were full atm sorry']);
   a=out('clan',['sure, welcome to '+mine.name,'yeah ok, youre in']);if(a){mine.pl.push(name);members['p:'+name]=mine;stats.joined++;interactionsDirty21=true}return a
  }
  if(/^(?:i (?:am )?(?:leaving|quit|leave)|remove me from) (?:the |your |our )?clan$/.test(s)&&(c=members['p:'+name])){a=out('clan',['aw ok, no worries','ok, see you around']);if(a){c.pl.splice(c.pl.indexOf(name),1);delete members['p:'+name];interactionsDirty21=true}return a}
  if(/^what is (?:the|our|your) clan (?:doing|training|up to)(?: today| now)?$/.test(s)&&mine)return out('clan',mine.s>=0&&mine.until>now()?['were doing '+skill(mine.s)+' today']:['nothing planned']);
  /* Doing things together */
  if(/^(?:stop|stop following me|you can stop(?: following(?: me)?)?|stay|wait|wait here|stay here|wait for me|hold on|dont move|do not move)$/.test(s)&&v){
   if(v.follow18&&/stop/.test(s)){v.follow18=null;return out('ok',['ok','alright, cya'])}
   if(s==='stop')return null;
   if(v.logout13)return out('busy',['cant, gtg soon']);if(v.activity14||v.studyTrip16||b.inCombat())return out('busy',['cant, kinda busy']);
   a=out('wait',['ok','sure, dont be long']);if(a){v.follow18=null;v.wait18=age+120;b.getWalkingQueue().reset();b.getPulseManager().clear();v.training11=null;stats.waits++}return a
  }
  if(/^(?:please )?(?:follow me|come with me|come here|follow|come on|lets go)$/.test(s)&&v||(m=/^(?:can you |please |want to |will you )?(?:help me (?:kill|fight|with this|with the)|lets (?:go )?(?:kill|fight)|come (?:kill|fight)|boss with me|fight with me)\b/.exec(s))&&v){
   if(no32(r,name))return out('busy',['no thanks']);
   if(v.logout13)return out('busy',['cant, gtg soon']);
   if(v.activity14||v.studyTrip16||v.pending12&&!m||teamFor22(b)&&teamFor22(b).b!==p||!friendly(r,name)&&trait(r,'social')<55)return out('busy',['cant right now','maybe later']);
   if(wilderness6.isInZone(p)||wilderness6.isInZone(b))return out('busy',['not out here lol']);
   if(m&&(Number(b.getProperties().getCombatLevel())<20||!safeFight20(b,r)||trait(r,'risk')<20&&!friendly(r,name)))return out('busy',['id just die lol','not strong enough yet']);
   a=out('together',m?['ok lead the way','sure, ill help']:['ok lead the way','sure','right behind you']);if(a)follow(v,p,!!m);return a
  }
  if((k=v&&/^(?:do you )?(?:want to|wanna|lets|come|join me (?:for|at|in)|fancy|up for|you up for|anyone for|shall we)\b/.test(s)?gameFor(v,s):'')&&!/\b(?:like|hate|think)\b/.test(s))return play(k);
  if((m=/^(?:do you )?(?:want to|wanna|lets|can we|shall we|come) (?:go )?(?:and )?(?:train |do some |do |go )?([a-z]+)(?: together| with me)?$/.exec(s))&&(k=skillId(m[1]))>=0&&k!==3&&!/race/.test(s))return study(k);
  if(/^(?:lets |can we |want to )?(?:train together|team up|train with me)(?: |$)/.test(s))return teamChat22(row,t,p,r,now());
  /* Themselves */
  if(/^(?:are you )?(?:good with money|a saver|a big spender)$|^what do you spend (?:your )?(?:money|gp) on$|^how do you spend/.test(s)){
   k=wallet(r);return out('money',k==='saver'?['i just save it tbh','nothing, i hate spending']:k==='bargain hunter'?['only stuff thats going cheap','deals mostly']:k==='impulse buyer'?['whatever looks good lol','random stuff i dont need']:k==='collector'?['i collect '+theme(r)[0],theme(r)[0]+' mostly, got '+state(r,false).own.length+' so far']:['supplies mostly','just what i need'])
  }
  if(/^(?:do you collect (?:anything|stuff)|what do you collect)$/.test(s))return out('money',wallet(r)==='collector'?['yeah, '+theme(r)[0]]:['nah not really']);
  if(/^(?:have you changed|do you still like the same (?:stuff|things)|have your tastes changed)$/.test(s)){
   c=r.soc18&&state(r,false).ch;if(c)return out('changed',['got 99 '+skill(c[0])+' so im into '+skill(c[1])+' now']);
   d=r.soc18?state(r,false).d:[0,0,0,0];return out('changed',d[3]<=-3?['bit more careful these days']:d[3]>=3?['take more risks than i used to']:d[0]>=3?['i talk to people more now']:d[2]<=-3?['take it easier these days']:['nah same as ever'])
  }
  if(/^how are you(?: doing| feeling| today)?$|^(?:hru|you ok|are you ok|how is it going|how are things)$/.test(s)){
   f=L17.state(r,false).log;e=f[f.length-1];
   if(e&&now()-e[3]<1800&&(e[0]==='d'||e[0]==='g'||e[0]==='l'&&e[2]>=20&&e[2]%10===0))return out('mood',e[0]==='d'?['bit annoyed, just died','been better, died earlier']:e[0]==='g'&&L17.item(e[1])?['great, finally got my '+L17.item(e[1])[1]]:['good, just got '+e[2]+' '+skill(e[1])])
  }
  if(/^(?:what do you mean|huh|what did you say|say that again|pardon|come again|i do not (?:get it|understand)|what does that mean)$/.test(s)&&q.last&&q.last.length<60)return out('again',['i said '+q.last.charAt(0).toLowerCase()+q.last.slice(1),'nvm lol']);
  if(/^(?:hi|hello|hey|yo|sup|hiya)$/.test(s)&&(m=recall(r,p,600))){a=out('recall',m.lines.map(function(z){return 'hey, '+z}));if(a){answered(r,p,m);if(m.ask)asks[b.getUid()+'|'+name]={at:now(),d:m}}return a}
  return null
 }
 // Now and then an answer ends with a question back.
 function finish(row,p,r,t,out){
  if(!out||!row.b||out.length>44||/[?!]$/.test(out)||busy(row.b))return out;
  var q=L17.talk(row,p),s=L17.plain(lw15Raw(row,t)),add='',d=null,line,style;
  if(q.back18>now()-60||!chance(r.name+s+Math.floor(now()/20),trait(r,'social')>=50?.45:.2))return out;
  if(/^what (?:are you|skill are you) (?:doing|training|working on|up to)|^(?:what you|you) training/.test(s)){add=', you?';d={ask:'skill'}}
  else if(/saving|want to buy|dream/.test(s)&&q.type==='dream'){add=', you saving for anything?';d={ask:'want'}}
  else if(/^how are you/.test(s))add=', you?';
  if(!add)return out;
  line=String(out).replace(/[. ]+$/,'')+add;if(!lw15Fits(line,row.name))return out;
  if(row.lw15Draft&&row.lw15Draft.line===out)row.lw15Draft.line=line;
  q.back18=now();q.last=line;if(d)asks[row.b.getUid()+'|'+nick(p)]={at:now(),d:d};return line
 }
  // Text the parser refuses. Every pattern in first() is anchored, so only a plain question gets an answer.
 function reject(row,raw,p){
  raw=String(raw);
  if(!row.b||!here20(row.b)||!row.b.isArtificial()||raw.length>90||/[\x00-\x1f<>]|::|https?:|www\.|^\s*[\/!]|\.(?:com|net|org)\b/i.test(raw)||/password|passcode|\bpin\b|email|phone|discord|address|real name|credit card|account/i.test(raw))return null;
  if(!row.lw15Direct&&row.lw15Raw&&!lw15Thread(p,row.b,false))return null;
  var r=profile20(row.b);if(!r||r.role!=='resident')return null;
  return first(row,p,r,raw)
 }

 /* ---- One pulse for everything ---- */
 function pulse(){
  if(!on()||!last.ai11)return;
  town();if(age%5===0)arrivals();drops();
  if(following.length)followers();
  if(age%20===0)spread();
  if(age%50===0)market();
  if(age%300===0)clans();
  if(last.settings.chat!==2){queue=[];chain=null;return}
  converse();flush();idle()
 }
 // Confirmed help and broken deals become part of someone's reputation.
 var meet=social19.meet;
 social19.meet=function(r,other,at,kind,detail){
  var out=meet.apply(social19,arguments);
  if(kind==='breach'||kind==='help')try{
   if(on()&&r&&r.role==='resident'){learn(r,about(kind==='breach'?'s':'h',other,'',0));drift(r,0,kind==='help'?1:-1)}
  }catch(ex){fail('meet',ex)}
  return out
 };
 if(typeof activity6==='function'){
  var watch6=activity6;
  activity6=function(p,kind,e){watch6(p,kind,e);try{human(p,kind,e)}catch(ex){fail('player event',ex)}}
 }
 function fail(name,ex){stats.errors++;if(stats.errors<=3&&typeof fault20==='function')fault20('society18 '+name,ex)}
 function run(name,base){
  if(!on())return base;
  try{var v=api[name].apply(null,Array.prototype.slice.call(arguments,2));return v===undefined?base:v}catch(ex){fail(name,ex);return base}
 }
 var api={first:first,finish:finish,reject:reject,event:event,receipt:receipt,shop:function(v){browse(v);wear(v)},pulse:pulse,reserve:reserve,saving:saving,route:route,pull:pull,plans:plans,
  bias:bias,pair:function(a,b,r,x,lines,visible){return pair(a,b,r,x,lines,visible)},told:told,hold:hold,gone:gone,busy:busy,run:run,stats:stats,state:state,valid:valid,learn:learn,about:about,retell:retell,say:say,wallet:wallet,
  heard:heard,town:town,found:found,enroll:enroll,leave:leave,clanBy:clanBy,clanOf:function(n){return members[key(n)]||null},drift:drift,mastered:mastered,note:note,person:person,recall:recall,script:script,theme:theme,depart:depart18,canPlay:canPlay,follow:follow,on:on,human:human,market:market};
 return api
}())
