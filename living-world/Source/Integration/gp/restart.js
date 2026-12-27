var p=testPlayer,issues16=[],seq16=0,m16=J('core.game.system.MoneyPouch'),max16=100000000000000;
function check16(v,k){if(v){print('GP16 pass '+k);seq16++}else{print('GP16 error '+k);issues16.push(k)}}
var saver16=J('core.game.node.entity.player.info.login.PlayerSaver'),parser16=J('core.game.node.entity.player.info.login.PlayerSaveParser');
var files16=J('java.nio.file.Files'),path16=J('java.nio.file.Path');
function read16(k){
 var source=String(files16.readString(path16.of('data/players/'+k+'.json')));
 var loader=new parser16(p);
 loader.setSaveFile(new (J('org.json.simple.parser.JSONParser'))().parse(source));loader.parseAttributes();
 p.getBankPinManager().setUnlocked(true);
 print('GP16 restart',k,String(m16.snapshot(p)),Number(m16.balanceLong(p)),Number(m16.ownedLong(p)));
}
p.getInventory().clear();p.getBank().clear();read16('after16');
check16(Number(m16.balanceLong(p))===max16&&Number(m16.ownedLong(p))===max16,'restart 100T owner');
check16(Number(m16.resumeCollection(p))===0,'restart no duplicate GE credit');
read16('before16');
check16(Number(m16.balanceLong(p))===max16-2&&Number(m16.ownedLong(p))===max16,'lost player flush retains GE claim');
check16(Number(m16.resumeCollection(p))===2&&Number(m16.balanceLong(p))===max16,'recover once from SQLite after restart');
check16(Number(m16.resumeCollection(p))===0&&Number(m16.ownedLong(p))===max16,'replay excluded after restart');
print('GP16 aggregate',seq16,JSON.stringify(issues16));