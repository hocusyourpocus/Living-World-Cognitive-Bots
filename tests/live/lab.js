/* Test only. Never shipped. Runs inside a disposable server. */
var labFile=J('java.nio.file.Files'),labPath=J('java.nio.file.Paths'),labCase=String(java.lang.System.getProperty('lab.case')||'fresh'),labTicks=Number(java.lang.System.getProperty('lab.ticks')||4000);
var lab={start:-1,p:null,lines:[],ms:[],step:0,fail:0,pass:0,ask:null,script:[],out:[]};
function labSay(k,o){print('LAB '+k+' '+(typeof o==='string'?o:JSON.stringify(o)))}
function labOK(ok,label){if(ok)lab.pass++;else lab.fail++;labSay(ok?'PASS':'FAIL',label)}
function labHuman(at){
 var Player=J('core.game.node.entity.player.Player'),Details=J('core.game.node.entity.player.info.PlayerDetails');
 var p=new Player(new Details('lab_rose'));p.getDetails().setSession(J('core.game.bots.ArtificialSession').getSingleton());
 p.setLocation(at);Repo.addPlayer(p);p.setActive(true);
 try{p.setPlaying(true)}catch(e){labSay('NOTE','setPlaying '+e)}
 J('core.game.world.map.RegionManager').move(p);
 p.getSkills().setLifepoints(10);
 return p
}
var labSend=typeof lw15SendNative==='function'?lw15SendNative:sendLine;
if(typeof lw15SendNative==='function')lw15SendNative=function(row,text){var ok=labSend(row,text);if(ok){lab.lines.push([age,String(row.name),String(text)]);labSay('SPEECH',[age,String(row.name),String(text)])}return ok};
function labGP(){var n=Number(S.gp)+Number(S.buyers||0);S.town.concat(S.workers).forEach(function(w){n+=Number(w.cash)||0});return n}
function labLive(){return residents.filter(function(v){return v&&activeWorker(v)&&v.r11})}
function labMove(p,b){var l=b.getLocation();if(l.getX()>2600&&l.getX()<2700&&l.getY()>2560&&l.getY()<2700)return; // No client: skip the Pest Control landers.
 p.setLocation(new L(l.getX(),l.getY(),l.getZ()));J('core.game.world.map.RegionManager').move(p)}
function labHear(text){
 var Chat=J('core.game.world.update.flag.context.ChatMessage'),Flag=J('core.game.world.update.flag.EntityFlag'),Host=J('core.game.system.command.sets.LocalEconomy');
 var m=lab.p.getUpdateMasks();m.reset();Host.hear(m,Flag.Chat,new Chat(lab.p,text,0,0),false,4,null)
}
function labDream(v,id,cash,have){
 // Fixture setup only: a dream, some savings and possibly one item on the market.
 var r=v.r11,x=lw17.state(r,true);v.w.cash=cash;x.dream={id:id,at:Math.floor(last.seconds),seen:lw17.peek(id),ready:0,miss:0};
 put(id,have);r.want12=null;r.want=null;v.look17=0;r.bankReady=true;r.atBank=age;mark11(r)
}
function LAB17(){
 try{labRun()}catch(e){if(e.getStackTrace)try{labSay('STACK',Java.from(e.getStackTrace()).slice(0,6).join(' <- '))}catch(e2){};lab.fail++;labSay('ERROR',String(e)+' '+String(e.stack).slice(0,600));if(++lab.errs>5)labEnd()}
}
lab.errs=0;
function labEnd(){
 if(lab.done)return;lab.done=true;
 var ms=lab.ms.slice().sort(function(a,b){return a-b});
 if(typeof lw18!=='undefined')labSay('S18',{stats:lw18.stats,ms:labT18});labSay('STATS',{lw17:lw17.stats,lw16:lw16.stats,brain:brainStats20,seconds:last.seconds,bots:labLive().length,errors:metrics.errors,xp:events17(),kinds:labKinds,t17:labT17,p75:ms[Math.floor(ms.length*.75)],sum:ms.reduce(function(a,b){return a+b},0),run:labLive().filter(function(v){return v.b.getSettings().isRunToggled()}).length,
  after:{n:ms.length,median:ms[ms.length>>1],p95:ms[Math.floor(ms.length*.95)],max:ms[ms.length-1]}});
 labSay('XPS',S.town.map(function(w){var r=last.ai11.profiles['p_'+w.name.toLowerCase()]||{};return [w.name,Math.round(Number(r.events&&r.events.xp)||0),r.events&&r.events.skills||{}]}));
 labSay('WORLD',S.town.map(function(w){var r=last.ai11.profiles['p_'+w.name.toLowerCase()]||{};return {n:w.name,cash:w.cash,lv:(r.levels||[]).reduce(function(a,b){return a+b},0),real17:r.real17||null}}));
 interactionsDirty21=true;lab.exit=age+45
}
var labObs=planObservation20,labKinds={};planObservation20=function(r,b,k,v){labKinds[k]=(labKinds[k]||0)+1;return labObs(r,b,k,v)};
if(typeof lw18!=='undefined'){var labT18={},labR18=lw18.run;lw18.run=function(n){var t=java.lang.System.nanoTime();try{return labR18.apply(lw18,arguments)}finally{var q=labT18[n]||(labT18[n]=[0,0,0]),dt=(java.lang.System.nanoTime()-t)/1e6;q[0]++;q[1]+=dt;q[2]=Math.max(q[2],dt)}}}
var labT17={};['run'].forEach(function(z){var f=lw17[z];lw17[z]=function(n){var t=java.lang.System.nanoTime();try{return f.apply(lw17,arguments)}finally{var q=labT17[n]||(labT17[n]=[0,0]);q[0]++;q[1]+=(java.lang.System.nanoTime()-t)/1e6}}});
// GP by holder: treasury, buyers, workers, and each resident's cash.
function labCoins(){return {gp:S.gp,buyers:S.buyers,workers:S.workers.reduce(function(a,w){return a+w.cash},0),town:S.town.reduce(function(a,w){return a+w.cash},0)}}
var labLast={},labFlow={};
function labWatch(){S.town.forEach(function(w){var o=labLast[w.name];if(o!==undefined&&w.cash>o){var v=labLive().filter(function(z){return z.w===w})[0],k=v&&v.r11?String(v.r11.activity||v.r11.goal||v.r11.style||'?'):'offline';if(w.cash-o>=200)labSay('GAIN',[w.name,w.cash-o,k,age])}labLast[w.name]=w.cash})}
var labPresence=presenceLW14;presenceLW14=function(w){var q=labPresence(w);return {online:true,until:Math.max(Number(q&&q.until)||0,last.seconds+7200)}};
function labRun(){
 if(lab.done){if(age===lab.exit){labSay('SAVED',lab.fail+' failed, '+lab.pass+' passed');J('java.lang.System').exit(lab.fail?3:0)}return}
 var live=labLive(),big=Number(java.lang.System.getProperty('lab.big')||0);if(big&&!lab.seeded){lab.seeded=1; // Same residents in every run, so runs can be compared name by name.
  var jobs18=[0,1,4,6,8,11,14,15,33,36],skills18={};S.town.forEach(function(w){skills18[w.job]=w.skill});
  for(var n=0;S.town.length<Math.ceil(big*1.12);n++){var jb=jobs18[n%10];S.town.push({name:'Labbot'+n,job:jb,skill:skills18[jb]===undefined?jobs[jb][4]:skills18[jb],xp:0,cash:500,gear:0,game:n%3,trips:0,sales:0,beginner13:true,created13:Math.floor(last.seconds/86400)})}}if(!big&&S.intake13&&S.town.length<48)S.intake13.created=0;
 if(lab.start<0){if(live.length>=(big||(labCase==='restart'?5:20))){lab.start=age;lab.ms=[];labSay('READY',{age:age,bots:live.length,saved:Object.keys(last.ai11.profiles).length});
  lab.p=labHuman(live[0].b.getLocation());labOK(!lab.p.isArtificial()&&lab.p.isActive(),'synthetic player is active');
  labSay('PRICES',[4151,4587,1333,1127,1079,1163,1725,861,857,9185,2503,1135,1405,1381,4091,1712,6585,1050,1038].map(function(id){return [id,lw17.peek(id),stock(id)]}));
  labSay('PROFILE',S.town.map(function(w){var r=last.ai11.profiles['p_'+w.name.toLowerCase()]||{};return r.real17||null}))}
  else if(age>(big?4000:1500))labEnd();return}
 var t=age-lab.start,p=lab.p;
 labWatch();if(t%200===0)labSay('COINS',labCoins());
 if(t%200===0)labSay('TICK',{t:t,bots:live.length,seconds:last.seconds,stats:lw17.stats});
 if(labScenario(t,live,p))return;
 if(t>=labTicks)labEnd()
}

function events17(){var n=0;S.town.forEach(function(w){var r=last.ai11.profiles['p_'+w.name.toLowerCase()];n+=r&&r.events?Number(r.events.xp)||0:0});return Math.round(n)}
