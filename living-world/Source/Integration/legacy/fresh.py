"""Build transient regression workspaces from certified historical test sources."""
from pathlib import Path
import shutil,sys,hashlib,json,zipfile,re,os
S=Path(__file__).resolve().parent
U=S.parent
W=U.parent
V=W/'i15'
X=W/'i14'
Orig=V/'legacy/release2'
def assertbound(q):
 assert q.resolve().is_relative_to(S) and not q.is_symlink(),q
 q.parent.mkdir(exist_ok=True,parents=True)
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def cp(src,dst):
 assertbound(dst)
 if not dst.exists() or sha(src)!=sha(dst):shutil.copyfile(src,dst)
def put(p,x):
 assertbound(p)
 p.write_bytes(x.encode('utf8') if isinstance(x,str) else x)
def text(p):return p.read_text(encoding='utf8')
def files(src,dst,pattern,exclude=()):
 for f in src.rglob('*'):
  if f.is_file() and f.suffix.lower() in pattern and not any(t in f.relative_to(src).parts for t in exclude):cp(f,dst/f.relative_to(src))
def jar(s,d,m):
 d.mkdir(exist_ok=True,parents=True)
 for item in ['candidate.jar','Autonomy11.js','controller.js']:cp(s/item,d/item)
 f=d/'candidate.jar'
 with zipfile.ZipFile(f) as z:
  assert z.read('local/livingworld/Autonomy11.js')==(d/'Autonomy11.js').read_bytes()
  put(d/'LocalEconomy.class',z.read('core/game/system/command/sets/LocalEconomy.class'))
 if m=='A':
  assert sha(f)=='7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5'
  assert sha(U/'A/Living-World-Cognitive-Bots-1.5-Integrated.zip')=='de58baa2aad53c33b662b150bc9c6a09920009cae0956344bfd4d1ad02582935'
 print(m,sha(f),sha(d/'Autonomy11.js'),flush=True)
def target(name):return U/'release3' if name=='r3' else U

def reset(name,modes):
 assert name.isalnum()
 global L,P,D
 L=S/name;P=L/'work';D=P/'i14'
 for mode in modes:
  jar((U/'A' if mode=='A' else target(name)/mode if mode!='C' else target(name)),(D/mode if mode!='C' else D),mode)
 return L,P,D
def scaffold():
 for n in ['run.py','battery.py','launcher.py','native13.py','market-positive.py','fast.py','bridgechecks.py','results.py','matrix.py']:
  cp(Orig/n,L/n)
 src=text(Orig/'scaffold.py').split('def snapshot(')[0]
 put(L/'scaffold.py',src)
 for name in ['v11','v12','v13','live','soakchat','soaktrade','trade-review']:
  files(Orig/'work'/name,P/name,{'.js'})
 cp(Orig/'work/controller.js',P/'controller.js')
 for name in ('accelerated','extra'):
  files(Orig/name/'work',L/name/'work',{'.js','.cjs'})
 for name in ('horizon','fixtures','integrated/tests','integrated/tools','integrated/src','src/tools','native','stability'):
  files(Orig/'work/i14'/name,D/name,{'.js','.py','.cjs','.java','.class'})
 for f in ('benchmark.py','baseline.py','suite.py','socialscale.py','social-scale.cjs','native-tests.py','edge.cjs','integrated/test.cjs','integrated/decision.cjs','integrated/dev/economy.txt','integrated/dev/Autonomy13.js'):
  cp(Orig/'work/i14'/f,D/f)
 for f in ('Autonomy11.js','controller.js'):cp(V/'A'/f,D/'reference14'/f)
 for f in ['integrated/tools/compose.cjs','integrated/tests/integration.cjs']:
  p=D/f;put(p,text(p).replace('/A/Autonomy11.js','/reference14/Autonomy11.js'))
 for path in [L/'reports',D/'final',L/'temp'] :path.mkdir(exist_ok=True)
 # use little-endian Java test VMs and isolated generated accounts
 native=L/'native'
 for p in (V/'native').iterdir():
  if p.is_file() and p.suffix in {'.js','.py','.java'}:cp(p,native/p.name)
 for n in ('run.py','matrix.py','migration.py','converse.py','fresh.py','mech.py'):
  q=native/n
  t=text(q).replace("root.parent.parent/'v13'","root.parent.parent.parent.parent/'v13'")
  for f in ['A/','B/','']:t=t.replace("root.parent/'"+f+"candidate.jar'","root.parent/'work/i14/"+f+"candidate.jar'")
  t=t.replace("5aaa344e88289f52cb3d7cdfd65464c96e3d5c408fbc7da7f307e1b825fc3ffc",sha(U/'A/candidate.jar'))
  t=t.replace('1.4 reference changed','1.5 reference changed').replace("('true' if mode=='on' else 'false')","'true'")
  t=t.replace("if mode=='on':items.append","if mode in ('on','off','baseline'):items.append")
  t=t.replace("if mode=='on':\n  check+=", "if mode in ('on','off','baseline'):\n  check+=")
  t=t.replace("root/'accepted-baseline/committed.db'","root/(label+'-baseline/committed.db')").replace("'vs14'","'vs15'").replace('Cold 1.4 synthetic','Cold 1.5 synthetic')
  t=t.replace("'-XX:ActiveProcessorCount=2'","'-XX:ActiveProcessorCount=1'")
  put(q,t)
def setCandidate():
 p=D/'integrated/tools/compose.cjs'
 t=text(p).replace(sha(U/'A/Autonomy11.js'),sha(D/'Autonomy11.js')).replace('1.5 staging','1.6 staging')
 put(p,t)
def prep(modes):
 for m in modes:
  p=D if m=='C' else D/m
  s=L/('v15'+m)
  s.mkdir(exist_ok=True)
  for f in ['Autonomy11.js','candidate.jar','controller.js']:cp(p/f,s/f)
  for f in ['host.cjs','probe.cjs','channels.cjs','longvoice.cjs','embedded11.js','ladder.cjs']:
   cp(V/f,s/f)
  put(s/'host.cjs',text(s/'host.cjs').replace('../i14/fixtures','../work/i14/fixtures'))
  runtime=['language/lex.js','core/voice.js','core/adapt.js','core/parse.js','core/speech.js','core/chat.js']
  with zipfile.ZipFile(V/'Living-World-Cognitive-Bots-1.5-Independent.zip') as bundle:
   assert bundle.testzip() is None
   for n in bundle.namelist():put(s/'input'/n,bundle.read(n))
  with zipfile.ZipFile(s/'candidate.jar') as j:
   js=j.read('local/livingworld/Autonomy11.js')
   for key in runtime:
    f=s/'input'/key;b=f.read_bytes()
    assert js.count(b)==1
    i=js.index(b);put(f,js[i:i+len(b)])
  expect=json.loads(text(s/'input/evidence/inputs.json'))
  assert len(expect)==44 and all(sha(s/'input'/n)==d for n,d in expect.items())
  print(m,'six deployed runtime sources matched all 44 v1.5 test inputs')
if __name__=='__main__':
 L,P,D=reset(sys.argv[1],sys.argv[2])
 if 'init' in sys.argv:scaffold()
 if 'C' in sys.argv[2]:setCandidate()
 prep(sys.argv[2])
