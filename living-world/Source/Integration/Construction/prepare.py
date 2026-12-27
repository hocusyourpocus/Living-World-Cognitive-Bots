from pathlib import Path
import sys,subprocess as sp,hashlib,shutil,os
P=Path(__file__).resolve().parent
D=P.parent
E=D.parent.parent/'i14'
U=P/sys.argv[1];assert not U.exists() and U.parent==P
q=U/'i14';F=q/'expand';f=F/'fixture';f.mkdir(parents=True)
(f/'isolated.txt').write_text('Synthetic standalone POH trial')
for n in ['lab.js','RuntimeLab.java','Earn.java']:shutil.copyfile(E/'expand'/n,F/n)
for n in ['candidate.jar','Autonomy11.js']:shutil.copyfile(D/n,q/n)
assert hashlib.sha256((q/'candidate.jar').read_bytes()).hexdigest()=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
shutil.copyfile(E/'earned/actions.js',F/'actions.js')
(F/'labhook.js').write_text((P/'labhook.js').read_text())
(F/'initial.js').write_text((P/'initial.js').read_text())
seed=E/'earned/fixture/game'
t=(E/'expand/run.py').read_text().replace("w=p.parent/'earned'/'fixture'/'game'","w=Path("+repr(str(seed))+")").replace(",p/'Grow.java'","").replace('-Xmx2100m','-Xmx1550m').replace('timeout=2400','timeout=3000')
(F/'run.py').write_text(t)
tmp=U/'temp';tmp.mkdir()
sp.run([sys.executable,'-B','run.py'],cwd=F,env={**os.environ,'TEMP':str(tmp),'TMP':str(tmp)},creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,check=True)
