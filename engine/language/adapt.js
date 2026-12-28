/* Synthetic v1.5 event adapter. Call only after the event owner confirms
 * delivery, social status, or an observed event. This code cannot establish
 * those facts from a chat message or authorize a game action.
 *
 * Every event requires {resident:profile.id,seq:1,now:0,confirmed:true,kind}.
 * seq is an increasing safe integer per resident, now is virtual seconds.
 * Additional fields by kind:
 *   exposure     {token:'ty',session:3,channel:'public',friend:true}
 *                token is a reviewed ID. session is an increasing ordinal.
 *                private needs friend:true and opaque peer. clan needs clan.
 *                Optional learning:false or retired:{ty:true} suppresses use.
 *   relationship {peer:42,action:'meet'|'help'|'disagree'|'forget'|'optout'}
 *   delivered    {frame:'level.compact'} derived from an actual sent line
 *   mood         {action:'level'|'death'} from verified host events
 * Optional muted, blocked or optout flags suppress learning. The host owns
 * current permissions and must still recheck at delivery. Do not pass raw
 * text, names, draft content or recipient details. Reassign the returned
 * value to commit in a test store. The original objects stay untouched.
 */
var LWAdapt=(function(){
 'use strict';
 var shapes={
  exposure:['token','session','channel','friend','peer','clan','learning','retired'],
  relationship:['peer','action'],delivered:['frame'],mood:['action']
 };
 var common=['resident','seq','now','confirmed','kind','muted','blocked','optout'];
 function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
 function valid(n){return typeof n==='number'&&isFinite(n)&&n>=0&&n<=9007199254740991}
 function int(n){return valid(n)&&n===Math.floor(n)}
 function id(v){return int(v)||(typeof v==='string'&&/^[A-Za-z0-9_.:@-]{1,96}$/.test(v))}
 function validate(p,e){
  if(!e||typeof e!=='object'||Array.isArray(e)||!has(e,'kind')||typeof e.kind!=='string'||!has(shapes,e.kind)||
     !has(e,'confirmed')||e.confirmed!==true||!has(e,'resident')||!id(e.resident)||String(e.resident)!==p.id||
     !has(e,'seq')||!int(e.seq)||e.seq<=p.lastSeq||!has(e,'now')||!valid(e.now))return false;
  var allowed=common.concat(shapes[e.kind]),k;
  for(k in e){
   if(!has(e,k)||allowed.indexOf(k)<0)return false;
   if((k==='muted'||k==='optout'||k==='blocked'||k==='learning'||k==='friend')&&typeof e[k]!=='boolean')return false;
   if((k==='peer'||k==='clan')&&!id(e[k]))return false;
  }
  if(e.kind==='relationship'&&(e.action==='forget'||e.action==='optout'))return has(e,'peer');
  if(e.muted||e.blocked||e.optout||e.now<p.high)return false;
  if(e.kind==='exposure'){
   if(!has(e,'token')||!LWVoice.approved(e.token)||!has(e,'session')||!int(e.session)||!has(e,'channel'))return false;
   if(has(e,'retired')){
    if(!e.retired||typeof e.retired!=='object'||Array.isArray(e.retired))return false;
    for(k in e.retired)if(!has(e.retired,k)||!LWVoice.approved(k)||typeof e.retired[k]!=='boolean')return false;
   }
   return e.channel==='public'||(e.channel==='private'&&e.friend===true&&has(e,'peer'))||
    (e.channel==='clan'&&has(e,'clan'));
  }
  if(e.kind==='delivered')return has(e,'frame')&&typeof e.frame==='string'&&/^[a-z][a-z0-9_.-]{0,95}$/i.test(e.frame);
  if(e.kind==='mood')return has(e,'action')&&(e.action==='death'||e.action==='level');
  return has(e,'peer')&&has(e,'action')&&['meet','help','disagree'].indexOf(e.action)>=0;
 }
 function apply(profile,event){
  var p=LWVoice.restore(profile,profile.id,profile.seed),e=event,accepted=false;
  if(!validate(p,e))return p;
  if(e.kind==='exposure')accepted=LWVoice.learn(p,e);
  else if(e.kind==='relationship')accepted=LWVoice.contact(p,{now:e.now,peer:e.peer,kind:e.action});
  else if(e.kind==='mood')accepted=LWVoice.remember(p,{now:e.now,kind:e.action});
  else if(e.kind==='delivered')accepted=LWVoice.record(p,e.frame,e.now);
  if(accepted)p.lastSeq=e.seq;
  return p;
 }
 return {apply:apply};
})();
