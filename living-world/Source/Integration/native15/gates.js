if(use15){
 var clock=J('java.lang.System');
 var muted=function(sender,on){
  var d=sender.getDetails();
  d.setMuteTime(on?Number(clock.currentTimeMillis())+120000:0);
  if(!!d.isMuted()!==on)throw Error('fixture mute failed')
 }
 var a=ask('what is your goal?',{interrupt:function(){muted(p,true)},silent:true,name:'player muted after enqueue'});
 muted(p,false);
 ask('what is your goal?',{interrupt:function(){muted(b,true)},silent:true,name:'bot muted after enqueue'});
 muted(b,false);
 ask('what is your goal?',{interrupt:function(){push(p,'Lab Trader, nvm')},silent:true,name:'withdraw before reply'});
 ask('what is your goal?',{interrupt:function(){push(p,'Lab Trader, ignore my last message')},silent:true,name:'withdraw using a full sentence'});
 var replay='Lab Trader, what are you training?';
 received=[];begin=GW.getTicks();
 for(var j=0;j<10;j++)push(p,replay);
 step(18);
 print('DIALOGUE',JSON.stringify({input:replay,caseName:'ten duplicate inputs',output:received}));
 expect(received.length===1&&received[0].speaker==='lab trader','duplicate suppression with one authoritative line');
 ask('what is your goal?',{interrupt:function(){
  var temp=actor('Lab Trader',0,5,1);
  nameField.set(b,new java.lang.String('Lab Stranger'));
  expect(nick(temp.b)==='lab trader'&&temp.b.getUid()!==b.getUid(),'same name different actor');
 },silent:true,name:'previously targeted name reused'});
 expect(!reply&&!mailbox21.length&&!queue.size(),'post-mute and cancellation queue fully drained');
}