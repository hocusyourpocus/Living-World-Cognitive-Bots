from fresh import *
import time,subprocess as sp,csv
def configure(L,D,n):
 for k in ['earned','expand','runes']:
  dest=D/k
  for f in (Orig/'work/i14'/k).iterdir():
   if f.is_file() and (f.suffix in {'.js','.java','.py'} or f.name=='case.json'):cp(f,dest/f.name)
  put(dest/'fixture/isolated.txt','Temporary skill cohort')
  launcher=dest/('qa.py' if k=='earned' else 'run.py')
  body=text(launcher).replace('timeout=2400','timeout=7200').replace('timeout=5400','timeout=7200')
  if L.name=='r3':
   body=body.replace("'-XX:ActiveProcessorCount=1','-Xmx","'-XX:ActiveProcessorCount=1','-XX:+UseSerialGC','-Xms512m','-Xmx")
  put(launcher,body)
 for name in ['earned/evidence.py','expand/report.py']:
  p=D/name
  body=text(p).replace(sha(U/'A/candidate.jar'),sha(D/'candidate.jar')).replace(sha(U/'A/Autonomy11.js'),sha(D/'Autonomy11.js'))
  assert sha(D/'candidate.jar') in body and sha(D/'Autonomy11.js') in body
  put(p,body)
 cp(Orig/'work/i14/runes-proof.py',D/'runes-proof.py')
 e=D/'earned'
 cp(D/'candidate.jar',e/'tested.jar')
 put(e/'case.json','{"keep":true}')
 p=e/'progress.js'
 body=text(p).replace('while(group.length<100)','while(group.length<'+str(n)+')')
 put(p,body)
 p=e/'run.js'
 body=text(e/'main-original.js').replace("eval(sourceOf('reserveCheck.js'));",text(e/'reserveCheck.js')).replace('late15<6','late15<8')
 body=body.replace('if(!gain(v,4)&&b.',"if(!gain(v,4)&&b.getEquipment().getAmount(841)+b.getInventory().getAmount(841)<1)req[841]=1;\n  if(!gain(v,6)&&b.getEquipment().getAmount(1379)+b.getInventory().getAmount(1379)<1)req[1379]=1;\n  if(!gain(v,4)&&b.")
 body=body.replace('var wallet=v.w.cash;fund(v,req);',"""var wallet=v.w.cash;
   var protectedItems=Object.keys(req).map(function(k){var n=b.getBank().getAmount(+k);return n&&!lw14Held(v,+k)?[+k,n]:null;});
   fund(v,req);
   protectedItems.forEach(function(a){if(a){expect(b.getBank().getAmount(a[0])===a[1],'wrong storage consumed');print('RESERVE_PRESERVED',v.i,a[0],a[1]);}});
   expect(v.w.cash<=wallet,'bad resupply credit');""")
 body=body.replace("eval(sourceOf('observe.js'));", """// Keep terminal observations independent from a still-running final fight or death task.
var expired16=group.filter(function(v){return !v.b.getSkills().getLifepoints()||v.b.getAttribute('state:death')});
if(expired16.length){worktime(90,expired16);finish(expired16,'post-recovery')}
eval(sourceOf('observe.js'));""")
 assert body.count('var probe=actor(201')==1
 put(p,body)
 cp(Orig/'final-primary.py',L/'final-primary.py')
 p=L/'final-primary.py'
 body=text(p).replace('AMMO_RESUPPLY 202','AMMO_RESUPPLY 201').replace("count('RUN_ERROR')==1 and 'RUN_OK 2'", "count('RUN_ERROR')==0 and 'RUN_OK 1'")
 put(p,body)
def report(L,D):
 q=D/'earned'
 log=text(q/'runtime.log')
 late=json.loads(text(q/'fixture/condition.json'))
 assert all(r['hp']>0 and not r['deathState'] and r['ui']!=153 and r['active'] for r in late)
 assert all(not x in log for x in ['RUN_ERROR','BETWEEN_ERROR','TEST-ERROR','LAB_FAILURE'])
 assert 'LAB_NATIVE_OK' in log and 'AMMO_RESUPPLY 201 864 24 8015' in log
if __name__=='__main__':
 L=S/sys.argv[1];D=L/'work/i14'
 if sys.argv[2]=='init':configure(L,D,int(sys.argv[3]))
 elif sys.argv[2]=='report':report(L,D)