var P0=J('java.nio.file.Paths'),fs0=J('java.nio.file.Files'),First=new L(3184,3437,0);
function sourceOf(n){return String(fs0.readString(P0.get('../../'+n)))}
function loadCase(n){return JSON.parse(sourceOf(n))}
function writeCase(n,obj){fs0.writeString(P0.get('../'+n),JSON.stringify(obj))}
var cfg=loadCase('case.json')
var args0=P0.get('../run-next')
var h0=0, group=[];
do{
 h0++;
 try{eval(sourceOf('actions.js')+'\n'+sourceOf('run.js'));print('RUN_OK '+h0)}
 catch(ex){print('RUN_ERROR '+ex,ex.stack);if(ex.printStackTrace)ex.printStackTrace();}
 if(!cfg.keep)break;
 var begin=java.lang.System.currentTimeMillis();
 while(!fs0.exists(args0)&&java.lang.System.currentTimeMillis()-begin<1200000)java.lang.Thread.sleep(300)
 if(!fs0.exists(args0))break;
 for(var attempt=0;attempt<20;attempt++){try{fs0.deleteIfExists(args0);break;}catch(retry){java.lang.Thread.sleep(100)}}cfg=loadCase('case.json')
}while(!cfg.exit);
