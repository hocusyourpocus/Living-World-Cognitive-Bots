// Ordinary life with a player nearby. Memory is read after a full collection.
function labScenario(t,live,p){
 if(t%50===0&&live.length)labMove(p,live[t%live.length].b);
 if(t===50)lab.ms=[];
 if(t===labTicks-1){var R=J('java.lang.Runtime').getRuntime(),g=J('java.lang.System');g.gc();g.gc();var n=0,b=0,mx=0,all=0;Object.keys(last.ai11.profiles).forEach(function(k){var r=last.ai11.profiles[k];all++;if(r.soc18){var z=JSON.stringify(r.soc18).length;n++;b+=z;mx=Math.max(mx,z)}});
  labSay('MEM',{usedMB:Math.round((R.totalMemory()-R.freeMemory())/1048576),online:live.length,profiles:all,withNotes:n,meanBytes:n?Math.round(b/n):0,maxBytes:mx,town:JSON.stringify(last.ai11.town18||0).length})}
 return false
}
