"""Build only in an isolated working copy. Usage: python -B rebuild.py path/to/the/accepted/v1.5/server.jar"""
from baseline import *
import subprocess as sp
from gp import build as finance
def prepare(p):
 if digest(p)!='7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5':
  raise ValueError('Requires the exact clean V3/v1.5 qualification JAR. No files changed.')
 if (D/'rebuild').exists() or (A/'candidate.jar').exists():
  raise ValueError('Use a new scratch copy of Source/Integration')
 shutil.copyfile(p,A/'candidate.jar')
 with zipfile.ZipFile(A/'candidate.jar') as z:
  (A/'LocalEconomy.class').write_bytes(z.read(finance.ctl))
 validate()
 finance.compile(A/'candidate.jar')
 sp.run([sys.executable,'-B',D/'build.py','final'],cwd=D,check=True)
 proof=get(D/'freeze.json')
 for k in 'CBO':
  root=D/'rebuild' if k=='C' else D/'rebuild'/k
  with zipfile.ZipFile(root/'candidate.jar') as z:
   assert z.testzip() is None
   assert sha(z.read(J))==proof[k]['script']
   for n,v in proof[k]['changed'].items():
    if sha(z.read(n))!=v:raise ValueError('Different compiled payload or JDK for '+n)
 print('All changed entries match the release qualification. Use the installer for deployment.')
if __name__=='__main__':
 if not __debug__:raise RuntimeError('Python assertions required')
 prepare(Path(sys.argv[1]).resolve(strict=True))
