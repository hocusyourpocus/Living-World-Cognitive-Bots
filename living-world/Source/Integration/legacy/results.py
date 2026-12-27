from scaffold import *
import csv,re,statistics
O=L/'reports';O.mkdir(exist_ok=True)
def w(fname,rows):
 rows=list(rows)
 assert rows and all(set(rows[0].keys())==set(row.keys()) for row in rows)
 with (O/fname).open('w',encoding='utf-8',newline='') as f:
  out=csv.DictWriter(f,fieldnames=rows[0]);out.writeheader();out.writerows(rows)
def load(f):return json.loads(f.read_text(encoding='utf-8'))
def log(f):return f.read_text(encoding='utf8').strip()
def src(m):return D if m=='C' else D/m
def digest(m):return sha(src(m)/'Autonomy11.js')
def jumble(s):
 t=s.index('/* BEGIN LW15 */');e=s.index('/* END LW15 */',t)
 return s[:t]+s[e+len('/* END LW15 */'):]
def entries():
 source=load(U/'freeze.json')
 holders={m:(src(m)/'Autonomy11.js').read_text() for m in 'ABC'}
 assert '/* BEGIN LW15 */' not in holders['A']
 assert holders['C'].replace('var lw15Configured=true;','var lw15Configured=false;')==holders['B']
 rows=[]
 for m in 'ABC':
  root=src(m)
  with zipfile.ZipFile(root/'candidate.jar') as z:
   assert z.read('local/livingworld/Autonomy11.js')==(root/'Autonomy11.js').read_bytes()
   labels={e.filename:e.CRC for e in z.infolist()}
   if m=='A':a=labels
   else:
    assert a.keys()==labels.keys()
    assert [n for n in labels if a[n]!=labels[n]]==['local/livingworld/Autonomy11.js']
  rows.append(dict(Mode=m,Jar=sha(root/'candidate.jar'),Script=digest(m),Controller=sha(root/'controller.js')))
 w('Targets.csv',rows)
def result(name,path):
 s=log(path)
 if name in ['player-ledger','peer-ledger']:
  obj=json.loads(s.splitlines()[-1])
  del obj['elapsedMilliseconds' if name=='player-ledger' else 'durationMs']
  return json.dumps(obj,sort_keys=True,separators=(',',':'))
 return s
def compare(modes='ABC'):
 rows=[];matching={};social=[];events={}
 for m in modes:
  group=D/'matched'/m
  checks=load(group/'checks.json');assert checks['script']==digest(m) and len(checks['checks'])==19
  assert all(v['rc']==0 for v in checks['checks'].values())
  for name,record in checks['checks'].items():
   f=group/(name+'.log');v=result(name,f)
   if m=='A':matching[name]=v
   if m=='B':assert matching[name]==v,name
   rows.append(dict(Mode=m,Runner=name,Outcome='PASS',Seconds=record['seconds'],EqualToBaseline=matching[name]==v,NormalizedSHA256=hashlib.sha256(v.encode()).hexdigest()))
  events[m]=[json.loads(line) for line in log(group/'social.log').splitlines() if line.startswith('{"elapsed":')]
  for rec in events[m]:social.append(socrow(m,rec))
  assert events[m]==events['A']
 w('Legacy-matched.csv',rows)
 w('Matched-social.csv',social)
 print('Matched runs',len(rows),'equal',sum(t['EqualToBaseline'] for t in rows))
def socrow(mode,x):
 return dict(mode=mode,sim_hours=x['elapsed']//3600,met=x['met'],exchanged=x['exchanged'],**x['stats'],**{'team_'+k:v for k,v in x['teams'].items()},timeouts=x['outcomes']['timeout'],player_starts=x['accepted'],peak_contacts=x['maxContacts'])
def stress():
 d=D/'stress/C';v=load(d/'checks.json')
 assert v['script']==digest('C') and len(v['checks'])==19 and all(row['rc']==0 for row in v['checks'].values())
 events=[json.loads(line) for line in log(d/'social.log').splitlines() if line.startswith('{"elapsed":')]
 assert len(events)==4 and [r['elapsed'] for r in events]==[21600,43200,64800,86400]
 peer=json.loads(result('peer-ledger',d/'peer-ledger.log'))
 pl=json.loads(result('player-ledger',d/'player-ledger.log'))
 assert peer['verified'] and peer['total']==375000 and peer['stats']['errors']==0
 assert pl['stats']['attempted']==256000 and pl['native']['errors']==0
 w('Trade-and-social-rerun.csv',[dict(mode='C',runner=n,outcome='PASS',seconds=i['seconds']) for n,i in v['checks'].items()])
 w('Social-day.csv',[socrow('C',x) for x in events])
 body={'peer':peer,'player':pl,'profiles':json.loads(log(d/'year.log').split('PASS ')[-1])}
 code(O/'Ledger-and-profile-details.json',json.dumps(body,indent=2))
 print('Stressed',peer['stats'],pl['stats'],events[-1]['stats'])
def scales(modes='ABC'):
 names=(500,750,1000,1250,1500,1800,2000)
 rows=[];social=[]
 for m in modes:
  data=load(D/f'social-{m}.json');assert data['script']==digest(m)
  assert [r['N'] for r in data['rows']]==list(names)
  for r in data['rows']:
   assert not r['errors'] and r['seconds']==3600
   social.append(dict(mode=m,**r,CPU_pct_of_one_core=round(100*r['cpuMs']/r['ms'],2)))
 w('Scheduler-hours.csv',social)
 if 'C' not in modes:return
 for n in names:
  for m in modes:
   x=load(D/f'compare/sampling/{m}{n}.json')
   assert x['digest']==digest(m) and (x['N'],x['mode'])==(n,m)
   assert x['done']==n*72 and x['queue']==x['failed']==0
   if m=='A':a=x
   else:assert a['decisions']==x['decisions'] and a['state']==x['state']
   assert x['nAll']==n
   rows.append({k:round(v,3) if isinstance(v,float) else v for k,v in x.items()})
 w('Planner-waves.csv',rows)
 print('Planner waves',sum(row['done'] for row in rows))
def frozen_match():
 reference=L/'frozen/45c064f3'
 js=(reference/'Autonomy11.js').read_text()
 current=(D/'Autonomy11.js').read_text()
 print('Frozen',sha(reference/'Autonomy11.js'),'current',digest('C'))
 if jumble(js)!=jumble(current):
  import difflib
  delta='\n'.join(difflib.unified_diff(jumble(js).splitlines(),jumble(current).splitlines(),n=2))
  code(L/'delta.txt',delta)
  print('outside language block changes',len(delta.splitlines()))
 return jumble(js)==jumble(current)
def month():
 events=[json.loads(line) for line in log(L/'month.out').splitlines() if line.startswith('{"elapsed":')]
 assert events and all(row['checkpoints']==6*(i+1) and row['elapsed']==21600*(i+1) for i,row in enumerate(events))
 print('month',events[-1]['checkpoints'],events[-1]['stats'])
 rows=[socrow(digest('C')[:8],v) for v in events]
 for row in rows:
  for k in rows[-1]:row.setdefault(k,0)
 assert events[-1]['checkpoints']==720 and log(L/'month.out').endswith('PASS')
 w('Social-month.csv',rows)
if __name__=='__main__':
 for test in sys.argv[1:]:
  if test=='ab':compare('AB');scales('AB')
  else:globals()[test]()
