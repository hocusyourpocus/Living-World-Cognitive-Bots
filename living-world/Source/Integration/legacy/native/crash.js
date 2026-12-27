// Only RuntimeLab accepts this test. Cannot be present in a delivery build.
var Paths=J('java.nio.file.Paths'),Files=J('java.nio.file.Files');
assert(Files.isRegularFile(Paths.get('../isolated.txt')),'test fixture marker missing');
assert(J('java.lang.System').getSecurityManager()!==null,'sandbox guard missing');
DB.run(new (Java.extend(J('kotlin.jvm.functions.Function1'),{invoke:function(c){
   var policy=c.createStatement();
   policy.execute('PRAGMA cache_size=24');policy.execute('PRAGMA cache_spill=ON');policy.close();
   c.setAutoCommit(false);
   var stmt=c.createStatement();
   assert(stmt.executeUpdate("UPDATE hybrid_world_v2 SET state=replace(hex(zeroblob(31000)), '00', 'corrupt uncommitted fixture') WHERE id=1")===1,'failed uncommitted state mutation');
   assert(stmt.executeUpdate("INSERT INTO bot_offers(item_id,amount) VALUES(1511,456)")===1,'pending bot offer');
   assert(stmt.executeUpdate("INSERT INTO player_offers(uid,player_uid,item_id,amount_total) VALUES(1234,100,1511,90)")===1,'pending player offer');
   assert(stmt.executeUpdate("UPDATE price_index SET value=value+3 WHERE item_id=2")>0,'pending price change');
   print('CRASH_PENDING');
   J('java.lang.System').out.flush();
   J('java.lang.Runtime').getRuntime().halt(76);
   throw Error('Expected abrupt exit');
}}))());
throw Error('Failed to exercise abrupt exit');