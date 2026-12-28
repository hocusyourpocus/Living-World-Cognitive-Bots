"""Limited worker queue for the same frozen archive."""
from trials import *
slot=sys.argv[2]
assert slot in ('1','2','3')
marks=L/'assign';marks.mkdir(exist_ok=True)
plan=['earned','expand','language','boundaries','core','on','off','scale','day','market','extra','runes','migration','languageB','dormant','month','fresh','mech','craft']
assert len(set(plan))==len(plan)
prerequisites={'dormant':['on'],'scale':['core'],'extra':['core'],'month':['extra']}
def waiting(job):return any(not (marks/(req+'.done')).exists() for req in prerequisites.get(job,[]))
def take():
 for job in plan:
  if waiting(job) or (marks/(job+'.started')).exists():continue
  try:
   with (marks/(job+'.started')).open('x') as out:out.write(slot+' '+time.asctime())
  except FileExistsError:continue
  return job
failures=[]
while True:
 if (marks/'stop').exists():break
 job=take()
 if not job:break
 try:ec=run(job)
 except Exception:
  import traceback
  traceback.print_exc()
  ec=1
 if ec:failures.append(job)
 put(marks/(job+'.done'),str(ec))
 print('End',job,slot,failures,flush=True)
print('Worker exits',slot,failures,flush=True)
if failures:raise SystemExit(1)
