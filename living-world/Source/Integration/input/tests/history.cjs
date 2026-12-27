'use strict';

/* P2.06-08 and P6.01-08. Only synthetic actors, snapshots and receipts. */
module.exports = function historyCases(h) {
  const {api,assert,pass} = h;
  const H = api.LWHistory, GP = api.LWGP;
  const clone = x => JSON.parse(JSON.stringify(x));
  const owner = 'w1.kit';
  const create = () => H.create(owner);
  const reload = r => H.restore(clone(r),r.owner);
  const event = (seq,kind='purchase',stage='settled',topic='whip',extra={}) =>
    ({id:'e'+seq,seq,tick:seq,kind,stage,topic,verified:true,scope:'public',...extra});
  function add(r,...args) {
    const e = event(...args);
    assert.equal(H.record(r,e),'recorded');
    return e;
  }
  const chat = (r,extra={}) => ({revision:r.high,tick:r.time,topic:'whip',message:'m'+r.high,
    owned:[],equipped:[],goal:'whip',...extra});
  const merchant = (item,qty,available=1000) => GP.create([
    {id:'kit',kind:'bot',pouch:available},
    {id:'vendor',kind:'player',items:qty ? {[item]:qty} : {}}
  ]);
  const purchase = (state,item,price,reserve=0) => GP.apply(state,{
    id:'deal1',type:'trade',actor:'kit',to:'vendor',price,qty:1,item,reserve,rev:state.rev
  });
  const wearable = (id,item,color='blue',extra={}) =>
    ({id,items:{head:item},color,safe:true,allowed:true,compatible:true,...extra});
  const wardrobe = (extra={}) => ({tick:1,revision:0,slots:['head'],required:{},
    owned:['hat','cap','helm'],equipped:{head:'helm'},
    sets:[wearable('A','hat','red'),wearable('B','cap'),wearable('work','helm','gray')],...extra});
  const recordGear = (r,d,s) => {
    const after = {...s,equipped:clone(d.items),revision:s.revision+1,success:true};
    assert.equal(H.confirmGear(r,d,after),true);
    return after;
  };

  {
    const branches = [];
    for (const stock of [0,1]) {
      const r = create(), state = merchant('whip',stock);
      assert.ok(GP.canSpend(state.actors.kit.pouch,800,200));
      add(r,1,'goal','planned');
      add(r,2,'purchase','attempt');
      const tx = purchase(state,'whip',800,200);
      assert.equal(tx.ok,stock === 1);
      assert.equal(tx.reason,stock ? 'committed' : 'stock');
      const outcome = add(r,3,'purchase',tx.ok ? 'settled' : 'failed','whip',
        {id:'deal1',milestone:tx.ok});
      assert.equal(H.record(r,outcome),'duplicate');
      const reconnected = reload(r), own = tx.state.actors.kit;
      const fact = H.propose(reconnected,chat(reconnected,{owned:Object.keys(own.items)}));
      assert.equal(H.latest(reconnected,'whip',{stage:'attempt'}).id,'e2');
      assert.equal(fact.claim,stock ? 'purchased' : 'failed');
      assert.equal(fact.possession,stock ? 'owned' : 'unknown');
      assert.equal(H.stats(r).milestones,stock);
      assert.equal(own.items.whip || 0,stock);
      assert.equal(GP.total(own),1000-800*stock);
      assert.equal(GP.total(tx.state.actors.vendor),800*stock);
      const duplicate = purchase(tx.state,'whip',800,200);
      assert.equal(duplicate.ok,false);
      assert.equal(duplicate.state,tx.state);
      assert.equal(duplicate.reason,stock ? 'duplicate' : 'stock');
      branches.push({stock,attempt:'e2',result:tx.reason,receipt:outcome.id,
        retry:duplicate.reason,claim:fact.claim,possession:fact.possession,items:own.items,
        buyer:GP.total(own),seller:GP.total(tx.state.actors.vendor),acceptedTransactions:tx.state.rev});
    }
    pass('P2.06',{branches});
  }

  {
    let r = create();
    const trace = [];
    function deliver(e,want) {
      const actual = H.record(r,e);
      trace.push({id:e.id,seq:e.seq,stage:e.stage,status:actual});
      assert.equal(actual,want);
    }
    deliver(event(1,'purchase','attempt'),'recorded');
    deliver(event(2,'purchase','settled','whip',{verified:false}),'invalid');
    assert.equal(H.propose(r,chat(r)).claim,'attempt');
    const settled = event(3);
    deliver(settled,'recorded');
    r = reload(r);
    deliver(settled,'duplicate');
    deliver(event(2,'purchase','failed'),'stale');
    assert.equal(H.latest(r,'whip').id,settled.id);
    assert.equal(H.stats(r).recent,2);
    const bound = H.create(owner,'coast');
    const frozen = Object.freeze({...settled,world:'coast',owner});
    assert.equal(H.record(bound,{...frozen,owner:'other'}),'invalid');
    assert.equal(H.record(bound,{...frozen,world:'other'}),'invalid');
    assert.equal(H.record(bound,frozen),'recorded');
    assert.throws(()=>H.restore(bound,owner,'other'));
    assert.equal(H.record(H.restore(bound,owner,'coast'),frozen),'duplicate');
    const clean = reload(r);
    deliver({...settled,stage:'failed'},'conflict');
    assert.ok(reload(r).reconcile);
    assert.equal(H.propose(r,chat(r)),null);
    assert.equal(H.stats(r).recent,2);
    r = reload(clean);
    deliver({...settled,id:'alternate'},'conflict');
    assert.ok(r.reconcile);
    r = reload(clean);
    deliver({...settled,seq:4,tick:4},'conflict');
    assert.ok(r.reconcile);
    assert.equal(r.high,3);
    pass('P2.07',{trace,reconciliations:trace.filter(x=>x.status==='conflict').length,
      confirmedCopies:r.recent.filter(x=>x[0]===settled.id).length});
  }

  {
    const r = create(), evictions = [], checkpoints = [];
    const transcript = 'Private third party text that must never survive';
    const intrusion = event(1,'relationship','settled','outing',{
      scope:'private',subject:'w1.other',peer:'w1.friend',bond:1,expires:600,transcript
    });
    assert.equal(H.record(r,intrusion),'invalid');
    assert.equal(H.record(r,{...intrusion,subject:owner,resident:'w1.other'}),'invalid');
    assert.equal(H.record(r,{...intrusion,subject:owner}),'recorded');
    assert.ok(!JSON.stringify(r).includes(transcript));
    for (let i=2;i<=320;i++) {
      const milestone = i%4===0, list = milestone ? r.milestones : r.recent;
      const old = list.map(a=>a[0]);
      add(r,i,'activity','settled','trip'+i,{milestone});
      const evicted = old.find(id=>!list.some(a=>a[0]===id));
      if (evicted) evictions.push({added:'e'+i,evicted,store:milestone?'milestones':'recent'});
      if (i%40===0) checkpoints.push({i,...H.stats(r)});
      assert.ok(r.recent.length<=32 && r.milestones.length<=12);
    }
    const saved = reload(r), size = H.stats(saved);
    assert.equal(size.bytes,Buffer.byteLength(JSON.stringify(r)));
    assert.equal(size.recent,32);
    assert.equal(size.milestones,12);
    assert.equal(evictions.length,320-44);
    assert.equal(H.latest(saved,'trip4').id,'e4');
    assert.equal(H.latest(saved,'trip8'),null);
    assert.deepEqual(Array.from(saved.milestones,x=>x[1]),[4,280,284,288,292,296,300,304,308,312,316,320]);
    assert.ok(!/third party|w1\.other|w1\.friend|transcript/.test(JSON.stringify(saved)));
    assert.equal(H.record(saved,event(2,'activity','settled','trip2')),'stale');
    assert.throws(()=>H.restore(saved,'w1.other'));
    const bad = clone(saved);
    bad.recent[1][1] = bad.recent[0][1];
    assert.throws(()=>H.restore(bad,owner));
    pass('P2.08',{checkpoints,size,pinned:saved.milestones[0][0],evictions:evictions.length,
      first:evictions.slice(0,4),last:evictions.slice(-4),privateThirdParty:'rejected'});
  }

  {
    const seeds = [];
    let selected = 0, total = 0;
    for (const seed of [19,83,271]) {
      let hits = 0, forced = 0, single = 0, controls = 0;
      const n = seed===19 ? 334 : 333;
      for (let i=0;i<n;i++) {
        if (i%128===0) h.guard();
        const r = H.create('w1.s'+seed+'.r'+i);
        const which = (i*17+seed)%2, item = which ? 'hat' : 'cap';
        const choices = [wearable('A','hat','red'),wearable('B','cap')];
        if ((i+seed)%3===0) choices.reverse();
        const s = wardrobe({sets:choices,tick:100+i});
        if (i%2) assert.ok(H.prefer(r,s,item,false));
        else r.gear.color = which ? 'red' : 'blue';
        const d = H.chooseGear(r,s);
        assert.ok(d && !d.required);
        if (d.items.head===item) hits++;
        if (H.chooseGear(r,{...s,preferences:false}).items.head===item) controls++;
        const forcedSet = H.chooseGear(r,{...s,required:{head:which?'cap':'hat'}});
        assert.ok(forcedSet.required && forcedSet.items.head!==item);
        forced++;
        const one = H.chooseGear(r,{...s,sets:[choices[0]]});
        assert.equal(one.id,choices[0].id);
        single++;
      }
      seeds.push({seed,optional:n,selected:hits,control:controls,forcedExcluded:forced,
        singleOptionExcluded:single});
      assert.ok(hits/n>=0.7);
      assert.ok(hits>controls);
      selected += hits; total += n;
    }
    assert.equal(total,1000);
    pass('P6.01',{seeds,total,selected,reselectionRate:selected/total,
      estimate:require('../tools/runtime.cjs').wilson(selected,total)});
  }

  {
    const audit = [];
    for (const [where,slot,item] of [
      ['combat','body','armor'],['minigame','body','uniform'],
      ['skill','weapon','axe'],['danger','head','helm']
    ]) {
      const r = create(), needed = {[slot]:item};
      r.gear.signature = 'hat';
      const base = wardrobe({slots:['body','weapon','head'],required:needed,
        owned:['cap','hat',item],equipped:{head:'cap'}});
      const valid = wearable('required',item,'gray',{items:needed});
      const rejected = [wearable('cosmetic','hat'),
        {...valid,id:'restricted',allowed:false},{...valid,id:'unsafe',safe:false},
        {...valid,id:'unsupported',compatible:false},
        {...valid,id:'badSlot',items:{...needed,fake:'hat'}},
        {...valid,id:'unowned',items:{...needed,body:'missing'}}];
      for (const candidate of rejected) assert.equal(H.chooseGear(r,{...base,sets:[candidate]}),null);
      const decision = H.chooseGear(r,{...base,sets:[...rejected,valid]});
      assert.ok(decision.required);
      assert.equal(decision.id,'required');
      assert.deepEqual(clone(decision.items),needed);
      audit.push({where,needed,selected:decision.id,rejected:rejected.map(x=>x.id)});
    }
    pass('P6.02',{audit});
  }

  {
    const r = create(), s = wardrobe({slots:['weapon'],owned:['sword','dagger'],
      equipped:{weapon:'dagger'},sets:[wearable('first','sword','gray',{items:{weapon:'sword'}}),
        wearable('other','dagger','gray',{items:{weapon:'dagger'}})]});
    add(r,1,'earn','settled','sword',{milestone:true});
    assert.equal(H.retain(r,s,'sword'),false);
    assert.ok(H.prefer(r,s,'sword',true));
    assert.ok(H.retain(r,s,'sword'));
    assert.equal(H.chooseGear(r,s).id,'first');
    const outcomes = [];
    for (const kind of ['sale','loss']) {
      const copy = reload(r), after = {...s,tick:2,owned:['dagger']};
      add(copy,2,kind,'settled','sword');
      assert.equal(H.retain(copy,after,'sword'),false);
      assert.equal(H.chooseGear(copy,after),null);
      const now = H.propose(copy,chat(copy,{topic:'sword',owned:after.owned,goal:null}));
      assert.equal(now.claim,kind==='sale'?'sold':'lost');
      assert.equal(now.possession,'former');
      const origin = H.latest(copy,'sword',{kind:'earn'});
      assert.equal(origin.id,'e1');
      outcomes.push({origin:origin.id,event:now.id,kind,claim:now.claim,possession:now.possession,
        before:s.owned,after:after.owned,equip:null});
    }
    pass('P6.03',{outcomes});
  }

  {
    const base = {tick:1,revision:0,available:1000,reserve:250,item:'coat',owned:[],
      allowed:true,safe:true,compatible:true};
    const offers = [];
    for (const [cost,eligible] of [[749,true],[750,true],[751,false],[1001,false],[-1,false],[0.5,false]]) {
      const request = H.offer(create(),{...base,cost});
      assert.equal(Boolean(request),eligible);
      offers.push({cost,forwarded:!!request});
    }
    assert.equal(H.offer(create(),{...base,cost:1,allowed:false}),null);
    const outcomes = [];
    for (const stock of [0,1]) {
      const r = create(), plan = H.offer(r,{...base,cost:750});
      assert.ok(plan);
      assert.equal(r.gear.signature,null);
      const tx = purchase(merchant('coat',stock),plan.item,plan.price,plan.reserve);
      assert.equal(tx.ok,!!stock);
      const owned = Object.keys(tx.state.actors.kit.items);
      add(r,1,'purchase',tx.ok?'settled':'failed',plan.item,{id:'deal1'});
      assert.equal(H.prefer(r,{owned},plan.item,false),tx.ok);
      assert.equal(r.gear.signature,tx.ok?'coat':null);
      assert.equal(tx.state.actors.kit.pouch,tx.ok?250:1000);
      outcomes.push({result:tx.reason,receipt:H.latest(r,'coat').id,owned,signature:r.gear.signature,
        remaining:tx.state.actors.kit.pouch});
    }
    pass('P6.04',{available:base.available,reserve:base.reserve,offers,outcomes});
  }

  {
    let r = create(), s = wardrobe();
    assert.ok(H.prefer(r,s,'hat',false));
    const changes = [];
    for (let tick=1;tick<=72;tick++) {
      const work = tick%2===0;
      s = {...s,tick,required:work ? {head:'helm'} : {}};
      const d = H.chooseGear(r,s);
      if (d) {
        assert.equal(d.required,work);
        assert.equal(d.items.head,work?'helm':'hat');
        changes.push({tick,id:d.id});
        s = recordGear(r,d,s);
      }
      if (work) assert.equal(s.equipped.head,'helm');
      assert.equal(H.chooseGear(r,s),null);
      if (tick===2) r=reload(r);
    }
    const optional = changes.filter(x=>x.id==='A');
    assert.equal(optional.length,6);
    assert.equal(changes.length,12);
    optional.forEach((x,i)=>{
      if (i) assert.ok(x.tick-optional[i-1].tick>=12);
      assert.equal(changes[2*i+1].tick,x.tick+1);
    });
    s = {...s,tick:73,required:{}};
    const pending = H.chooseGear(r,s);
    assert.equal(pending.id,'A');
    r = reload(r);
    assert.equal(r.gear.last,61);
    assert.equal(H.chooseGear(r,{...s,owned:['cap','helm']}),null);
    assert.equal(H.chooseGear(r,{...s,slots:['body']}),null);
    const after = {...s,equipped:{head:'hat'},revision:s.revision+1,success:true};
    assert.equal(H.confirmGear(r,pending,{...after,owned:['cap','helm']}),false);
    assert.equal(H.confirmGear(r,pending,{...after,slots:['body']}),false);
    assert.equal(H.confirmGear(r,pending,{...after,tick:pending.expires}),false);
    assert.equal(H.confirmGear(r,pending,{...after,success:false}),false);
    assert.equal(r.gear.last,61);
    const restored = recordGear(r,H.chooseGear(r,s),s);
    assert.equal(H.chooseGear(r,restored),null);
    pass('P6.05',{ticks:72,changes,optional:optional.length,interrupted:pending.id,
      invalidSnapshotsRejected:4,restored:restored.equipped});
  }

  {
    let r = create();
    const mapping = [];
    function check(s,claim,possession,intent,id) {
      const fact = H.propose(r,s);
      assert.ok(fact && H.revalidate(r,fact,s));
      assert.equal(fact.id,id);
      assert.equal(fact.claim,claim);
      assert.equal(fact.possession,possession);
      assert.equal(fact.intent,intent);
      assert.deepEqual(clone(fact),clone(H.propose(reload(r),s)));
      mapping.push({id:fact.id,topic:fact.topic,claim:fact.claim,possession:fact.possession,
        intent:fact.intent,revision:fact.revision});
    }
    add(r,1,'goal','planned');
    check(chat(r),'planned','unknown','current','e1');
    add(r,2,'purchase','failed');
    check(chat(r),'failed','unknown','current','e2');
    add(r,3,'purchase','settled','whip',{milestone:true});
    const carried = chat(r,{owned:['whip'],goal:null});
    check(carried,'purchased','owned','unknown','e3');
    check({...carried,equipped:['whip']},'purchased','equipped','unknown','e3');
    assert.equal(H.propose(r,{...carried,owned:[],equipped:['whip']}),null);
    add(r,4,'sale','settled');
    r=reload(r);
    check(chat(r,{goal:null}),'sold','former','unknown','e4');
    add(r,5,'goal','changed','bow');
    check(chat(r,{topic:'bow',goal:'bow'}),'changed','unknown','current','e5');
    check(chat(r,{kind:'goal',goal:'bow'}),'planned','unknown','former','e1');
    check(chat(r,{kind:'purchase',goal:'bow'}),'purchased','former','unknown','e3');
    assert.equal(H.propose(r,chat(r,{topic:null})),null);
    pass('P6.06',{mapping,unknownSubject:'no claim'});
  }

  {
    const r = create();
    const contact = {owner,peer:'w1.friend',rev:8};
    const consent = {scope:'private',peer:contact.peer,bond:contact.rev,expires:12};
    add(r,1,'relationship','settled','outing',{...consent,milestone:true});
    add(r,2,'invite','cancelled','outing',consent);
    const direct = chat(r,{viewer:'w1.friend',channel:'direct',bond:8,topic:'outing',allowed:true});
    const draft = H.propose(r,direct);
    assert.ok(draft && H.revalidate(r,draft,direct));
    const audiences = [];
    for (const [audience,edit] of [
      ['friend',{}],['stranger',{viewer:'w1.other'}],['clan',{channel:'clan'}],
      ['public',{channel:'public'}],['revoked',{allowed:false}],['blocked',{blocked:true}],
      ['new relationship',{bond:9}],['expired',{tick:12}],['unknown consent',{allowed:undefined}]
    ]) {
      const s = {...direct,...edit};
      const facts = ['relationship','invite'].map(kind=>H.propose(r,{...s,kind})).filter(Boolean);
      assert.equal(facts.length,audience==='friend'?2:0);
      assert.equal(H.revalidate(r,draft,s),audience==='friend');
      audiences.push({audience,ids:facts.map(f=>f.id)});
    }
    assert.equal(H.latest(r,'outing'),null);
    const retirement = api.LWGroups.rate(contact,{...contact,seq:1,verified:true,kind:'retire'});
    assert.ok(retirement.changes.retired);
    assert.equal(retirement.expectedRev,contact.rev);
    assert.equal(H.revalidate(r,draft,{...direct,allowed:!retirement.changes.retired}),false);
    assert.equal(H.forget(r,retirement.peer),2);
    const restored = reload(r);
    assert.equal(H.propose(restored,direct),null);
    assert.equal(H.revalidate(restored,draft,direct),false);
    assert.ok(!JSON.stringify(restored).includes('w1.friend'));
    assert.equal(H.record(restored,event(2,'invite','cancelled','outing',consent)),'stale');
    pass('P6.07',{audiences,afterForgetting:H.stats(restored),lateReplay:'stale'});
  }

  {
    const M = api.LWMind, resident = M.create('coast',owner,19), r = resident.history;
    const bound = {world:resident.world,owner};
    const idea = target => ({id:target,type:'equipment',target,amount:1,done:0});
    assert.ok(M.assign(resident,idea('whip')));
    const shifts = [];
    function mood(seq,kind) {
      const e = event(seq,kind,'settled','outing',bound);
      const hint = M.feel(resident,e);
      assert.equal(hint.owner,'v1.5');
      assert.equal(hint.resident,owner);
      assert.equal(M.feel(resident,e),null);
      shifts.push(hint);
      return hint;
    }
    // v1.5 owns timing, voice and the one delivery slot in this fixture.
    const delivered = new Set(), trace = [];
    function voice(draft,now,expected) {
      const status = !draft?'silent' : !H.revalidate(r,draft,now)?'withdrawn' :
        delivered.has(draft.message)?'duplicate':'delivered';
      assert.equal(status,expected);
      if (status==='delivered') {
        assert.equal(draft.owner,'v1.5');
        delivered.add(draft.message);
      }
      trace.push({message:now.message,revision:now.revision,fact:draft && draft.id,status});
    }
    add(r,1,'goal','planned','whip',bound);
    let s = chat(r,{viewer:'p1',mood:mood(1,'success'),goal:resident.goals[0].target});
    const original = H.propose(r,s);
    assert.ok(H.revalidate(r,original,{...s,tick:2}));
    voice(original,{...s,tick:original.expires},'withdrawn');
    s = {...s,mood:mood(2,'failure'),revision:2,tick:2};
    assert.ok(shifts[0].tone>0 && shifts[1].tone<0);
    voice(original,s,'withdrawn');
    const delayed = H.propose(r,s);
    assert.ok(M.receipt(resident,event(3,'goal','changed','whip',
      {...bound,action:'abandon',goal:'whip',reason:'superseded'})));
    assert.ok(M.assign(resident,idea('rod')));
    add(r,3,'goal','changed','rod',bound);
    s = {...s,revision:3,tick:3,goal:resident.goals[0].target};
    voice(delayed,s,'withdrawn');
    voice(delayed,{...s,revision:2},'withdrawn');
    s = {...s,topic:'rod',message:'m2',viewer:'p2'};
    voice(delayed,s,'withdrawn');
    const ready = H.propose(r,s);
    voice(ready,{...s,viewer:'p3'},'withdrawn');
    voice(ready,{...s,message:'m3'},'withdrawn');
    voice({...ready,claim:'purchased'},s,'withdrawn');
    voice(ready,s,'delivered');
    voice(ready,s,'duplicate');
    s = {...s,message:'m4',quiet:true};
    voice(H.propose(r,s),s,'silent');
    assert.deepEqual([...delivered],['m2']);
    pass('P6.08',{trace,shifts,delivered:[...delivered],owner:'synthetic v1.5 boundary'});
  }
};
