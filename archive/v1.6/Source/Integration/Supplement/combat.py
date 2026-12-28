from pathlib import Path
import sys,shutil,os,subprocess as sp,hashlib,json
P=Path(__file__).resolve().parent
D=P.parent
if D.name=='supplement':D=D.parent/'release3'
assert len(sys.argv)==2 and sys.argv[1].isalnum()
E=D.parent.parent/'i14/expand'
seed=D.parent.parent/'i14/earned/fixture/game'
src=D/'candidate.jar'
sha=hashlib.sha256(src.read_bytes()).hexdigest()
assert sha=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
trial=D.parent/'supplement'/sys.argv[1];trial.mkdir(parents=True)
d=trial/'i14/expand';d.mkdir(parents=True)
(d/'fixture').mkdir()
(d/'fixture/isolated.txt').write_text("Native/1x")
for n in ['lab.js','labhook.js','actions.js','RuntimeLab.java','Earn.java']:shutil.copyfile(E/n,d/n)
for n in ['candidate.jar','Autonomy11.js']:shutil.copyfile(D/n,d.parent/n)
for n in ['Fight.java']:shutil.copyfile(P/n,d/n)
(d/'grow.js').write_text((P/'combat.js').read_text(),encoding='ascii')
t=(E/'run.py').read_text().replace("w=p.parent/'earned'/'fixture'/'game'","w=Path("+repr(str(seed))+")").replace("p/'Grow.java'","p/'Fight.java'").replace('-Xmx2100m','-Xmx1450m').replace('timeout=2400','timeout=1590')
(d/'run.py').write_text(t)
tmp=trial/'temp';tmp.mkdir()
sp.run([sys.executable,'-B','run.py'],cwd=d,env={**os.environ,'TEMP':str(tmp),'TMP':str(tmp)},creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,check=True)
f=d/'fixture/combat.json'
assert f.is_file()
row=json.loads(f.read_text())
assert row['active'] and not row['fails'] and row['name']=='Jade 1005' and row['start']['rate']==row['now']['rate']==1
row['jar_sha256']=sha
(trial/'combat.json').write_text(json.dumps(row,indent=1))
print(row['evidence'])
