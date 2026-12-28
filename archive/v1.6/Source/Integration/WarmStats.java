import java.util.*;
public final class WarmStats implements Runnable {
  final Thread owner=Thread.currentThread();
  static WarmStats instance;
  volatile boolean active=true;
  volatile int tick;
  final Thread sampler;
  final int[] n={0,0};
  final List<HashMap<String,Integer>> counts=Arrays.asList(new HashMap<>(),new HashMap<>());
  WarmStats(){ sampler=new Thread(this,"LW16 fixture sampling");sampler.setDaemon(true); }
  public static void begin(){instance=new WarmStats();instance.sampler.start();}
  public static void mark(int k){instance.tick=k;}
  public void run(){
    while(active) {
      try {Thread.sleep(9);} catch(InterruptedException e){return;}
      if(!active)break;
      int j=tick>=60?1:0;
      Set<String> seen=new HashSet<>();String leaf=null, cause=null;
      for(StackTraceElement f:owner.getStackTrace()) {
        String c=f.getClassName(),m=f.getMethodName();
        if(c.startsWith("jdk.nashorn.") && c.contains("scripts.Script")) {
          String z=m.substring(m.lastIndexOf('$')+1);
          if(z.length()>56 || z.isEmpty())continue;
          seen.add("script."+z); if(leaf==null)leaf=z;
        } else if(c.startsWith("core.game.")||c.startsWith("content.")||c.startsWith("rs09.game.")){
          seen.add("native."+c.substring(c.lastIndexOf('.')+1)+"."+m);
        } else if(c.startsWith("jdk.nashorn.internal.codegen")||c.startsWith("jdk.internal.org.objectweb.asm")){cause="compile";}
        else if((c.startsWith("jdk.dynalink")||c.startsWith("java.lang.invoke."))&&cause==null){cause="dynamic-link";}
      }
      if(leaf!=null)seen.add("nearest."+leaf);
      if(cause!=null)seen.add("engine."+cause);
      synchronized(counts){n[j]++;for(String k:seen)counts.get(j).merge(k,1,Integer::sum);}
    }
  }
  public static void end()throws InterruptedException{
    WarmStats w=instance;w.active=false;w.sampler.join(1000);
    synchronized(w.counts){
      for(int j=0;j<2;j++){
        System.out.println("SAMPLE16 "+j+" total "+w.n[j]);
        for(String k: new String[]{"script.","nearest.","native.","engine."}) {
          final int stage=j;
          w.counts.get(j).entrySet().stream().filter(e->e.getKey().startsWith(k))
           .sorted((a,b)->b.getValue().compareTo(a.getValue())).limit(32)
           .forEach(e->System.out.println("SAMPLE16 "+stage+" "+e.getKey().replace(' ','_')+" "+e.getValue()));
        }
      }
    }
  }
}