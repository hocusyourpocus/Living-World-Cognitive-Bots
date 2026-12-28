/* Living World resident income 1.9. Residents pick up their own loot, turn it
 * into GP the way players do, and keep what they earn.
 *
 * Loaded twice from local/livingworld/Income19.js. In the live server it is
 * evaluated inside Autonomy11.js after Society18.js. In the fast-forward it is
 * evaluated on its own and only offline() is used. ES5, no timers, no network.
 *
 * GP enters the world in three ways only, each confirmed by the server first:
 * coins dropped by a monster, High Alchemy, and sales to a general store. Every
 * coin is counted in S.income19 {coins, alch, store, spent}. Nothing here grants
 * GP, items or XP. Turn it off with -Dlivingworld.income19=off. */
(function(){
 'use strict';
 var floor=Math.floor,min=Math.min,max=Math.max,COIN=995,NATURE=561,FIRE=554;
 function count(n){n=Number(n);return n>0&&isFinite(n)?floor(n):0}
 function book(S){
  var a=S.income19;
  if(!a||typeof a!=='object'||a.v!==1)a=S.income19={v:1,coins:0,alch:0,store:0,spent:0};
  return a
 }

 /* ---- Fast-forward ----
  * A session's loot follows from the XP it earned. PACE is the share of training
  * XP that counts as kills or gathered goods; the rest of a session is walking,
  * banking and eating. FOUND is the share of loot picked up.
  * Monsters: [level, hitpoints, coins, alchemy GP, casts, other loot value, [[goods, each, value]]]
  * per kill, averaged from the server's own drop tables by source/rates.js.
  * Field monsters need a combat level; Slayer monsters need a Slayer level. */
 var PACE=.2,FOUND=.7;
 var FIELD=/*FIELD*/[[3,3,0,0,0,0,[[314,3.7988,6],[526,1,1],[2138,1,9]]],[3,5,2.27,0,0,3.77,[[199,0.0044,1],[438,0.0075,20],[526,1,1],[555,0.2367,17],[557,0.087,17],[559,0.2562,16],[561,0.0076,372],[562,0.0086,140],[882,0.1551,7]]],[8,8,0,0,0,0,[[526,1,1],[1739,1,1]]],[12,10,1.85,0,0,0.19,[[199,0.0448,1],[436,0.0136,20],[526,1,1],[554,0.1026,17],[557,0.0638,17],[558,0.1373,17],[562,0.0166,140],[882,0.1719,7]]],[20,10,3.88,0,0,0.35,[[438,0.0087,20],[526,1,1],[554,0.126,17],[557,0.1188,17],[558,0.147,17],[562,0.023,140],[563,0.0178,378],[882,0.3495,7],[884,0.1896,20]]],[32,18,0.17,0,0,12.56,[[199,0.005,1],[440,0.0047,17],[526,1,1],[556,0.3303,17],[557,0.2341,17],[561,0.0055,372],[562,0.0054,140],[565,0.0112,550],[882,0.1348,7],[884,0.69,20],[886,0.1406,46],[2353,0.0048,100]]]]/*END*/,SLAYER=/*SLAYER*/[[1,5,2.25,0,0,3.73,[[199,0.0039,1],[438,0.0079,20],[526,1,1],[555,0.2271,17],[557,0.0968,17],[559,0.2681,16],[561,0.0075,372],[562,0.0087,140],[882,0.1543,7]]],[5,16,28.59,167.21,0.1237,278.84,[[526,1,1],[560,0.0068,310],[561,0.0101,372],[563,0.018,378],[886,0.0525,46]]],[10,23,0.57,10.48,0.0004,9.85,[[199,0.0386,1],[227,0.0369,10],[554,0.4668,17],[557,0.3519,17],[561,0.1214,372]]],[15,22,4.75,11.7,0.002,2.37,[[199,0.0689,1],[440,0.0081,17],[554,0.0574,17],[556,0.0648,17],[562,0.0894,140],[564,0.0482,232],[7936,2.2055,4]]],[25,37,7.96,8.7,0.0014,20.64,[[199,0.0201,1],[526,1,1],[554,0.0984,17],[561,0.3125,372],[563,0.0438,378]]],[30,45,4.55,120.97,0.1106,96.77,[[554,6.285,17],[560,0.1005,310],[561,0.0101,372],[562,0.8448,140],[563,0.038,378],[886,0.0409,46]]],[40,75,15.27,375.38,0.1082,77.76,[[199,0.059,1],[379,0.0056,268],[526,1,1],[555,7.8737,17],[560,0.0045,310],[561,0.8903,372],[562,0.3696,140],[563,0.0963,378],[886,0.015,46]]],[45,60,0.2,353.99,0.0576,0,[[526,1,1],[554,1.8856,17],[555,0.9504,17],[556,0.9519,17],[557,0.9758,17],[558,0.6138,17],[559,0.6003,16],[560,0.4729,310],[565,0.3561,550]]],[50,120,46.73,114.47,0.031,39.71,[[526,1.076,1],[532,0.1189,1],[554,3.768,17],[565,0.6965,550]]],[55,79,22.82,330.3,0.075,22.93,[[199,0.082,1],[526,1,1],[561,0.9352,372],[563,0.0679,378],[886,0.015,46]]],[60,90,3.34,365.02,0.0317,17.53,[[199,0.2576,1]]],[70,97,13.47,1687.54,0.0875,36.36,[[199,0.0336,1],[526,1.0618,1],[532,0.0584,1],[558,0.3075,17],[560,0.08,310],[561,1.5558,372],[1779,0.389,5]]],[75,105,72.53,417.46,0.0495,40.48,[[554,4.9886,17],[560,0.1175,310],[562,0.3383,140],[2353,0.0506,100],[7936,0.574,4]]],[80,105,74,295.07,0.0626,34.18,[[361,0.0233,120],[560,0.35,310],[561,0.0101,372],[562,0.2831,140],[563,0.0045,378],[886,0.0225,46]]],[85,150,59.95,534.12,0.0267,69.99,[[199,0.0364,1],[379,0.0149,268],[556,3.11,17],[560,0.0068,310],[561,0.0067,372],[562,0.463,140],[563,0.0344,378],[565,0.2335,550],[886,0.06,46],[7936,2.364,4]]]]/*END*/;
 // What gathering makes: [level, XP each, item, item value].
 var GATHER={8:[[1,25,1511,4],[15,37.5,1521,20],[30,67.5,1519,40],[45,100,1517,80],[60,175,1515,160]],
  10:[[1,10,317,5],[20,50,335,20],[40,90,377,150],[50,100,371,200],[76,110,383,300]],
  14:[[1,17.5,436,3],[15,35,440,17],[30,50,453,45],[55,80,447,162]]};
 function combat(l){return floor((l[1]+l[3]+floor(l[5]/2))*.25+.325*max(l[0]+l[2],floor(1.5*l[4]),floor(1.5*l[6])))}
 // x: {S,v,skill,xp,rate,before,shopping,rand,room,deal,stocked}. Returns GP created and GP that left the world.
 function offline(x){
  var S=x.S,v=x.v,w=v.w,r=v.r11,l=r.levels,k=x.skill,b=book(S),out={made:0,gone:0};
  function luck(){return .6+(x.rand()%81)/100}
  function whole(n){var q=floor(n);return q+((x.rand()%1000)/1000<n-q?1:0)}
  function mint(kind,n){n=floor(n);if(!(n>0)||!x.room(v,n))return;w.cash+=n;r.earned+=n;b[kind]+=n;out.made+=n}
  // The exchange buys first, until its shelf is full. A flooded general store pays a tenth of value.
  function sell(id,n,value){
   n=whole(n);if(n<1)return;
   var sold=x.stocked(id)?x.deal(v,id,true,n):0;
   mint('store',(n-sold)*max(1,Math.round(value*.1)))
  }
  if(k<=2||k===4||k===6||k===18){
   var level=k===18?l[18]:combat(l),pool=(k===18?SLAYER:FIELD).filter(function(m){return m[0]<=level}).slice(-3);
   if(pool.length){
    var m=pool[x.rand()%pool.length],kills=x.xp/x.rate*PACE/(k===18?1:4)/m[1]*FOUND*luck(),left=1;
    mint('coins',kills*m[2]);
    if(m[3]>0){
     var casts=whole(kills*m[4]),done=0;
     if(casts&&l[6]>=55&&x.deal(v,FIRE,false,5*casts)>0)done=x.deal(v,NATURE,false,casts);
     if(casts){left=1-done/casts;mint('alch',kills*m[3]*done/casts)}
     // Without a rune the same item goes to a store, which starts at two thirds of the alchemy price.
     mint('store',kills*m[3]*left*.55)
    }
    mint('store',kills*m[5]*.25);
    m[6].forEach(function(g){sell(g[0],kills*g[1],g[2])})
   }
  }else if(GATHER[k]){
   var row=GATHER[k].filter(function(g){return g[0]<=l[k]}).pop();
   if(row)sell(row[2],max(0,x.xp/x.rate*PACE/row[1]*FOUND*2.5*luck()-x.sold),row[3])
  }
  // Spend part of what this session earned: 15% for a careful saver, up to 65% for a big spender.
  // The shared customer fund is topped up first. The rest buys food and supplies from shops.
  if(x.shopping){
   var gain=w.cash-max(x.before,500),share=.15+.5*(1-min(100,max(0,Number(r.traits.frugality)||0))/100),n=floor(max(0,gain)*share);
   if(n>0){
    var fund=max(0,min(n,x.fundCap-S.buyers)),rest=n-fund;
    w.cash-=n;r.spent+=n;S.buyers+=fund;
    if(rest){b.spent+=rest;out.gone+=rest}
   }
  }
  return out
 }
 if(typeof Java==='undefined'||typeof residents==='undefined'||typeof lw14Move!=='function')return {offline:offline,book:book};

 /* ---- Live server ---- */
 var MODE='on';try{MODE=String(java.lang.System.getProperty('livingworld.income19')||'on').toLowerCase()}catch(ex){}
 var GIM=J('core.game.node.item.GroundItemManager'),Pick=J('core.game.global.action.PickupHandler'),Purse=J('core.game.system.MoneyPouch'),Spells=J('content.global.skill.magic.SpellListeners'),Defs=J('core.cache.def.impl.ItemDefinition');
 var stats={kills:0,seen:0,taken:0,coins:0,left:0,banked:0,listed:0,casts:0,alch:0,castFailed:0,trips:0,sold:0,store:0,tripFailed:0,errors:0};
 var fallen=[],stores=null;
 function on(){return MODE!=='off'&&lw14Enabled()&&!!last&&!!last.ai11}
 function def(id){return Defs.forId(id)}
 function plain(id){var d=def(id);return d.isUnnoted()?id:Number(d.getNoteId())}
 // The price without adding the item to the market.
 function guide(id){var q=S.items[id];return q&&q.p>0?Number(q.p):count(lw17.peek(id))}
 function owner(b){var q=byUid11[b.getUid()];return q&&q.role==='resident'&&q.v&&q.v.b===b&&q.v.r11?q.v:null}
 function busy(v){return v.nativeTrade14||v.activity14||counter18.waiting(v)||v.b.inCombat()||v.b.isTeleporting()||v.b.getLocks().isInteractionLocked()||v.b.getSkills().getLifepoints()<=0}
 // Move coins the server just paid into the resident's purse. Only the measured gain counts.
 function pocket(v,before,kind){
  var b=v.b,w=v.w,n=count(Purse.available(b))-before;if(n<1)return 0;
  if(typeof gp16Room==='function'&&!gp16Room(w,0,b)||!Purse.take(b,n,'Resident income'))return 0;
  w.cash=typeof gp16Move==='function'?gp16Move(w.cash,n):w.cash+n;v.r11.earned+=n;book(S)[kind]+=n;mark11(v.r11);
  return n
 }

 /* Loot. Only drops that appear with this resident's own kill are picked up. */
 function event(r,b,kind){
  if(kind!=='kill')return;var v=owner(b);if(!v)return;
  stats.kills++;fallen.push({v:v,at:age});if(fallen.length>200)fallen.shift()
 }
 function wanted(v,g){
  var id=Number(g.getId()),n=count(g.getAmount()),d=def(id),bag=v.b.getInventory();
  if(id===COIN)return true;
  if(!n||!d||!d.isTradeable())return false;
  var real=plain(id);if(max(guide(real),count(d.getAlchemyValue(true)))*n<40)return false;
  // Leave room for food and supplies.
  return bag.hasSpaceFor(new Item(id,n))&&(bag.freeSlots()>6||d.isStackable()&&(bag.getAmount(id)>0||bag.freeSlots()>3))
 }
 function look(){
  if(!fallen.length)return;
  var mine={},due=false;
  // Look once, the moment after the kill. The server compares droppers by an account
  // number that all residents share, so an older item can look like anyone's.
  fallen=fallen.filter(function(k){if(age<=k.at)return true;if(k.v.b.isActive()){mine[k.v.b.getUid()]=k.v;due=true}return false});
  if(!due)return;
  var now=Number(GW.getTicks());
  var it=GIM.getItems().iterator();
  while(it.hasNext()){
   var g=it.next(),p=g.getDropper();if(!p||!p.isArtificial())continue;
   var v=mine[p.getUid()];if(!v||!farmSame23(v.b,p)||g.isRemoved()||Number(g.getDecayTime())<now+195)continue;
   if(dist(v.b.getLocation(),g.getLocation())>12)continue;
   var list=v.loot19||(v.loot19=[]);
   if(list.length>=12||list.some(function(q){return farmSame23(q.g,g)})||known(v,g))continue;
   stats.seen++;if(!wanted(v,g)){stats.left++;continue}
   list.push({g:g,at:age,tries:0});v.next=min(v.next,age+2)
  }
 }
 // Things a resident laid down before the kill, such as traps or logs, are not loot.
 var TOOLS={10006:1,10008:1,1511:1,1521:1,1519:1,1517:1,1515:1,1513:1};
 function known(v,g){return !!TOOLS[Number(g.getId())]}
 function collectLoot(v){
  var list=v.loot19;if(!list||!list.length)return false;
  var b=v.b,sk=b.getSkills();
  if(b.inCombat()||sk.getLifepoints()<Math.max(2,floor(sk.getMaximumLifepoints()*.4))){if(age-list[0].at>100)v.loot19=null;return false}
  while(list.length){
   var q=list[0],g=q.g,at=g.getLocation();
   if(g.isRemoved()||!GIM.getItems().contains(g)||age-q.at>100||q.tries>3||at.getZ()!==b.getLocation().getZ()||!wanted(v,g)){list.shift();continue}
   if(!b.getLocation().equals(at)){
    if(b.getWalkingQueue().hasPath())return true;
    if(!path()){v.next=age+2;return true}
    q.tries++;var way=PF.find(b.getLocation(),at),end=way&&way.getPoints().peekLast();
    if(!end||end.getX()!==at.getX()||end.getY()!==at.getY()){list.shift();continue}
    way.walk(b);v.next=age+1;return true
   }
   list.shift();var id=Number(g.getId()),n=count(g.getAmount()),bag=b.getInventory(),held=count(bag.getAmount(id)),purse=count(Purse.available(b));
   if(!Pick.take(b,g)){stats.left++;continue}
   if(id===COIN)stats.coins+=pocket(v,purse,'coins');
   else{
    var got=count(bag.getAmount(id))-held;
    if(got>0){var c=v.r11.carry19||(v.r11.carry19={});c[id]=count(c[id])+got;stats.taken+=got;mark11(v.r11)}
   }
   v.next=age+1;return true
  }
  v.loot19=null;
  // Let the interrupted action report its result on time.
  if(v.pending12&&age<v.pending12.until){v.next=v.pending12.until;return true}
  return false
 }
 function carried(v){
  var c=v.r11.carry19,out={};if(!c)return out;
  Object.keys(c).forEach(function(k){
   var n=min(count(c[k]),count(v.b.getInventory().getAmount(+k)));
   if(n!==c[k]){if(n)c[k]=n;else delete c[k];mark11(v.r11)}
   n-=lw14Keep(v.r11,+k);if(n>0)out[k]=n
  });
  if(!Object.keys(c).length){delete v.r11.carry19;mark11(v.r11)}
  return out
 }
 function worth(goods){var n=0;Object.keys(goods).forEach(function(k){var id=plain(+k);n+=goods[k]*max(guide(id),count(def(id).getAlchemyValue(true)))});return n}

 /* Bank stop. Everyday goods join the usual exchange sales. The rest is kept in
  * a private pile (r.pile19, part of r.reserve15) until it can be sold or alchemised. */
 function bank(v){
  var r=v.r11,b=v.b,goods=carried(v),bag=b.getInventory(),vault=b.getBank(),moved=0;
  v.spot19=b.getLocation();
  Object.keys(goods).forEach(function(k){
   var id=+k,to=plain(id),n=goods[k];if(!lw14Move(bag,vault,id,n,to))return;
   r.carry19[k]-=n;if(r.carry19[k]<1)delete r.carry19[k];
   if(spec[to]){r.vault=r.vault||{};r.vault[to]=tradeUnits21(r.vault[to])+n}
   else{r.reserve15=r.reserve15||{};r.reserve15[to]=tradeUnits21(r.reserve15[to])+n;var p=r.pile19||(r.pile19={});p[to]=count(p[to])+n}
   moved+=n
  });
  stats.banked+=moved;if(moved)mark11(r);
  return moved
 }
 function pile(v){
  var r=v.r11,p=r.pile19,out=[];if(!p)return out;
  Object.keys(p).forEach(function(k){
   var id=+k,n=min(count(p[k]),tradeUnits21(r.reserve15&&r.reserve15[id]),count(v.b.getBank().getAmount(id)));
   if(n!==p[k])mark11(r);if(!n){delete p[k];return}p[k]=n;
   var d=def(id);out.push({id:id,n:n,high:count(d.getAlchemyValue(true)),low:count(d.getAlchemyValue(false)),stack:d.isStackable()})
  });
  if(!out.length){delete r.pile19;mark11(r)}
  return out.sort(function(a,z){return z.high-a.high})
 }
 function unpile(r,id,n){r.pile19[id]-=n;if(r.pile19[id]<1)delete r.pile19[id];r.reserve15[id]-=n;if(r.reserve15[id]<1)delete r.reserve15[id];mark11(r)}
 function take(v,id,n){
  if(!lw14Move(v.b.getBank(),v.b.getInventory(),id,n))return false;
  unpile(v.r11,id,n);var c=v.r11.carry19||(v.r11.carry19={});c[id]=count(c[id])+n;return true
 }
 function buy(v,id,n){
  var have=count(v.b.getInventory().getAmount(id));if(have>=n)return true;
  n-=have;supply13(id,n);var q=price(id),unit=max(1,Number(q.p));
  if(stock(id)<n||v.w.cash<unit*n+100||!lw14Exchange(v,id,id,unit,n,false,false))return false;
  q.buy+=n;v.r11.spent+=unit*n;actionMetrics.buys++;actionMetrics.spent+=unit*n;S.ledger.sold+=n;S.ledger.received+=unit*n;recordFill13(id,unit,n,v.w.name);mark11(v.r11);
  return true
 }
 function atBank(v){return !!v.spot19&&dist(v.b.getLocation(),v.spot19)<=1}
 // Runs inside the market transaction, next to the resident's normal exchange sales.
 function shop(v){
  var r=v.r11,b=v.b;if(!r.pile19||!r.bankReady||v.cast19||v.sell19||v.pending12||busy(v)||age-(r.atBank||0)>60||age<(v.pileAt19||0)||!atBank(v))return;
  v.pileAt19=age+15;
  var rows=pile(v),magic=min(b.getSkills().getLevel(6),b.getSkills().getStaticLevel(6))>=55&&Book12.forInterface(b.getSpellBookManager().getSpellBook())===Book12.MODERN;
  var runes=guide(NATURE)+5*guide(FIRE),casts=[],bag=b.getInventory();
  rows.forEach(function(g){
   var ask=floor(guide(g.id)*.88),other=magic?max(g.high-runes,g.low*.7):g.low*.7;
   // Sell to the exchange while it is short of the item and can spare the GP.
   if(ask>=other&&ask>0&&stock(g.id)<3&&S.gp-ask>1500000){
    var n=min(g.n,3-stock(g.id));price(g.id);unpile(r,g.id,n);r.vault=r.vault||{};r.vault[g.id]=tradeUnits21(r.vault[g.id])+n;stats.listed+=n;return
   }
   if(magic&&!g.stack&&g.high-runes>g.low*.8)for(var i=0;i<g.n&&casts.length<5;i++)casts.push(g.id)
  });
  if(casts.length&&bag.freeSlots()>casts.length+3&&buy(v,NATURE,casts.length)&&buy(v,FIRE,5*casts.length)){
   casts=casts.filter(function(id){return take(v,id,1)});if(casts.length){v.cast19={ids:casts,until:age+80,tries:0};v.next=min(v.next,age+3)}
   return
  }
  // Whatever is left goes to a general store when one is close enough to walk to.
  rows=pile(v).filter(function(g){return !magic||g.stack||g.high-runes<=g.low*.8||age>(v.waitAlch19||(v.waitAlch19=age+600))});
  if(rows.reduce(function(a,g){return a+g.low*g.n},0)<250||age<(v.storeAt19||0))return;
  var site=store(b);if(!site)return;
  var free=bag.freeSlots()-4,sold=0;
  rows.forEach(function(g){var n=g.stack?(free>0?g.n:0):min(g.n,free);if(n>0&&take(v,g.id,n)){free-=g.stack?1:n;sold++}});
  if(sold){v.sell19={site:site,until:age+260,nav:null};v.storeAt19=age+600;stats.trips++;v.next=min(v.next,age+3)}
 }
 function cast(v){
  var c=v.cast19,b=v.b;if(!c)return false;
  if(!c.ids.length||age>c.until||c.tries>3){v.cast19=null;return false}
  var id=c.ids[0],bag=b.getInventory(),item=bagItem12(b,id),purse=count(Purse.available(b)),held=count(bag.getAmount(id));
  if(!item){c.ids.shift();return true}
  try{Spells.run(34,-3,'modern',b,item)}catch(ex){if(!/IllegalState/.test(String(ex)))throw ex}
  if(count(bag.getAmount(id))<held){c.ids.shift();c.tries=0;stats.casts++;stats.alch+=pocket(v,purse,'alch');v.r11.goal='Cast High Alchemy';if(!c.ids.length)v.cast19=null}
  else{c.tries++;stats.castFailed++}
  v.next=age+6;return true
 }

 /* General stores that stand on the surface and buy anything for coins. */
 function store(b){
  if(!stores){
   stores=[];var f=new java.io.File('data/configs/npc_spawns.json'),all=SlayerShops126.getShopsByNpc();
   if(f.isFile())JSON.parse(String(new java.lang.String(java.nio.file.Files.readAllBytes(f.toPath()),java.nio.charset.StandardCharsets.UTF_8))).forEach(function(row){
    var id=Number(row.npc_id),s=all.get(I.valueOf(id));if(!s||!s.getGeneral()||s.getCurrency()!==COIN)return;
    var re=/\{(\d+),(\d+),(\d+),[^}]+\}/g,m;
    while((m=re.exec(row.loc_data))!==null)if(+m[3]===0&&+m[2]<4000&&!(+m[2]>3520&&+m[1]>2940&&+m[1]<3400))stores.push({id:id,p:[+m[1],+m[2]]})
   })
  }
  var l=b.getLocation(),best=null,d=61;if(l.getZ()!==0)return null;
  stores.forEach(function(s){var n=dist(l,new L(s.p[0],s.p[1],0));if(n<d){d=n;best=s}});
  return best
 }
 function visit(v){
  var t=v.sell19,b=v.b,l=b.getLocation();if(!t)return false;
  function stop(ok){v.sell19=null;if(!ok)stats.tripFailed++;return false}
  if(age>t.until||l.getZ()!==0)return stop(false);
  if(b.getWalkingQueue().hasPath())return true;
  var npc=null,it=RM.getLocalNpcs(b,15).iterator();
  while(it.hasNext()){var n=it.next();if(n.isActive()&&!n.isInvisible()){var s=SlayerShops126.getShopsByNpc().get(I.valueOf(n.getId()));if(s&&s.getGeneral()&&s.getCurrency()===COIN&&(!npc||dist(l,n.getLocation())<dist(l,npc.getLocation())))npc=n}}
  if(!npc){
   var old=v.hunterNav126,far=new L(t.site.p[0],t.site.p[1],0);if(dist(l,far)<=2)return stop(false);
   v.hunterNav126=t.nav;try{hunterTravel126(v,far);t.nav=v.hunterNav126}finally{v.hunterNav126=old}
   v.r11.goal='Walk to a general store';return true
  }
  if(!farmSeedReach22(v,npc))return true;
  var market=SlayerShops126.getShopsByNpc().get(I.valueOf(npc.getId())),bag=b.getInventory(),goods=carried(v),lots=0;
  try{
   market.openFor(b);
   Object.keys(goods).forEach(function(k){
    var id=+k;if(spec[plain(id)]||id===COIN||lots>=12)return;
    var slot=bag.getSlot(new Item(id)),held=count(bag.getAmount(id)),purse=count(Purse.available(b));if(slot<0)return;
    // Do not fill the last shelves that players use.
    if(Number(market.getStockSlot(id).getSecond())<0&&market.getPlayerStock().freeSlots()<8)return;
    market.sell(b,slot,min(goods[k],50));lots++;
    var gone=held-count(bag.getAmount(id)),paid=pocket(v,purse,'store');
    if(gone>0){stats.sold+=gone;stats.store+=paid;v.r11.goal='Sell loot to a general store'}
   })
  }finally{b.getInterfaceManager().close()}
  carried(v);capture(b,v.r11,true);v.next=age+8;stop(true);return true
 }
 // Called before a resident chooses what to do next. True means this tick is taken.
 function hold(v){
  if(!v.r11||busy(v))return false;
  if(collectLoot(v))return true;
  if(v.pending12)return false;
  if(v.cast19)return cast(v);
  if(v.sell19)return visit(v);
  // Drop off loot when passing a bank.
  if(v.r11.carry19&&age>=(v.bankAt19||0)){
   v.bankAt19=age+40;var goods=carried(v);
   if(worth(goods)>=300||v.b.getInventory().freeSlots()<=7&&Object.keys(goods).length){
    var sc=scene(v.b),q=sc&&nearest(v.b,sc.bank,99,20);if(q){v.bankAt19=age+4;v.bankTry19=(v.bankTry19||0)+1;if(v.bankTry19>8){v.bankTry19=0;v.bankAt19=age+300;return false}
     v.r11.goal='Bank some loot';bankHandle(v,q);if(q.d<=2)v.bankTry19=0;return true}
   }
  }
  return false
 }
 // Fight the strongest suitable monster nearby instead of always the closest one.
 function target(b,best){
  var it=RM.getLocalNpcs(b,10).iterator(),level=b.getProperties().getCombatLevel(),cap=Math.max(3,floor(level*.7)),l=b.getLocation(),score=best?-dist(l,best.getLocation())+best.getDefinition().getCombatLevel()/2:-99;
  while(it.hasNext()){
   var n=it.next();if(!n||!n.isActive()||!/^(cow|goblin|man|woman|barbarian|guard|hill giant|moss giant)$/.test(String(n.getName()).toLowerCase()))continue;
   var cb=n.getDefinition().getCombatLevel(),s=cb/2-dist(l,n.getLocation());
   if(cb<=cap&&s>score&&n.getSkills().getLifepoints()>0&&!n.inCombat()&&option(n,'attack')){best=n;score=s}
  }
  return best
 }
 function run(name,base){
  if(!on())return base;
  try{var v=api[name].apply(null,Array.prototype.slice.call(arguments,2));return v===undefined?base:v}
  catch(ex){stats.errors++;if(stats.errors<=3&&typeof fault20==='function')fault20('income19 '+name,ex);return base}
 }
 var api={offline:offline,book:book,event:event,pulse:look,hold:hold,bank:bank,shop:shop,target:target,run:run,stats:stats,pile:pile,on:on};
 return api
}())
