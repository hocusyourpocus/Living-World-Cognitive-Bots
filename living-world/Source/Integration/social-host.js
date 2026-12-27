
 function peerKey(who){return code('peer:'+String(who).toLowerCase())}
 function tie(x,who){
  var key=peerKey(who);
  for(var i=0;i<x.ties.length;i++)if(x.ties[i].peer===key)return x.ties[i];
  return null
 }
 function contact(r,who,kind){
  if(!who||!r||String(who).toLowerCase()===String(r.name).toLowerCase())return;
  var x=get(r,true);if(!x)return;
  var key=peerKey(who),q=tie(x,who)||{owner:x.mind.id,peer:key,rev:0,seq:0};
  if(q.last===kind&&now()-q.at<60)return;
  var change=LWGroups.rate(q,{owner:q.owner,peer:key,rev:q.rev,verified:true,seq:++x.serial,kind:kind});
  if(!change||q.rev!==change.expectedRev)return;
  var i=x.ties.indexOf(q);if(i>=0)x.ties.splice(i,1);
  Object.keys(change.changes).forEach(function(f){q[f]=change.changes[f]});
  q.at=now();q.last=kind;q.rev++;x.ties.unshift(q);if(x.ties.length>16)x.ties.pop();
  var ok=kind!=='disagreement'&&kind!=='trade-failed'&&kind!=='no-show';
  if(ok)x.count.social++;
  signal(x,ok?'company':'failure','cooperation',key,ok?1:-1,'company',ok);
  mark11(r)
 }
 function friendBias(r,who){
  var x=get(r,false),q=x&&tie(x,who);
  if(!q)return 0;
  return Math.max(-.55,Math.min(.55,((q.partnership||0)+(q.attendance||0)+(q.mentoring||0)+.35*(q.rivalry||0))*.09))*Math.max(0,1-(now()-q.at)/86400)
 }
 function interest(v,key,q){
  var x=get(v.r11,true);if(!x||!games[key])return q;
  var g=x.mind.goals[0],m=x.mind;
  var boost=Math.min(.52,2*m.weights[9]+m.weights[4]*.6+m.weights[3]*.35);
  if(g&&g.type==='minigame')boost+=.25;
  if(v.invitation16&&v.invitation16.until>now()&&v.invitation16.key===key&&v.invitation16.consent)boost+=v.invitation16.prepared?2.25:1.4;
  return q>0?Math.min(250,q*(.87+boost)):q
 }
 function eligible(v,key,leader){
  if(!v||!v.b||!v.r11||v.r11.role!=='resident'||v.logout13||v.nativeTrade14||v.activity14||v.pending12||v.studyTrip16||v.b.inCombat()||!free20(v.b)||lw15Muted(v.b)||v.b.getSkills().getLifepoints()<=0)return false;
  if(teamFor22(v.b)||raceOf20(v.b)||circle32(v.b))return false;
  if(leader!==v&&(!compatible32([leader.b],v.b)||!adjacent32(leader.b,v.b,8)))return false;
  if(key==='cooking'||key==='fishing')return ok32(v.b,key==='cooking'?7:10);
  return !!(games[key]&&unified14()&&safeDeparture13(v)&&eligibleActivity14(v,key)&&safeFight20(v.b,v.r11)&&
    (!lifeEnabled13()||presenceLW14(v.w).online)&&!waitingLW14(v.rejoin14,200))
 }
 // Membership here means arrival at the local meeting, never match attendance.
 // A minigame request enters the existing admission policy, which may say no.
 function party(list,key){
  if(!lw16On()||!last.settings.chat||!list||list.length<3)return false;
  var founder=list[0],a=get(founder.r11,true),peers=[],lookup={},t=now(),id=++groupNo,k=games[key]||key,leader=a&&a.mind.id;
  if(!a||!eligible(founder,key,founder))return false;
  var min=games[key]?gameDefs14[key].minimum:3;
  for(var j=0;j<Math.min(20,list.length);j++){
   var v=list[j];if(!eligible(v,key,founder)||v.invitation16&&v.invitation16.until>t)continue;
   var r=v.r11,x=get(r,true);if(!x||lookup[x.mind.id]||x.after>t)continue;
   var m=x.mind,social=(m.weights[3]+m.weights[10]+(games[key]?m.weights[9]:m.weights[1]));
   var trust=friendBias(r,founder.r11.name),limit=expiry(v,x,t);
   var willing=limit>t+90+m.stop&&LWMind.draw(m.stream,Math.floor(t/45),157)<Math.min(.96,.5+social*.9+trust);
   var rec=tie(a,r.name),who=m.id;
   if(rec){rec=JSON.parse(JSON.stringify(rec));rec.peer=who}
   var info={id:who,eligible:true,willing:willing,consent:true,canLead:willing,record:rec||null};
   lookup[who]=v;peers.push(info)
  }
  if(peers.length<min)return false;
  function snapshot(){
   return {schema:1,group:id,rev:1,tick:t,draw:hash16(leader+':'+id)%10000,people:peers,available:!!last.settings.chat}
  }
  var spec={id:id,leader:leader,kind:k,min:min,cap:Math.min(peers.length,games[key]?min+1:5),meetBy:t+12,endBy:t+120,open:true};
  if(!groups.open(spec,snapshot()))return false;
  var seq=0,receipt=null,ok=false,roster=[];
  function note(type,name){return {group:id,seq:++seq,type:type,id:name,verified:true}}
  try{
   for(j=0;j<56;j++){
    var out=groups.step(id,snapshot(),receipt);receipt=null;
    if(!out||!out.request)break;
    var req=out.request,actor=lookup[req.id];
    if(!actor||!eligible(actor,key,founder))break;
    var msg=groups.dispatch(req,snapshot());if(!msg)break;
    if(msg.type==='travel'){
     if(actor!==founder&&!adjacent32(actor.b,founder.b,8))break;
     receipt=note('arrive',msg.id)
    }else if(msg.type==='invite'){
     var agreed=peers.some(function(q){return q.id===msg.id&&q.willing});
     stats.invited++;receipt=note(agreed?'accept':'decline',msg.id);
     var ix=get(actor.r11,true);ix.after=t+60;mark11(actor.r11)
    }else if(msg.type==='start'){
     var state=groups.view(id);if(!state||state.arrived.length!==state.roster.length)break;
     roster=state.roster.map(function(who){return lookup[who]});
     if(!roster.every(function(v,i){return eligible(v,key,founder)&&compatible32(roster.slice(0,i).map(function(w){return w.b}),v.b)}))break;
     if(games[key]){
      roster.forEach(function(w){w.invitation16={key:key,kind:key,allowed:true,slot:true,consent:true,until:t+120}});
      ok=true
     }else ok=begin32(roster.map(function(w){return w.b}),key==='cooking'?7:10,false);
     if(ok){
      stats.groups++;
      roster.forEach(function(w){
       var ix=get(w.r11,true);ix.after=t+300;
       event(ix,'invite',k,'accepted',false);mark11(w.r11)
      })
     }
     break
    }
   }
  }finally{
   // Release local recruitment holds. Native sessions now own all membership.
   if(groups.view(id))groups.step(id,snapshot(),note('failed',leader))
  }
  return ok
 }
 function organize(){
  if(!lw16On()||now()<nextParty||!last.settings.chat||typeof residents==='undefined'||!residents.length)return;
  var t=now();nextParty=t+6;
  for(var i=0;i<Math.min(12,residents.length);i++){
   var v=residents[(cursor++)%residents.length];
   if(!v||!v.r11||!v.b||!free20(v.b)||!v.r11.individual16)continue;
   var x=get(v.r11,false);if(!x||x.after>t||x.mind.weights[3]+x.mind.weights[9]+x.mind.weights[10]<.17)continue;
   var skill=partnerSkill22(v.r11),key=skill===7?'cooking':skill===10?'fishing':null;
   if(!key||x.mind.weights[9]>.2){
    var keys=Object.keys(games);
    for(var j=0;j<keys.length;j++){var g=keys[(j+x.mind.stream+Math.floor(t/60))%keys.length];if(eligible(v,g,v)){key=g;break}}
   }
   if(!key||!eligible(v,key,v))continue;
   var actors=[v],near=RM.getLocalPlayers(v.b,8).iterator();
   for(var n=0;near.hasNext()&&n<32;n++){
    var b=near.next();if(!b||!b.isArtificial()||b===v.b)continue;
    var row=byUid11[b.getUid()];if(row&&row.v&&row.v.b===b)actors.push(row.v)
   }
   if(actors.length>=3){party(actors,key);return}
  }
 }
 function tone(r,style){
  var x=get(r,false);if(!x)return;
  var a=x.mind,mood=a.mood,dt=now()-a.now;
  var value=(Math.max(0,mood[2]-dt)-Math.max(0,mood[1]-dt))*.003;
  style.warm=Math.min(1,Math.max(0,style.warm+Math.max(-.26,Math.min(.26,value))+.25*a.weights[3]));
  style.brief=Math.min(1,Math.max(0,style.brief+.18*a.weights[7]-.1*a.weights[10]))
 }
 function wear(v,id,slot){
  if(slot===13||!v.r11||v.b.getEquipment().getAmount(id)<=0)return;
  var x=get(v.r11,true);if(!x)return;
  var item='i'+id,h=x.mind.history;
  if(x.worn===item)return;
  x.worn=item;x.count.equipment++;
  if(slot===3||!h.gear.signature)LWHistory.prefer(h,{owned:[item]},item,false);
  if(x.lost===item)x.lost=null;
  event(x,'activity',item,'settled',false);mark11(v.r11)
 }
 function gear(v,rows,choice,armour){
  if(!choice||!v.r11)return choice;
  var x=get(v.r11,true);if(!x)return choice;
  var h=x.mind.history.gear,owned=[],sets=[],id,held=null,t=now();
  for(var i=0;i<rows.length;i++){
   var row=rows[i];if(!row.eligible||!row.usable)continue;
   id='i'+row.id;
   if(row.held||row.banked){
    if(row.held)held=row;
    owned.push(id);
    sets.push({id:id,items:{slot:id},allowed:true,safe:true,compatible:true,color:colour(row.id)})
   }
  }
  var s={slots:['slot'],equipped:{},required:{},sets:sets,owned:owned,tick:t,revision:x.turn};
  var preference=LWHistory.chooseGear(x.mind.history,s);
  if(choice.source!=='held'&&held&&preference&&preference.id==='i'+held.id){
   // Never trade down mandatory protection or change weapon compatibility.
   var priceRow=rows.filter(function(o){return o.id===choice.id})[0];
   if(priceRow&&priceRow.price>0){
    var save=Math.min(wallet(v),100+Math.floor(wallet(v)*x.mind.weights[11]));
    var bid=LWHistory.offer(x.mind.history,{tick:t,revision:x.turn,item:'i'+choice.id,owned:owned,allowed:true,safe:true,compatible:true,cost:priceRow.price,available:wallet(v),reserve:save});
    if(!bid||h.signature===preference.id&&x.mind.weights[8]>.17&&x.turn%4!==0||armour&&h.color&&h.color===colour(held.id)&&x.turn%3===1)return {id:held.id,source:'held'}
   }
  }
  return choice
 }
 function colour(id){
  var s=String(tradeItem21(id)||'').toLowerCase();
  var match=/(?:^| )(red|blue|green|black|white|gold)(?: |$)/.exec(s);
  if(match)return match[1];
  if(/^dragon /.test(s))return 'red';if(/^rune /.test(s))return 'blue';if(/^adamant /.test(s))return 'green';
  return ''
 }
 function loss(v){
  var r=v.r11,x=get(r,false);if(!x)return;
  var token=x.mind.history.gear.signature;
  if(!token||x.lost===token)return;
  var id=Number(token.slice(1)),b=v.b;
  if(!id||b.getEquipment().getAmount(id)||b.getInventory().getAmount(id)||b.getBank().getAmount(id))return;
  event(x,'loss',token,'settled',false);x.lost=token;signal(x,'failure','risk','s'+x.lastPick,.7,null,false);mark11(r)
 }
