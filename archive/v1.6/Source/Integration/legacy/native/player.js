// Native parsing of the synthetic 1.3 player with an earlier three-log purchase.
(function(){
 var Player=J('core.game.node.entity.player.Player');
 var Details=J('core.game.node.entity.player.info.PlayerDetails');
 var parse=J('core.game.node.entity.player.info.login.PlayerParser');
 var actor=new Player(new Details('lab_rose'));
 actor.getDetails().setSession(J('core.game.bots.ArtificialSession').getSingleton());
 var decoded=parse.parse(actor);
 print('PLAYER_PARSE',actor.getName(),decoded&&decoded.getSaveFile()!==null,actor.getDetails().saveParsed);assert(decoded&&decoded.getSaveFile()!==null,'player save not parsed');
 var bag=actor.getInventory();
 assert(bag.getAmount(995)===4884 && bag.getAmount(1511)===3,'saved player trade changed');
 var l=actor.getLocation();
 assert(l.getX()===3269 && l.getY()===3170 && l.getZ()===0,'saved player location changed');
 print('PLAYER_PARSE_OK',actor.getUsername(),bag.getAmount(995),bag.getAmount(1511),l);
 var snapshot=JSON.parse(String(new (J('core.game.node.entity.player.info.login.PlayerSaver'))(actor).populate().toJSONString()));
 function amount(id){var items=snapshot.core_data.inventory,n=0;for(var i=0;i<items.length;i++)if(+items[i].id===id)n+=+items[i].amount;return n}
 assert(amount(995)===4884&&amount(1511)===3&&snapshot.skills.length===24,'serializer lost player data');
 print('PLAYER_ENCODE_OK',snapshot.skills.length);
})();