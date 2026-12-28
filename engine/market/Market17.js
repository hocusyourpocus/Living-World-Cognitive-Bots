/* Living World shared market. One catalogue and one set of supply rules for the
 * live server (Nashorn) and the offline fast-forward (Windows script engine).
 * ES5 only. Nothing here reads or writes a player's exchange order. */
(function(){'use strict';
var VERSION=1,SLOT=600,floor=Math.floor,min=Math.min,max=Math.max;
// Treasury kept back for player sales, imports and resident trades.
var FLOOR=500000,CUSTOMER_CAP=180000,WORKING=50000,SAVINGS=60000,MERCHANT_SAVINGS=250000,ALLOWANCE=2000;
// [anchor GP, target units, maximum reserve replenishment per active hour, expenditure per production cycle]
var spec={954:[45,120,20,0],1941:[20,480,100,0],583:[20,50,10,0],440:[95,140,20,0],453:[175,280,40,0],2353:[510,90,8,1],2:[160,600,80,15],
1779:[85,160,24,0],1777:[158,200,18,6],377:[200,90,10,0],379:[245,100,15,4],383:[800,60,6,0],385:[960,70,8,3],
1511:[35,280,20,3],1521:[50,300,25,4],1519:[25,320,25,6],1517:[40,250,16,4],1515:[380,200,12,3],1513:[1180,90,4,1],
7936:[105,500,60,8],561:[245,240,24,5],563:[300,180,20,3],556:[13,600,80,12],882:[7,500,60,8],
1739:[120,80,10,0],1741:[155,60,6,2],317:[14,70,10,1],315:[20,60,10,2],526:[76,180,12,4],536:[2100,60,0,1],1753:[1650,60,0,1]}
// role, product, units, input costs, skill, starting level, bank and work tiles, animation, tool
var jobs=[
['Iron miner',440,8,{},14,36,[3185,3436,3178,3391],625,1275],
['Coal miner',453,16,{},14,62,[3013,3356,3021,3339],625,1275],
['Smelter',2353,8,{440:1,453:2},13,51,[3093,3490,3107,3500],899,2347],
['Cannon smith',2,24,{2353:1},13,54,[3094,3493,3107,3500],899,2347],
['Flax picker',1779,10,{},12,12,[2725,3492,2741,3444],535,0],
['Spinner',1777,10,{1779:1},12,34,[2723,3491,2716,3469],894,0],
['Lobster fisher',377,7,{},10,53,[2808,3440,2835,3432],619,0],
['Cook',379,7,{377:1},7,62,[2808,3439,2819,3445],896,0],
['Shark fisher',383,5,{},10,82,[2811,3441,2843,3431],618,0],
['Chef',385,5,{383:1},7,89,[2810,3439,2815,3446],896,0],
['Tanner',1741,4,{1739:1},12,23,[3269,3167,3274,3191],0,0],
['Hide trader',1739,4,{},0,29,[3254,3269,3258,3275],0,1323],
['Rune trader',561,6,{7936:1},20,57,[3168,3488,3160,3492],0,1381],
['Law trader',563,5,{7936:1},20,62,[3161,3487,3166,3493],0,1383],
['Essence miner',7936,20,{},14,47,[3254,3420,3253,3401],625,1275],
['Willow cutter',1519,6,{},8,39,[3092,3242,3086,3230],867,1359]]
var extra={
314:[6,550,75,4],52:[8,360,60,0],53:[18,360,45,0],39:[10,290,45,0],40:[13,250,30,2],41:[40,220,30,1],884:[36,380,45,6],886:[66,300,40,5],
58:[84,60,0,1],847:[280,65,0,2],66:[447,60,0,0],855:[680,60,0,2],2351:[160,100,8,2],2349:[98,90,6,1],436:[57,130,12,1],438:[56,130,12,1],
554:[8,700,70,12],555:[14,700,70,10],557:[11,700,70,10],558:[12,450,55,8],559:[10,400,35,3],560:[290,300,28,4],562:[135,360,40,5],564:[184,180,15,3],565:[405,250,20,3],566:[335,160,10,2],1436:[48,480,50,5],
335:[70,95,10,2],333:[89,85,12,3],331:[95,85,10,2],329:[115,85,12,3],359:[130,95,12,2],361:[155,95,12,3],371:[365,85,10,2],373:[420,85,10,3],2138:[67,65,5,1],2140:[86,65,5,1],
227:[90,120,15,1],199:[200,50,3,0],249:[235,60,5,1],221:[28,80,8,1],121:[425,40,3,2],2434:[8500,25,2,0],2436:[1500,28,2,0],2440:[4200,24,2,0],2442:[2850,24,2,0],2444:[2100,25,2,0],2446:[261,38,4,1],3040:[1650,24,2,0],
1737:[90,65,8,0],1759:[133,60,8,2],532:[320,90,5,1],1925:[9,55,6,0],590:[16,30,3,0],946:[24,35,3,0],952:[45,35,3,0],2347:[25,35,3,0],1733:[8,30,3,0],1755:[22,30,3,0],954:[35,40,4,0]}
Object.keys(extra).forEach(function(id){spec[id]=extra[id]})
spec[882][0]=32;spec[1436][0]=38;spec[556][0]=15
var extraJobs=[
['Woodcutter',1511,12,{},8,12,null,879,1353],
['Oak cutter',1521,12,{},8,24,null,867,1355],
['Maple cutter',1517,10,{},8,51,null,867,1357],
['Yew cutter',1515,6,{},8,67,null,867,1357],
['Net fisher',317,8,{},10,8,null,621,0],
['Shrimp cook',315,8,{317:1},7,19,null,896,0],
['Bow carver',58,7,{1519:1},9,44,null,1248,0],
['Bow stringer',847,7,{58:1,1777:1},9,46,null,0,0],
['Arrow smith',41,45,{2353:1},13,42,[3254,3420,3248,3405],898,0],
['Shaft carver',52,60,{1511:1},9,18,null,1248,0],
['Fletcher',53,45,{52:1,314:1},9,28,null,0,0],
['Steel fletcher',886,45,{53:1,41:1},9,36,null,0,0],
['Food merchant',0,0,{},7,32,null,0,0],
['Supply trader',0,0,{},9,41,null,0,0],
['Castle supplier',0,0,{},10,32,null,0,0],
['Castle outfitter',0,0,{},9,42,null,0,0]]
jobs=jobs.concat(extraJobs)
jobs.push(['Poultry keeper',314,45,{},0,8,null,0,0],
['Water carrier',227,10,{},12,17,null,832,0],
['Apothecary',121,7,{249:1,227:1,221:1},15,26,null,363,0],
['Reagent trader',221,12,{},15,18,null,0,0],
['Herb gatherer',199,8,{},19,27,null,535,0],
['Herbalist',249,8,{199:1},15,23,null,0,0],
['Air runner',556,32,{1436:1},20,45,null,0,1381],
['Essence trader',1436,20,{},14,17,null,0,0])
var basics=Object.create(null)
;[36, 39, 40, 52, 53, 199, 221, 227, 229, 233, 249, 301, 303, 305, 307, 309, 311, 313, 314, 317, 327, 401, 434, 436, 438, 440, 453, 526, 550, 554, 555, 556, 557, 558, 559, 590, 596, 841, 882, 884, 946, 952, 954, 960, 970, 973, 975, 1059, 1061, 1265, 1267, 1269, 1349, 1351, 1353, 1436, 1511, 1521, 1539, 1550, 1592, 1595, 1597, 1733, 1734, 1735, 1737, 1739, 1741, 1755, 1759, 1761, 1775, 1777, 1779, 1781, 1783, 1785, 1823, 1831, 1887, 1921, 1923, 1925, 1927, 1929, 1931, 1933, 1935, 1937, 1939, 1941, 1942, 1955, 1957, 1963, 1965, 1973, 1980, 1982, 1985, 2132, 2138, 2142, 2309, 2313, 2347, 2349, 2351, 3211, 3420, 4819, 4820, 5325, 5329, 5331, 5341, 5343, 5350, 5354, 5376, 5418, 5523, 6032, 6036, 8790, 8794, 9003, 9434, 10006, 10008, 10010, 10012, 10029, 10031, 10150, 11065, 13431].forEach(function(k){basics[k]=true})
var ids=Object.keys(spec)
// Resident session estimates: [product, level, ingredients per action, products per action, actions per lot].
var crafts={
0:[[1739,1,{},1,1],[2138,1,{},1,1],[526,1,{},1,1]],1:[[1739,1,{},1,1],[2138,1,{},1,1]],2:[[1739,1,{},1,1],[2138,1,{},1,1]],
4:[[0,1,{882:1},0,10],[0,1,{884:1},0,10],[0,5,{886:1},0,10]],
5:[[0,1,{526:1},0,1]],
6:[[0,1,{556:1,558:1},0,5],[0,17,{556:3,562:1},0,2]],
7:[[315,1,{317:1},1,1],[2140,1,{2138:1},1,1],[333,15,{335:1},1,1],[329,25,{331:1},1,1],[361,30,{359:1},1,1],[379,40,{377:1},1,1],[373,45,{371:1},1,1],[385,80,{383:1},1,1]],
8:[[1511,1,{},1,1],[1521,15,{},1,1],[1519,30,{},1,1],[1517,45,{},1,1],[1515,60,{},1,1],[1513,75,{},1,1]],
9:[[52,1,{1511:1},15,1],[53,1,{52:1,314:1},1,15],[882,1,{53:1,39:1},1,15],[884,15,{53:1,40:1},1,15],[886,30,{53:1,41:1},1,15],[58,35,{1519:1},1,1],[847,35,{58:1,1777:1},1,1],[66,65,{1515:1},1,1],[855,65,{66:1,1777:1},1,1]],
10:[[317,1,{},1,1],[335,20,{},1,1],[331,30,{},1,1],[359,35,{},1,1],[377,40,{},1,1],[371,50,{},1,1],[383,76,{},1,1]],
11:[[0,1,{1511:1},0,1],[0,15,{1521:1},0,1],[0,30,{1519:1},0,1]],
12:[[1777,10,{1779:1},1,1],[0,1,{1741:1},0,1]],
13:[[2349,1,{436:1,438:1},1,1],[39,5,{2349:1},15,1],[2351,15,{440:1},1,1],[40,20,{2351:1},15,1],[2353,30,{440:1,453:2},1,1],[41,35,{2353:1},15,1]],
14:[[436,1,{},1,1],[438,1,{},1,1],[1436,1,{},1,1],[440,15,{},1,1],[453,30,{},1,1],[7936,30,{},1,1]],
15:[[249,3,{199:1},1,1],[121,3,{249:1,227:1,221:1},1,1]],
18:[[1739,1,{},1,1],[526,1,{},1,1]],19:[[199,1,{},1,1]],
20:[[556,1,{1436:1},1,1],[558,2,{1436:1},1,1],[555,5,{1436:1},1,1],[557,9,{1436:1},1,1],[554,14,{1436:1},1,1],[559,20,{1436:1},1,1],[564,27,{7936:1},1,1],[562,35,{7936:1},1,1],[561,44,{7936:1},1,1],[563,54,{7936:1},1,1],[560,65,{7936:1},1,1]],
22:[[0,1,{1521:1},0,1]]}

function isMerchant(i){return i>=28&&i<=31}
function factor(id){return id===556?4:id===2?4:(id===41||id===52?15:1)}
function target(id){return spec[id]?spec[id][1]:20}
function count(n){return typeof n==='number'&&isFinite(n)&&n>0?floor(n):0}
function ledger(S){return S.ledger.market17||(S.ledger.market17={made:0,used:0,bought:0,spent:0,saved:0})}

// Items with no worker, resident or import source. Stock comes from players only.
function unavailable(){
 var made={};
 jobs.forEach(function(j){if(j[1])made[j[1]]=1});
 Object.keys(crafts).forEach(function(k){crafts[k].forEach(function(c){if(c[0])made[c[0]]=1})});
 return ids.filter(function(id){return !made[id]&&!basics[id]}).map(Number)
}
// One-time setup. Restore working capital that older fast-forwards took from
// processing workers. GP moves from the treasury; none is created.
function prepare(x){
 var S=x.S,m=S.market17;
 if(m)return m;
 m=S.market17={version:VERSION,slot:floor(S.seconds/SLOT),repair:{workers:0,gp:0,at:S.seconds}};
 S.workers.forEach(function(w,i){
  if(!jobs[i][1]||!Object.keys(jobs[i][3]).length||w.cash>=10000)return;
  var n=min(WORKING-w.cash,S.gp-FLOOR);
  if(n<1||!x.room(w,n))return;
  S.gp-=n;w.cash+=n;m.repair.workers++;m.repair.gp+=n
 });
 return m
}
function shift(S,i,slot){
 if(!S.settings.schedule)return true;
 var h=floor(slot*SLOT/3600)%24,days=h>=16&&h<23?10:h>=11&&h<16?9:h>=7&&h<11?8:h>=23?7:6;
 return (i*7+floor(slot*SLOT/900)+h)%10<days
}
function working(S,i,slot){
 if(!S.settings.industry||i>=S.settings.population)return false;
 if(isMerchant(i)&&(!S.settings.merchants||i>=30&&!S.settings.castle))return false;
 return shift(S,i,slot)
}
// Finish goods an interrupted walking trip already paid for, then sell what fits.
function deposit(x,w,id){
 var S=x.S,v=x.price(id),carried=count(w.load)+count(w.cargo);
 if(carried){w.bank=count(w.bank)+carried;w.load=0;w.cargo=0;w.paid=0}
 var n=min(count(w.bank),max(0,target(id)-x.stock(id)),floor(max(0,S.gp-FLOOR)/v.p));
 if(n<1||!x.room(w,n*v.p))return 0;
 w.bank-=n;w.cash+=n*v.p;w.funds.sell+=n*v.p;S.gp-=n*v.p;x.put(id,x.stock(id)+n);v.sell+=n;
 return n
}
function produce(x,w,i){
 var S=x.S,j=jobs[i],id=j[1],v=x.price(id),ratio=factor(id),inputs=Object.keys(j[3]),cost=0,trades=deposit(x,w,id)?1:0;
 // Room and payment are confirmed first, so ingredients are never spent on goods that cannot be sold.
 var n=min(floor(j[2]/ratio),floor((target(id)-x.stock(id)-count(w.bank))/ratio));
 inputs.forEach(function(k){cost+=x.price(k).p*j[3][k];n=min(n,floor(x.stock(k)/j[3][k]))});
 if(cost)n=min(n,floor((w.cash-500)/cost));
 n=min(n,floor(max(0,S.gp-FLOOR)/(ratio*v.p)));
 if(id===53||id===886)n=floor(n/15)*15;
 if(n<1||cost>=ratio*v.p||!x.room(w,n*ratio*v.p)){w.activity='Waiting for supplies or demand';return trades}
 inputs.forEach(function(k){
  var q=j[3][k]*n,pay=q*x.price(k).p;
  x.put(k,x.stock(k)-q);x.price(k).buy+=q;w.cash-=pay;S.gp+=pay;w.funds.buy+=pay;ledger(S).used+=q;x.commission(k,q,pay)
 });
 var made=n*ratio;
 w.bank=count(w.bank)+made;ledger(S).made+=made;w.units+=made;w.xp+=Math.ceil(12*made/ratio);w.trips++;S.ledger.loads++;
 deposit(x,w,id);w.activity='Working away from town';
 return trades+1+inputs.length
}
var goods=[[379,385,315,333,373,361],[453,440,2353,1519,1777,1511,7936,1521],[379,385,561,563,556,560],[2,882,886,554,555,562]];
function trade(x,w,i,slot){
 var S=x.S,now=floor(slot*SLOT/60),id=0,best=0,buy=false,q,coin;
 goods[i-28].forEach(function(k){
  var h=w.hold[k],r=x.stock(k)/spec[k][1],p=x.price(k),need=x.pressure[k]||0,score;
  if(h&&h.n>0&&(r<0.65||need>0||p.p>=h.cost*1.04||now-h.time>45)){
   score=2+need+max(0,1-r);if(score>best&&r<1){best=score;id=k;buy=false}
  }else if((!h||!h.n)&&r>0.87&&w.cash>p.p*2&&r>best){best=r;id=k;buy=true}
 });
 if(!id)return 0;
 var p=x.price(id),h=w.hold[id];
 if(buy){
  q=min(30,floor((x.stock(id)-spec[id][1]*0.74)/2),floor((w.cash-1000)/p.p));if(q<1)return 0;
  coin=q*p.p;w.cash-=coin;S.gp+=coin;w.funds.buy+=coin;x.commission(id,q,coin);x.put(id,x.stock(id)-q);w.hold[id]={n:q,cost:p.p,time:now}
 }else{
  q=min(h.n,max(0,spec[id][1]-x.stock(id)),floor(max(0,S.gp-FLOOR)/p.p));if(q<1)return 0;
  coin=q*p.p;if(!x.room(w,coin))return 0;
  w.cash+=coin;S.gp-=coin;w.funds.sell+=coin;w.profit=(w.profit||0)+q*(p.p-h.cost);h.n-=q;x.put(id,x.stock(id)+q);w.units+=q
 }
 w.xp+=q;S.ledger.merchant+=q;w.activity='Trading supplies';
 return 1
}
// Workers spend savings through the shared customer fund. Its GP always comes
// from a worker, and customers always pay the treasury for finite stock.
function save(S,w,i){
 var spare=w.cash-(isMerchant(i)?MERCHANT_SAVINGS:SAVINGS),n=min(max(ALLOWANCE,floor(spare/10)),spare,CUSTOMER_CAP-S.buyers);
 if(n>0){w.cash-=n;S.buyers+=n;ledger(S).saved+=n}
}
// Fast-forwarded residents shop with part of anything above their starting 500 GP.
// Without this, savings collect with residents until the treasury cannot buy.
function shop(S,w){
 var n=min(floor((w.cash-500)/4),CUSTOMER_CAP-S.buyers);
 if(n>0){w.cash-=n;S.buyers+=n;ledger(S).saved+=n;return n}
 return 0
}
function payAhead(S,n){
 if(n>0){S.buyers-=n;S.gp+=n;ledger(S).ahead=(ledger(S).ahead||0)+n}
}
function customers(x,slot){
 var S=x.S;if(!S.settings.demand)return;
 // A treasury near its reserve cannot buy stock, and customers cannot buy from
 // empty shelves. Customers pay ahead first so trade can restart.
 payAhead(S,min(S.buyers,2*FLOOR-S.gp));
 for(var k=0;k<ids.length;k++){
  var id=ids[(k+slot*7)%ids.length],n=spec[id][3];if(n<1)continue;
  // Leave at least half a shelf for players, residents and crafts.
  var v=x.price(id),q=min(n,x.stock(id)-Math.ceil(spec[id][1]/2),floor(S.buyers/v.p));
  if(q<1)continue;
  x.put(id,x.stock(id)-q);v.buy+=q;S.buyers-=q*v.p;S.gp+=q*v.p;x.commission(id,q,q*v.p);
  var l=ledger(S);l.bought+=q;l.spent+=q*v.p
 }
 // Money that found nothing to buy rebuilds the treasury up to 2,000,000 GP.
 payAhead(S,min(S.buyers-CUSTOMER_CAP/2,4*FLOOR-S.gp))
}
// Advance whole ten-minute slots up to S.seconds. Live play calls this every
// game cycle; the fast-forward calls it through its simulated days.
function advance(x,limit){
 var S=x.S,m=prepare(x),now=floor(S.seconds/SLOT),steps=0;
 if(now<m.slot)m.slot=now;
 if(now-m.slot>limit)m.slot=now-limit;
 while(m.slot<now){
  m.slot++;steps++;
  for(var k=0;k<jobs.length;k++){
   var i=(k+m.slot)%jobs.length,w=S.workers[i];
   if(!working(S,i,m.slot))continue;
   var n=isMerchant(i)?trade(x,w,i,m.slot):produce(x,w,i);
   save(S,w,i);if(x.worked)x.worked(i,n)
  }
  if(x.customers)customers(x,m.slot)
 }
 return steps
}
function reprice(x){
 var S=x.S;
 Object.keys(S.items).forEach(function(id){
 var a=spec[id],v=x.price(id),target=a?a[1]:10,r=(target-x.stock(id))/target,orders=x.pressure[id]||0
 var flow=(v.buy-v.sell+orders)/target
 if(!a&&v.buy+v.sell===0&&orders===0){v.p=min(v.p,2147483647);return}
 if(v.day===undefined||S.cycles%1440===30)v.day=v.p
 // Shelves cannot exceed the target, so measure scarcity from three-quarters full
 // and pull gently toward the anchor. Prices settle instead of climbing to the cap.
 var velocity=0.022*((a?r-0.25:r)+flow+(v.base-v.p)/v.base)
 if(v.buy+v.sell===0&&!orders&&x.stock(id)===0)velocity=0
 var proposed=x.evidence(v,v.p*(1+min(0.03,max(-0.03,velocity))))
 var low=max(v.base*0.7,v.day*0.9),high=min(v.base*1.45,v.day*1.1)
 v.p=min(2147483647,max(1,Math.round(max(low,min(high,proposed)))))
 v.windowBuy=v.buy;v.windowSell=v.sell;v.buy=0;v.sell=0
 })
 // Prevent price drift from permanently shutting down processing careers.
 jobs.forEach(function(j){if(!j[1])return
 var cost=0,v=x.price(j[1])
 Object.keys(j[3]).forEach(function(id){cost+=j[3][id]*x.price(id).p})
 if(!cost)return
 var limit=min(v.day*1.1,v.base*1.45),floorPrice=Math.ceil(cost*1.04/factor(j[1]))
 if(v.p<floorPrice)v.p=max(v.p,min(Math.round(limit),Math.ceil(v.p*1.03),floorPrice))
 })
 Object.keys(S.items).forEach(function(k){
 var v=x.price(k)
 v.history.push(v.p);if(v.history.length>48)v.history.shift()
 })
}
return {version:VERSION,slot:SLOT,reserve:FLOOR,spec:spec,jobs:jobs,basics:basics,crafts:crafts,factor:factor,target:target,unavailable:unavailable,prepare:prepare,advance:advance,shop:shop,reprice:reprice}
})()
