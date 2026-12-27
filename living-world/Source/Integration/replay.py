"""Verify and run the isolated integration harness in a COPY of the Source/Integration folder.
Uses the adjacent files and no world directories. No personal game files are needed for scripts.
"""
from pathlib import Path
import hashlib,sys,subprocess as sp,shutil,zipfile,os,json
root=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
def require(test,why):
 if not test:raise RuntimeError(why)
def replay():
 os.chdir(root)
 freeze=json.loads((root/'freeze.json').read_text())
 js=(root/'Autonomy11.js').read_bytes()
 for branch,mode in [('A',None),('B','off'),('O','observe'),('C','on')]:
  body=js.replace(b"var lw16Mode='on';",("var lw16Mode='"+mode+"';").encode()) if mode else (root/'A/Autonomy11.js').read_bytes()
  ctl=(root/('verified-A.js' if not mode else 'controller.js')).read_bytes()
  require(sha(body)==freeze[branch]['script'] and sha(ctl)==freeze[branch]['controller'],'Mismatch '+branch)
  if branch in ('B','O'):
   dest=root/branch;dest.mkdir(exist_ok=True)
   (dest/'controller.js').write_bytes(ctl)
   (dest/'Autonomy11.js').write_bytes(body)
 for f,h in freeze['C']['modules'].items():
  raw=(root/'input/core'/f).read_bytes()
  require(sha(raw)==h and js.count(raw)==1,'Embedded core mismatch')
 env=os.environ.copy();env.pop('PILOT',None);env.pop('DEV',None)
 def node(*args):sp.run(['node','--expose-gc','--max-old-space-size=384',*args],env=env,check=True)
 node('bridge-tests.cjs')
 if '--full' in sys.argv:
  node('review.cjs');node('seasons.cjs')
  for k in 'ABOC':node('ladder.cjs',k)
  node('ladder.cjs','C','personal')
 print('Verified all four host scripts and completed requested harness.')
if __name__=='__main__':replay()
