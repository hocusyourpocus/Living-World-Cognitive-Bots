// Capture the raw committed state from the server's own connection.
(function(){
 var captured=null;
 DB.run(new (Java.extend(J('kotlin.jvm.functions.Function1'),{invoke:function(c){
    var stmt=c.createStatement(),rs=stmt.executeQuery('SELECT state FROM hybrid_world_v2 WHERE id=1');
    assert(rs.next(),'expected committed state');
    var saved=rs.getString(1);
    rs.close();
    var digest=J('java.security.MessageDigest').getInstance('SHA-256'),utf8=J('java.nio.charset.StandardCharsets').UTF_8;
    function add(t){digest.update(new (J('java.lang.String'))(String(t)+'\n').getBytes(utf8))}
    add(saved);
    ['bot_offers','player_offers','price_index'].forEach(function(table){
        var r=stmt.executeQuery('SELECT * FROM '+table+' ORDER BY rowid'),n=r.getMetaData().getColumnCount();
        add(table);
        while(r.next())for(var k=1;k<=n;k++)add(r.getString(k));
        r.close()
    });
    stmt.close();
    captured=String(J('java.util.Base64').getEncoder().encodeToString(digest.digest()));
    return J('kotlin.Unit').INSTANCE
 }}))());
 assert(captured,'no DB digest');
 print('COMMIT_DIGEST',captured);
})();