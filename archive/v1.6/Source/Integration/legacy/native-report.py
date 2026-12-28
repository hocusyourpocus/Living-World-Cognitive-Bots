"""Compare machine-level evidence without exposing data or private path names."""
from fresh import *
import sqlite3,collections,csv
import replay
L=S/sys.argv[1]
N=L/'native';D=L/'work/i14';R=L/'reports';phase='initial'
src={'A':D/'A','B':D/'B','C':D}
modes={'A':'baseline','B':'off','C':'on'}
def line(p):return p.read_text(encoding='utf8',errors='replace').splitlines()
def load(p):return json.loads(text(p))
def report(n,v):put(R/n,json.dumps(v,indent=2))
def digest(s):return hashlib.sha256(json.dumps(s,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def state(path):
 with sqlite3.connect('file:'+path.as_posix()+'?mode=ro',uri=True) as c:
  assert c.execute('pragma integrity_check').fetchall()==[('ok',)]
  return json.loads(c.execute('select state from hybrid_world_v2 where id=1').fetchone()[0])
def control(s):
 a=s['ai11'];w=a['profiles']
 offline=[k for k in w if w[k]['role']=='offline'];active={k:v for k,v in w.items() if k not in offline}
 assert all(k.startswith('p_lab bot ') for k in offline) and len(offline)==55
 assert len(active)==502
 return active
def money(s):
 return {k:{'count':len(s[k]),'totals':{q:sum(int(v.get(q,0) or 0) for v in s[k]) for q in ['cash','xp','trips','sales','gear']}} for k in ['workers','town']}
def summarize():
 witnesses={};logs={};evidence={};digests={};identities={}
 for m,mode in modes.items():
  target=src[m];p=N/(phase+'-'+mode)
  rows=load(p/'results.json');steps=['exercise','restart']+(['crash','recovery'] if m=='C' else [])
  assert [r['stage'] for r in rows]==steps and all(r['status'] and r['jar']==sha(target/'candidate.jar') and r['script']==sha(target/'Autonomy11.js') for r in rows)
  assert rows[0]['probe']==rows[1]['probe']
  if m=='C':
   assert rows[2]['journalBytes']>0 and rows[2]['dirtyFile'] and rows[2]['probe']==rows[3]['probe']
   assert rows[2]['probe']==rows[3]['probe']
  for r in rows:
   if 'afterTicks' in r:assert not r['afterTicks']['lost'] and r['afterTicks']['before']==557
  output=line(p/'exercise.log')
  assert len([v for v in output if v.startswith('LAB pass ')])==rows[0]['invoked']
  selected=[int(v.split()[-1]) for v in output if v.startswith('SELECT14 ')]
  assert len(selected)==8 and (m!='C' or len(set(selected))>1)
  s=state(p/'committed.db');a=control(s);witnesses[m]=a
  assert all(v['role']=='resident' for v in a.values())
  if m=='C':
   assert any(v.startswith('MIND_DIVERSITY 8 8 ') for v in output)
   assert any(v.startswith('MIND_RESTORED ') for v in line(p/'recovery.log'))
  x=[v for v in output if v.startswith(('LAB CHAT','GROUP ASK'))]
  match=['name','personality','style','traits','skills','levels','bag','gear','cash','produced','earned','spent','quests','questPoints','peerGiftAt30','directSpend21','nativeTradeSpent18','questPoints','trawlRolls15','pestPoints15','pizazz15','warriorTokens15']
  identities[m]={k:{q:v.get(q) for q in match} for k,v in a.items()}
  ties={k:v.get('cognitive13',{}).get('relationships',{}) for k,v in a.items()}
  core={k:v for k,v in s.items() if k not in ['town','workers','ai11']}
  ai={k:v for k,v in s['ai11'].items() if k not in ['profiles','world16']}
  sections=rows[0]['snapshot']['sections']
  digests[m]={'legacyIdentitySkillInventory':digest(identities[m]),'relationships':digest(ties),'purposes':digest(ai),'worldCommon':digest(core),'ambientTotals':money(s),'economy':sections['economy'],'book':sections['book'],'greetings':sections['greetings']}
  logs[m]={'social':x,'selected':selected,'profiles':digest(a),'assertions':[l[9:] for l in output if l.startswith('LAB pass ')], 'integration':[l for l in output if l.startswith(('MIND_','V14_MODE','PLAYER_','LAB RELOAD_','LAB_NATIVE_OK'))]}
  evidence[m]={'build':mode,'stages':rows,'committedProfiles':len(a),'socialLines':len(x),'comparisons':digests[m]}
 report('Native-save.json',evidence);report('Native-assertions.json',logs)
 assert logs['A']['selected']==logs['B']['selected']
 assert logs['A']['social']==logs['B']['social']
 assert witnesses['A']==witnesses['B'],collections.Counter(k for key,row in witnesses['A'].items() for k in set(row)|set(witnesses['B'][key]) if row.get(k)!=witnesses['B'][key].get(k))
 for m in 'BC':
  assert digests['A']==digests[m],[k for k in digests['A'] if digests['A'][k]!=digests[m][k]]
 delta=collections.Counter(k for key,row in witnesses['A'].items() for k in set(row)|set(witnesses['C'][key]) if row.get(k)!=witnesses['C'][key].get(k))
 report('Native-fields.json',{'AB':{},'AC':dict(delta)})
 replay.exercise(L,phase)
 print('Native assertions and save checks',[x['stages'][0]['invoked'] for x in evidence.values()],'AC field delta',dict(delta))
def migration():
 p=N/(phase+'-migration');a=load(p/'results.json');r=load(p/'restore.json')
 assert len(a)==3 and r['allFilesMatch'] and r['files']>=60 and r['server']==sha(src['A']/'candidate.jar')
 for m,row in zip('CBA',a):
  assert row['mode']==modes[m] and row['status'] and row['hash']==sha(src[m]/'candidate.jar')
  assert row['player']==r['player'] and not row['afterTicks']['lost']
  assert not set(row['vs15']).intersection(('ids','identity','inventory','skills','relationships','greetings'))
 report('Native-migration.json',{'boots':a,'full_restore':r})
 p=N/(phase+'-fresh');q=load(p/'results.json')
 assert q['status'] and q['old']==q['new']==500 and q['hash']==sha(src['C']/'candidate.jar')
 report('Native-first-save.json',q)
 p=N/(phase+'-mechanics');q=load(p/'evidence.json')
 assert q['jar']==sha(src['C']/'candidate.jar')
 report('Native-mechanics.json',q)
 print('Migration and native mechanics',r['files'])
if __name__=='__main__':
 for part in sys.argv[2:]:globals()[part]()
