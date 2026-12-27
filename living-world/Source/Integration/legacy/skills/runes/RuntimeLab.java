import java.nio.file.*;
import javax.script.*;
import java.security.Permission;
public class RuntimeLab {
 public static void main(String[] args)throws Exception{
  final Path root=Path.of("..").toRealPath();
  if(!root.getFileName().toString().equals("fixture") || !Files.isRegularFile(root.resolve("isolated.txt"))) throw new Exception("Expected isolated fixture");
  System.setSecurityManager(new SecurityManager(){
   public void checkPermission(Permission perm){}
   public void checkConnect(String host,int port){throw new SecurityException("No outbound connections in lab");}
   public void checkListen(int port){throw new SecurityException("No listening in lab");}
   public void checkExec(String cmd){throw new SecurityException("No external applications in lab");}
   public void checkWrite(String path){if(!Path.of(path).toAbsolutePath().normalize().startsWith(root))throw new SecurityException("Outside fixture: "+path);}
   public void checkDelete(String path){checkWrite(path);}
  });
  ScriptEngine n=new ScriptEngineManager().getEngineByName("nashorn");
  try {
    n.eval("var J=Java.type,GW=J('core.game.world.GameWorld'),DB=J('core.game.ge.GEDB');"+
       "J('core.game.system.config.ServerConfigParser').INSTANCE.parse('worldprops/default.conf'); GW.prompt(false);"+
       "var AI=J('core.game.bots.AIPlayer'),L=J('core.game.world.map.Location'),RM=J('core.game.world.map.RegionManager'); load('../simtest.js'); load('../lab.js');print('LAB_FINISHED');");
    System.exit(0);
  }catch(Throwable x){x.printStackTrace();System.exit(1);}
 }
}
