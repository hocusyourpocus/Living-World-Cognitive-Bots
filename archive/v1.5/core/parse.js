/* Bounded, closed-domain interpretation. Context contains licensed concepts
 * and typed values, not raw player messages. Thread scoping belongs to chat. */
var LWParse=(function(){
 'use strict';
 function amount(token){
  var m=/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,3}))?([km]?)$/.exec(token);
  if(!m||m[2]&&!m[3])return 0;
  var mult=m[3]==='k'?1000:m[3]==='m'?1000000:1;
  var n=Number(m[1].replace(/,/g,''))*mult+Number(((m[2]||'')+'000').slice(0,3))*(mult/1000);
  return n>0&&n<=2147483647&&n===Math.floor(n)?n:0;
 }
 function parse(text,ctx,f){
  f=f||{};ctx=ctx||{};
  var p={intent:'unknown',topic:'',subject:'self',qty:0,prep:'',missing:'',meaning:'',target:0,requestedLevel:0,
   lastSkill:LWLex.kind(ctx.lastSkill)==='skill'?ctx.lastSkill:'',secondary:'',negated:false,confidence:'low'};
  function done(intent,topic,missing){
   p.intent=intent;p.topic=topic||'';p.missing=missing||'';
   p.meaning=[p.intent,p.subject,p.topic,p.prep,p.qty,p.missing].join('/');
   if(intent!=='reject'&&intent!=='unknown')p.confidence=missing?'ambiguous':'matched';
   if(LWLex.kind(topic)==='skill'&&p.subject==='self')p.lastSkill=topic;
   return p;
  }
  function ask(what){return done('clarify','',what)}
  if(typeof text!=='string'||text.length>512||/[\x00-\x08\x0b-\x1f<>]|::|https?:|www\.|^\s*[\/!]|(?:\bsay|\brepeat|\becho|\btype|\bcopy)\s/i.test(text))return done('reject');
  var words=LWLex.tokens(text);
  if(!words.length||words.length>80)return done('unknown');
  var s=' '+words.join(' ')+' ';
  if(/ (nvm|cancel|never mind|nevermind|got some|found some|forget it|dont need|stop|leave me alone|sold out|no longer) /.test(s))return done('cancel');
  if(/ (password|passcode|email|phone|irl|discord|address|weather|politics|bank balance|real name|credit card|account details|heard|rumour|rumor|told me) /.test(s))return done('reject');
  var fixed=LWLex.phrase(words);
  if(!fixed&&words.length>2){
   var start=/^(?:hi|hey|yo|so|btw|mate|guys|hello|hiya)$/.test(words[0])?1:0;
   var stop=words.length-(/^(?:mate|please|pls|plz|guys|dude|bro)$/.test(words[words.length-1])?1:0);
   if(start||stop<words.length)fixed=LWLex.phrase(words.slice(start,stop))
  }
  var tag=fixed&&fixed.tag;
  if(fixed){
   // Never interpret a resident's statement as a question to someone else.
   if(tag==='position'||tag==='doing'||tag==='questing'){
    if(tag==='doing'&&text.indexOf('?')>=0&&words[0]!=='im'&&words.indexOf('my')<0)return done('training',fixed.topic);
    return done('unknown',fixed.topic)
   }
   if(tag==='sell'&&/ selling /.test(s)&&text.indexOf('?')>=0)tag='buy';
   if(tag==='buy'||tag==='price'||tag==='sell')p.prep=fixed.prep;
   return done(tag,fixed.topic)
  }
  var tokens=LWLex.scan(words,ctx,true),tags={},skill='',item='',game='',prep='',location='',ambiguous=false,multi=false,nums=[],invalid=false,covered={};
  for(var i=0;i<tokens.length;i++){
   var a=tokens[i],name=a.label;tags['$'+name]=true;
   if(a.kind==='ambiguous')ambiguous=true;
   if(a.kind==='skill'){
    if(skill&&skill!==name)multi=true;
    skill=name;
   }
   if((a.kind==='item'||a.kind==='resource')&&name!=='coins'){
    if(item&&item!==name)multi=true;item=name;
    for(var j=a.at;j<a.end;j++)covered[j]=true;
   }
   if(a.kind==='activity')game=name;
   if(a.kind==='location')location=name;
   if(a.kind==='concept'&&(name==='raw'||name==='cooked'||name==='burnt')){
    if(prep&&prep!==name)multi=true;
    prep=name;
   }
  }
  for(i=0;i<words.length;i++){
   if(covered[i]||!/^[0-9]/.test(words[i])||words[i]==='2'&&words[i-1]==='want')continue;
   var n=amount(words[i]);
   if(!n)invalid=true;
   else nums.push(n);
  }
  var selfSkill=LWLex.kind(f.skill)==='skill'?f.skill:'';
  if(tags['$trade cancellation']||tags['$never mind']||tags['$quiet please']||tags['$wrong chat']||tags['$got some']&&(!item||ctx.intent==='buy'))return done('cancel');
  if(tags['$level requirement'])return done('requirement');
  if(!multi&&!item&&!skill&&!game){
   if(tags['$gained a level']||tags['$level up'])return done('recognize');
   if(tags['$are you there']||tags['$anyone here']||tags['$are you away']||/ (u still there|u there|anyone around) /.test(s))return done('presence');
   if(tags['$ready check'])return done('ready');
   if(tags.$goodbye||tags['$good night']||tags['$see you tomorrow']||tags['$logging off']||tags['$have to go'])return done('farewell');
   if(tags['$back soon']||tags.$away)return done('pause');
   if(tags.$back)return done('welcome');
   if(tags['$good luck']||tags['$have fun']||tags['$welcome back'])return done('ack');
   if(tags['$good game']||tags['$good fight']||tags['$good luck have fun'])return done('sportsmanship',tags['$good fight']?'fight':tags['$good game']?'game':'luck');
   if(tags['$how are you'])return done('checkin',selfSkill)
  }
  for(i=0;i<tokens.length;i++){
   if(tokens[i].kind==='action'&&/ (help with|tips on|tips for|advice on|advice for) /.test(s))return done('actionAdvice',tokens[i].label);
   if(tokens[i].kind==='creature'&&/ (where|seen|find) /.test(s))return done('sighting',tokens[i].label)
  }
  if(/ (am i|im training|my|what i am|i training|did i|do i|i doing) /.test(s))p.subject='player';
  var visible=p.subject==='self'?selfSkill:LWLex.kind(f.playerSkill)==='skill'?f.playerSkill:'';
  var training=tags.$training||tags['$training question']||/ (working on|doing|training|training today|working towards|train|up to) /.test(s);
  var prev=ctx.intent||'',prevTrade=prev==='buy'||prev==='sell',prevItem=/^(item|resource)$/.test(LWLex.kind(ctx.topic))?ctx.topic:'';
  var chosen=skill||(p.subject==='self'?p.lastSkill:'')||visible;
  if(/ (not|dont|cant|wont|cannot|never|no more|isnt|didnt|wouldnt|shouldnt|arent) /.test(s)){p.negated=true;return done('decline')}
  if(tags['$where are you']&&!item&&!location)return done('location');
  if(ambiguous)return ask('activity');
  // A quest question must never fall through to the general "doing" rule.
  var namedQuest='';
  for(i=0;i<tokens.length;i++)if(tokens[i].kind==='quest')namedQuest=tokens[i].label;
  if(/ (quest|questing|quests) /.test(s)||namedQuest){
   if(/ (where|location|start) /.test(s))return ask('activity');
   if(!namedQuest&&!/ (what|which|doing|on|questing) /.test(s))return done('unknown');
   return done('quest',namedQuest);
  }
  if(/^( hows it going | how are things | how are you doing | how r u | how you doing | how are you | hows the grind | how goes it )$/.test(s))return done('checkin',visible);
  if(/^ (nice|sweet|well done|cool|awesome|grats dude|nice one|well played) $/.test(s))return done('ack');
  if(/^ (got any food|any food|have any food|spare food|got food|got any spare food) $/.test(s))return done('food');
  if(multi)return ask(skill?'skill':'item');
  if(tags['$food request']&&!item)return done('food');
  if(tags['$progress check']&&!skill&&!item)return done('checkin',visible);
  if(tags['$advice request']||skill&&/ (how do i train|how do you train|how do u train|tips for|advice for|how should i train|training tips) /.test(s))return done('advice',skill||visible);
  var level=tags.$level||tags['$level question']||tags['$combat level']||tags['$total level']||/ (lev|lvling|lvl|level|levels) /.test(s);
  var goal=tags.$goal||tags['$goal question']||/ (going for|go for|going to get|aiming for|trying for|training to|going to|getting to|trying to reach) /.test(s)&&nums.length;
  var sale=tags.$sell||/ (selling|sell|wts) /.test(s),buy=tags.$buy||/ (buying|buy|wtb) /.test(s),price=tags['$how much']||tags['$price inquiry']||/ (worth|hm|price|cost|prices|how much) /.test(s);
  var target=skill||visible;
  if(tags['$how long']||/ (how long|eta|take long|how much longer) /.test(s))return done('eta',chosen);
  if(tags.$why||/ (why|what for|how come) /.test(s)){
   if(prevTrade&&!skill)return ask('item');
   if(nums.length&&(nums.length!==1||f.goal!==nums[0]))return ask('goal');
   return chosen?done('why',chosen):ask('goal');
  }
  if(tags['$combat level']||tags['$total level'])return ask('skill');
  if(goal||prev==='goal'&&price&&!item){
   if(nums.length>1||invalid||nums[0]>99)return ask('goal');
   p.target=p.requestedLevel=p.qty=nums[0]||0;
   return chosen?done('goal',chosen):ask('skill');
  }
  if(level||skill&&/ (and|what about|how about|i meant|meant|i mean) /.test(s)&&prev==='level'||/ how (high|good) /.test(s)&&skill){
   if(!skill&&(item||location||game||tags.$quest||/ (his|their|her|that) /.test(s)))return ask('skill');
   if((sale||buy)&&/ (and|also|plus) /.test(s))p.secondary='buy';
   return chosen?done('level',chosen):ask('skill');
  }
  if(price){
   if(!item&&(skill||location||game||tags.$quest||/ (price of|price on|how much for|cost of|pc on) /.test(s)))return ask('price');
   if(!item&&prev==='level'&&!f.quoteTopic)return ask('price');
   p.prep=prep||(!item||item===prevItem?ctx.prep||'':'');
   var quoted=item||prevItem||(LWLex.kind(f.quoteTopic)==='item'?f.quoteTopic:'');
   return quoted?done('price',quoted):ask('price');
  }
  var offer=/ (anyone buying|anybody buying|any1 buying|you buying|u buying|want to sell|i sell|im selling|wts|selling my|i am selling) /.test(s)||sale&&!/ (anyone|anybody|u|you|any1|are|who|whos|someone|somebody) /.test(s)&&text.indexOf('?')<0;
  var amend=prevTrade&&!!(prep||item||nums.length||invalid||/ (actually|instead|only) /.test(s));
  if(sale||buy||amend||/ (have any|got any|need|have you got|do you have) /.test(s)&&(item||prevItem)){
   if(invalid||nums.length>1||/[-+\u2212]\s*\d|[0-9]\s*(?:\/|:)\s*[0-9]|[0-9]\s*[,.]\s+[0-9]/.test(text)||
      nums.length&&/(?:\d\s+(?:k|m|million|thousand)| (?:each|ea|gp|gold|per item|for|at)) /.test(s))return ask('quantity');
   if(prep==='burnt')return ask('item');
   var trading=/ (sell me|sell us|can i buy|looking to buy) /.test(s)?'buy':offer?'sell':sale||buy?'buy':prevTrade?prev:'buy';
   var same=!sale&&!buy&&prev===trading&&(!item||item===prevItem);
   p.prep=prep||(same?ctx.prep||'':'');p.qty=nums[0]||(same&&amount(String(ctx.qty))||0);
   var subject=item||(same?prevItem:'');
   return subject?done(trading,subject):ask('item');
  }
  if(/ (where|whereabouts|wya|where r u|location) /.test(s)){
   if(item||location||tags.$quest||/ (where is|wheres|find|bank|his|her|their) /.test(s))return ask('activity');
   return done('location');
  }
  if(/ (advice|tips|suggest|recommend|best way|good way|make money|making money|make gp|how do i) /.test(s))return done('advice',target);
  if(game&&game!=='training'&&/ (wanna|want|fancy|join|lets|do|play|inv|come|go|queue|team|invite|up for) /.test(s)||game==='castle wars'&&text.indexOf('?')>=0)return done('invite',game);
  if(training)return done('training',skill||visible);
  if(skill&&(words.length<=2||text.indexOf('?')>=0))return done('level',skill);
  if(tags.$hello||tags['$whats up']||tags['$how are you']||tags['$good morning']||tags['$good evening'])return done('greet');
  if(tags.$thanks||tags['$thanks anyway'])return done('thanks');
  if(tags['$well done']||tags.$nice)return done('ack');
  if(prev==='invite'&&(tags['$invitation accepted']||tags['$invitation declined']))return done(tags['$invitation accepted']?'accept':'decline',ctx.topic);
  if(tags.$congratulations)return done('congrats');
  if(prev==='invite'&&(tags.$yes||tags.$no))return done(tags.$yes?'accept':'decline',ctx.topic);
  return done('unknown');
 }
 return {parse:parse,amount:amount};
})();
