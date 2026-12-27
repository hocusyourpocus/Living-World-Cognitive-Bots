/* Living World 1.4. Inputs are snapshots of this resident's known world.
 * No item creation, balance changes, network calls or implicit settlements.
 * ES5 for Java 11. Times are world seconds, counts are integral units.
 */
var LW14Market = (function () {
    'use strict';
    var MAX = 2147483647, SAFE = 9007199254740991;
    var fish = {317:1,321:1,327:1,331:1,335:1,341:1,345:1,349:1,353:1,359:1,363:1,371:1,377:1,383:1,13435:1};
    function unit(n) { return typeof n === 'number' && n >= 0 && n <= MAX && Math.floor(n) === n; }
    function qty(n) { return unit(n) ? n : 0; }
    function validId(n) { return qty(n) > 0 && n !== 995; }
    function total(n) { return typeof n === 'number' && n >= 0 && n <= SAFE && Math.floor(n) === n; }
    function optional(n, d) { return n === undefined ? d : qty(n); }
    // Defaults apply only to absent estimates. Invalid estimates must not
    // turn a risky, distant source into a zero-risk, immediate one.
    function estimate(n) { return n === undefined ? 0 : n; }
    function decision(kind,id,n,reason,price) {
        return {kind:kind,id:id,qty:n,reason:reason,price:price || 0};
    }

    // need is the target in the bag, not the deficit. Compare time and GP
    // per unit, including setup, travel, failure risk and personal time value.
    function acquire(x) {
        var id=x&&x.id;
        if(!x || !validId(id) || !qty(x.need) || !unit(x.bag) ||
           !unit(x.bank) || !unit(x.free) || (x.reserve!==undefined && !unit(x.reserve)) ||
           (x.committed!==undefined && !unit(x.committed)))
            return decision('defer',qty(id),0,'invalid snapshot');
        var missing=x.need-x.bag, room=x.stackable && (x.bag || x.free) ? MAX-x.bag : x.free;
        if(missing<=0)return decision('ready',id,0,'already held');
        if(x.pending)return decision('wait',id,0,'verify open order');
        if(!room)return decision('deposit',id,0,'make space');
        var batch=Math.min(missing,room,optional(x.batch,MAX));
        if(!batch)return decision('defer',id,0,'batch disabled');
        if(x.bank)return decision('withdraw',id,Math.min(batch,x.bank),'owned reserve');
        var funds=Math.max(0,qty(x.cash)-optional(x.reserve,100)-qty(x.committed));
        var best=decision('defer',id,0,'no legal source'), bestScore=Infinity;
        var timeValue=Math.max(1,Math.min(1000,optional(x.gpPerMinute,60)));
        function consider(kind,n,price,seconds,setup,risk,source){
            if(!n||!unit(seconds)||!unit(setup)||!unit(risk)||risk>=100)return;
            var score=(price+(seconds+setup/n)*timeValue/60)*100/(100-risk);
            if(score<bestScore || (score===bestScore && n>best.qty)){
                best=decision(kind,id,n,'available within budget',price);
                if(source!==undefined)best.offer=source;
                bestScore=score;
            }
        }
        function own(k) {
            var a=x[k];
            if(typeof a==='number')a={seconds:a};
            if(!a||a.eligible===false||!qty(a.seconds))return;
            var cost=optional(a.cost,0);
            if(a.cost!==undefined&&!unit(a.cost))return;
            consider(k,Math.min(batch,optional(a.qty,batch),cost?Math.floor(funds/cost):batch),
                cost,a.seconds,estimate(a.travel),estimate(a.risk));
        }
        own('gather');own('make');
        var list=Array.isArray(x.offers)?x.offers:[];
        for(var i=0;i<Math.min(32,list.length);i++){
            var o=list[i];
            if(!o||o.spawned||o.trusted===false||o.eligible===false||o.self||
                (o.id!==undefined&&o.id!==id)||!qty(o.price)||!qty(o.qty)||
                (o.kind!=='ge'&&o.kind!=='trade'&&o.kind!=='shop')||
                (o.until!==undefined&&(!unit(x.now)||!unit(o.until)||o.until<=x.now)))continue;
            if(o.price>optional(x.maxPrice,MAX))continue;
            var n=Math.min(batch,o.qty,Math.floor(funds/o.price));
            consider(o.kind,n,o.price,0,estimate(o.seconds),estimate(o.risk),i);
        }
        return best;
    }

    // Distinguish earned goods, private reserves and quarantined provenance.
    // Never list more than actually held, or credit a transfer as production.
    function keep(id,skill) {
        if(skill===7&&fish[id])return 3;
        if((skill===9||skill===11)&&[1511,1521,1519,1517,1515,1513].indexOf(id)>=0)return 2;
        if(skill===13&&[436,438,440,453,444,447,449,451].indexOf(id)>=0)return 2;
        if(skill===5&&id===526)return 3;
        if(skill===12&&id===1741)return 2;
        return 0;
    }
    function surplus(x){
        if(!x||!validId(x.id)||!unit(x.held)||!unit(x.earned)||
           !unit(x.keep)||!unit(x.spawned)||!unit(x.reserved))return 0;
        return Math.max(0,Math.min(x.earned,x.held-x.spawned)-x.keep-x.reserved);
    }
    function withdrawal(x) {
        if(!x||!validId(x.id)||!unit(x.bank)||!unit(x.free)||!unit(x.need)||
           !unit(x.personal)||!unit(x.locker)||!unit(x.vault))return null;
        var n=Math.min(x.need,x.bank,x.free,x.personal+x.locker+x.vault);
        var p=Math.min(n,x.personal), l=Math.min(n-p,x.locker);
        return {qty:n,personal:p,locker:l,vault:n-p-l};
    }
    // An order is a receipt journal, never a second wallet. Only a trusted
    // server event with matching deltas advances the monotonic fill number.
    function account(name) {
        return typeof name==='string' ? name.toLowerCase().replace(/[\s_]+/g,' ').trim() : '';
    }
    function parties(o) {
        var buyer=account(o.buyer),seller=account(o.seller);
        return typeof o.key==='string'&&o.key.trim()&&buyer&&seller&&buyer!==seller;
    }
    function order(x) {
        if(!x||!validId(x.id)||!qty(x.price)||!qty(x.qty)||x.qty*x.price>MAX||
           !unit(x.now)||!unit(x.until)||x.until<=x.now||!parties(x)||
           x.spawned||!unit(x.escrow)||x.escrow<x.qty*x.price||
           !unit(x.stock)||x.stock<x.qty)return null;
        return {key:String(x.key),id:x.id,buyer:String(x.buyer),seller:String(x.seller),
            price:x.price,qty:x.qty,start:x.now,until:x.until,seq:0,filled:0,spent:0,fees:0,
            last:x.now,state:'open'};
    }
    function valid(o) {
        if(!o||!parties(o)||o.spawned||!validId(o.id)||!qty(o.price)||!qty(o.qty)||
           o.qty*o.price>MAX||!unit(o.start)||!unit(o.until)||!unit(o.last)||
           o.start>=o.until||o.start>o.last||!unit(o.seq)||!unit(o.filled)||o.filled>o.qty||
           o.spent!==o.filled*o.price||!unit(o.fees)||o.fees>o.spent)return false;
        var closes=o.state==='cancelled'||o.state==='expired';
        var fills=o.seq-(closes?1:0);
        if(fills<0||fills>o.filled||(!fills&&o.filled)||(!o.seq&&o.last!==o.start))return false;
        if(closes)return o.filled<o.qty&&(o.state!=='expired'||o.last>=o.until);
        return o.last<o.until&&o.state===(o.filled===o.qty?'filled':'open');
    }
    function settle(o,e){
        if(!o||o.state!=='open'||!valid(o)||!e||e.key!==o.key||e.id!==o.id||e.buyer!==o.buyer||e.seller!==o.seller||
           e.seq!==o.seq+1||!unit(e.now)||e.now<o.last||e.confirmed!==true||e.spawned)return false;
        if(e.kind==='cancel'||e.kind==='expire'){
            if(e.kind==='expire'&&e.now<o.until)return false;
            if(e.received!==0||e.sent!==0||e.paid!==0||e.proceeds!==0||e.fee!==0)return false;
            o.state=e.kind==='cancel'?'cancelled':'expired';
        }else{
            var n=e.received,amount=n*o.price;
            if(e.kind!=='fill'||e.now>=o.until||!qty(n)||n>o.qty-o.filled||n!==e.sent||
               amount!==e.paid||!unit(e.fee)||!unit(e.proceeds)||e.proceeds+e.fee!==amount)return false;
            o.filled+=n;o.spent+=amount;o.fees+=e.fee;
            if(o.filled===o.qty)o.state='filled';
        }
        o.seq++;o.last=e.now;return true;
    }
    function review(o,now){
        if(!valid(o)||!unit(now)||now<o.last)return 'reconcile';
        if(o.state!=='open')return 'closed';
        return now>=o.until?'verify expiry':'wait';
    }
    // Use disjoint inventories (including escrow) and actual logged sources
    // and sinks. Fees go to a sink only if no account already holds them.
    function audit(initial,created,removed,final) {
        var keys=Object.create(null),issues=[],rows=[initial,created,removed,final];
        for(var i=0;i<4;i++){
            if(!rows[i]||typeof rows[i]!=='object')return {ok:false,issues:['snapshot']};
            Object.keys(rows[i]).forEach(function(k){keys[k]=true;});
        }
        function value(row,k){return Object.prototype.hasOwnProperty.call(row,k)?row[k]:0;}
        Object.keys(keys).forEach(function(k){
            var a=value(initial,k),b=value(created,k),c=value(removed,k),d=value(final,k);
            if(!total(a)||!total(b)||!total(c)||!total(d)||!total(a+b)||a+b-c!==d)issues.push(k);
        });
        return {ok:!issues.length,issues:issues};
    }
    return {acquire:acquire,keep:keep,surplus:surplus,withdrawal:withdrawal,order:order,
            settle:settle,review:review,audit:audit};
})();
