from fresh import *
import subprocess as sp, time
mode=sys.argv[2]
assert mode in ['A','B','C'] and sys.argv[1].isalnum()
L=S/sys.argv[1]
D=L/('v15'+mode)
jdk=Path(__import__('os').environ['JAVA_HOME'])/'bin'
output=L/'reports'/('v15-'+mode)
script=sha(D/'Autonomy11.js')
candidate=sha(D/'candidate.jar')
metadata={'modes':{'C':{'script':script,'archive':candidate}},'mode':mode}
put(D/'reports/Freeze.json',json.dumps(metadata))
def lab(name,args):
 log=D/(name+'.log')
 temp=D/('temporary'+str(time.time_ns()))
 temp.mkdir()
 start=time.monotonic()
 print(time.asctime(),name,'start',flush=True)
 env={**os.environ,'TMP':str(temp),'TEMP':str(temp),'LW15_JJS':str(jdk/'jjs.exe'),'JAVA_TOOL_OPTIONS':'-XX:ActiveProcessorCount=1'}
 with log.open('wb') as stream:
  task=sp.run(args,stdout=stream,stderr=sp.STDOUT,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,cwd=D,env=env,timeout=1600)
 duration=round(time.monotonic()-start,2)
 print(time.asctime(),name,'done',duration,task.returncode,flush=True)
 if task.returncode:print(text(log)[-1400:]);raise RuntimeError(name)
 metadata[name]={'seconds':duration,'logsha':sha(log)}
 put(output/'Recheck.json',json.dumps(metadata,indent=2))
 return temp
for arg in sys.argv[3:]:
 if arg=='all':
  folder=lab('independent',['node','--expose-gc','--max-old-space-size=768','input/test.cjs','--jjs',jdk/'jjs.exe'])
  p,=folder.glob('LW15-run-*')
  info=json.loads(text(p/'results.json'))
  assert len(info['checks'])==69 and all(i['status']=='Passed' for i in info['checks'].values()) and info['outcome']=='Passed'
  for name in ['results','inputs','population','runtime-comparison','vocabulary-comparison','deterministic','bank-pilot']:cp(p/(name+'.json'),output/(name+'.json'))
 elif arg=='embedded':
  lab('embedded',[jdk/'jjs.exe','-J-Xmx700m','embedded11.js'])
  data=json.loads(text(D/'embedded.log').splitlines()[-1])
  assert data['forms']==36000 and data['permissions']==144000
  put(output/'Embedded-Dictionary.json',json.dumps(data,indent=2))
 elif arg in ['probe','longvoice','channels']:
  lab(arg,['node','--max-old-space-size=640',arg+'.cjs'])
  name={'probe':'defects','longvoice':'long-voice','channels':'channel-lab'}[arg]+'.json'
  cp(D/name,output/name)
 else:raise ValueError(arg)
 assert sha(D/'Autonomy11.js')==script and sha(D/'candidate.jar')==candidate