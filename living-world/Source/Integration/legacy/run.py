from scaffold import *
import subprocess as sp, time,ctypes,os
def memory():
 q=(ctypes.c_uint64*8)();q[0]=ctypes.sizeof(q)
 assert ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(q))
 return round(q[2]/1024**3,2)
def lab(title,where,args,gib=0.4,timeout=7200):
 while memory()<2+gib:
  print('Delaying',title,memory(),'GiB available',flush=True);time.sleep(60)
 init=memory()
 print(time.asctime(),title,'Start',init,'GiB available',flush=True)
 f=L/(title+'.out')
 if f.exists():f.rename(L/(title+'.'+str(time.time_ns())+'.out'))
 tmp=L/'temp';tmp.mkdir(exist_ok=True)
 env={**os.environ,'TMP':str(tmp),'TEMP':str(tmp),'PYTHONDONTWRITEBYTECODE':'1'}
 with f.open('wb') as log:
  cp=sp.Popen(args,cwd=where,stdout=log,stderr=sp.STDOUT,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,env=env)
  start=time.monotonic();low=init
  while True:
   try:cp.wait(timeout=4);break
   except sp.TimeoutExpired:pass
   low=min(low,memory())
   if title=='earned' and (where/'runtime.log').exists():
    s=(where/'runtime.log').read_text(errors='replace')
    if 'RUN_OK 1' in s and not (where/'fixture'/'run-next').exists() and (where/'case.json').read_text()=='{"keep":true}':
     checks=sp.run([sys.executable,'-B','summary.py'],cwd=where,capture_output=True,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,env=env)
     print('Earned snapshot',checks.returncode,checks.stdout.decode(errors='replace')[:120],checks.stderr.decode(errors='replace')[:240],flush=True)
     if checks.returncode==0 and not any(e in s for e in ['TEST-ERROR','RUN_ERROR','BETWEEN_ERROR']) and (where/'fixture'/'reserve-regression.json').exists():
      code(where/'case.json','{"exit":true}');code(where/'fixture'/'run-next','exit')
   if time.monotonic()-start>timeout:raise TimeoutError(title)
  low=min(low,memory())
  record=[title,cp.returncode,round(time.monotonic()-start,2),low,sha(f),sha(D/'candidate.jar') if (D/'candidate.jar').exists() else None]
  print(time.asctime(),record[:4],flush=True)
  with (L/'timings.jsonl').open('a') as t:t.write(json.dumps(record)+'\n')
 if cp.returncode:print(f.read_text(errors='replace')[:620],flush=True);raise RuntimeError(title)
def process(title):
 py=[sys.executable,'-B','-u']; node=['node','--max-old-space-size=384']
 if title=='stageA':lab(title,D/'integrated',node+['test.cjs','--reference'])
 elif title.startswith('scale'):lab(title,D,py+['socialscale.py',*title[5:]],.9)
 elif title.startswith('check'):lab(title,D,py+['suite.py',title[5],'matched'])
 elif title=='stress':lab(title,D,py+['suite.py','C','stress','--stress'])
 elif title=='earned':lab(title,D/title,py+['qa.py',X/'earned/fixture/game',D/'earned/tested.jar','hook'],3.4)
 elif title in ('runes','expand'):lab(title,D/title,py+['run.py'],2.8)
 elif title=='native':lab(title,D,py+['native-tests.py'],.8)
 elif title=='benchmark':lab(title,D,py+['benchmark.py'],.8)
 elif title=='edge':lab(title,D,node+['edge.cjs'])
 elif title=='horizon':lab(title,D/'horizon',py+['suite.py'],.6)
 elif title=='stageC':lab(title,D/'integrated',node+['test.cjs','--reference'])
 elif title=='extract':lab(title,D/'integrated',node+['tools/extract.cjs'])
 elif title=='stability':lab(title,D/'stability',py+['run.py'])
 elif title=='verify':
  for script in ['runes-proof.py','expand/report.py','earned/summary.py','earned/join_verifications.py','earned/evidence.py']:lab(script.replace('/','-'),D,py+[script])
 else:raise ValueError(title)
if __name__=='__main__':
 print(memory(),flush=True)
 for title in sys.argv[1:]:process(title)
