var driver=J('Supplement');
function trial16(name,i){
 try{
  var v=setup(i),b=v.b,sk=b.getSkills();
  expect(v.base.rate===1&&v.base.inv.length===0&&v.base.eq.length===0&&v.base.cash===500,'starter');
  place([v],3174,3453);
  var evidence=JSON.parse(String(name==='thief'?driver.thief(b):driver.course(b)));
  var out=snapshot(v);out.evidence=evidence;
  print('RESULT16',name,out.name,out.now.l[16],out.now.l[17],JSON.stringify(evidence));writeCase(name+'.json',out);return true;
 }catch(e){print('STOP16',name,i,String(e),e.stack);if(e.printStackTrace)e.printStackTrace();return false}
}
trial16('thief',2);
trial16('course',3);
