"""Extract the scripts from a built server.jar into an empty folder for test.cjs.

Usage: python -B prepare.py path/to/built-server.jar path/to/new-folder"""
from pathlib import Path
import shutil,sys,zipfile
D=Path(__file__).resolve().parent;I=D.parent/'Integration'
sys.path.insert(0,str(I/'gp'))
from build import controller,ctl,auto
if len(sys.argv)!=3:raise SystemExit(__doc__)
out=Path(sys.argv[2]);out.mkdir(parents=True)
with zipfile.ZipFile(sys.argv[1]) as j:
 (out/'Autonomy11.js').write_bytes(j.read(auto));(out/'controller.js').write_bytes(controller(j.read(ctl)))
 (out/'Realism17.js').write_bytes(j.read('local/livingworld/Realism17.js'))
shutil.copy(I/'host.cjs',out);shutil.copytree(I/'fixtures',out/'fixtures')
