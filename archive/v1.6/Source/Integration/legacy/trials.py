"""Limited-concurrency test worker. Store timing and private logs for post-run review."""
from fresh import *
import time,ctypes,subprocess as sp
n=sys.argv[1];assert n.isalnum()
L=S/n;D=L/'work/i14'
def mem():
 q=(ctypes.c_uint64*8)();q[0]=ctypes.sizeof(q)
 assert ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(q))
 return round(q[2]/1024**3,2)
def cpu():
 c=ctypes.c_uint64();i=ctypes.c_uint64();u=ctypes.c_uint64()
 assert ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(i),ctypes.byref(c),ctypes.byref(u))
 return i.value,c.value+u.value
def check():
 assert sha(D/'candidate.jar')==text(L/'guard')
def run(job):
 check()
 x=text(L/'guard')
 q=job.split(',')
 key=q[0]
 assert key.replace('-','').isalnum()
 py=[sys.executable,'-B','-u']
 if key=='boundaries':args=[S/'planner.py',n]
 elif key=='language':args=[S/'language.py',n,'C','all','embedded','probe','channels','longvoice']
 elif key=='languageB':args=[S/'language.py',n,'B','probe','channels','longvoice','embedded']
 elif key in ('earned','expand','runes'):args=['run.py',key]
 elif key=='month':args=['-c',"from run import *; lab('month',L/'accelerated',['node','--max-old-space-size=640',L/'accelerated/work/v13/peers.js',D/'Autonomy11.js','720'],.8)"]
 elif key=='craft':args=[S/'craft.py',n]
 elif key=='fletch':args=[S/'fletch.py','f'+n,'C',n,'300000']
 elif key=='metals':args=[S/'metals.py','m'+n,'C',n,'100000']
 elif key=='market':args=['market-positive.py']
 elif key=='dormant':args=[S/'dormant.py',n]
 elif key=='mech':args=['native/mech.py','initial',x]
 elif key in ('on','off'):args=['native/matrix.py',key,'--label','initial']+(['--crash'] if key=='on' else [])
 elif key in ('migration','fresh'):args=['native/'+key+'.py','initial']
 elif key=='core':args=['battery.py','checkB','checkC','stageC','edge','extract','native','stability','launcher']
 elif key=='extra':args=['battery.py','bridge:Crouting','bridge:Cgroup','bridge:Cteam','bridge:Csingle','bridge:Cburst','bridge:Ccrowd','bridge:Csoak','bridge:Cminute','fast:smoke','fast:full','proof:stress']
 elif key=='scale':args=['battery.py','scaleB','scaleC','benchmark','horizon']
 elif key=='day':args=['battery.py','v13:day']
 elif key=='audit':args=['results.py','compare','scales','stress','month']
 elif key=='retest':args=['battery.py',*q[1:]]
 else:raise ValueError(job)
 y=time.time_ns()
 p=L/'status';p.mkdir(exist_ok=True)
 f=p/f'{key}-{y}.log'
 while mem()<8:
  print(time.asctime(),key,'waiting for memory',mem(),flush=True);time.sleep(12)
 print(time.asctime(),'start',job,mem(),flush=True)
 lo=mem()
 times=cpu()
 start=time.monotonic()
 with f.open('wb') as output:
  task=sp.Popen(py+args,cwd=L,env={**os.environ,'TMP':str(L/'temp'),'TEMP':str(L/'temp'),'PYTHONDONTWRITEBYTECODE':'1'},creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,stdout=output,stderr=sp.STDOUT)
  while True:
   try:task.wait(timeout=7);break
   except sp.TimeoutExpired:pass
   lo=min(lo,mem())
 idle,total=[a-b for a,b in zip(cpu(),times)]
 check()
 result=dict(trial=job,status=task.returncode,wallSeconds=round(time.monotonic()-start,2),leastObservedFreeGiB=lo,machineBusyPct=round(100*(1-idle/max(1,total)),2),logDigest=sha(f),candidate=x)
 put(f.with_suffix('.json'),json.dumps(result,indent=2))
 print(time.asctime(),'complete',job,task.returncode,result['wallSeconds'],lo,flush=True)
 if task.returncode:print(text(f)[-396:],flush=True)
 return task.returncode
if __name__=='__main__':raise SystemExit(any([run(q) for q in sys.argv[2:]]))
