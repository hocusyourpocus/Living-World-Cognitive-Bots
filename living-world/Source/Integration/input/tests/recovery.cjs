'use strict';

/* P7.04. The mock save owner publishes a complete, checked resident image.
 * A checksum detects accidental damage. It is not an authentication mechanism.
 * The mock registry is outside the resident record, as are session commitments.
 */
const {evt, option, snap} = require('../tools/scenes.cjs');
module.exports = function recovery(h) {
  const {api,assert:A,pass,guard,files,digest,plan} = h;
  const M=api.LWMind, H=api.LWHistory;
  const cycles=10000, limit=plan.limits.maxSerializedBytes, seeds=plan.seeds;
  const active=new Set(), reports=[], allSizes=[];
  const identity=(world,id)=>JSON.stringify([world,id]);
  const frame=payload=>digest(payload)+'\n'+payload;
  const pack=r=>frame(JSON.stringify(r));
  function unpack(wire,world,id) {
    if (!active.has(identity(world,id))) throw Error('inactive identity');
    if (typeof wire!=='string' || wire[64]!=='\n' || Buffer.byteLength(wire)>limit)
      throw Error('frame size or format');
    const payload=wire.slice(65);
    if (digest(payload)!==wire.slice(0,64)) throw Error('checksum');
    const decoded=JSON.parse(payload);
    // A repeated property would otherwise be silently collapsed by JSON.parse.
    if (JSON.stringify(decoded)!==payload) throw Error('noncanonical fields');
    return M.restore(decoded,world,id);
  }
  function percentiles(values) {
    values.sort((a,b)=>a-b);
    const q=p=>values[Math.ceil(values.length*p)-1];
    return {min:values[0],p50:q(.50),p95:q(.95),p99:q(.99),max:q(1)};
  }
  function saturated(seed) {
    const r=M.create('coast','regular'+seed,seed);
    for (let i=1;i<=13;i++) {
      const goal={id:'finished'+i,type:'skill',target:'cooking',amount:100,done:95};
      A(M.assign(r,goal));
      A(M.receipt(r,evt(r,i,{action:'progress',goal:goal.id,target:goal.target,total:100})));
    }
    for (const [i,target] of ['whip','cooking','team-trip','costume'].entries()) {
      A(M.assign(r,{id:'ambition'+i,type:['wealth','skill','social','collection'][i],
        target,amount:i===0?api.LWGP.CAP:1000,done:10+i}));
    }
    for (let i=1;i<=48;i++) {
      const key='coastal-method-'+i;
      A(M.observe(r,evt(r,i,{id:'learn'+i,source:'self',key,
        field:M.fields[i%M.fields.length],value:M.draw(seed,i,13)*2-1})));
      A(M.rehearse(r,evt(r,i,{id:'habit'+i,key,field:['bank','spot','route','company'][i%4],ok:i%3!==0})));
    }
    const owned=Array.from({length:12},(_,i)=>'prize-'+(i+1));
    for (const [i,topic] of owned.entries()) {
      const earn=evt(r,i+1,{id:'reward'+(i+1),kind:'earn',stage:'settled',topic,scope:'public',milestone:true});
      A.equal(H.record(r.history,earn),'recorded');
      if (i<8) A(H.prefer(r.history,{owned},topic,i!==0));
    }
    r.history.gear.color='green';
    for (let i=13;i<=52;i++) {
      const tick=Math.max(r.now,i);
      M.advance(r,tick);
      A.equal(H.record(r.history,evt(r,i,{kind:'activity',topic:'coastal-trip-'+i,
        stage:'settled',scope:'public'})),'recorded');
    }
    const counts={...H.stats(r.history),learned:r.knowledge.length,habits:r.habits.length,
      goals:r.goals.length,finished:r.finished.length,mood:r.mood.length,preferences:r.weights.length};
    A.deepEqual([counts.recent,counts.milestones,counts.items,counts.learned,counts.habits,
      counts.goals,counts.finished,counts.mood,counts.preferences],[32,12,8,32,16,4,12,10,12]);
    return {r,counts};
  }

  for (const [index,seed] of seeds.entries()) {
    guard();
    const init=saturated(seed);
    let resident=init.r;
    const {world,id}=resident, old=id+'-retired', foreign=id+'-other', elsewhere='inland';
    const retiredWire=pack(M.create(world,old,seed));
    for (const [w,k] of [[world,id],[world,old],[world,foreign],[elsewhere,id]]) active.add(identity(w,k));
    A.equal(unpack(retiredWire,world,old).id,old);
    active.delete(identity(world,old));
    const n=Math.floor(cycles/seeds.length)+(index<cycles%seeds.length?1:0);
    const path='resident-'+seed+'.json', sizes=[], rejected={};
    const initial=pack(resident);
    // A JSON string preserves the exact wire bytes through files.read.
    files.write(path,JSON.stringify(initial));
    A.equal(files.read(path),initial);
    resident=unpack(files.read(path),world,id);
    let chain=digest(initial), duplicates=0, deniedProgress=0, expired=0;
    let diskMax=Buffer.byteLength(JSON.stringify(initial));
    for (let i=0;i<n;i++) {
      if (i%64===0) guard();
      const seq=resident.history.high+1, tick=resident.now+1;
      const milestone=i%11===0;
      const event=evt(resident,seq,{tick,kind:'activity',stage:milestone||i%3?'settled':'failed',
        topic:'outing-'+(seq%67),milestone,scope:'public',
        ...(i%5===0?{scope:'private',peer:'companion-'+(seq%13),bond:7,expires:tick+100}:{} )});
      A.equal(H.record(resident.history,event),'recorded');
      const progress=evt(resident,seq,{tick,id:'goal'+seq,action:'progress',goal:'ambition0',
        target:'whip',total:resident.goals[0].done+1});
      A(M.receipt(resident,progress));
      A(M.feel(resident,evt(resident,seq,{tick,id:'mood'+seq,kind:i%3?'success':'failure'})));
      const snapshot=snap(resident,[option('outing',3,{group:true,slot:true,consent:true})],
        {tick,revision:seq,sessionEnd:tick+500});
      const action=M.rank(resident,snapshot,{trace:false});
      const ticket=M.outing(resident,action,snapshot);
      A(ticket);
      const wire=pack(resident), payload=wire.slice(65);
      const bytes=Buffer.byteLength(wire);
      A(bytes<=limit);
      sizes.push(bytes); allSizes.push(bytes);
      const diskBytes=Buffer.byteLength(JSON.stringify(wire));
      diskMax=Math.max(diskMax,diskBytes);
      A(diskBytes<=limit);

      // Exercise one independently invalid staging image per cycle. Re-seal
      // schema and duplicate-field mutations so they reach the correct check.
      const reject=(name,fn,pattern)=>{
        A.throws(fn,pattern);
        rejected[name]=(rejected[name]||0)+1;
      };
      switch (i%10) {
        case 0:
          reject('partial',()=>unpack(wire.slice(0,66+(seq*127)%(wire.length-66)),world,id),/checksum/);
          if (i===0) A.equal(files.read(path),initial);
          break;
        case 1:
          reject('corruptByte',()=>unpack(wire.replace('"schema":1','"schema":2'),world,id),/checksum/);
          break;
        case 2:
          reject('duplicateField',()=>unpack(frame('{"schema":1,'+payload.slice(1)),world,id),/noncanonical/);
          break;
        case 3:
          reject('unknownSchema',()=>unpack(frame(payload.replace('"schema":1','"schema":99')),world,id),/schema/);
          break;
        case 4:
          reject('unknownHistory',()=>unpack(frame(payload.replace('"v":1','"v":99')),world,id),/history/);
          break;
        case 5:
          reject('wrongResident',()=>unpack(wire,world,foreign),/identity/);
          break;
        case 6:
          reject('wrongWorld',()=>unpack(wire,elsewhere,id),/identity/);
          break;
        case 7:
          reject('retired',()=>unpack(retiredWire,world,old),/inactive identity/);
          break;
        case 8:
          reject('pendingTicket',()=>unpack(pack({...resident,ticket}),world,id),/invalid resident/);
          break;
        case 9: {
          const d=JSON.parse(payload);
          d.history.recent[1]=d.history.recent[0];
          reject('duplicateHistory',()=>unpack(pack(d),world,id),/history/);
          break;
        }
      }
      resident=unpack(wire,world,id);
      A.equal(H.record(resident.history,event),'duplicate'); duplicates++;
      A.equal(M.receipt(resident,progress),false); deniedProgress++;
      A.equal(resident.history.recent.length,32);
      A.equal(resident.history.milestones.length,12);
      A.equal(resident.history.milestones[0][0],'reward1');
      A.equal(resident.history.high,seq);
      A.equal(resident.goals[0].done,11+i);
      A.equal(resident.ticket,undefined);
      const fresh={...snapshot,revision:seq+1};
      A.equal(M.check(resident,action,fresh,true),false);
      A.equal(M.check(resident,action,{...snapshot,tick:action.expires},true),false);
      A.equal(M.resume(resident,null,'completed',fresh),null);
      A.equal(M.resume(resident,ticket,'completed',
        {...fresh,tick:ticket.until,sessionEnd:ticket.until+500}),null);
      expired++;
      // Re-encoding after all attempted replays must be byte-identical.
      A.equal(pack(resident),wire);
      chain=digest(chain+wire.slice(0,64));
    }
    const final=pack(resident);
    A.equal(files.read(path),initial);
    files.write(path,JSON.stringify(final));
    const disk=files.read(path);
    A.equal(disk,final);
    A.equal(pack(unpack(disk,world,id)),final);
    A.equal(Object.values(rejected).reduce((a,b)=>a+b,0),n);
    reports.push({seed,cycles:n,saturated:init.counts,bytes:percentiles(sizes),
      maxDiskEnvelopeBytes:diskMax,rejected,duplicates,deniedProgress,expired,
      atomicReplacements:1,checkpoint:path,initial:digest(initial),final:digest(final),chain});
    active.delete(identity(world,id));
    A.throws(()=>unpack(disk,world,id),/inactive identity/);
  }
  A.equal(allSizes.length,cycles);
  pass('P7.04',{cycles,limit,bytes:percentiles(allSizes),seeds:reports,
    method:'Canonical JSON with SHA-256 of the payload. Every cycle reopens a saturated resident, rejects one invalid candidate and verifies the exact bytes after duplicate receipts. Each seed also checks an atomic replacement on disk.'});
};
