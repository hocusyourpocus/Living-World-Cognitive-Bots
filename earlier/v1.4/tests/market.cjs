'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
vm.runInThisContext(fs.readFileSync('src/Market.js','utf8'));
const M=LW14Market;
const offer={kind:'ge',qty:7,price:12,id:317};
const defaults={id:317,need:5,bag:1,bank:0,free:28,cash:500,gather:15,make:35,offers:[offer]};
function pick(params,kind,qty){
    const c=M.acquire({...defaults,...params});
    assert.equal(c.kind,kind);
    if(qty!==undefined)assert.equal(c.qty,qty);
}
pick({},'ge',4);
pick({free:0},'deposit',0);
pick({free:0,stackable:true},'ge',4);
pick({pending:4},'wait',0);
pick({bag:5,pending:4},'ready',0);
pick({bank:2},'withdraw',2);
pick({bank:20,free:1},'withdraw',1);
pick({cash:111},'gather',4);
pick({cash:124},'ge',2);
pick({cash:500,committed:400},'gather',4);
pick({cash:100,make:1},'make',4);
pick({make:{cost:5,seconds:1,qty:2}},'make',2);
pick({gather:{eligible:false,seconds:1},offers:[],make:null},'defer',0);
pick({offers:[{...offer,kind:'trade',price:5,seconds:2,qty:2}]},'trade',2);
pick({offers:[{...offer,kind:'shop',qty:1}]},'shop',1);
pick({offers:[{...offer,price:100}]},'gather');
pick({offers:[{...offer,price:100}],gpPerMinute:600},'ge');
pick({offers:[{...offer,price:100}],gpPerMinute:600,maxPrice:99},'gather');
for(const patch of [{qty:0},{spawned:true},{trusted:false},{self:true},{risk:100},{risk:75},
                     {kind:'gift'},{until:40},{id:321},{price:NaN},{price:-1},
                     {risk:-1},{risk:NaN},{seconds:-1},{seconds:Infinity}])
    pick({offers:[{...offer,...patch}],now:40},'gather');
for(const patch of [{risk:-1},{travel:NaN},{travel:-1},{risk:'0'}])
    pick({gather:{seconds:1,...patch}},'ge');
for(const k of ['id','need','bag','bank','committed','free','reserve'])pick({[k]:NaN},'defer');
assert.equal(M.surplus({id:317,held:9,spawned:2,keep:3,reserved:1,earned:10}),3);
assert.equal(M.surplus({id:317,held:9,spawned:8,keep:3,reserved:1,earned:10}),0);
assert.equal(M.surplus({id:317,held:9,spawned:0,keep:0,reserved:1,earned:0}),0);
assert.deepEqual(M.withdrawal({id:317,need:8,bank:7,free:4,personal:1,locker:2,vault:3}),
                 {qty:4,personal:1,locker:2,vault:1});
for(const id of [317,321,327,331,335,341,345,349,353,359,363,371,377,383,13435])assert.equal(M.keep(id,7),3);
assert.equal(M.audit({a:1},{a:1},{},{a:3}).ok,false);
assert.equal(M.audit({a:1},{a:1},{},{a:2}).ok,true);
assert.equal(M.audit({a:1},{},{},{a:NaN}).ok,false);
assert.equal(M.audit({a:Number.MAX_SAFE_INTEGER},{a:1},{a:1},{a:Number.MAX_SAFE_INTEGER}).ok,false);
const base={id:317,qty:5,price:7,stock:7,escrow:35,key:'one',buyer:'a',seller:'b',now:2,until:8};
for(const patch of [{buyer:'b'},{seller:'a'},{until:2},{spawned:true},{escrow:34},
                     {buyer:'A_B',seller:' a  b '},{buyer:' '},{seller:'__'},{key:'  '},
                     {stock:4},{price:2147483647},{qty:0},{id:995},{key:''}])assert.equal(M.order({...base,...patch}),null);
const journal=M.order(base);
assert.equal(M.review(journal,1),'reconcile');
assert.equal(M.review(journal,7),'wait');
assert.equal(M.review(journal,8),'verify expiry');
let event={key:'one',buyer:'a',seller:'b',id:317,seq:1,kind:'fill',now:3,
           confirmed:true,received:1,sent:1,paid:7,proceeds:6,fee:1};
for(const patch of [{key:'two'},{buyer:'c'},{seller:'c'},{id:321},{now:1},{now:8},{seq:0},
                     {fee:2},{received:0},{sent:2},{paid:8},{confirmed:false},{spawned:true}]){
    assert.equal(M.settle(journal,{...event,...patch}),false);
    assert.deepEqual(journal,M.order(base));
}
assert.equal(M.settle(journal,event),true);
assert.equal(M.settle(journal,event),false);
for(const patch of [{seq:0},{seq:2},{fees:8},{spent:0},{buyer:' B '},{state:'expired'},
                    {state:'filled'},{state:'cancelled'},{spawned:true},{start:4}]){
    const damaged={...journal,...patch},copy=JSON.parse(JSON.stringify(damaged));
    assert.equal(M.review(damaged,8),'reconcile');
    assert.equal(M.settle(damaged,{...event,seq:damaged.seq+1}),false);
    assert.deepEqual(damaged,copy);
}
assert.equal(M.review({state:'filled'},8),'reconcile');

// Execute the reference script's real changed functions with bounded native
// container doubles. No game world, client, archive or live save is opened.
function nativeTests() {
    if(!fs.existsSync('dev/Autonomy122.js'))return 'skipped (no local reference)';
    const transform=require('../tools/market.cjs'),src=fs.readFileSync('dev/Autonomy122.js','utf8');
    const s=transform(src);
    assert.throws(()=>transform(s));
    assert.throws(()=>transform(src.replace('function reserveBank15','function changedReserveBank15')));
    const segment=(a,b)=>{
        const i=s.indexOf(a),j=s.indexOf(b,i+1);
        assert(i>=0&&j>i,a);
        return s.slice(i,j);
    };
    class Item{
        constructor(id,n=1){this.id=id;this.n=n}
        getId(){return this.id}
        getDefinition(){return {isTradeable:()=>true,isStackable:()=>this.id===314}}
    }
    class Bag{
        constructor(items={},limit=28){this.items={...items};this.limit=limit}
        getAmount(id){return this.items[id]||0}
        freeSlots(){return this.limit-Object.keys(this.items).reduce((a,id)=>a+(+id===314?+!!this.items[id]:this.items[id]),0)}
        getMaximumAdd(x){return x.id===314&&(this.freeSlots()||this.getAmount(314))?2147483647-this.getAmount(314):this.freeSlots()}
        hasSpaceFor(x){return this.getMaximumAdd(x)>=x.n}
        toArray(){return Object.keys(this.items).filter(k=>this.items[k]>0).map(k=>new Item(+k,this.items[k]))}
        add(x){const n=Math.min(x.n,this.clamp??x.n,this.getMaximumAdd(x));this.items[x.id]=this.getAmount(x.id)+n;
               return this.fail?false:n>0}
        remove(x){if(this.getAmount(x.id)<x.n)return false;this.items[x.id]-=x.n;return true}
    }
    let stock=7,records=0;
    const ctx=vm.createContext({LW14Market:M,lw14Enabled:()=>true,Java:{from:x=>x},Item,
        activeSkill21:()=>7,farmKeepProfile25:()=>0,axes:[],picks:[],food11:[],farmRaw25:{},
        metal20:{touch:()=>true},scene:()=>({bank:[]}),nearest:()=>({d:1,node:{}}),
        mark11(){},capture(){},progMetrics15:{banked:0,withdrawn:0},supplyBudget12:8,
        age:20,S:{seconds:120,gp:500000,ledger:{sold:0,received:0}},
        price:()=>({p:7,buy:0}),oldBasic13:()=>false,oldStarter13:()=>false,
        supply13:()=>stock,stock:()=>stock,put:(i,n)=>{stock=n},
        recordFill13:(id,unit,n)=>{records+=n},task12:{buy:0,spent:0,maxCost:0},qaReport(){}});
    vm.runInContext(segment('function lw14Held(','function telemetry15(')+
      segment('function tradeUnits21(','function activeSkill21(')+
      segment('function shop12(','function observeOutcome12(')+
      require('../tools/extract.cjs').extract(s,['transactResident','collect','bankHandle']),ctx);
    const bag=new Bag(),bank=new Bag({317:6},100),r={reserve15:{317:2},activityLocker14:{317:1},
          vault:{317:3},want12:{317:8},spent:0},v={b:{getBank:()=>bank,getInventory:()=>bag,
          inCombat:()=>false,getLocation:()=>({})},r11:r,w:{name:'A',cash:300},created11:0};
    assert.equal(ctx.lw14Held(v,317),6);
    v.nativeTrade14=true;
    assert.equal(ctx.lw14Bank(v,{317:4}),'busy');
    v.nativeTrade14=false;
    bag.clamp=1;
    assert.equal(ctx.lw14Bank(v,{317:4}),'full');
    assert.equal(bag.getAmount(317),0);
    assert.equal(bank.getAmount(317),6);
    delete bag.clamp;
    ctx.shop12(v);
    assert.equal(r.want12,null);
    assert.equal(ctx.lw14Held(v,317),0);
    assert.equal(bag.getAmount(317),8);
    assert.equal(bank.getAmount(317),0);
    assert.equal(v.w.cash,286);
    assert.equal(records,2);
    assert.equal(stock,5);
    r.want12={317:3};
    bag.clamp=1;
    ctx.shop12(v);
    assert.equal(r.want12[317],2);
    assert.equal(v.w.cash,279);
    assert.equal(stock,4);
    assert.equal(records,3);
    delete bag.clamp;
    stock=0;
    ctx.shop12(v);
    assert.equal(v.w.cash,279);
    assert.equal(r.want12[317],2);
    bag.items[1741]=18;
    ctx.reserveBank15(v);
    assert.equal(bag.getAmount(317),3);
    assert.equal(bank.getAmount(317),6);
    assert.equal(ctx.lw14Held(v,317),6);
    ctx.metal20.touch=()=>false;
    ctx.withdrawReserve15(v,{317:8});
    assert.equal(bag.getAmount(317),3);
    assert.equal(bank.getAmount(317),6);
    r.produced={317:45,321:9};
    ctx.lw14Prune(r,bag);
    assert.deepEqual(r.produced,{317:3});
    assert.equal(ctx.lw14Surplus(r,317,3),0);
    bag.items[317]=12;
    assert.equal(ctx.lw14Surplus(r,317,12),0);
    r.produced[317]=8;
    r.lw14Excluded={317:9};
    assert.equal(ctx.lw14Surplus(r,317,12),0);
    delete r.lw14Excluded;
    assert.equal(ctx.lw14Surplus(r,317,12),5);
    stressTransactions();
    ctx.lw14Enabled=()=>false;
    assert.equal(ctx.lw14Bank(v,{317:15}),'busy');
    ctx.metal20.touch=()=>true;
    ctx.withdrawReserve15(v,{317:15});
    assert.equal(bank.getAmount(317),3);
    assert.equal(bag.getAmount(317),15);
    return 'pass';

    function stressTransactions(){
        let orders=0,faults=0,transfers=0;
        const quote={p:7,buy:0,sell:0};
        Object.assign(ctx,{activeWorker:()=>true,spec:{},sellable11:{317:1},hunterStorePrivate126:()=>0,
            actionMetrics:{bank:0,buys:0,spent:0,earned:0,sold:0,produced:0,nativeXP:0},price:()=>quote});
        ctx.metal20.touch=()=>true;
        function fixture(id=317,held=0,room=28,available=7,budget=10,want=3){
            stock=available;records=0;quote.buy=quote.sell=0;
            ctx.supplyBudget12=10;
            ctx.S.gp=500000;ctx.S.ledger={bought:0,paid:0,sold:0,received:0};
            const bag=new Bag({[id]:held},room+(id===314?+!!held:held)),bank=new Bag({},100);
            const r={want12:want?{[id]:want}:null,produced:{},vault:{},spent:0,earned:0};
            const v={b:{getBank:()=>bank,getInventory:()=>bag,getPulseManager:()=>({clear(){}}),
                inCombat:()=>false,getLocation:()=>({})},r11:r,w:{name:'A',cash:100+budget*7,trips:0},created11:0};
            return {v,r,bag,bank};
        }
        // Branches include an existing stack in an otherwise full bag, the
        // first stack needing a slot, and non-stackables with partial room.
        for(const id of [317,314])for(let held=0;held<=2;held++)for(let slots=0;slots<=5;slots++)
        for(let available=0;available<=5;available++)for(let budget=0;budget<=5;budget++)for(let want=1;want<=4;want++){
            const {v,r,bag}=fixture(id,held,slots,available,budget,want);
            const n=Math.min(want,available,budget,id===314&&(slots||held)?want:slots);
            const gp=v.w.cash+ctx.S.gp;
            ctx.shop12(v);
            assert.deepEqual([bag.getAmount(id),stock,v.w.cash,ctx.S.gp+v.w.cash,quote.buy,records,r.spent,
                r.want12?.[id]||0,ctx.S.ledger.sold,ctx.S.ledger.received],
                [held+n,available-n,100+7*(budget-n),gp,n,n,7*n,want-n,n,7*n]);
            orders++;
        }
        for(const sell of [false,true])for(const fault of ['false','throw','stockWrite','lostWrite','receipt','record','capture']){
            if(sell&&fault==='capture')continue;
            const {v,r,bag,bank}=fixture();
            const box=sell?bank:bag,method=sell?'remove':'add';
            if(sell){r.want12=null;r.bankReady=true;r.vault[317]=bank.items[317]=6}
            const callback=sell?ctx.transactResident:ctx.shop12;
            const saved={put:ctx.put,recordFill13:ctx.recordFill13,capture:ctx.capture,LW14Market:ctx.LW14Market};
            function interrupt(){throw Error('injected '+fault)}
            if(fault==='throw'||fault==='false')box[method]=function(x){
                Bag.prototype[method].call(this,x);
                return fault==='false'?false:interrupt();
            };
            if(fault==='stockWrite')ctx.put=(id,n)=>{stock=n;ctx.put=saved.put;interrupt()};
            if(fault==='lostWrite')ctx.put=()=>{};
            if(fault==='receipt')ctx.LW14Market={...M,settle:()=>false};
            if(fault==='record')ctx.recordFill13=interrupt;
            if(fault==='capture')ctx.capture=interrupt;
            if(['throw','stockWrite','record','capture'].includes(fault))assert.throws(()=>callback(v),/injected/);
            else callback(v);
            Object.assign(ctx,saved);delete box[method];
            function check(n){
                const amount=sell?6*n:-7*n;
                assert.deepEqual([stock,box.getAmount(317),v.w.cash,ctx.S.gp,quote.sell+quote.buy,
                    ctx.S.ledger.paid+ctx.S.ledger.received,sell?r.vault[317]:r.want12?.[317]||0],
                    [7+(sell?n:-n),sell?6-n:n,170+amount,500000-amount,n,Math.abs(amount),sell?6-n:3-n],fault);
            }
            check(fault==='record'||fault==='capture'?3:0);
            callback(v);callback(v);check(3);
            faults++;
        }
        for(const method of ['add','remove'])for(const failure of ['partial','false','throw']){
            const {bag,bank}=fixture(317,9);
            const box=method==='add'?bank:bag;
            box[method]=function(x){
                Bag.prototype[method].call(this,new Item(x.id,failure==='partial'?1:x.n));
                if(failure==='throw')throw Error('injected');
                return failure!=='false';
            };
            const run=()=>ctx.lw14Move(bag,bank,317,4,321);
            if(failure==='throw')assert.throws(run,/injected/);else assert.equal(run(),false);
            assert.equal(bag.getAmount(317),9);assert.equal(bank.getAmount(321),0);
            transfers++;
        }
        {
            const {bag,bank}=fixture(317,9);
            for(const bad of [NaN,Infinity,-1,0,0.5,'1',10,2147483648])
                assert.equal(ctx.lw14Move(bag,bank,317,bad),false);
            assert.equal(ctx.lw14Move(bag,bag,317,1),false);
            assert.equal(ctx.lw14Move(bag,bank,317,9,321),true);
            assert.equal(bag.getAmount(317),0);assert.equal(bank.getAmount(321),9);
        }
        {
            const {v,r,bank}=fixture();
            r.want12=null;r.bankReady=true;r.reserve15={317:4};r.activityLocker14={317:2};
            r.vault[317]=5;bank.items[317]=6;
            ctx.transactResident(v);
            assert.equal(bank.getAmount(317),6);
            r.lw14Excluded={317:2};bank.items[317]=8;
            ctx.transactResident(v);assert.equal(bank.getAmount(317),8);delete r.lw14Excluded;
            r.farmLocker25={bag:{317:2},gear:{a:[317,1]}};bank.items[317]=9;
            ctx.transactResident(v);assert.equal(bank.getAmount(317),9);
            assert.equal(ctx.lw14Bank(v,{317:10}),'missing');
            assert.equal(bank.getAmount(317),3);
        }
        {
            const {v,r,bag,bank}=fixture(317,0,28,7,10,1);
            r.want=317;r.produced[317]=40;
            v.pending12={};ctx.transactResident(v);assert.equal(records,0);delete v.pending12;
            ctx.supplyBudget12=0;ctx.transactResident(v);assert.equal(records,0);ctx.supplyBudget12=10;
            ctx.transactResident(v);ctx.transactResident(v);
            assert.equal(records,1);assert.equal(r.want,0);assert.deepEqual(r.produced,{});
            r.want=303;r.reserve15={303:1};bank.items[303]=1;
            ctx.transactResident(v);assert.equal(bag.getAmount(303),1);assert.equal(records,1);
            r.want=305;ctx.transactResident(v);
            assert.equal(bag.getAmount(305),1);assert.equal(records,2);
        }
        {
            const {v,r,bank,bag}=fixture();
            r.reserve15={317:2};bank.items[317]=2;r.produced[317]=12;
            const capture=ctx.capture;
            ctx.capture=()=>{throw Error('interrupted bank capture')};
            assert.throws(()=>ctx.shop12(v),/interrupted bank capture/);
            ctx.capture=capture;
            assert.equal(r.want12[317],1);assert.equal(bank.getAmount(317),0);
            ctx.shop12(v);ctx.shop12(v);
            assert.equal(records,1);assert.equal(bag.getAmount(317),3);assert.deepEqual(r.produced,{});
            faults++;
        }
        {
            const {v,r,bag,bank}=fixture(317,1,27,7,10,0);
            r.produced[317]=12;v.training11='fish';v.before11={317:0};v.startXP11=10;
            let xp=10;v.b.getSkills=()=>({getExperience:()=>xp});
            ctx.collect(v);assert.equal(r.produced[317],0);
            bag.items[317]+=8;xp+=40;ctx.collect(v);ctx.collect(v);
            assert.equal(r.produced[317],8);
            bank.fail=true;ctx.bankHandle(v,{d:1});
            assert.equal(bag.getAmount(317),9);assert.equal(bank.getAmount(317),0);
            assert.equal(r.produced[317],8);
            bank.fail=false;ctx.bankHandle(v,{d:1});
            assert.equal(bag.getAmount(317),4);assert.equal(bank.getAmount(317),5);
            assert.equal(r.produced[317],3);assert.equal(r.vault[317],5);
        }
        console.log('PASS transformed host functions with container doubles | '+JSON.stringify({orders,faults,transfers}));
    }
}
const native=nativeTests();
// Reuse the actual 1.2.2 supplier, treasury and price rules. No database
// calls here. These are the embedded policies inherited by the resident hooks.
function finiteTests(){
    if(!fs.existsSync('dev/economy.txt'))return 'skipped (no embedded reference)';
    const data=fs.readFileSync('dev/economy.txt','utf8');
    function span(a,b){
        const i=data.indexOf(a),j=data.indexOf(b,i+1);
        assert(i>=0&&j>i,a);return data.slice(i,j);
    }
    const S={seconds:0,gp:151000,settings:{finite13:1,reserve:1},ledger:{fallback:0},reserves:0};
    let stock=0;
    const quote={p:100};
    const ctx=vm.createContext({S,db:true,stock:()=>stock,put:(id,n)=>{stock=n},floor:Math.floor,
        price:()=>quote,Item:class {getDefinition(){return {isTradeable:()=>true}}},
        spec:{317:[100,70,10,1]}});
    vm.runInContext(span('var supplyPolicy13=','var tradePolicy13=')+
                    span('function finiteEnabled13()','function policyTrade13('),ctx);
    assert.equal(ctx.finiteImport13(317,60,false),0);
    assert.equal(ctx.finiteImport13(995,60,true),0);
    assert.equal(ctx.finiteImport13(317,60,true),12);
    assert.equal(stock,12);
    assert.equal(S.gp,150040);
    assert.equal(ctx.finiteImport13(317,60,true),0);
    S.gp+=1000;
    assert.equal(ctx.finiteImport13(317,60,true),8);
    assert.equal(ctx.finiteImport13(317,60,true),0);
    assert.equal(S.ledger.fallback,20);
    assert.equal(M.audit({gp:151000},{gp:1000,fish:20},{gp:1600},{gp:S.gp,fish:stock}).ok,true);
    S.seconds=86400;
    assert.equal(ctx.finiteImport13(317,23,true),3);
    S.settings.reserve=0;
    assert.equal(ctx.finiteImport13(317,99,true),0);
    const policy=ctx.supplyPolicy13;
    assert.equal(policy.planFill({remaining:10,unitPrice:7,escrow:38,stock:8,capacity:9,batch:8,tradeable:true}).quantity,5);
    const prices=[{price:1000,qty:3,trusted:true},{price:1000,qty:1,trusted:true},{price:1000,qty:2,trusted:false}];
    assert.equal(policy.updatePrice(100,prices,.03),100);
    prices[2].trusted=true;
    assert.equal(policy.updatePrice(100,prices,.03),103);
    for(const p of prices)p.price=1;
    assert.equal(policy.updatePrice(100,prices,.03),97);
    // A separate 365-day stress model uses this same embedded supplier and
    // daily revaluation function. Day 91 interrupts catch supply, day 121
    // restores it with a one-day additional catch to rebuild depleted reserves.
    // No skill levels, catch XP or in-game rewards are simulated.
    vm.runInContext(span('function revalue()','function demand()'),ctx);
    ctx.min=Math.min;ctx.max=Math.max;ctx.jobs=[];ctx.recentPressure={};
    S.settings.reserve=1;S.seconds=0;S.cycles=30;S.gp=500000;S.ledger.fallback=0;S.reserves=0;
    delete S.finite13;
    stock=70;
    Object.assign(quote,{base:100,buy:0,sell:0,p:100,history:[]});
    S.items={317:quote};
    let residents=Array.from({length:500},(_,i)=>({cash:10000,raw:i%2}));
    const opening={gp:5500000,raw:320},snapshots=[];
    let caught=0,used=0,sold=0,bought=0,missed=0,shortageMisses=0,recovered=0;
    for(let day=1;day<=365;day++){
        S.seconds=day*86400;
        S.cycles=day*1440+30;
        const shortage=day>90&&day<=120;
        for(let step=0;step<500;step++){
            const i=(day*41+step*103)%500,r=residents[i];
            // Explicit fixture sources and sinks for raw fish. Resident and
            // treasury GP only move in response to a simulated completed sale.
            if(!shortage&&(day+i)%2===0){
                const harvest=day===121?3:2;
                r.raw+=harvest;caught+=harvest;
                const price=Math.max(1,Math.floor(quote.p*.88));
                const n=Math.min(r.raw-1,70-stock,Math.floor((S.gp-150000)/price));
                if(n>0){
                    r.raw-=n;stock+=n;r.cash+=n*price;S.gp-=n*price;
                    sold+=n;quote.sell+=n;ctx.recordFill13(317,price,n,'r'+i);
                }
            }
            if(!r.raw){
                if(!stock)ctx.finiteImport13(317,1,true);
                const a=M.acquire({id:317,need:1,bag:0,bank:0,free:1,cash:r.cash,
                    offers:[{kind:'ge',price:quote.p,qty:stock}]});
                if(a.kind==='ge'){
                    stock-=a.qty;r.raw+=a.qty;r.cash-=a.price;S.gp+=a.price;bought++;
                    quote.buy+=a.qty;ctx.recordFill13(317,a.price,a.qty,'r'+i);
                    if(day>120)recovered++;
                }
            }
            if(r.raw){r.raw--;used++;}else {missed++;if(shortage)shortageMisses++}
            assert(r.cash>=100&&r.raw>=0&&stock>=0&&S.gp>=150000);
        }
        ctx.revalue();
        assert(quote.p>=70&&quote.p<=145);
        const closing=residents.reduce((sum,r)=>({gp:sum.gp+r.cash,raw:sum.raw+r.raw}),
            {gp:S.gp,raw:stock});
        const imported=S.finite13||{items:0,cost:0,used:{}};
        assert((imported.used[317]||0)<=20);
        assert.equal(M.audit(opening,{raw:caught+imported.items},{gp:imported.cost,raw:used},closing).ok,true);
        if([30,90,120,365].includes(day)){
            snapshots.push({day,price:quote.p,stock,missed,imported:imported.items,treasury:S.gp});
            if(day<365){
                const copy=JSON.parse(JSON.stringify({S,stock,residents}));
                Object.assign(S,copy.S);Object.assign(quote,S.items[317]);S.items[317]=quote;
                stock=copy.stock;residents=copy.residents;
            }
        }
    }
    assert(shortageMisses>0&&recovered>0&&bought&&sold);
    assert.equal(missed,shortageMisses);
    assert(stock>0);
    assert.equal(used+missed,500*365);
    console.log('PASS finite supplier model | 500 synthetic accounts, 365 days | '+
        JSON.stringify({caught,used,bought,sold,shortageMisses,recovered,snapshots}));
    return 'pass';
}
const finite=finiteTests();

// Independent conservation model. Track supplier stock, escrow, both accounts
// and fees separately. The production module receives only actual deltas.
let rand=192656;
function rng(n){rand=(Math.imul(rand,1664525)+1013904223)>>>0;return Math.floor(rand*n/4294967296)}
const counts={total:0,filled:0,cancelled:0,expired:0,partial:0,restarts:0,
    tamperRejected:0,replayRejected:0,full:0,unfunded:0,spawned:0,fees:0,units:0};
for(let i=0;i<250000;i++){
    const qty=2+rng(29),price=1+rng(3000),feeRate=rng(6),key='session'+i;
    let free=i%13===0?0:rng(qty+7),stock=qty+rng(30),cash=qty*price+rng(3000)+100;
    let bag=0,profit=0,fees=0,escrow=qty*price,remaining=qty;
    let x={...base,key,qty,price,stock,escrow,until:100};
    counts.total++;
    if(i%17===0){counts.spawned++;assert.equal(M.order({...x,spawned:true}),null);continue}
    if(i%19===0){counts.unfunded++;assert.equal(M.order({...x,escrow:escrow-1}),null);continue}
    let o=M.order(x),opening={gp:cash,fish:stock};
    cash-=escrow;
    if(!free)counts.full++;
    for(let j=0;j<5;j++){
        const end=!free||j===4||rng(7)===0;
        let kind=end?(rng(2)?'cancel':'expire'):'fill';
        const n=end?0:Math.min(remaining,free,1+rng(qty));
        const debit=n*price,fee=Math.floor(debit*feeRate/100);
        const e={key,id:317,buyer:'a',seller:'b',kind,seq:j+1,now:kind==='expire'?100:5+j,
            sent:n,received:n,paid:debit,fee,proceeds:debit-fee,confirmed:true};
        if(i%5===0){o=JSON.parse(JSON.stringify(o));counts.restarts++}
        if(i%9===0){assert.equal(M.settle(o,{...e,received:n+1}),false);counts.tamperRejected++}
        if(n>0&&n<remaining)counts.partial++;
        assert.equal(M.settle(o,e),true);
        assert.equal(M.settle(o,e),false);
        counts.replayRejected++;
        remaining-=n;stock-=n;bag+=n;free-=n;profit+=debit-fee;fees+=fee;escrow-=debit;
        if(end||!remaining){cash+=escrow;escrow=0}
        assert.equal(o.filled,bag);
        assert.equal(o.fees,fees);
        assert.equal(o.spent,bag*price);
        assert.equal(M.audit(opening,{}, {gp:fees},{fish:bag+stock,gp:profit+cash+escrow}).ok,true);
        if(end||!remaining)break;
    }
    assert.equal(M.review(o,100),'closed');
    counts[o.state]++;counts.fees+=fees;counts.units+=bag;
}
assert.equal(counts.filled+counts.cancelled+counts.expired+counts.spawned+counts.unfunded,counts.total);
console.log('PASS market | isolated order model, no live exchanges | reference hooks: '+native+' | finite supplier: '+finite+' | '+JSON.stringify(counts));
