/*
 * LWVoice v2. Plain ES5. All event times are virtual seconds. Supply stable
 * opaque host IDs (never names), increasing session ordinals, and trusted
 * events, not arbitrary player fact claims. Nothing here grants permissions.
 */
var LWVoice=(function(){
 'use strict';
 var DAY=86400,LEX=64,CONTACTS=24,RECENT=10,THRESHOLD=3,MAXLEARN=30;
 var owns=Object.prototype.hasOwnProperty;
 function own(o,k){return !!o&&owns.call(o,k)}
 function real(n){return typeof n==='number'&&isFinite(n)}
 function valid(n){return real(n)&&n>=0&&n<=9007199254740991}
 function ordinal(n){return valid(n)&&Math.floor(n)===n}
 function limit(n,min,max){return n<min?min:n>max?max:n}
 function unit(n){return limit(n,0,1)}
 function probability(n,fallback){return real(n)?unit(n):fallback}
 function validId(v){
  return ordinal(v)||(typeof v==='string'&&/^[a-zA-Z0-9_.:@-]{1,96}$/.test(v));
 }
 // Non-security deterministic mixing for voice and local reference indexes.
 function hash(s){
  var h=2166136261,i;
  for(i=0;i<s.length;i++){
   h^=s.charCodeAt(i);
   h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))|0;
  }
  h+=h<<13;h^=h>>>7;h+=h<<3;h^=h>>>17;h+=h<<5;
  return h>>>0;
 }
 function ref(p,id,prefix){
  if(!validId(id))return '';
  var a=prefix+'|'+p.id+'|'+id;
  return prefix+hash(a).toString(36)+'-'+hash('local|'+a).toString(36);
 }
 function baseFor(id,seed){
  var x=hash(String(seed)+'|voice|'+id)%2147483646+1;
  function next(){x=(x*48271)%2147483647;return x/2147483647}
  var pick=next(),band=pick<.15?0:pick<.4?1:pick<.7?2:pick<.88?3:pick<.98?4:5;
  var talk=([.035,.14,.32,.56,.74,.91][band]+.075*next());
  var slang=next(),grammar=.66*(1-slang)+.34*next(),brief=.53*next()+.29*(1-talk)+.18*slang;
  var warm=.22*talk+.78*next(),punct=.58*grammar+.42*next();
  return {
   band:band,talk:talk,brief:brief,slang:slang,grammar:grammar,punctuation:punct,
   caps:.72*grammar+.28*next(),humor:next(),warm:warm,patience:next(),
   privatePreference:next(),speed:2.5+6.5*next(),typo:.002+.028*(1-grammar)*next(),
   vocabulary:next(),sarcasm:next(),emote:next(),confidence:next(),curious:next(),
   openness:.5*talk+.5*next(),helpful:.45*warm+.55*next(),adapt:.25+.75*next()
  };
 }
 function create(id,seed){
  if(!validId(id))throw Error('LWVoice needs a stable opaque resident ID');
  var n=ordinal(seed)?seed:(seed===undefined?0:hash(String(seed)));
  return {v:2,id:String(id),seed:n,base:baseFor(String(id),n),lex:[],social:[],recent:[],
    mood:null,high:0,lastSession:-1,lastSeq:-1,day:-1,updates:0};
 }
 // Only these reviewed expressions can influence style. No free text slots.
 var words={
  hello:['hello','hi','hey','heya','yo'],
  thanks:['thanks','cheers','ty','tysm'],
  congrats:['congrats','nice','grats','gz'],
  unknown:['not sure','dunno','idk'],
  welcome:['no worries','anytime','np'],
  exchange:['grand exchange','ge'],
  castle:['castle wars','cw'],
  bag:['inventory','inv'],
  woodcutting:['woodcutting','wc'],
  lobster:['lobsters','lobs'],
  later:['see you','cya','later'],
  return:['welcome back','wb'],
  away:['away for a bit','brb','afk'],
  amused:['haha','lol'],
  nickname:['buddy','mate','chief','pal']
 };
 var allowed={},keys=Object.keys(words),a,b;
 for(a=0;a<keys.length;a++)for(b=0;b<words[keys[a]].length;b++)allowed[words[keys[a]][b]]=keys[a];
 function approved(t){return typeof t==='string'&&own(allowed,t)}
 function retired(cfg,t){return own(cfg,t)&&cfg[t]===true}
 function scoped(p,s){
  if(s.channel==='private')return s.friend===true?ref(p,s.peer,'p'):'';
  if(s.channel==='clan')return ref(p,s.clan,'c');
  return (!s.channel||s.channel==='public')?'all':'';
 }
 function matches(p,key){
  for(var i=0;i<p.social.length;i++)if(p.social[i].key===key)return p.social[i];
  return null;
 }
 function stale(p,s){return !valid(s.now)||s.now<p.high}
 function decline(weight,delta,period){return delta>=period?0:weight*(1-delta/period)}
 function purgeContact(p,k){
  var i;
  for(i=p.lex.length-1;i>=0;i--)if(p.lex[i].scope===k)p.lex.splice(i,1);
  for(i=p.social.length-1;i>=0;i--)if(p.social[i].key===k)p.social.splice(i,1);
 }
 function oldest(rows){
  var best=0;
  for(var i=1;i<rows.length;i++)if(rows[i].at<rows[best].at)best=i;
  return best;
 }
 function contact(p,e){
  if(!e||!valid(e.now))return false;
  var key=ref(p,e.peer,'p'),r=matches(p,key),ev=e.kind;
  if(!key)return false;
  // Forget and revoke are allowed even after a clock rollback.
  if(ev==='forget'||ev==='optout'){purgeContact(p,key);return true}
  if(e.muted||stale(p,e)||(ev!=='help'&&ev!=='meet'&&ev!=='disagree'))return false;
  if(r&&r.at>=e.now)return false;
  if(!r){
   if(p.social.length>=CONTACTS)purgeContact(p,p.social[oldest(p.social)].key);
   r={key:key,affinity:0,at:e.now};p.social.push(r);
  }
  r.affinity=limit(decline(r.affinity,e.now-r.at,90*DAY)+(ev==='help'?.25:ev==='disagree'?-.3:.06),-1,1);
  p.high=r.at=e.now;return true;
 }
 function learn(p,e){
  if(!e||e.learning===false||e.muted||e.blocked||e.optout||!approved(e.token)||retired(e.retired,e.token)||
     !ordinal(e.session)||e.session<p.lastSession||stale(p,e))return false;
  var key=scoped(p,e),i,r,day=Math.floor(e.now/DAY);
  if(!key||(allowed[e.token]==='nickname'&&key.charAt(0)!=='p'))return false;
  for(i=0;i<p.lex.length;i++){
   var candidate=p.lex[i];
   if(candidate.scope===key&&candidate.token===e.token){r=candidate;break}
  }
  if(r&&r.session>=e.session)return false;
  if(!r){
   if(p.lex.length>=LEX)p.lex.splice(oldest(p.lex),1);
   r={token:e.token,scope:key,session:-1,hits:0,points:0,at:e.now,bumped:-1};
   p.lex.push(r);
  }
  if(day>p.day){p.updates=0;p.day=day}
  p.high=e.now;p.lastSession=e.session;
  if(e.now-r.at>=90*DAY)r.hits=0;
  r.points=decline(r.points,e.now-r.at,90*DAY);
  r.session=e.session;r.at=e.now;r.hits=Math.min(THRESHOLD,r.hits+1);
  // At most one increase per expression and audience per day, four total.
  if(r.hits>=THRESHOLD&&r.bumped<day&&p.updates<4){
   r.points=Math.min(MAXLEARN,r.points+Math.ceil((e.friend?10:7)*p.base.adapt));
   p.updates++;r.bumped=day;
  }
  return true;
 }
 function remember(p,e){
  if(!e||stale(p,e)||(e.kind!=='death'&&e.kind!=='level'))return false;
  p.mood={kind:e.kind,at:e.now};p.high=e.now;return true;
 }
 function record(p,frame,now){
  if(!valid(now)||now<p.high||typeof frame!=='string'||!frame.length||frame.length>160)return false;
  p.high=now;
  if(p.recent.length===RECENT)p.recent.shift();
  p.recent.push(hash(frame));return true;
 }
 function style(p,s){
  s=s||{};
  var o={},i,key,at=valid(s.now)?s.now:p.high;
  for(key in p.base)if(own(p.base,key))o[key]=p.base[key];
  var m=p.mood,mood=m&&at>=m.at&&at>=p.high?decline(m.kind==='death'?-1:1,at-m.at,300):0;
  var trusted=s.friend===true,viewer=scoped(p,s),rel=validId(s.peer)?matches(p,ref(p,s.peer,'p')):null;
  var affinity=rel&&at>=p.high?decline(rel.affinity,at-rel.at,90*DAY):0;
  var familiar=trusted?.20+.10*affinity:.05*affinity;
  o.muted=!!(s.muted||s.blocked||s.optout);
  o.affinity=affinity;o.mood=mood;o.friend=trusted;
  o.warm=unit(o.warm+familiar+mood*.12);
  o.brief=unit(o.brief-familiar*.55-mood*.12);
  o.talk=o.muted?0:unit(o.talk+familiar*.58+mood*.10+(s.channel==='private'?.12*(o.privatePreference-.5):0));
  o.humor=unit(o.humor+mood*.17+.2*familiar);
  o.learned={};o.retired=s.retired||{};
  if(!o.muted&&s.learning!==false&&at>=p.high&&viewer){
   for(i=0;i<p.lex.length;i++){
    var r=p.lex[i];
    if(r.points>0&&r.scope===viewer&&approved(r.token)&&!retired(o.retired,r.token)){
     var bonus=decline(r.points,at-r.at,90*DAY)/100;
     if(bonus>0)o.learned[r.token]=bonus;
    }
   }
  }
  return o;
 }
 function choose(s,concept,roll){
  if(!s||s.muted||!own(words,concept))return '';
  var group=words[concept],weights=[],total=0,i,t;
  for(i=0;i<group.length;i++){
   t=group[i];
   var learned=own(s.learned,t)?probability(s.learned[t],0):0;
   var fit=1-Math.abs(probability(s.slang,.5)-i/(group.length-1));
   var w=(concept==='nickname'?(learned?1:0):.08+fit*fit)+learned*3;
   if(retired(s.retired,t))w=0;
   weights.push(w);total+=w;
  }
  if(total===0)return '';
  var target=Math.min(.99999999,probability(roll,.5))*total;
  for(i=0;i<group.length;i++){
   target-=weights[i];
   if(target<0)return group[i];
  }
  return '';
 }
 function delay(s,text){
  var len=typeof text==='string'?text.length:0;
  var speed=s&&real(s.speed)?limit(s.speed,1,12):4;
  return Math.round(100*limit(.26+.4*probability(s&&s.patience,.5)+len/speed,.4,18))/100;
 }
 var slips={hello:'helo',hey:'hye',heya:'heay',thanks:'thnaks',cheers:'cheeers'};
 function slip(s,text,roll){
  if(s&&s.muted)return {text:'',repair:''};
  var unchanged={text:text,repair:''};
  if(!s||!(roll>=0&&roll<probability(s.typo,0))||typeof text!=='string')return unchanged;
  var m=/^([a-z]+)([!.]?)$/i.exec(text);
  if(!m||!own(slips,m[1].toLowerCase()))return unchanged;
  var t=slips[m[1].toLowerCase()];
  if(m[1].charAt(0)===m[1].charAt(0).toUpperCase())t=t.charAt(0).toUpperCase()+t.slice(1);
  return {text:t+m[2],repair:m[1]+'*'};
 }
 // Restore from untrusted JSON by selecting safe fields. A bad preference
 // cannot overwrite a neighbor, the voice seed or an unrelated contact.
 // Version 1 used a public-only list of {token,points,session,at} objects.
 function restore(saved,expectedId,seed){
  var p=create(expectedId,seed);
  if(saved===null||saved===undefined)return p;
  var d=typeof saved==='string'?JSON.parse(saved):saved;
  if(!d||!validId(d.id)||String(d.id)!==p.id)return p;
  if(d.v!==1&&d.v!==2)throw Error('Unsupported voice version. Keep original data and disable voice persistence.');
  if(ordinal(d.seed))p=create(expectedId,d.seed);
  var legacy=d.v===1,seen={},i,r,k;
  var lex=legacy?d.publicWords:d.lex;
  if(d.v===2){
   p.high=valid(d.high)?d.high:0;
   p.lastSession=ordinal(d.lastSession)?d.lastSession:-1;
   p.lastSeq=ordinal(d.lastSeq)?d.lastSeq:-1;
   p.day=ordinal(d.day)&&d.day<=Math.floor(p.high/DAY)?d.day:-1;
   p.updates=d.day===p.day&&ordinal(d.updates)?Math.min(4,d.updates):0;
   if(d.mood&&valid(d.mood.at)&&d.mood.at<=p.high&&(d.mood.kind==='death'||d.mood.kind==='level'))
    p.mood={kind:d.mood.kind,at:d.mood.at};
   if(Array.isArray(d.recent))for(i=Math.max(0,d.recent.length-RECENT);i<d.recent.length;i++)
    if(ordinal(d.recent[i])&&d.recent[i]<=4294967295)p.recent.push(d.recent[i]);
   if(Array.isArray(d.social))for(i=0;i<d.social.length&&p.social.length<CONTACTS;i++){
    r=d.social[i];
    if(!r||typeof r.key!=='string'||!/^p[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(r.key)||
       !valid(r.at)||r.at>p.high||!real(r.affinity)||Math.abs(r.affinity)>1||matches(p,r.key))continue;
    p.social.push({key:r.key,affinity:r.affinity,at:r.at});
   }
  }
  if(Array.isArray(lex))for(i=0;i<lex.length&&p.lex.length<LEX;i++){
   r=lex[i];
   if(!r||!approved(r.token)||!valid(r.points)||r.points>MAXLEARN||!ordinal(r.session)||!valid(r.at))continue;
   var scope=legacy?'all':r.scope;
   if(typeof scope!=='string'||!/^(all|[pc][a-z0-9]{1,7}-[a-z0-9]{1,7})$/.test(scope))continue;
   if(allowed[r.token]==='nickname'&&scope.charAt(0)!=='p')continue;
   var day=Math.floor(r.at/DAY);
   if(!legacy&&(r.at>p.high||r.session>p.lastSession||!ordinal(r.hits)||r.hits<1||r.hits>THRESHOLD||
      (r.points>0&&r.hits<THRESHOLD)||(r.bumped!==-1&&(!ordinal(r.bumped)||r.bumped>day))))continue;
   k=scope+'|'+r.token;if(own(seen,k))continue;seen[k]=true;
   p.lex.push({token:r.token,scope:scope,session:r.session,hits:legacy?THRESHOLD:r.hits,
    points:r.points,at:r.at,bumped:legacy?day:r.bumped});
   if(legacy){p.high=Math.max(p.high,r.at);p.lastSession=Math.max(p.lastSession,r.session)}
  }
  if(legacy){p.day=Math.floor(p.high/DAY);p.updates=4}
  return p;
 }
 return {create:create,restore:restore,style:style,choose:choose,delay:delay,slip:slip,learn:learn,
  remember:remember,contact:contact,record:record,approved:approved,
  limits:{phrases:LEX,contacts:CONTACTS,frames:RECENT,sessions:THRESHOLD,points:MAXLEARN}};
})();
