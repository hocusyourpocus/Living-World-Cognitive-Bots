var due0=P0.get('../run-between');
while(group.length<100){
 if(fs0.exists(due0)){
   fs0.deleteIfExists(due0);try{eval(sourceOf('actions.js')+'\n'+sourceOf('between.js'));print('BETWEEN_OK',group.length)}catch(ex){print('BETWEEN_ERROR '+ex,ex.stack);if(ex.printStackTrace)ex.printStackTrace();}
 }
 if(fs0.exists(P0.get('../takebreak')))break;
 nextFish(1);
 if(group.length%8===4){
  var startRound=Math.max(0,group.length-8);
  try{eval(sourceOf("actions.js")+'\nallSkills(group.slice(startRound,group.length))');}
  catch(ex){print('TEST-ERROR '+group.length+' '+ex,ex.stack);if(ex.printStackTrace)ex.printStackTrace();}
 }
}
print('GROUP SIZE',group.length)
