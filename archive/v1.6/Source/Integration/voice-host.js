
 function history(x,topic,kind,stage,b){
  if(!topic)return null;
  var h=x.mind.history,ctx={channel:'public',tick:now(),message:'q'+x.serial,revision:x.serial,topic:topic,goal:x.mind.goals.length?x.mind.goals[0].target:null};
  if(kind)ctx.kind=kind;if(stage)ctx.stage=stage;
  if(/^i\d+$/.test(topic)&&b&&b.getEquipment&&b.getBank){
   var id=Number(topic.slice(1)),worn=b.getEquipment().getAmount(id)>0,carried=b.getInventory().getAmount(id)>0,banked=b.getBank().getAmount(id)>0;
   ctx.owned=worn||carried||banked?[topic]:[];ctx.equipped=worn?[topic]:[]
  }
  var draft=LWHistory.propose(h,ctx);
  return draft&&LWHistory.revalidate(h,draft,ctx)?draft:null
 }
 function item(k){if(!k||!/^i\d+$/.test(k))return '';
  var s=String(tradeItem21(+k.slice(1))).toLowerCase();
  return /^[a-z0-9 ()'-]{2,29}$/.test(s)&&!/^item [0-9]+$/.test(s)?s:''
 }
 function wording(g){
  if(!g)return '';
  if(g.type==='skill')return g.amount+' '+String(skillKeys12[+g.target.slice(1)]).toLowerCase();
  return {equipment:'a change of gear',wealth:'some savings',social:'more time with people',collection:'a stash of supplies',minigame:'a minigame round'}[g.type]||''
 }
 function respond(row,t,p,r,w,prior,style,seed){
  var b=row.b,answer='',modes=[],x=get(r,true);if(!x)return null;
  var m=x.mind,h=m.history,g=m.goals[0],tag=primary(m),mot=names[tag],k=x.lastPick,skill=k>=0?String(skillKeys12[k]).toLowerCase():'';
  var q=prior&&prior.personal16,delta=now()-m.now,frame='',id=null,xp=null;
  function say(what,list,subject){frame=what;id=subject||null;modes=list}
  var canon=LWLex.tokens(t).join(' '),why=/^(why|why tho|why though|how come|what for)$/.test(canon);
  if(/^(wanna play castle wars|coming to castle wars|cw with me|come castle wars|want to play castle wars)$/.test(canon)&&typeof byUid11!=='undefined'){
   var host=byUid11[b.getUid()],v=host&&host.v,sc= v&&v.b===b&&typeof scene==='function'&&scene(b);
   if(!sc||!free20(b)||no32(r,nick(p)))return null;
   var crowd=activityCounts14.cw||{},can=typeof unified14==='function'&&unified14()&&eligibleActivity14(v,'cw')&&safeDeparture13(v)&&safeFight20(b,r);
   var plan=outing(v,{kind:'cw',slot:(crowd.online||0)<gameDefs14.cw.limit,allowed:!!can,consent:true,until:now()+12,trust:friendBias(r,nick(p))},!!nearest(b,sc.bank,99,35),true);
   if(plan==='range')say('outing',['might cook my fish first','thinking of cooking these first']);
   else if(plan==='bank-sell')say('outing',['might sell my catch first','thinking of banking these fish']);
   else if(plan==='castle-wars')say('outing',['sounds fun, need to bank first','maybe after i bank']);
   else return null
  }else if(why&&q&&q.type==='motive')say('reason',['just enjoy '+mot,'guess i like '+mot,'mostly for fun, i like '+mot]);
  else if(why&&q&&q.type==='setback'&&x.lastFail&&q.subject==='s'+x.lastFail.k)
   say('reason',['couldnt get that training going','didnt work out that time']);
  else if(why&&q&&q.type==='goal'&&g&&q.subject===g.id)
   say('reason',g.type==='skill'?['want to get that skill up','working on my levels']:g.type==='wealth'?['want some gp to spare','saving for later']:g.type==='social'?['more fun with company','better than training alone']:g.type==='minigame'?['feel like playing a round','i like having a team']:g.type==='collection'?['i like having spares','saves a trip later']:['want to try different gear','i like changing my setup']);
  else if(q&&(q.type==='sale'||q.type==='purchase')&&/^(still got it|do you still have it|still have it|are you wearing it|do u still have it)$/.test(canon)){
   var live=history(x,q.subject,q.type,'settled',b);
   if(!live)return '';
   say('possession',live.possession==='equipped'?['wearing it now','got it on atm']:live.possession==='owned'?['yeah still got one','yep, got one']:live.possession==='former'?['dont have one now','none left atm']:['not sure right now'])
  }
  else if(/^(what do (you|u) enjoy( most)?|what do (you|u) like doing|what kind of player are you|what motivates you|what are you into|fav activity|favourite activity|favorite activity)$/.test(canon))
   say('motive',['mostly '+mot,'i like '+mot,'probably '+mot,'into '+mot+' atm']);
  else if(/^(what are (you|u) saving (for|up for)|long term goal|what is your ambition|whats your ambition|any big plans|what are your long term goals|what are you working towards)$/.test(canon)){
   if(!g)say('idle',['havent picked one yet','still deciding','nothing set yet']);
   else if(canon.indexOf('saving')>=0&&g.type!=='wealth'&&g.type!=='equipment')say('idle',['no big purchase planned','nothing specific atm']);
   else say('goal',['aiming for '+wording(g),'working towards '+wording(g),'hoping for '+wording(g)],g.id)
  }else if(/^(why (did you choose|do you do|pick) that|why that (skill|activity)|why train that|why are you doing that)$/.test(canon)&&skill&&r.curriculum12&&r.curriculum12.skill===k){
   say('choice',x.reason==='experience'?['had some luck with '+skill,'that went well before']:x.reason==='goal'?['fits my plans','working on a goal']:x.reason==='routine'?['used to doing '+skill,'its a familiar one']:x.reason==='preference'?['felt like '+skill,'in the mood for '+skill]:['seemed worth a try','thats the plan for now'])
  }else if(/^(frustrated|how are things going|are you bored|are you frustrated|how is training going|hows training going|are you enjoying it|how is the grind)$/.test(canon)){
   var mood=m.mood;
   if(mood[3]>delta+25)say('mood',['taking it carefully for now','trying to stay safe']);
   else if(mood[1]>delta+10)say('mood',['bit frustrating atm','had a rough go just now']);
   else if(mood[0]>delta+10)say('mood',['could do with a change','getting a bit bored']);
   else if(mood[6]>delta+5)say('mood',['going pretty well','happy with it so far']);
   else say('mood',['going ok','cant complain','doing alright','not too bad'])
  }else if(/^(what went wrong|any setbacks|what did you fail at|what was tricky|what went badly)$/.test(canon)){
   if(x.lastFail&&history(x,'s'+x.lastFail.k,'activity','failed',b)){
    var past=String(skillKeys12[x.lastFail.k]).toLowerCase();
    say('setback',[past+' gave me trouble','got stuck trying '+past], 's'+x.lastFail.k)
   }else say('unknown',['nothing i can recall','cant think of one'])
  }else if(/^(what worked last time|what worked for you|what have you learned|any luck lately)$/.test(canon)){
   if(x.seen&&(xp=history(x,'s'+x.seen.k,'activity','settled',b))){
    var learned=String(skillKeys12[x.seen.k]).toLowerCase();
    say('learned',['got some '+learned+' xp',learned+' worked out for me','made progress in '+learned])
   }else say('unknown',['still figuring it out','too soon to say'])
  }else if(/^(what did you (buy|sell)( last)?|last purchase|last sale|what have you (bought|sold))$/.test(canon)){
   var buy=/buy|bought|purchase/.test(canon),what=buy?'purchase':'sale',codeItem=buy?x.lastBuy:x.lastSale;
   var proof=history(x,codeItem,what,'settled',b),label=item(codeItem);
   if(!proof||!label)say('unknown',['cant remember right now','nothing i remember']);
   else say(what,buy?['bought '+label,'picked up '+label]:['sold '+label,'managed to sell '+label],codeItem)
  }else if(/^(what did you lose|lost anything|did you lose anything|how do you feel about losing it)$/.test(canon)){
   var lost=item(x.lost);
   if(lost&&history(x,x.lost,'loss','settled',b))say('loss',['miss my '+lost,'lost my '+lost]);
   else say('unknown',['nothing i remember losing','nothing comes to mind'])
  }else if(/^(any achievements|any levels lately|anything to celebrate|levelled up lately)$/.test(canon)){
   var lv=x.levelUp,proofUp=lv&&lv.k>=0&&lv.k<24&&lv.lv>=2&&lv.lv<=99&&history(x,'s'+lv.k,'activity','settled',b);
   if(proofUp&&Number(b.getSkills().getStaticLevel(lv.k))>=lv.lv)say('level',['got '+lv.lv+' '+String(skillKeys12[lv.k]).toLowerCase(),'hit '+lv.lv+' '+String(skillKeys12[lv.k]).toLowerCase()]);
   else say('unknown',['nothing big i can think of','nothing comes to mind'])
  }else if(/^(favou?rite (gear|outfit|weapon)|fav gear|what gear do you like|what is your favou?rite weapon|any treasured items)$/.test(canon)){
   var gear=item(h.gear.signature);
   if(gear)say('gear',['pretty fond of my old '+gear,'i like the '+gear]);
   else say('gear',['still trying stuff out','havent picked a favourite'])
  }else if(/^(favou?rite colou?r|fav colou?r|what colou?r do you like)$/.test(canon))say('colour',[h.gear.color+' for me','i like '+h.gear.color]);
  else if(/^(where do you usually bank|fav bank|favourite bank|favorite bank)$/.test(canon)){
   if(x.bank&&history(x,'bank','activity','settled',b)&&/^[a-zA-Z ]{2,24}$/.test(x.bank))say('bank',['banked near '+x.bank+' before','used the bank near '+x.bank]);
   else say('unknown',['no usual spot yet','depends where i am'])
  }else if(/^(who do you trust|who are your rivals|who do you dislike|show me your bank|how much money do you have)$/.test(canon))return '';
  else if(/^(what was your last minigame|any minigames lately|what did you play last)$/.test(canon)){
   var latest=null,keys=Object.keys(games);
   for(var j=0;j<keys.length;j++){var e=history(x,keys[j],'activity','settled',b);if(e&&(!latest||e.seq>latest.seq))latest=e}
   if(latest)say('game',['played '+gameDefs14[latest.topic].name,'finished a round of '+gameDefs14[latest.topic].name]);
   else say('unknown',['cant recall one','nothing i remember playing'])
  }else if(/^(do you like teaming up|want some company|prefer groups|are you a solo player)$/.test(canon))
   say('social',m.weights[3]+m.weights[10]>.2?['i like having company','groups are more fun']:['usually go solo','depends what im doing']);
  else return null;
  var a=lw15Thread(p,b,false),prev=a&&a.history.length?a.history[a.history.length-1].line:null;
  for(var i=0;i<modes.length;i++){
   answer=modes[(seed+i)%modes.length];
   if(style.caps>.5)answer=answer.charAt(0).toUpperCase()+answer.slice(1);
   if(style.punctuation>.58)answer+='.';
   if(answer!==prev)break
  }
  if(answer===prev||!answer||!lw15Fits(answer,row.name)||/[\r\n<>]/.test(answer))return '';
  row.lw15Draft={p:p,b:b,r:r,line:answer,frame:'individual.'+frame,meaning:'individual.'+frame,parsed:{intent:'individual',personal16:{type:frame,subject:id}},token:'',friend:false};
  stats.answers++;return answer
 }
 function guard(fn,base,args){
  try{return fn.apply(null,args)}catch(e){
   stats.errors++;
   if(stats.errors<=3&&typeof fault20==='function')fault20('individuality',e);
   return base
  }
 }
 function run(name,base){
  if(!lw16On()&&!(name==='pick'&&lw16Mode==='observe'&&lw15Enabled()))return base;
  return guard(api[name],base,Array.prototype.slice.call(arguments,2))
 }
 var api={settlement:settlement,visit:visit,bankChoice:bankChoice,peerReceipt:peerReceipt,outing:outing,sortRoute:sortRoute,stop:stop,afterGroup:afterGroup,get:get,action:action,pick:pick,chosen:chosen,contact:contact,bias:friendBias,bank:bank,receipt:receipt,route:route,
  interest:interest,organize:organize,party:party,tone:tone,wear:wear,gear:gear,loss:loss,respond:respond,
  decide:decide,history:history,stats:stats,run:run};
 return api
}());
