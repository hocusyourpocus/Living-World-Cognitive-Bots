var P0=J('java.nio.file.Paths'),fs0=J('java.nio.file.Files');
function sourceOf(n){return String(fs0.readString(P0.get('../../'+n)))}
function writeCase(n,obj){fs0.writeString(P0.get('../'+n),JSON.stringify(obj))}
var group=[];
unifiedSweep14=function(){};requests.worldTarget=0;requests.population=0;requests.industry=0;
eval(sourceOf('actions.js')+'\n'+sourceOf('initial.js'));
