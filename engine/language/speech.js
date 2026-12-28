/* v1.5 conversational planning. ES5 for Java 11 Nashorn and Node.
 * All grammar fragments and collocation examples below are original. Only
 * typed fact slots enter text. User messages are never copied into replies.
 * Host retains action authority and must revalidate at delivery time.
 */
var LWSpeech=(function(){
 'use strict';
 var own=Object.prototype.hasOwnProperty,M=Math;
 function has(map,key){return map!=null&&own.call(map,key)}
 function num(v,lo,hi){return typeof v==='number'&&v>=lo&&v<=hi&&M.floor(v)===v}
 function table(s){
  var out=Object.create(null);s.split('|').forEach(function(k){out[k]=true});return out;
 }
 var skills=table('attack|strength|defence|hitpoints|ranged|prayer|magic|cooking|woodcutting|fletching|fishing|firemaking|crafting|smithing|mining|herblore|agility|thieving|slayer|farming|runecrafting|hunter|construction|summoning');
 var places=table('varrock|lumbridge|edgeville|catherby|falador|al kharid|karamja|draynor|draynor village|seers village|ardougne|grand exchange|bank|wilderness|castle wars|fishing guild|pest control|fishing trawler|clan wars|barbarian village|port sarim');
 var experience={
  fishing:table('lobster|lobsters|sharks|trout|salmon|shrimp|fly fishing|tuna|swordfish'),
  cooking:table('lobster|lobsters|sharks|trout|salmon|shrimp|tuna|swordfish'),
  woodcutting:table('willows|yews|oaks|maples'),mining:table('coal|iron|copper|tin'),
  prayer:table('bones|dragon bones'),slayer:table('tasks'),farming:table('herbs')
 };
 var goals=table('whip|sharks|lobsters|food|money|gp|bones|dragon bones|fishing guild|logs|coal|runes|yews|quests|quest|cape|skillcape');
 var reasons={whip:'saving for a whip',money:'need some cash',gp:'need some gp',food:'need food',cape:'want the cape',skillcape:'want the skillcape',quest:'for a quest',quests:'for quests','fishing guild':'for the fishing guild'};
 var noSpeech=table('cancel|reject|unknown|ignore|offtopic');
 var channels=table('public|private|clan|overhead');
 var tokens={hello:table('hi|hey|hello|heya|yo'),unknown:table('not sure|dunno|idk'),welcome:table('np|no worries|anytime'),congrats:table('gz|congrats|grats|nice'),thanks:table('thanks|cheers|ty|tysm')};
 var basic={hello:'hey',unknown:'not sure',welcome:'np',congrats:'grats',thanks:'ty'};
 var lookups=table('lobster|whip|shark|shrimp|trout|salmon|coal|iron|yew logs|logs|runes|bones|tuna|swordfish');
 var channelsCap={public:80,private:100,clan:80,overhead:42};
 // This tiny approved corpus gives common pairs a small preference. It does
 // not authorize claims and cannot outweigh contradicting world evidence.
 var samples=[
  'just training fishing for now','trying to get my fishing up','getting my cooking up',
  'working on mining atm','doing some fishing','at the bank','only got raw lobs',
  'got some cooked lobs','how many do you need','raw or cooked','what are you after',
  'which skill do you mean','nah just going for 76','only aiming for 76','trying to get to 76',
  'saving up for a whip','might give it a go','give me a sec','looks like woodcutting',
  'not selling any atm','not sure yet','after this inv','could do with some food',
  'i usually catch lobsters','not sure how long','im at 73 now','ive got 80 raw',
  'fishing for a bit','got 73 fishing','only have cooked ones','which item','how many',
  'its 200 each','selling for 200 each','gp each','just hit 73','need some cash'
 ];
 var pairs=Object.create(null);
 function collocation(s,build){
  var w=s.replace(/[0-9]+/g,'#').replace(/['?.!,]/g,'').split(/\s+/),t=0,i,k;
  for(i=1;i<w.length;i++){k=w[i-1]+' '+w[i];if(build)pairs[k]=(pairs[k]||0)+1;
   else t+=M.min(2,pairs[k]||0)}
  return t/M.max(1,w.length-1);
 }
 samples.forEach(function(s){collocation(s,true)});
 // Validate slots, agreement, line boundaries and single openings even if
 // a later grammar revision introduces a malformed production.
 function valid(lines,limit){
  for(var i=0;i<lines.length;i++){
   var line=lines[i];
   if(!line||line.length>limit||!/^[a-z0-9][a-z0-9 ,.'!?*()\-:/]*$/i.test(line)||
    /(?:[{}<>$]|::|https?:|\.\.|\s{2}|\b(?:undefined|null|NaN|Infinity)\b)/i.test(line)||
    /^(?:nah|yeah|yes|no|hey|yo|hi|ah)[ ,]+(?:nah|yeah|yes|no|hey|yo|hi|ah)\b/i.test(line)||
    /\b(?:i is|you is|i are|you am|mine is cooked ones|1 (?:raw |cooked )?(?:lobsters|lobs)|(?:0|[2-9]|[1-9]\d+) (?:raw |cooked )?lobster)\b/i.test(line))return false;
  }
  return lines.length>0&&lines.length<=2;
 }
 function silent(why){return {text:'',lines:[],frame:'',meaning:'',support:[],reason:why,candidates:0}}
 function render(p,f,v,o){
  p=p||{};f=f||{};v=v||{};o=o||{};
  var intent=p.intent,ch=o.channel||'public';
  if(!intent||noSpeech[intent]||p.negated||v.muted||f.muted||f.blocked||!channels[ch])return silent('ineligible');
  var limit=o.limit===undefined?channelsCap[ch]:o.limit;
  if(!num(limit,1,512))return silent('invalid-limit');
  var split=o.maxLines===2&&ch!=='overhead', seed=(Number(o.seed)||0)>>>0;
  function roll(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  function choose(g){
   var word=typeof LWVoice!=='undefined'&&LWVoice.choose?LWVoice.choose(v,g,roll()):'';
   if(tokens[g][word])return word;
   if(v.retired&&v.retired[basic[g]])return '';
   return basic[g];
  }
  var brief=typeof v.brief==='number'?v.brief:0.5,slang=typeof v.slang==='number'?v.slang:0.45;
  var warm=v.warm||0,humor=v.humor||0,friendly=o.friend&&warm>0.5;
  var n=p.qty,topic=typeof p.topic==='string'?p.topic:'',self=p.subject!=='player';
  var skill=skills[topic]?topic:(skills[f.skill]?f.skill:''),hist=o.history||[],support=[];
  var meaning='',best=null,bestScore=-1e6,tried=0,repeat=false,used=Object.create(null);
  function plan(tag,facts){
   meaning=tag;support=facts;
   for(var i=M.max(0,hist.length-10);i<hist.length;i++){
    var prev=hist[i];if(!prev)continue;
    if(prev.meaning===tag)repeat=true;
    if(prev.frame)used[prev.frame]=true;
   }
  }
  function emit(frame,body,size,bias){
   if(!body||typeof body!=='string'||body.length>limit*2+1)return;
   var lines=body.indexOf('\n')<0?[body]:body.split('\n');
   if((!split&&lines.length>1)||!valid(lines,limit))return;
   if(v.retired)for(var r in v.retired){
    if(has(v.retired,r)&&v.retired[r]&&(' '+body.replace(/[^a-z0-9]+/gi,' ')+' ').indexOf(' '+r+' ')!==-1)return;
   }
   tried++;
   var sc=(bias||0)+roll()*0.86+1.6*(1-M.abs(size-brief));
   if(used[frame])sc-=12;
   if(o.ranking!==false)sc+=0.31*collocation(body,false);
   if(sc>bestScore){bestScore=sc;best={lines:lines,frame:frame}}
  }
  function ask(key){
   var question={skill:'which skill?',item:'which item?',activity:'what are you doing?',price:'price of what?',person:'who do you mean?',prep:'raw or cooked?',quantity:'how many?',goal:'which goal?'};
   if(!has(question,key))key='unknown';
   plan('ask/'+key,[]);
   emit('question.'+key,question[key]||'what do you mean?',0.75);
   if(key==='skill')emit('question.level','lvl in what?',0.4,slang-0.5);
   if(key==='quantity')emit('question.need','how many do you need?',0.2);
   if(key==='prep')emit('question.kind','did you want raw or cooked?',0.25);
   if(key==='item'||key==='price')emit('question.which','which one do you mean?',0.3);
   if(key==='unknown')emit('question.short','what?',0.96);
  }
  function unknown(type){
   var w=choose('unknown');plan('uncertain/'+type,[]);
   emit('doubt',w,0.85);
   emit('uncertain','not sure about that',0.3);
  }
  function approved(s){
   return typeof s==='string'&&(!s?false:typeof LWLex==='undefined'||!LWLex.allowed||LWLex.allowed(s,ch));
  }
  function atLimit(id,a,b){emit(id+'.compact',a,0.84);emit(id+'.full',b,0.25)}
  function wordbook(role,subject){
   if(typeof LWLex==='undefined'||!LWLex.choices)return;
   var forms=LWLex.choices(role,subject);
   if(!forms.length)return;
   var i=M.floor(roll()*forms.length),line=forms[i];
   if(!approved(line))return;
   emit(role+'.phrase.'+i,line.replace(/^im /,"i'm "),line.length>20?0.22:0.57,0.14)
  }
  function merchandise(label){return typeof LWLex!=='undefined'&&/^(item|resource)$/.test(LWLex.kind(label))&&approved(label)}
  var value,name,available,other,inv,prep,amt,subject,asked,answer,status,after,unit,word,match;
  if(intent==='greet'||intent==='thanks'||intent==='congrats'||intent==='thank'){
   if(intent==='congrats'&&f.levelUp!==true)return silent('no-event');
   var group=intent==='greet'?'hello':intent==='thanks'?'welcome':intent==='thank'?'thanks':'congrats';
   plan('courtesy/'+group,group==='congrats'?['levelUp']:[]);
   word=choose(group);
   if(group==='hello'&&v.greeting==='howdy'&&ch==='clan'&&typeof LWLex!=='undefined'&&LWLex.output('howdy',ch)==='howdy')word='howdy';
   emit('courtesy.'+group,word,0.7);
   if(friendly&&group==='hello'&&word!=='howdy')emit('greeting.after',word+', hows it going?',0.2);
  }else if(intent==='quest'){
   var quest=f.currentQuest;
   if(!self||typeof quest!=='string'||typeof LWLex==='undefined'||LWLex.kind(quest)!=='quest'||!LWLex.allowed(quest,ch))unknown('quest');
   else{
    plan('quest/'+quest,['currentQuest']);
    if(topic&&topic!==quest)atLimit('quest.other','nah, '+quest,"no, i'm doing "+quest);
    else{atLimit('quest.current',quest,"working on "+quest);wordbook('questing',quest)}
   }
  }else if(intent==='checkin'){
   plan('checkin',[]);
   if(v.mood<0)atLimit('rough','bit rough','had better days');
   else if(v.mood>0)atLimit('glad','pretty good','going well today');
   else atLimit('fine','alright','doing alright, u?');
   if(skills[f.skill]){support.push('skill');emit('busy.activity','just doing some '+f.skill,0.2)}
  }else if(intent==='requirement'){
   unknown('requirement')
  }else if(intent==='recognize'){
   plan('social/encourage',[]);atLimit('encourage','gz','nice one!')
  }else if(intent==='presence'){
   plan('social/here',[]);atLimit('here','yep',"yeah i'm here")
  }else if(intent==='ready'){
   if(typeof f.ready!=='boolean')unknown('ready');
   else{plan('ready/'+f.ready,['ready']);if(f.ready)atLimit('ready','yep','good to go');else atLimit('unready','not yet','give me a sec')}
  }else if(intent==='farewell'||intent==='pause'||intent==='welcome'||intent==='sportsmanship'){
   if(!o.direct&&!o.friend)return silent('no-turn-needed');
   plan('social/'+intent+'/'+topic,[]);
   if(intent==='farewell'){atLimit('bye','cya','see you later');emit('farewell','take care',0.5)}
   else if(intent==='pause')atLimit('pause','kk','take your time');
   else if(intent==='welcome')atLimit('welcome','wb','welcome back');
   else if(topic==='fight')atLimit('fight','gf','good fight');
   else if(topic==='game')atLimit('game','gg','good game');
   else atLimit('luck','gl','you too')
  }else if(intent==='ack'){
   if(!o.direct&&!f.levelUp)return silent('no-turn-needed');
   plan('courtesy/thanks',[]);
   atLimit('thanks.quick','ty','thanks');
  }else if(intent==='food'){
   if(!f.inventory||!num(f.inventory.cooked,1,2147483647))ask('item');
   else{plan('food/lobster/'+f.inventory.cooked,['inventory.cooked']);
    atLimit('food.offer','got cooked lobs','got '+f.inventory.cooked+' cooked '+(f.inventory.cooked===1?'lobster':'lobsters'));
   }
  }else if(intent==='clarify')ask(p.missing);
  else if(intent==='level'||intent==='announce'){
   if(!self||!skill||(topic&&!skills[topic])){ask('skill')}
   else if(!has(f.levels,skill)||!num(f.levels[skill],1,99)){unknown('level')}
   else{
    value=f.levels[skill];
    if(intent==='announce'){
     if(!f.levelUp||f.skill!==skill)return silent('no-event');
     plan('announce/'+skill+'/'+value,['levelUp','levels.'+skill]);
     atLimit('ding','just hit '+value+' '+skill,'finally got '+value+' '+skill+'!');
    }else{
     plan('level/'+skill+'/'+value,['levels.'+skill]);
     emit('number',String(value),1,0.25);emit('at',"i'm at "+value,0.3);
     emit('number.subject',value+' '+skill,0.58);emit('subject.number',skill+" is "+value,0.4,-0.18);
     emit('level.label',(slang>0.6?'lvl ':'level ')+value,0.65);
     if(friendly&&humor>0.35&&v.mood>=0)emit('number.tail',value+' lol',0.66);
    }
   }
  }else if(intent==='training'){
   subject=self?f.skill:f.playerSkill;
   if(!skills[subject]){unknown(self?'activity':'other-activity')}
   else{
    plan(self?'activity/'+subject:'player-activity/'+subject,[self?'skill':'playerSkill']);
    if(!self){
     atLimit('observe',subject+'?','looks like '+subject);emit('seems',"you're doing "+subject,0.38);
    }else{
     if(skills[topic]&&topic!==subject){
      emit('different.skill','nah, '+subject,0.84,0.82);
      emit('instead.skill',"i'm working on "+subject+' instead',0.2,0.73)
     }
     emit('activity',subject,1);emit('working','working on '+subject,0.38);
     emit('training','training '+subject,0.58);
     emit('working.up','getting my '+subject+' up',0.18);
     wordbook('doing',subject);
     if(friendly&&v.mood>0.25)emit('activity.good',subject+' :)',0.73,0.5);
     emit('time.now','just '+subject+(slang>0.6?' atm':' right now'),0.44);
    }
   }
  }else if(intent==='goal'){
   value=f.goal;asked=p.requestedLevel||p.target||0;
   if(!self||!skill||skill!==f.skill||!num(value,1,99)||!has(f.levels,skill)||!num(f.levels[skill],1,99)||value<=f.levels[skill]||(asked&&!num(asked,1,99)))unknown('goal');
   else{
    plan('goal/'+skill+'/'+value,['goal','skill','levels.'+skill]);
    var prefix=!asked?'':asked!==value?'nah, ':'yeah, ';
    emit('target',prefix+value,1);emit('aim',prefix+'aiming for '+value,0.47);
    emit('go',prefix+'going for '+value,0.73);
    emit('reach',prefix+'trying to get to '+value,0.16);
    emit('target.skill',prefix+value+' '+skill,0.58);
    if(asked&&asked!==value)emit('instead','nah just '+value+' for now',0.35);
   }
  }else if(intent==='why'){
   value=f.reason;
   if(!self||!goals[value]||(skills[topic]&&topic!==f.skill)||
     (f.goal!==undefined&&(!num(f.goal,1,99)||(has(f.levels,f.skill)&&f.levels[f.skill]>=f.goal))))unknown('reason');
   else{
    plan('reason/'+value,['reason']);answer=reasons[value]||'for '+value;
    emit('motive',answer,0.4);emit('motive.short',value,0.96);
    if(value==='sharks'&&f.skill==='fishing'&&f.goal===76){
     support.push('goal','skill');emit('unlock','wanna catch sharks',0.47,slang-0.3);
     emit('unlock.explain','can fish sharks at 76',0.18);
     emit('motive.goal','sharks at 76',0.74);
    }
    if(value==='whip')emit('save','saving up for a whip',0.22);
   }
  }else if(intent==='eta'){
   plan('time/unknown',[]);atLimit('time',choose('unknown'),'not sure how long');
  }else if(intent==='buy'){
   prep=p.prep||'';inv=f.inventory;
   if(topic!=='lobster'){
    var slot=(prep?prep+' ':'')+topic;
    if(!merchandise(topic))ask('item');
    else if(prep&&prep!=='raw'&&prep!=='cooked')return silent('invalid-preparation');
    else if(!has(f.stock,slot)||!num(f.stock[slot],0,2147483647))unknown('stock');
    else if(n!==undefined&&!num(n,0,2147483647))return silent('invalid-quantity');
    else{
     available=f.stock[slot];amt=n?M.min(available,n):available;
     plan('stock/'+slot+'/'+amt,['stock.'+slot]);
     if(!amt)atLimit('empty.stock','none spare','none to spare atm');
     else{
      var suffix=prep?' '+prep:'';
      emit('spare.count','got '+amt+suffix,0.78);
      emit('spare.limit',(available<n?'only got ':"i've got ")+amt+suffix+' spare',0.32);
      emit('spare.answer',amt+suffix+' if that works',0.48)
     }
    }
   }
   else if(!inv||!num(inv.raw,0,2147483647)||!num(inv.cooked,0,2147483647)){unknown('stock')}
   else if(!inv.raw&&!inv.cooked){plan('stock/none',['inventory.raw','inventory.cooked']);atLimit('none','none atm',"i haven't got any lobs")}
   else if(n===0||n===undefined)ask('quantity');
   else if(!num(n,1,2147483647))return silent('invalid-quantity');
   else if(prep!=='raw'&&prep!=='cooked')ask('prep');
   else{
    other=prep==='raw'?'cooked':'raw';available=inv[prep];
    if(!available){
     plan('stock/only/'+other,['inventory.raw','inventory.cooked']);
     if(inv[other]===1){atLimit('single','got one '+other,'the one i have is '+other)}
     else{atLimit('mismatch','mine are '+other,'ah mine are '+other);emit('other','only got '+other+' ones',0.52)}
    }else{
     amt=M.min(available,n);unit=amt===1?'lobster':slang>0.5?'lobs':'lobsters';
     if(amt!==1&&typeof LWVoice!=='undefined'&&LWVoice.choose){
      word=LWVoice.choose(v,'lobster',roll());if(word==='lobs'||word==='lobsters')unit=word;
     }
     plan('stock/'+prep+'/'+amt,['inventory.'+prep]);
     var part=available<n?'only ':'';
     emit('have',part+'got '+amt+' '+prep,0.85);
     emit('stock.full',"i've "+part+'got '+amt+' '+prep+' '+unit,0.24);
     emit('stock.count',amt+' '+prep+' '+unit,0.62);
     emit('stock.amount','got '+amt+' '+prep+' if that works',0.39);
     if(split)emit('stock.split',part+'got '+amt+' '+prep+' '+unit+'\nthat work?',0.08,0.38);
    }
   }
  }else if(intent==='sell'){
   plan('decline-buy',[]);atLimit('no.buy','no thanks','not buying right now');
  }else if(intent==='price'){
   name=topic||f.quoteTopic;
   if(!lookups[name]&&!merchandise(name))ask('price');
   else if(f.quoteValid!==true||!num(f.price,1,2147483647)||f.quoteTopic!==name||
       (p.prep&&f.quotePrep&&f.quotePrep!==p.prep)||
       (f.quoteExpiry!==undefined&&!(f.now>=0&&f.now<f.quoteExpiry))){
    plan('decline/quote/'+name,['quoteValid']);atLimit('no.sale','no offer atm',"i don't have an offer right now");
   }else{
    plan('price/'+name+'/'+(f.quotePrep||'')+'/'+f.price,['price','quoteValid']);
    emit('each',f.price+' each',0.92);emit('gp',f.price+' gp each',0.6);
    emit('rate',"it's "+f.price+' each',0.45);emit('quote',f.price+' gp a piece',0.28);
    if(slang>0.48)emit('ea',f.price+' ea',0.94);
   }
  }else if(intent==='actionAdvice'){
   var suggestion=has(f.tips,topic)&&f.tips[topic];
   if(!suggestion||typeof suggestion!=='string'||typeof LWLex==='undefined'||LWLex.kind(topic)!=='action'||!merchandise(suggestion))unknown('method');
   else{
    plan('tip/'+topic+'/'+suggestion,['tips.'+topic]);
    var tool=suggestion==='feather'?'feathers':suggestion;
    atLimit('tip',tool,'try '+tool)
   }
  }else if(intent==='sighting'){
   var seen=has(f.sightings,topic)&&f.sightings[topic];
   if(!seen||typeof seen!=='string'||typeof LWLex==='undefined'||LWLex.kind(topic)!=='creature'||LWLex.kind(seen)!=='location'||!approved(seen))unknown('sighting');
   else{
    plan('seen/'+topic+'/'+seen,['sightings.'+topic]);
    atLimit('sighting',seen,'last saw one near '+seen)
   }
  }else if(intent==='directions'){
   var landmark=has(f.landmarks,topic)&&f.landmarks[topic];
   if(!landmark||typeof landmark!=='string'||typeof LWLex==='undefined'||LWLex.kind(landmark)!=='location'||!approved(landmark)||landmark===topic)unknown('directions');
   else{plan('near/'+topic+'/'+landmark,['landmarks.'+topic]);atLimit('nearby','near '+landmark,"it's near "+landmark)}
  }else if(intent==='meet'){
   if(!topic||topic!==f.area||typeof LWLex==='undefined'||LWLex.kind(topic)!=='location')return silent('no-meeting-confirmed');
   plan('already/'+topic,['area']);atLimit('present','already here',"i'm already here");
  }else if(intent==='location'){
   if(typeof f.area==='string'&&typeof LWLex!=='undefined'&&LWLex.kind(f.area)==='location'&&approved(f.area)&&!places[f.area]){
    plan('location/'+f.area,['area']);emit('place',f.area,0.9);wordbook('position',f.area)
   }else if(!places[f.area])unknown('location');
   else{
    plan('location/'+f.area,['area']);name=f.area==='bank'?'the bank':f.area;
    var locPrep=(f.area==='bank'||f.area==='grand exchange'||f.area==='fishing guild')?'at ':'in ';
    if(f.area==='grand exchange'||f.area==='fishing guild'||f.area==='wilderness')name='the '+f.area;
    emit('place',f.area,0.93);emit('located',locPrep+name,0.6);
    emit('where',"i'm "+locPrep+name,0.18);
    if(f.area==='grand exchange'&&slang>0.55)emit('ge','at ge',0.8);
    wordbook('position',f.area);
   }
  }else if(intent==='advice'){
   value=has(f.experience,skill)&&f.experience[skill];
   if(!has(experience,skill)||!has(experience[skill],value)||!approved(value))unknown('method');
   else{
    name=value==='lobster'?'lobsters':value;
    plan('method/'+skill+'/'+name,['experience.'+skill]);
    emit('suggest',name,0.92);emit('suggest.try','try '+name,0.54);
    emit('suggest.personal',"i've tried "+name,0.25);
    if(skill==='fishing'&&value!=='fly fishing')emit('suggest.fish',"i've fished "+name,0.21);
   }
  }else if(intent==='invite'||intent==='accept'||intent==='decline'){
   status=f.inviteTopic&&topic&&topic!==f.inviteTopic?'requested':f.inviteStatus;
   plan('invite/'+(status||'unknown'),['inviteStatus']);
   if(status==='accepted'){
    after=f.after==='bank'?'after i bank':f.after==='inventory'?'after this inv':'';
    if(after){support.push('after');atLimit('defer',after,"yeah, "+after)}
    else atLimit('joined',"i'm in","yeah i'm in");
   }else if(status==='expired'||status==='declined')atLimit('declined','nah','not this time');
   else if(status==='completed')atLimit('played','done','already finished');
   else if(f.busy)atLimit('busy','sec','busy right now');
   else atLimit('tentative','maybe','maybe in a bit');
  }else if(intent==='outcome'){
   var act=f.action||{};
   if(!has({trade:1,purchase:1,cook:1},act.kind))return silent('unknown-action');
   status=act.status;plan('action/'+act.kind+'/'+status,['action.kind','action.status','action.confirmed']);
   if(status==='completed'&&act.confirmed===true)atLimit('done','done',act.kind==='cook'?'cooked it':act.kind==='trade'?'trade went through':'bought it');
   else if(status==='burnt'&&act.kind==='cook'&&act.confirmed===true)atLimit('burnt','burnt it','ah i burned it');
   else if(status==='failed'&&act.confirmed===true)atLimit('failed','failed',"didn't work");
   else atLimit('pending','not yet','still waiting');
  }else return silent('unknown-intent');
  if(repeat&&!o.direct&&!o.repeat)return silent('repeated-meaning');
  if(!best)return silent('no-valid-phrase');
  var lines=best.lines,cap=roll()<(v.caps||0),punct=roll()<(v.punctuation||0),t;
  for(var k=0;k<lines.length;k++){
   t=lines[k];if(cap)t=t.charAt(0).toUpperCase()+t.slice(1).replace(/\bi\b/g,'I');
   if(punct&&t.length<limit&&/[a-z0-9]$/i.test(t))t+=warm>0.82&&intent==='greet'?'!':'.';
   lines[k]=t;
  }
  if(split&&lines.length===1&&(intent==='greet'||intent==='thank')&&typeof LWVoice!=='undefined'&&LWVoice.slip){
   var slip=LWVoice.slip(v,lines[0],roll());
   if(slip&&slip.repair&&valid([slip.text,slip.repair],limit))lines=[slip.text,slip.repair];
  }
  return {text:lines.join('\n'),lines:lines,meaning:meaning,frame:best.frame,support:support,reason:'answer',candidates:tried};
 }
 return {render:render,valid:valid,collocation:function(s){return collocation(s,false)}};
})();
