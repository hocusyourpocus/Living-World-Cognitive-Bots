from run import *
from bridgechecks import J,T
fast=L/'accelerated'
def make():
 for name in ('soakchat/soak.js','v13/soak.js','i14/fixtures/soakchat/soak.js','v12/test-team.js'):
  f=T/name;s=f.read_text()
  assert ' const g={' in s
  s=s.replace(' const g={',' const g=vm.createContext(vm.constants.DONT_CONTEXTIFY);Object.assign(g,{')
  end='bundle' if 'test-team' in name else 'worldJS'
  assert '};\n '+end+'.runInNewContext(g);' in s
  s=s.replace('};\n '+end+'.runInNewContext(g);','});\n '+end+'.runInContext(g);')
  code(f,s)
 for n in ('i14/fixtures','v13','v12','v11','live','soakchat','soaktrade','trade-review'):
  tree(P/n,fast/'work'/n,{'.js'})
 f=fast/'work/i14/fixtures/v12/test-trading.js'
 s=f.read_text().replace(' const cx={age:10',' const cx=vm.createContext(vm.constants.DONT_CONTEXTIFY);Object.assign(cx,{age:10').replace('};\n vm.createContext(cx);code.runInContext(cx);','});\n code.runInContext(cx);')
 assert 'vm.constants' in s and 'vm.createContext(cx)' not in s
 code(f,s)
 f=fast/'work/v12/test-team.js'
 s=f.read_text().replace(' const g={GW:',' const g=vm.createContext(vm.constants.DONT_CONTEXTIFY);Object.assign(g,{GW:').replace('};\n bundle.runInNewContext(g);','});\n bundle.runInContext(g);')
 assert 'vm.constants' in s and 'runInNewContext' not in s
 code(f,s)
def runner(full=False):
 a=fast/'work/i14/fixtures'
 js=D/'Autonomy11.js';ctl=D/'controller.js'
 old=D/'matched/C';dest=D/'stress/C';dest.mkdir(exist_ok=True,parents=True)
 data=json.loads((old/'checks.json').read_text());assert data['script']==sha(js)
 assert len(data['checks'])==19 and all(c['rc']==0 for c in data['checks'].values())
 if full:
  for f in old.glob('*.log'):copy(f,dest/f.name)
 def summary(n,s):
  if n=='social':return s
  row=json.loads(s.splitlines()[-1])
  row.pop('durationMs' if n=='peer-ledger' else 'elapsedMilliseconds')
  return row
 for name,small,big in [('social',[fast/'work/v13/peers.js',js,'6'],24),('peer-ledger',[a/'v13/trade/stress.js',js,ctl,'5000'],250000),('player-ledger',[a/'soaktrade/soak.js',js,ctl,'400'],16000)]:
  args=small[:]
  title=('full-' if full else 'accelerated-')+name
  if full:args[2 if name=='social' else 3]=str(big)
  start=time.monotonic()
  lab(title,fast,['node','--max-old-space-size=512',*args],.7)
  dur=round(time.monotonic()-start,3)
  f=L/(title+'.out')
  if not full:
   assert summary(name,f.read_text())==summary(name,(old/(name+'.log')).read_text()),name
   print('Match C',name,flush=True)
  else:
   copy(f,dest/(name+'.log'))
   data['checks'][name]={'rc':0,'seconds':dur,'last':f.read_text().strip().splitlines()[-1][:150]}
 if full:code(dest/'checks.json',json.dumps(data,indent=2))
if __name__=='__main__':
 for op in sys.argv[1:]:
  if op=='make':make()
  elif op in ('smoke','full'):runner(op=='full')
