// The new trade wording, spoken through the real chat ingress, then a real two-screen trade.
function labScenario(t,live,p){
 var z=lab;if(!z.ph){z.ph='pick';z.at=t;z.n=0}
 function bag(b,id){return Number(b.getInventory().getAmount(id))}
 function calm(v){return !v.b.inCombat()&&!v.pending12&&!v.activity14&&!v.nativeTrade14&&!v.studyTrip16&&!v.training11&&!v.before11&&!v.b.getWalkingQueue().hasPath()&&!v.b.getPulseManager().hasPulseRunning()&&v.b.getInventory().freeSlots()>6}
 if(z.v){z.v.next=age+30;if(t%4===0)labMove(p,z.v.b)}
 if(z.ph==='pick'){
  var v=live.filter(calm)[0];if(!v)return true;
  z.v=v;v.b.getInventory().add(new Item(379,3));v.r11.produced=v.r11.produced||{};v.r11.produced[379]=3;v.r11.want12=null; // Fixture: three lobsters it made itself.
  if(bag(p,995)<1)p.getInventory().add(new Item(995,100000));
  labSay('NOTE',['surplus',tradeSurplus21(v.r11,v.b.getInventory())]);
  z.ph='talk';z.at=t;z.script=z.round===2?['what are you selling','can you take less','no']:['what are you selling','can you take less','yes'];labMove(p,v.b);return true}
 if(z.ph==='talk'){
  if(z.wait&&t<z.wait)return true;
  if(z.q){var got=lab.lines.slice(z.from).filter(function(q){return q[1]===nick(z.v.b)});labSay('CHAT',[z.q,got.length?got[0][2]:'(silence)']);z.last=got.length?got[0][2]:'';
   labOK(z.last&&!/click|choose|say "|screen|I can (sell|buy)|gp total|\(\d+s\)/i.test(z.last),'natural answer to "'+z.q+'": '+z.last);z.q=null}
  if(!z.script.length){var q=tradeQuote22(p,z.v.b,false);
   if(z.round===2){labOK(!q,'plain "no" cancels the offer');z.ph='yesalone';return true}
   labOK(q&&q.agreed&&!q.pending,'plain "yes" agrees the price');z.gp=q?q.gp:0;z.ph='open';return true}
  labMove(p,z.v.b);z.q=z.script.shift();z.from=lab.lines.length;labHear(nick(z.v.b)+', '+z.q);z.wait=t+20;return true}
 if(z.ph==='open'){
  z.lob=[bag(p,379),bag(z.v.b,379)];z.cash=bag(p,995);z.v.pending12=null;z.v.before11=null;z.v.training11=null;labMove(p,z.v.b);
  labOK(nativeTradeStart14(p,z.v.b)&&!!tradeModule14(p),'Trade opens the native trade window without any spoken hint');
  var m=tradeModule14(p);if(!m){z.ph='end';return true}
  m.getContainer().offer(p.getInventory().getSlot(new Item(995)),z.gp);z.ph='accept';z.at=t;return true}
 if(z.ph==='accept'){
  var m=tradeModule14(p);
  if(!m){var d=[bag(p,379)-z.lob[0],z.lob[1]-bag(z.v.b,379),z.cash-bag(p,995)];labOK(d[0]===3&&d[1]===3&&d[2]===z.gp,'trade settled: 3 lobsters for '+z.gp+' gp '+JSON.stringify(d));z.round=2;z.ph='pick2';z.at=t;return true}
  if(!m.isAccepted()&&(t-z.at)%8===4)m.setAccepted(true,true);
  if(t-z.at>120){labOK(false,'trade did not finish, stage '+m.getStage());z.ph='end'}
  return true}
 if(z.ph==='pick2'){if(t-z.at>30){z.v=null;z.wait=0;z.ph='pick'}return true}
 if(z.ph==='yesalone'){ // Without an open offer, yes and no belong to ordinary conversation.
  labOK(tradeTalk21({b:z.v.b,index:-2,w:z.v.w},'yes',p,z.v.r11,last.seconds)===null&&tradeTalk21({b:z.v.b,index:-2,w:z.v.w},'no',p,z.v.r11,last.seconds)===null,'yes and no are left alone without an offer');
  // A yes to each kind of invitation reaches the existing join checks.
  var row={b:z.v.b,index:-2,w:z.v.w,name:nick(z.v.b)};
  [['group',-1],['cooperate',10],['challenge',10]].forEach(function(k){
   prompt22={actor:p,who:nick(p),bot:z.v.b.getUid(),name:nick(z.v.b),at:last.seconds,topic:k[0],skill:k[1]};labMove(p,z.v.b);
   var a=peerReply22(row,'yes',p,z.v.r11,last.seconds);labOK(a&&!/\bsay\b|\btype\b/i.test(a),'yes to a '+k[0]+' invitation: '+a)});
  z.ph='ad';z.at=t;z.v=null;z.from=lab.lines.length;return true}
 if(z.ph==='ad'){ // Fixture: treat the spot as a market and give one worker stock, then run the real advert code.
  if(!z.ads){z.ads=[];z.k=0;z.can=canAdvertise25;canAdvertise25=function(){return true}}
  var w=live.filter(function(v){return v.w.home6&&free20(v.b)})[0]||live.filter(function(v){return free20(v.b)})[0];if(!w)return true;
  if(t%8===0){labMove(p,w.b);var h=w.w.home6||(w.w.home6={stock:0}),old=h.stock;h.stock=5;var c=ctx6(p),n=lab.lines.length;c.tradeAt=0;reply=null;lastSpeak=0;c.p=p;
   try{socialTick6(c)}finally{h.stock=old}
   var said=lab.lines.slice(n)[0];z.k++;if(said)z.ads.push(said[2]);
   if(z.k>=24){canAdvertise25=z.can;labOK(z.ads.length>5&&z.ads.every(function(q){return !/click|choose/i.test(q)}),'adverts: '+z.ads.filter(function(q,i,a){return a.indexOf(q)===i}).join(' | '));z.ph='end'}}
  return true}
 if(z.ph==='end'){labEnd();return true}
 return true
}
