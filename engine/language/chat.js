/* Living World v1.5. Pure virtual-time dialogue. No timers, I/O or native actions.
 * Provide a complete local audience per room at each step. Persist only profiles.
 * Event order within a step is authoritative. All invalidations precede delivery. */
var LWChat=(function(){
 'use strict';
 function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
 function hash(a){var h=32771;for(var i=0;i<a.length;i++)h=((h*31)+a.charCodeAt(i))>>>0;return h}
 function id(x){return typeof x==='string'&&/^[a-zA-Z0-9_.:@-]{1,72}$/.test(x)}
 function num(n){return typeof n==='number'&&isFinite(n)&&n>=0}
 function copy(o){var z={},k;for(k in o)if(own(o,k)&&k!=='__proto__'&&k!=='constructor')z[k]=o[k];return z}
 function channel(c){return c==='private'||c==='public'||c==='clan'}
 function key(e){return [e.channel,e.channel==='clan'?e.clan:'',e.sender,e.thread,e.to||''].join('|')}
 function same(e,d){return d.key===key(e)||e.target&&d.eid===e.target&&d.route.sender===e.sender&&d.route.channel===e.channel}
 function visible(r,e){
  if(!r||r.online===false||r.muted||r.ignored||r.optOut||r.authorized===false)return false;
  if(e.to&&e.to!==r.id||r.id===e.sender)return false;
  if(r.blockedPeers&&r.blockedPeers.indexOf(e.sender)!==-1)return false;
  if(e.channel==='private')return !!(e.to&&r.allowPrivate!==false);
  if(e.channel==='clan')return !!(e.clan&&r.clan===e.clan&&r.allowClan!==false);
  return r.inRange!==false&&r.allowPublic!==false
 }
 function snapshot(r,route,now){
  var z=copy(r.facts||{}),extra=r.perPeer&&own(r.perPeer,route.sender)&&r.perPeer[route.sender];
  if(extra){var a=copy(extra);for(var k in a)if(own(a,k))z[k]=a[k]}
  if(!num(z.quoteExpires))z.quoteExpires=z.quoteExpiry;
  delete z.quoteExpiry;
  z.quoteValid=z.quoteValid===true&&num(z.quoteExpires)&&z.quoteExpires>now;
  if(!z.quoteValid){delete z.price}
  if(num(z.inviteExpires)&&z.inviteExpires<=now)z.inviteStatus='expired';
  // Never accept raw private data or a rumour as observed knowledge.
  if(z.expired||z.verified===false||num(z.expires)&&z.expires<=now)return {};
  delete z.now;return z
 }
 // Scope rechecks to information that could change the answer. For example,
 // expiring a price invalidates an offer but cannot erase a level response.
 function proof(f,intent,secondary){
  var x=copy(f),quotes=intent==='buy'||intent==='price'||intent==='sell'||secondary;
  if(!quotes){
   delete x.quoteValid;delete x.quoteTopic;delete x.quotePrep;delete x.price;delete x.quoteExpires;
  }
  if(['invite','accept','decline'].indexOf(intent)===-1){
   delete x.inviteStatus;delete x.inviteExpires;delete x.after;
  }
  return JSON.stringify(x);
 }
 function create(cfg){
  cfg=cfg||{};
  var seed=(cfg.seed||0)>>>0,limit=Math.min(512,Math.max(1,cfg.maxQueue|0||64)),queue=[],now=0,threads={},recent={},seen={},ids=[],frames=[],times={},last=-1;
  var counters={drafts:0,delivered:0,dropped:0,peak:0,events:0,causes:{}};
  // A closed conversation must not forget which revision closed it.
  // Keep the latest 2,048 sequenced events independently of transcript expiry.
  var revisions={},ordered=[];
  function clear(){queue=[];threads={};recent={};times={};frames=[]}
  function step(batch){
   if(!batch||batch.version!==undefined&&batch.version!==1||!num(batch.now)||!Array.isArray(batch.residents)||!Array.isArray(batch.events))throw Error('LWChat requires snapshot schema 1 and virtual time');
   var by={},trace=[],delivered=[],list=batch.residents;
   list.forEach(function(r){
    if(!id(r.id)||own(by,'$'+r.id)||!r.profile||String(r.profile.id)!==r.id)throw Error('Invalid or repeated resident identity');
    by['$'+r.id]=r
   });
   batch.events.forEach(function(e){
    if(!e||!id(e.id)||!id(e.sender)||!id(e.thread)||!channel(e.channel)||e.channel==='clan'&&!id(e.clan)||e.to!==undefined&&e.to!==null&&!id(e.to))throw Error('Invalid event envelope')
   });
   now=batch.now;
   function count(reason){var c=counters.causes;c[reason]=(c[reason]||0)+1}
   function discard(i,reason){
    var d=queue.splice(i,1)[0];counters.dropped++;count(reason);
    trace.push({id:d.eid,speaker:d.speaker,state:'dropped',reason:reason});
   }
   function cancel(test,why){for(var j=queue.length-1;j>=0;j--)if(test(queue[j]))discard(j,why)}
   if(now<last||batch.reset){cancel(function(){return true},'clock-reset');clear()}
   last=now;
   function trim(o,max){
    var ks=Object.keys(o);
    if(ks.length>max)for(var k=0;k<ks.length-max;k++)delete o[ks[k]]
   }
   function enqueue(d){
    if(queue.length>=limit){
     var i=-1,low=d.priority;
     for(var k=0;k<queue.length;k++)if(queue[k].priority<low){low=queue[k].priority;i=k}
     if(i===-1){count('capacity');trace.push({id:d.eid,state:'silent',reason:'capacity'});return false}
     discard(i,'preempted')
    }
    queue.push(d);counters.drafts++;counters.peak=Math.max(counters.peak,queue.length);
    trace.push({id:d.eid,speaker:d.speaker,state:'queued',due:d.due,intent:d.intent,topic:d.topic,frame:d.frame,meaning:d.meaning,support:d.support,expires:d.expires});
    return true
   }
   function handle(e){
    var name='$'+e.id;
    function silent(why){count(why);trace.push({id:e.id,state:'silent',reason:why})}
    if(own(seen,name))return silent('duplicate-event');
    ids.push(name);seen[name]=1;if(ids.length>2048)delete seen[ids.shift()];
    counters.events++;
    var tkey=key(e),ctx=threads[tkey],kind=e.type||'chat';
    if(ctx&&now-ctx.time>120){delete threads[tkey];ctx=null}
    if(e.seq!==undefined){
     if(!num(e.seq)||Math.floor(e.seq)!==e.seq||e.seq>9007199254740991||
        own(revisions,tkey)&&e.seq<=revisions[tkey])return silent('late-sequence');
     if(e.authorized!==false){
      revisions[tkey]=e.seq;ordered.push({k:tkey,s:e.seq});
      if(ordered.length>2048){
       var oldest=ordered.shift();
       if(revisions[oldest.k]===oldest.s)delete revisions[oldest.k];
      }
     }
    }
    var urgent=kind==='logout'||kind==='mute'||kind==='move'||kind==='channel-change';
    if(urgent){
     cancel(function(d){return d.route.sender===e.sender||d.speaker===e.sender||e.to&&d.speaker===e.to&&d.route.sender===e.sender},kind);
     Object.keys(threads).forEach(function(k){if(threads[k].sender===e.sender||threads[k].speaker===e.sender)delete threads[k]});
     return silent(kind)
    }
    var active=e.to?by['$'+e.to]:null;
    if(kind==='answered'||kind==='cancel'||kind==='invalidate'){
     cancel(function(d){return same(e,d)||kind==='answered'&&e.target===d.eid&&d.route.thread===e.thread&&d.route.channel===e.channel&&d.route.clan===e.clan&&!d.route.to},kind);
     delete threads[tkey];return silent(kind)
    }
    if(kind!=='chat'&&kind!=='initiate')return silent('unsupported');
    var unsolicited=kind==='initiate',direct=!!e.to&&!unsolicited;
    var route={channel:e.channel,sender:e.sender,thread:e.thread,to:e.to||null,clan:e.clan||null};
    var text=typeof e.text==='string'?e.text.trim():'';
    if(text.length>240||!text&&!unsolicited)return silent('invalid-text');
    if(e.channel==='private'&&!e.to||e.authorized===false||e.to&&!visible(active,e)){
     cancel(function(d){return same(e,d)},'permission');delete threads[tkey];return silent('permission')
    }
    if(e.fromBot&&(!num(e.depth)||e.depth>=4))return silent('turn-cap');
    if(unsolicited&&(!active||route.channel!=='public'))return silent('not-local');
    var context=ctx?ctx.parsed:{},probe=active? snapshot(active,route,now):{};
    var p=unsolicited?{intent:e.trigger==='level'?'announce':'unknown',topic:probe.skill||''}:LWParse.parse(text,context,probe);
    trace.push({id:e.id,state:'parsed',intent:p.intent,topic:p.topic||'',qty:p.qty||0,prep:p.prep||'',subject:p.subject||''});
    cancel(function(d){return same(e,d)},p.intent==='cancel'?'cancelled':'revised');
    if(p.intent==='cancel'||p.intent==='reject'||p.negated||e.expires!==undefined&&(!num(e.expires)||now>=e.expires)){
     delete threads[tkey];return silent('closed')
    }
    var thread={time:now,parsed:p,sender:e.sender,speaker:e.to||ctx&&ctx.speaker||''};
    threads[tkey]=thread;trim(threads,256);
    var pool=active?[active]:list,rank=[],j;
    for(j=0;j<pool.length;j++){
     var r=pool[j];if(!visible(r,e))continue;
     var f=snapshot(r,route,now),raw=f.inventory&&f.inventory.raw||0,cooked=f.inventory&&f.inventory.cooked||0;
     if(!direct&&(r.combat||r.busy||r.noInitiation))continue;
     if(p.intent==='buy'&&p.topic==='lobster'&&!direct&&!(raw+cooked>0))continue;
     if(!direct&&p.intent==='buy'&&p.topic&&p.topic!=='lobster'){
      var stockKey=(p.prep?p.prep+' ':'')+p.topic;
      if(!f.stock||!own(f.stock,stockKey)||!num(f.stock[stockKey])||!f.stock[stockKey])continue
     }
     var score=hash([seed,e.id,r.id,'pick'].join('/'))%1000;
     if(thread.speaker===r.id)score+=2500;
     if(f.friend===true)score+=2000;
     if(p.intent==='price'&&p.topic&&f.quoteValid&&p.topic===f.quoteTopic&&(!p.prep||!f.quotePrep||p.prep===f.quotePrep))score+=6000;
     if(p.intent==='location'&&p.topic&&f.area===p.topic)score+=6000;
     if(p.intent==='directions'&&p.topic&&f.landmarks&&own(f.landmarks,p.topic))score+=6000;
     if(p.intent==='buy'&&p.prep&&f.inventory&&f.inventory[p.prep]>0)score+=3000;
     if(!direct&&times['$'+r.id]>now&&(unsolicited||thread.speaker!==r.id))continue;
     rank.push({r:r,f:f,score:score})
    }
    rank.sort(function(x,y){return y.score-x.score||(x.r.id<y.r.id?-1:1)});
    var selected=0;
    for(j=0;j<rank.length&&selected<(cfg.restraint===false&&!direct?3:1);j++){
     var actor=rank[j].r,facts=rank[j].f,sid=actor.id,k='$'+sid;
     var parsed=active?p:LWParse.parse(text,context,facts);
     var role={now:now,friend:facts.friend===true,muted:false,channel:e.channel,peer:e.sender,clan:e.clan,learning:cfg.learning!==false};
     var style=LWVoice.style(actor.profile,role);
     if(cfg.personal===false)style={brief:.5,slang:.25,warm:.5,caps:.5,talk:.5,humor:0,speed:6,learned:{}};
     if(cfg.learning===false)style.learned={};
     var roll=hash(seed+'|'+sid+'|'+e.id+'|init')%10000/10000;
     var msgSeed=hash(seed+'|'+sid+'|'+e.id+'|say');
     var width=Math.max(1,Math.min(200,(batch.limits&&batch.limits[e.channel]||cfg.lineLimit||80)|0));
     var prefs={seed:msgSeed,limit:width,channel:e.channel,friend:role.friend,ranking:cfg.ranking!==false,
      repeat:!!e.repeat,direct:direct,history:recent[k]||[],maxLines:cfg.lines===2?2:1};
     var out,ad=unsolicited&&e.trigger==='ad';
     if(unsolicited){
      if(e.trigger!=='level'&&!ad||!ad&&!facts.levelUp||ad&&['bank','exchange'].indexOf(facts.area)===-1)continue;
      if(roll>Math.max(.08,style.talk||0)*(batch.crowded ? .35 : 1))continue;
     }
     if(ad&&facts.quoteValid&&facts.quoteTopic==='lobster'&&facts.quotePrep==='raw'&&facts.inventory&&num(facts.inventory.raw)&&facts.inventory.raw>0&&num(facts.price)&&facts.price>0&&facts.price<=2147483647&&Math.floor(facts.price)===facts.price){
      var msg='selling raw lobs '+facts.price+' ea';
      out={text:msg,lines:[msg],frame:'offer',meaning:'offer-lobster',support:['quote','inventory']}
     }else if(ad)continue;
     else out=(cfg.control?LWControl:LWSpeech).render(parsed,facts,style,prefs);
     if(!out||!out.text)continue;
     var lines=out.lines&&out.lines.length?out.lines.slice(0,2):[out.text];
     if(parsed.secondary==='buy'&&direct&&cfg.lines===2&&lines.length===1){
      var more=(cfg.control?LWControl:LWSpeech).render({intent:'buy',topic:'lobster',qty:parsed.qty||0,prep:parsed.prep||''},facts,style,prefs);
      if(more.text)lines.push(more.lines[0])
     }
     if(lines.some(function(l){return typeof l!=='string'||!l||l.length>width||/[\r\n<>]/.test(l)}))continue;
     var delay=LWVoice.delay(style,lines[0]),end=Math.min(now+25,e.expires===undefined?now+25:e.expires);
     var draft={key:tkey,route:route,eid:e.id,speaker:sid,epoch:actor.epoch||0,depth:(e.depth||0)+1,
      intent:parsed.intent,topic:parsed.topic,frame:out.frame,meaning:out.meaning,support:out.support||[],lines:lines,
      secondary:ad||parsed.secondary==='buy',source:proof(facts,parsed.intent,ad||parsed.secondary==='buy'),
      due:now+delay,expires:end,priority:unsolicited||e.fromBot?0:direct?3:1,part:0};
     if(enqueue(draft)){
      selected++;thread.speaker=sid;thread.parsed=parsed;
      if(!direct)times[k]=now+(unsolicited?60:5);
     }
    }
    if(!selected)silent('no-eligible-reply')
   }
   batch.events.forEach(handle);
   trim(times,512);
   // All events for this timestamp have now been applied, including cancels.
   for(var n=0;n<queue.length;){
    var d=queue[n],a=by['$'+d.speaker],rt=d.route;
    if(!visible(a,rt)||(a.epoch||0)!==d.epoch){discard(n,'audience');continue}
    if(now>=d.expires){discard(n,'expired');continue}
    var latest=snapshot(a,rt,now);
    if(latest.blocked||latest.muted||proof(latest,d.intent,d.secondary)!==d.source){discard(n,'world-changed');continue}
    if(now<d.due||a.combat||a.busy){n++;continue}
    var line=d.lines[d.part],cap=batch.limits&&batch.limits[rt.channel];
    if(cap!==undefined&&line.length>cap){discard(n,'length');continue}
    var lineId=d.eid+'/'+d.speaker+'/'+d.part;
    delivered.push({id:lineId,eventId:d.eid,speaker:d.speaker,recipient:rt.sender,thread:rt.thread,
     channel:rt.channel,clan:rt.clan,text:line,at:now,part:d.part,depth:d.depth,meaning:d.meaning,frame:d.frame,support:d.support});
    counters.delivered++;trace.push({id:d.eid,state:'delivered',speaker:d.speaker,at:now,part:d.part});
    if(d.part===0){
     var recentKey='$'+d.speaker,history=recent[recentKey]||(recent[recentKey]=[]);
     history.push({frame:d.frame,meaning:d.meaning});if(history.length>10)history.shift();
     trim(recent,512);
    }
    d.part++;
    if(d.part<d.lines.length){d.due=now+LWVoice.delay(LWVoice.style(a.profile,{now:now}),d.lines[d.part]);n++}
    else queue.splice(n,1)
   }
   return {delivered:delivered,trace:trace,pending:queue.length}
  }
  return {step:step,stats:function(){return JSON.parse(JSON.stringify(counters))},sizes:function(){return {pending:queue.length,threads:Object.keys(threads).length,speakers:Object.keys(recent).length,seen:ids.length}}}
 }
 return {create:create};
})();
