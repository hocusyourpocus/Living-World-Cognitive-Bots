/* Living World 1.4 | Fishing -> Cooking. Only the host issues actions.
 * Times are world seconds. Never serialize a peer, quote or command. */
var LW14Outing = (function () {
 'use strict';
 // Ordinary fish only. Special preparations and quest fish stay with their handlers.
 // Raw, cooked, cooking requirement, fishing requirement, burnt result.
 var recipes = [
  [383,385,80,76,387], [371,373,45,50,375], [363,365,43,46,367],
  [377,379,40,40,381], [359,361,30,35,367], [331,329,25,30,343],
  [349,351,20,25,343], [341,339,18,23,343], [335,333,15,20,343],
  [353,355,10,16,357], [345,347,5,10,357], [327,325,1,5,369],
  [321,319,1,15,323], [317,315,1,1,7954], [13435,13433,1,1,13437]
 ];
 function recipe(id,level) {
  for(var i=0;i<recipes.length;i++)if(recipes[i][0]===id && level>=recipes[i][2])return recipes[i];
  return null;
 }
 function best(stock,level) {
  for(var i=0;i<recipes.length;i++){
   var row=recipes[i];
   if(level>=row[2] && stock[row[0]]>0)return row;
  }
  return null;
 }
 function close(p,reason){
  p.last=reason;p.phase='ended';p.item=0;
  return {kind:'end',reason:reason};
 }
 function start(now,until){
  return {v:1,at:now,checked:now,progress:now,until:Math.min(until,now+900),
          phase:'prepare',item:0,fail:0,again:0,last:'',bankAfter:0,buyAfter:0,fishAfter:0};
 }
 function decide(p,c) {
  var now=c.now;
  if(p.phase==='ended')return {kind:'end',reason:p.last};
  if(now<p.checked || now<p.at)return close(p,'clock-reset');
  p.checked=now;
  if(c.cancel || now>=p.until || c.safe===false || c.cook<1)
   return close(p,c.cancel?'cancelled':now>=p.until?'timeout':'unsafe');
  if(c.busy)return {kind:'wait',reason:'pending'};
  if(c.progress){p.progress=now;p.fail=0;p.again=0}
  if(c.failure) {
   var backoff=Math.min(120,12*Math.pow(2,p.fail));
   if(p.phase==='withdraw'||p.phase==='deposit')p.bankAfter=now+backoff;
   if(p.phase==='buy')p.buyAfter=now+backoff;
   if(p.phase==='fish')p.fishAfter=now+backoff;
   p.last=c.failure;p.again=now+Math.min(15,2+p.fail*3);p.fail++;
  }
  if(p.fail>=4 || now-p.progress>300)return close(p,'stalled');
  if(now<p.again)return {kind:'wait',reason:'retry'};
  function step(kind,id,qty){p.phase=kind;p.item=id||0;return {kind:kind,id:p.item,qty:qty||0}}
  var raw=best(c.bag,c.cook),stored=best(c.bank,c.cook);
  if(raw) {
   if(c.meet && !c.here)return step('travel',raw[0]);
   if(c.meet && !c.together && now+15<p.until)return step('meet',raw[0]);
   if(c.meet && !c.together)return close(p,'missed-meeting');
   return step(c.range?'cook':'travel',raw[0],1);
  }
  if(c.pending)return {kind:'wait',reason:'order'};
  if(c.free<=0)return now>=p.bankAfter?step('deposit'):close(p,'full');
  if(stored && now>=p.bankAfter)return step('withdraw',stored[0],Math.min(c.free,3,c.bank[stored[0]]));
  if(p.until-now<12)return close(p,'too-late');
  if(c.offer && c.offer.qty>0 && c.offer.kind==='ge' && now>=p.buyAfter && recipe(c.offer.id,c.cook))
   return step('buy',c.offer.id,Math.min(c.free,3,c.offer.qty));
  if(c.fish>=1 && now>=p.fishAfter && c.canFish!==false)return step('fish');
  if(now+15<p.until&&p.fishAfter>now)return {kind:'wait',reason:'try-another-spot'};
  return close(p,'no-source');
 }
 // Observations are per pulse, compared with its own inventory and XP snapshot.
 function result(id,a,b) {
  var row=recipe(id,99);
  function valid(x){
   return !!x&&typeof x.xp==='number'&&isFinite(x.xp)&&x.xp>=0&&
    [x.raw,x.cooked,x.burnt].every(function(n){return n===(n|0)&&n>=0});
  }
  if(!row||!valid(a)||!valid(b)||a.raw<1||b.xp<a.xp)return 'unverified';
  var used=a.raw-b.raw, made=b.cooked-a.cooked, burned=b.burnt-a.burnt;
  if(used===1&&made===1&&burned===0&&b.xp>a.xp)return 'cooked';
  if(used===1&&burned===1&&made===0&&b.xp===a.xp)return 'burnt';
  return 'unverified';
 }
 function chooseSite(a,b,nodes,until,now){
  if(!a||!b||a.z!==0||b.z!==0)return null;
  var site=null,rank=Infinity;
  for(var i=0;i<nodes.length;i++) {
   var n=nodes[i];
   if(!n||!/^cook:[0-9]+:[0-9]+$/.test(n.name)||n.closed)continue;
   var cost=Math.max(Math.abs(n.x-a.x),Math.abs(n.y-a.y),Math.abs(n.x-b.x),Math.abs(n.y-b.y));
   if(cost<rank&&cost<=230&&cost+30<=until-now){site=n;rank=cost}
  }
  return site;
 }
 return {recipes:recipes,recipe:recipe,best:best,start:start,decide:decide,result:result,chooseSite:chooseSite};
})();
