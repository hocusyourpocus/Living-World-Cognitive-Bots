'use strict';
const {plan}=require('./runtime.cjs');
function option(id,motive=1,extra={}){
 return {id,motive,utility:0,allowed:true,access:true,safe:true,routeOpen:true,duration:15,cost:0,food:0,ammo:0,...extra};
}
function snap(r,options,changes={}){
 return {...plan.start,world:r.world,id:r.id,tick:Math.max(1,r.now),options,...changes};
}
function evt(r,seq,extra={}){
 return {world:r.world,owner:r.id,id:'e'+seq,seq,verified:true,tick:Math.max(r.now,seq),...extra};
}
function publicEvent(H,r,kind,topic,stage,changes={}){
 const e=evt(r,r.history.high+1,{kind,topic,stage,scope:'public',...changes});
 if(H.record(r.history,e)!=='recorded')throw Error('history event '+JSON.stringify(e));return e;
}
function pilot(api,seed=19,rotation=0,neutral=false,success=false){
 const {LWMind:M,LWHistory:H}=api;
 const starts=['Kit','Mira','Rowan'],motives=[2,1,3],targets=['whip','cooking','friends'];
 const options=[option('bank-sell',2,{goal:'earn'}),option('range',1,{goal:'cook'}),option('lobby',3,{goal:'meet',group:true,consent:true,slot:true})];
 return starts.map((name,i)=>{
  let r=M.create('coast','regular'+i,seed);
  const role=(i+rotation)%3;
  r.weights=M.reweight(Array(12).fill(1/12),motives[role],.52);
  if(!neutral) M.assign(r,{id:options[i].goal,target:targets[i],type:M.types[[2,0,3][i]],amount:[25000,100,1][i],done:[18000,95,0][i]});
  const s=snap(r,options,{place:'Catherby',fish:8,gear:'rod',skill:58,draw:seed,invitation:'same-organizer',voice:'local',current:'fish'});
  publicEvent(H,r,'goal',targets[i],'planned');
  const p=M.rank(r,s);
  if(neutral)return {id:r.id,name,start:s,chosen:p.action,history:r.history};
  if(!M.check(r,p,s,true))throw Error('pilot rejected');
  const before={cash:s.available,fish:s.fish,xp:95,attendance:0,owned:[]},after=structuredClone(before),log=[];
  let topic,attempt,answer,next=null,ticket=null;
  if(p.action==='bank-sell'){
   topic='catch';attempt='Bank the surplus and offer it for sale';
   publicEvent(H,r,'sale',topic,'attempt');
   if(success){after.cash+=350;after.fish=1;M.receipt(r,evt(r,1,{action:'progress',goal:'earn',target:'whip',total:18350}));}
   log.push(publicEvent(H,r,'sale',topic,success?'settled':'failed'));
   if(!success){publicEvent(H,r,'purchase','whip','attempt');log.push(publicEvent(H,r,'purchase','whip','failed'));}
   answer=success?'sold some, still saving for the whip':'offer fell through, still short for the whip';
  }else if(p.action==='range'){
   topic='cooking';attempt='Cook the last fish after seven earlier attempts';
   publicEvent(H,r,'activity',topic,'attempt');after.fish=0;
   if(success){after.xp=100;M.receipt(r,evt(r,1,{action:'progress',goal:'cook',target:'cooking',total:100}));}
   log.push(publicEvent(H,r,'activity',topic,success?'settled':'failed'));
   answer=success?'got the level on the last one':'burnt the last one lol, still need a bit';
  }else{
   topic='match';attempt='Bank the catch and accept the invitation';
   ticket=M.outing(r,p,s);
   publicEvent(H,r,'invite',topic,'attempt');publicEvent(H,r,'invite',topic,'accepted');
   if(success){after.attendance=1;M.receipt(r,evt(r,1,{action:'progress',goal:'meet',target:'friends',total:1}));}
   log.push(publicEvent(H,r,success?'activity':'invite',topic,success?'settled':'cancelled'));
   next=M.resume(r,ticket,success?'completed':'cancelled',snap(r,[option('fish')],{revision:2,tick:12}));
   answer=success?'yeah, played a round':'got called off, back to fishing';
  }
  if(after.fish>0)after.owned.push('catch');
  M.advance(r,15);
  const ask=(who,subject,stage)=>H.propose(who.history,{message:'q',tick:15,revision:3,topic:subject,stage,goal:who.goals[0]?.target||null,owned:after.owned,equipped:[],viewer:'friend'});
  const fact=ask(r,topic),restored=M.restore(r,r.world,r.id);
  return {name,id:r.id,start:s,profile:Object.fromEntries(M.motives.map((m,j)=>[m,r.weights[j]])),goals:r.goals,trace:p,attempt,before,after,log,next:next?.action||null,
   sample:answer,fact,reloaded:ask(restored,topic),aim:ask(restored,targets[i],'planned'),tried:ask(restored,topic,'attempt'),whip:ask(restored,'whip','failed'),unknown:ask(restored,undefined)};
 });
}
module.exports={option,snap,evt,pilot,publicEvent};
