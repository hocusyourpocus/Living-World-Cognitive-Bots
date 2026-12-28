'use strict';

// Build-time splice only. Each edit is anchored to unambiguous reference code.
// Java 11 functions below are serialized into the existing resident closure.
function nativeBankHelpers() {
    function lw14Held(v,id){
        var r=v.r11,f=r.farmLocker25,locked=tradeUnits21(f&&f.bag&&f.bag[id]);
        if(f&&f.gear)Object.keys(f.gear).forEach(function(k){
            var pair=f.gear[k];
            if(pair&&+pair[0]===+id)locked+=tradeUnits21(pair[1]);
        });
        return Math.min(Math.max(0,Number(v.b.getBank().getAmount(+id))-locked),
            tradeUnits21(r.reserve15&&r.reserve15[id])+tradeUnits21(r.activityLocker14&&r.activityLocker14[id])+
            tradeUnits21(r.vault&&r.vault[id]));
    }
    function lw14Keep(r,id){
        var skill=activeSkill21(r),focus=r.intention19&&r.intention19.focus;
        return Math.max(farmKeepProfile25(r,id),LW14Market.keep(id,skill),LW14Market.keep(id,focus),
            tradeUnits21(r.want12&&r.want12[id]),Number(Number(r.want)===id));
    }
    function lw14Surplus(r,id,held){
        return LW14Market.surplus({id:id,held:held,earned:tradeUnits21(r.produced&&r.produced[id]),
            spawned:tradeUnits21(r.lw14Excluded&&r.lw14Excluded[id]),keep:lw14Keep(r,id),reserved:0});
    }
    function lw14Prune(r,bag){
        // Never let a consumed earned quantity authorize later sale of a
        // different (bought, traded or otherwise unverified) copy of the item.
        var made=r.produced;
        if(!made)return;
        Object.keys(made).forEach(function(k){
            var earned=Math.min(tradeUnits21(made[k]),Number(bag.getAmount(+k)));
            if(earned>0)made[k]=earned;else delete made[k];
        });
    }
    // Native containers can clamp additions. On a failed request remove only
    // verified additions, then return only the verified debit to its source.
    function lw14Move(src,dst,id,n,toId){
        if(toId===undefined)toId=id;
        if(src===dst||!tradeUnits21(id)||!tradeUnits21(toId)||!tradeUnits21(n)||id===995||toId===995)return false;
        var x=new Item(id,n),a=Number(src.getAmount(id)),b=Number(dst.getAmount(toId));
        if(!tradeUnits21(a)||tradeUnits21(b)!==b||b+n>2147483647||n>a||!dst.hasSpaceFor(new Item(toId,n)))return false;
        var ok=false;
        try {
            if(src.remove(x,false)&&Number(src.getAmount(id))===a-n)
                ok=!!dst.add(new Item(toId,n),false)&&Number(dst.getAmount(toId))===b+n;
        } finally {
            if(!ok){
                var diff=Number(dst.getAmount(toId))-b;
                if(diff>0&&diff<=n)dst.remove(new Item(toId,diff),false);
                if(Number(dst.getAmount(toId))!==b)throw Error('Bank destination requires reconciliation '+toId);
                diff=a-Number(src.getAmount(id));
                if(diff>0&&diff<=n)src.add(new Item(id,diff),false);
                if(Number(src.getAmount(id))!==a)throw Error('Bank source requires reconciliation '+id);
            }
        }
        return ok;
    }
    function lw14Deposit(v,needs){
        var r=v.r11,b=v.b,bag=b.getInventory(),bank=b.getBank(),changed=0;
        if(v.nativeTrade14||v.pending12||v.activity14||b.inCombat())return 0;
        var tools=[590,946,1733,303,305,307,309,311].concat(axes,picks);
        var seen={};
        Java.from(bag.toArray()).forEach(function(x){
            if(!x||bag.freeSlots()>=8)return;
            var id=Number(x.getId());
            if(seen[id]||[995,1734,313,314].indexOf(id)>=0||needs[id]||!x.getDefinition().isTradeable()||
                farmRaw25[id]&&farmRaw25[id]!==id)return;
            seen[id]=1;
            var held=Number(bag.getAmount(id)),n=held-Math.max(lw14Keep(r,id),
                tools.indexOf(id)>=0?1:0,food11.indexOf(id)>=0?3:0);
            if(n>0&&lw14Move(bag,bank,id,n)){
                r.reserve15=r.reserve15||{};
                r.reserve15[id]=tradeUnits21(r.reserve15[id])+n;
                if(r.produced&&r.produced[id])r.produced[id]=Math.max(0,r.produced[id]-n);
                changed+=n;progMetrics15.banked+=n;
            }
        });
        if(changed)mark11(r);
        return changed;
    }
    function lw14Bank(v,needs,localOnly){
        var r=v.r11,b=v.b,bag=b.getInventory(),bank=b.getBank();
        if(!lw14Enabled()||v.nativeTrade14||v.pending12||v.activity14||b.inCombat())return 'busy';
        var ids=Object.keys(needs),missing=ids.filter(function(k){return needs[k]>bag.getAmount(+k);});
        if(!missing.length)return 'ready';
        if(!missing.some(function(k){return lw14Held(v,+k)>0;}))return 'missing';
        var sc=scene(b),q=sc&&nearest(b,sc.bank,99,localOnly?2:35);
        if(!q)return 'unreachable';
        if(!metal20.touch(b.getLocation(),q.node)){
            if(localOnly)return 'unreachable';
            if(q.d>2)bankHandle(v,q);else goto12(v,q.node);
            return b.getWalkingQueue().hasPath()?'walking':'unreachable';
        }
        var p=r.reserve15||{},l=r.activityLocker14||{},s=r.vault||{},changed=0,full=false;
        lw14Prune(r,bag);
        if(bag.freeSlots()<=3)changed+=lw14Deposit(v,needs);
        missing.forEach(function(k){
            var id=+k,n=needs[k]-bag.getAmount(id);
            if(n<=0||!lw14Held(v,id))return;
            var slots=Number(bag.getMaximumAdd(new Item(id,n)));
            var a=LW14Market.withdrawal({id:id,need:n,bank:lw14Held(v,id),free:slots,
                personal:tradeUnits21(p[k]),locker:tradeUnits21(l[k]),vault:tradeUnits21(s[k])});
            if(!a||!a.qty||!lw14Move(bank,bag,id,a.qty)){full=true;return;}
            if(a.personal)p[k]-=a.personal;
            if(a.locker)l[k]-=a.locker;
            if(a.vault)s[k]-=a.vault;
            progMetrics15.withdrawn+=a.qty;changed+=a.qty;
            if(n>a.qty&&lw14Held(v,id))full=true;
        });
        if(changed){mark11(r);capture(b,r,true);}
        return ids.every(function(k){return bag.getAmount(+k)>=needs[k];})?'ready':full?'full':'missing';
    }
    // Under the host's serialized market callback, snapshot after any supplier
    // import. Commit only verified native deltas. The receipt is local to this
    // callback and does not hold funds or grant items.
    function lw14Exchange(v,id,raw,price,n,unlimited,sell){
        var w=v.w,box=sell?v.b.getBank():v.b.getInventory(),before=Number(box.getAmount(id));
        var available=unlimited?0:Number(stock(raw)),cash=w.cash,gp=S.gp,now=Number(S.seconds);
        if(!tradeUnits21(id)||!tradeUnits21(raw)||id===995||raw===995||
            !tradeUnits21(n)||!tradeUnits21(price)||!tradeUnits21(n*price)||
            tradeUnits21(before)!==before||tradeUnits21(available)!==available||
            tradeUnits21(cash)!==cash||typeof gp!=='number'||gp<0||gp!==Math.floor(gp)||
            gp+n*price>9007199254740991)return 0;
        if(sell){
            if(unlimited||n>before||available+n>2147483647||gp-n*price<150000||cash+n*price>2147483647)return 0;
        }else{
            var item=new Item(id,n);
            if(!box.hasSpaceFor(item))return 0;
            var choice=LW14Market.acquire({id:id,need:before+n,bag:before,bank:0,cash:cash,
                free:Number(box.freeSlots()),stackable:!!item.getDefinition().isStackable(),batch:n,
                offers:[{kind:'ge',qty:unlimited?n:available,price:price}]});
            if(choice.kind!=='ge'||choice.qty!==n)return 0;
            lw14Prune(v.r11,box);
        }
        var ok=false,sign=sell?-1:1;
        try {
            if(!(sell?box.remove(new Item(id,n),false):box.add(item,false)))return 0;
            var filled=sign*(Number(box.getAmount(id))-before);
            if(!tradeUnits21(filled)||filled>n||sell&&filled!==n)return 0;
            var cost=price*filled;
            if(!unlimited)put(raw,available-sign*filled);
            w.cash=cash-sign*cost;S.gp=gp+sign*cost;
            if(!unlimited){
                var buyer=sell?'$market':String(w.name),seller=sell?String(w.name):'$market';
                var key=buyer+':'+seller+':'+now+':'+id;
                var o=LW14Market.order({id:id,qty:filled,price:price,buyer:buyer,seller:seller,key:key,
                    escrow:cost,stock:sell?before:available,now:now,until:now+1});
                var moved=sign*(available-stock(raw));
                if(!LW14Market.settle(o,{id:id,buyer:buyer,seller:seller,key:key,
                    seq:1,kind:'fill',now:now,confirmed:true,received:sell?moved:filled,
                    sent:sell?filled:moved,paid:sell?gp-S.gp:cash-w.cash,
                    proceeds:sell?w.cash-cash:S.gp-gp,fee:0}))return 0;
            }
            ok=true;return filled;
        } finally {
            if(!ok){
                w.cash=cash;S.gp=gp;
                var diff=Number(box.getAmount(id))-before;
                if(diff>0)box.remove(new Item(id,diff),false);
                if(diff<0)box.add(new Item(id,-diff),false);
                if(!unlimited&&stock(raw)!==available)put(raw,available);
                if(Number(box.getAmount(id))!==before||!unlimited&&stock(raw)!==available)
                    throw Error('Market rollback requires reconciliation '+id);
            }
        }
    }
}

function transform(source){
    function edit(anchor,value){
        if(source.indexOf(anchor)<0||source.indexOf(anchor)!==source.lastIndexOf(anchor))
            throw Error('Unknown market integration point: '+anchor.slice(0,80));
        source=source.replace(anchor,()=>value);
    }
    function after(anchor,more){edit(anchor,anchor+'\n'+more);}
    if(source.includes('function lw14Held('))throw Error('Market integration already present');
    const code=String(nativeBankHelpers);
    edit('function reserveBank15(v){',code.slice(code.indexOf('{')+1,code.lastIndexOf('}'))+
        '\nfunction reserveBank15(v){\n if(lw14Enabled()){if(v.b.getInventory().freeSlots()<=3)lw14Deposit(v,{});return;}');
    after('function withdrawReserve15(v,needs){',' if(lw14Enabled()){lw14Bank(v,needs,true);return;}');
    after('var n=Math.min(3,made[id],bag.getAmount(id)-keep);',
        '  if(lw14Enabled())n=Math.min(n,lw14Surplus(r,Number(id),Number(bag.getAmount(id))));');
    after('var id=line.id,held=bag.getAmount(id);',
        '  if(lw14Enabled()&&lw14Surplus(r,Number(id),Number(held+line.n))<line.n)return false;');
    after('if(permanent){r.residentSaved=true;r.bag=items11(b.getInventory());r.gear=items11(b.getEquipment());',
        ' if(lw14Enabled()&&!restoring15)lw14Prune(r,b.getInventory());\n ');
    edit('var carried=+k,n=Math.max(0,Math.min(bag.getAmount(carried),r.produced&&r.produced[k]||0)-farmKeep25(v,+k));',
        'var carried=+k,n=lw14Enabled()?lw14Surplus(r,carried,Number(bag.getAmount(carried))):Math.max(0,Math.min(bag.getAmount(carried),r.produced&&r.produced[k]||0)-farmKeep25(v,+k));');
    edit('n+=Math.max(0,Math.min(r.produced[k],b.getInventory().getAmount(+k))-farmKeepProfile25(r,+k))',
        'n+=lw14Enabled()?lw14Surplus(r,+k,Number(b.getInventory().getAmount(+k))):Math.max(0,Math.min(r.produced[k],b.getInventory().getAmount(+k))-farmKeepProfile25(r,+k))');
    edit('actionMetrics.nativeXP+=Math.max(0,now-(v.startXP11||0));v.startXP11=now;',
        'var earned14=now>v.startXP11;actionMetrics.nativeXP+=Math.max(0,now-(v.startXP11||0));v.startXP11=now;');
    edit('if(cur>old){r.produced[k]=(r.produced[k]||0)+cur-old;',
        'if(lw14Enabled()&&r.produced[k])r.produced[k]=Math.min(tradeUnits21(r.produced[k]),old,cur);if(cur>old&&(!lw14Enabled()||earned14)){r.produced[k]=(r.produced[k]||0)+cur-old;');
    edit('if(!vault.hasSpaceFor(item)||!bag.remove(original,false))return;',
        'if(lw14Enabled()){if(!lw14Move(bag,vault,carried,n,id))return;}else{if(!vault.hasSpaceFor(item)||!bag.remove(original,false))return;');
    edit('r.vault[id]=(r.vault[id]||0)+n;r.produced[k]-=n;stored+=n',
        '}r.vault[id]=(lw14Enabled()?tradeUnits21(r.vault[id]):r.vault[id]||0)+n;r.produced[k]-=n;stored+=n');
    after('function transactResident(v){',
        ' if(lw14Enabled()&&v&&(v.pending12||v.before11||v.nativeTrade14||v.activity14||v.b&&v.b.inCombat()))return;');
    // A one-item tool request can coincide with the batch planner's order.
    // Respect an existing tool and local bank claims before spending again.
    edit('var id=r.want,q=price(id),cost=Math.max(1,q.p);supply13(id,1);',
        `var id=r.want,q=price(id),cost=Math.max(1,q.p);
  if(lw14Enabled()){
   var queued14=r.want12&&r.want12[id]>0;
   if(bag.getAmount(id)>0)r.want=0;
   else if(!queued14&&lw14Held(v,id)){
    var needs14={};needs14[id]=1;
    if(lw14Bank(v,needs14,true)==='ready')r.want=0;
   }else if(!queued14&&w.cash>=cost+100&&bag.hasSpaceFor(new Item(id,1))){
    supply13(id,1);
    if(lw14Exchange(v,id,id,cost,1,oldBasic13(id),false)){
     q.buy++;r.spent+=cost;actionMetrics.buys++;actionMetrics.spent+=cost;r.want=0;
     try{recordFill13(id,cost,1,w.name)}finally{capture(b,r,true)}
    }
   }
  }else{
  supply13(id,1);`);
    edit('actionMetrics.spent+=cost;r.want=0;capture(b,r,true)',
        'actionMetrics.spent+=cost;r.want=0;capture(b,r,true)\n  }');
    after('var id=+k,n=Math.min(r.vault[k]||0,bank.getAmount(id),5);if(n<1)return;',
        `  if(lw14Enabled()){
   var private14=tradeUnits21(r.reserve15&&r.reserve15[id])+tradeUnits21(r.activityLocker14&&r.activityLocker14[id]);
   n=Math.min(n,tradeUnits21(r.vault[k]),lw14Held(v,id)-Math.max(private14,lw14Keep(r,id))-tradeUnits21(r.lw14Excluded&&r.lw14Excluded[id]));
   if(n<1)return;
  }`);
    edit('if(n<1||!bank.remove(new Item(id,n),false))return;',
        'if(n<1||(lw14Enabled()?!lw14Exchange(v,id,id,unit,n,false,true):!bank.remove(new Item(id,n),false)))return;');
    edit('r.vault[k]-=n;put(id,stock(id)+n);S.gp-=unit*n;w.cash+=unit*n;q.sell+=n;recordFill13(id,unit,n,w.name);',
        'r.vault[k]-=n;if(!lw14Enabled()){put(id,stock(id)+n);S.gp-=unit*n;w.cash+=unit*n}q.sell+=n;if(!lw14Enabled())recordFill13(id,unit,n,w.name);');
    after('r.earned+=unit*n;actionMetrics.earned+=unit*n;actionMetrics.sold+=n',
        '  if(lw14Enabled())recordFill13(id,unit,n,w.name);');
    after('function shop12(v){',' if(lw14Enabled()&&(v.activity14||v.b.inCombat()))return;');
    after('if(!(want>0&&isFinite(want))){delete r.want12[k];continue}',
        `  if(lw14Enabled()&&(!tradeUnits21(id)||id===995||!tradeUnits21(want))){delete r.want12[k];continue;}
  if(lw14Enabled()&&lw14Held(v,id)){
   var prior14=Number(bag.getAmount(id)),take14={};take14[k]=prior14+want;
   try{lw14Bank(v,take14,true)}finally{
    want-=Math.max(0,bag.getAmount(id)-prior14);
    if(want<=0)delete r.want12[k];else r.want12[k]=want;
   }
   if(want<=0||lw14Held(v,id))continue;
  }`);
    after('var item=new Item(id,n),before=bag.getAmount(id);',
        `  if(lw14Enabled()){
   var filled=lw14Exchange(v,id,raw,unit,n,unlimited,false);
   if(!filled){qaReport(v,'inventory_full',id);continue;}
   var cost=unit*filled;
  }else{`);
    edit('quote.buy+=filled;recordFill13(raw,unit,filled,w.name);r.spent+=cost;',
        '}\n  quote.buy+=filled;if(!lw14Enabled())recordFill13(raw,unit,filled,w.name);r.spent+=cost;');
    edit('if(filled===want)delete r.want12[k];else r.want12[k]=want-filled;\n  capture(b,r,true)',
        `if(filled===want)delete r.want12[k];else r.want12[k]=want-filled;
  try{if(lw14Enabled())recordFill13(raw,unit,filled,w.name)}finally{capture(b,r,true)}`);
    return source;
}
module.exports=transform;
