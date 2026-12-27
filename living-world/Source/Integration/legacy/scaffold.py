from pathlib import Path
import shutil,sys,hashlib,json,zipfile
L=Path(__file__).resolve().parent
U=L.parent.parent;W=U.parent;X=W/'i14';A=U/'A'
P=L/'work';D=P/'i14'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def copy(a,b):
 assert b.resolve().is_relative_to(L) and not a.is_symlink() and not b.is_symlink()
 b.parent.mkdir(exist_ok=True,parents=True)
 if not b.exists() or sha(a)!=sha(b):shutil.copyfile(a,b)
def tree(a,b,suffixes):
 for p in a.rglob('*'):
  if p.is_file() and p.suffix in suffixes:copy(p,b/p.relative_to(a))
def code(p,txt):
 assert p.resolve().is_relative_to(L) and not p.is_symlink()
 p.parent.mkdir(exist_ok=True,parents=True)
 p.write_bytes(txt.encode('utf8'))
