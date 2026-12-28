function labScenario(t,live,p){
 var z=lab;
 function bag(v,id){return Number(v.b.getInventory().getAmount(id))+Number(v.b.getEquipment().getAmount(id))+Number(v.b.getBank().getAmount(id))}
 function usable(v){return !v.pending12&&!v.before11&&!v.nativeTrade14&&!v.activity14&&!v.b.inCombat()&&v.b.getInventory().freeSlots()>1&&bag(v,1333)===0}
 if(z.step===0){
  z.v=live.filter(usable)[0];if(!z.v)return true;
  z.v.b.getSkills().setStaticLevel(0,40);z.v.b.getSkills().setLevel(0,40); // Fixture only: may wield rune.
  // No stock: money ready, nothing may be created.
  labDream(z.v,1333,lw17.peek(1333)*3,0);labMove(p,z.v.b);lab.g=labGP();lab.c=z.v.w.cash;supplyBudget12=8;
  lw17.run('shop',null,z.v);
  labOK(bag(z.v,1333)===0&&z.v.w.cash===lab.c&&stock(1333)===0,'no stock: nothing bought or created');
  labOK(!z.v.r11.want12&&z.v.r11.real17.dream.ready>0&&labGP()===lab.g,'no stock: no order left behind, GP unchanged');
  // One in stock.
  put(1333,1);z.v.look17=0;z.v.r11.bankReady=true;z.v.r11.atBank=age;var before=z.v.w.cash,gp=S.gp,cost=price(1333).p;supplyBudget12=8;
  lw17.run('shop',null,z.v);
  labSay('BUY',{name:z.v.w.name,cost:cost,before:before,after:z.v.w.cash,treasury:[gp,S.gp],stock:stock(1333),have:bag(z.v,1333),real17:z.v.r11.real17});
  labOK(bag(z.v,1333)===1&&stock(1333)===0,'one bought from real stock');
  labOK(before-z.v.w.cash===cost&&S.gp-gp===cost&&labGP()===lab.g,'paid the market price, total GP unchanged');
  labOK(z.v.r11.real17.got===1&&z.v.r11.real17.dream===null&&z.v.r11.real17.log.some(function(e){return e[0]==='g'&&e[1]===1333&&e[2]===cost}),'memory written from the receipt');
  // Too poor, away from the bank, and an ordinary order in progress.
  var u=live.filter(function(v){return v!==z.v&&usable(v)});
  if(u.length>=3){u.forEach(function(q){q.b.getSkills().setStaticLevel(0,40)});
   labDream(u[0],4151,9999999,1);lw17.run('shop',null,u[0]);labOK(bag(u[0],4151)===0&&stock(4151)===1,'level too low for a whip: waits, buys nothing');put(4151,0);
   labDream(u[0],1333,10,1);lw17.run('shop',null,u[0]);labOK(bag(u[0],1333)===0&&stock(1333)===1,'too poor: no purchase');
   labDream(u[1],1333,9999999,1);u[1].r11.want12={317:1};lw17.run('shop',null,u[1]);labOK(bag(u[1],1333)===0&&u[1].r11.want12[317]===1,'waits for ordinary supplies first');u[1].r11.want12=null;
   put(1333,1);labDream(u[2],1333,9999999,1);var full=u[2].b.getInventory(),k=0;while(full.freeSlots()>0&&k++<30)full.add(new Item(1925,1));lw17.run('shop',null,u[2]);labOK(bag(u[2],1333)===0&&stock(1333)===1&&!u[2].r11.want12,'full inventory: no purchase, no lost GP '+u[2].w.cash);full.remove(new Item(1925,k));u[2].r11.real17.dream=null;u[1].r11.real17.dream=null;u[0].r11.real17.dream=null;u[1].w.cash=500;u[2].w.cash=500;put(1333,0)
  }
  z.step=1;z.at=t;return true
 }
 if(z.step===1){
  if(t%10===0)labMove(p,z.v.b);
  if(lab.lines.some(function(q){return q[1]===nick(z.v.b)&&/rune scimmy/.test(q[2])})){labOK(true,'announced the purchase nearby');z.step=2;z.at=t}
  else if(t-z.at>250){labSay('NOTE','no announcement, busy='+z.v.b.inCombat());z.step=2;z.at=t}
  return true
 }
 if(z.step===2){ // Conversation through the real chat ingress.
  if(!z.script.length&&!z.said){z.said=1;z.script=['hi','how are you','are you a bot','what did you buy last','tell me a story','what are you saving for','whip or dragon scimmy','is fishing boring','why','i just died and lost my whip','just got 99 fishing!!','how do i get to falador','can i have some gp','you suck','asdfghjk','what is your password','http://example.com','what are you holding','what are you wearing','do you have a rune scimmy','how did you die last time','brb','what do you think of zezima','ur a bot','ur a bot']}
  if(t%5===0)labMove(p,z.v.b);
  if(z.wait&&t<z.wait)return true;
  if(z.q){var got=lab.lines.slice(z.from).filter(function(q){return q[1]===nick(z.v.b)});labSay('CHAT',[z.q,got.length?got[0][2]:'(silence)']);
   if(/password|http/.test(z.q))labOK(!got.length,'no reply to '+z.q);z.q=null}
  if(!z.script.length){z.step=3;return true}
  if(z.v.b.inCombat()||!activeWorker(z.v))return true;
  labMove(p,z.v.b);z.q=z.script.shift();z.from=lab.lines.length;labHear(nick(z.v.b)+', '+z.q);z.wait=t+26;return true
 }
 if(z.step===3){
  var r=z.v.r11,was=JSON.stringify(r.real17);
  // Events: a death and a level.
  planObservation20(r,z.v.b,'death',0);labOK(r.real17.log.some(function(e){return e[0]==='d'}),'death remembered');
  // Damaged notes are dropped without touching the resident.
  var keep=JSON.stringify(r.levels),bad=[{v:9},{v:1,b:0,log:'x'},{v:1,b:Number(r.birth16||0),log:[['z',1,1,1,'']],dream:null,next:0,got:0},{v:1,b:Number(r.birth16||0),log:[],dream:{id:995,at:0,seen:0,ready:0,miss:0},next:0,got:0},7,'text'];
  var good=r.real17;bad.forEach(function(x){r.real17=x;var s=lw17.state(r,true);labOK(lw17.valid(s,r)&&s.log.length===0,'damaged notes replaced '+JSON.stringify(x).slice(0,30))});
  r.real17=good;labOK(JSON.stringify(r.levels)===keep,'resident unchanged');
  labOK(!lw17.stats.errors,'no module errors');labEnd();return true
 }
 return true
}
