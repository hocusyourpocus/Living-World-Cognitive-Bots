// Final ordinary dispatch poll with one question still pending when the save is committed.
(function(){
 var profile=profile20(b);
 expect(profile&&profile.voice15&&profile.voice15.id&&profile.voice15.lastSeq>0,'resident voice learned through registered delivery');
 expect(!reply&&!mailbox21.length&&!queue.size(),'pre-save chat queues drained');
 var note='Lab Trader, canaryQ98531 what are you training?';
 var Chat=J('core.game.world.update.flag.context.ChatMessage');
 queue.add(new Chat(p,note,0,0));
 GW.setTicks(GW.getTicks()+8);hear();
 expect((reply&&String(reply.raw).indexOf('canaryq98531')>=0)||mailbox21.some(function(row){return row.raw.indexOf('canaryq98531')>=0}),'one undelivered question pending');
 transaction();expect(last&&!err,'save with pending question');
 print('VOICE_SAVED',profile.voice15.id,profile.voice15.lastSeq);
})();
