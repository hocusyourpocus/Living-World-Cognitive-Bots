from pathlib import Path
import shutil,hashlib as h, json,zipfile,stat,time,sys,os
D=Path(__file__).resolve().parent; A=D/'A';W=D.parent.parent;S=D/'input';V=W/'i15';J='local/livingworld/Autonomy11.js'
def sha(x):return h.sha256(x).hexdigest()
def digest(p):
 q=h.sha256()
 with p.open('rb') as f:
  for block in iter(lambda:f.read(1024*1024),b''):q.update(block)
 return q.hexdigest()
def write(p,data):p.write_text(json.dumps(data,ensure_ascii=True,indent=2),encoding='utf8')
def get(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def validate():
 assert digest(A/'candidate.jar')=='7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5'
 assert digest(A/'Autonomy11.js')=='92095bf6e003cdc608f46c87a3a49da13ad42679c2446dd9fd52f68383102f19'
 with zipfile.ZipFile(A/'candidate.jar') as jar:
  assert len(jar.namelist())==17829 and not jar.testzip()
  s=jar.read(J)
  assert s==(A/'Autonomy11.js').read_bytes()
  assert jar.read('core/game/system/command/sets/LocalEconomy.class')==(A/'LocalEconomy.class').read_bytes()
  assert b'LWLex.forms!==36000' in s and b'var lw14Configured=true' in s
 for l in (S/'SHA256SUMS.txt').read_text().splitlines():
  k,n=l.split(None,1);assert digest(S/n.strip().lstrip('*'))==k.lower()
