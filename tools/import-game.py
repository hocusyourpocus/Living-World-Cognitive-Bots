"""Copy the resident scripts out of a built Living World server.jar.

Usage: python -B tools/import-game.py path/to/server.jar "Cognitive Bots 1.8" [folder]
It only reads the JAR. It replaces engine/current, or fills another existing folder, and records
every fingerprint in manifest.json. Run node tools/check.cjs --current afterwards."""
from pathlib import Path
import hashlib,json,sys,zipfile
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'engine'))
from jar import auto,controller,ctl
def sha(b):return hashlib.sha256(b).hexdigest()
def main(jar,version,folder=root/'engine/current'):
 jar=Path(jar);out=Path(folder)
 with zipfile.ZipFile(jar) as j:
  files={'Autonomy11.js':j.read(auto),'controller.js':controller(j.read(ctl))}
  for name in ('Realism17.js','Society18.js','Income19.js','Market17.js'):files[name]=j.read('local/livingworld/'+name)
 for name,data in files.items():(out/name).write_bytes(data)
 record={'version':version,'server':sha(jar.read_bytes()),'files':{n:sha(b) for n,b in files.items()}}
 (out/'manifest.json').write_text(json.dumps(record,indent=1)+'\n',encoding='utf8',newline='\n')
 print(json.dumps(record,indent=1))
if __name__=='__main__':
 if len(sys.argv) not in (3,4):raise SystemExit(__doc__)
 main(*sys.argv[1:])
