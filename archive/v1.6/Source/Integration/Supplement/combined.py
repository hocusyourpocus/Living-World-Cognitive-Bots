from pathlib import Path
import sys,shutil,os,subprocess as sp,hashlib,json
P=Path(__file__).resolve().parent
D=P.parent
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
for n in ['Supplement.java','Hunt.java']:shutil.copyfile(P/n,d/n)
(d/'grow.js').write_text((P/'grow.js').read_text()+"\n"+(P/'hunt.js').read_text(),encoding='ascii')
t=(E/'run.py').read_text().replace("w=p.parent/'earned'/'fixture'/'game'","w=Path("+repr(str(seed))+")").replace("p/'Grow.java'","p/'Supplement.java',p/'Hunt.java'").replace('-Xmx2100m','-Xmx1450m').replace('timeout=2400','timeout=1590')
(d/'run.py').write_text(t)
tmp=trial/'temp';tmp.mkdir()
sp.run([sys.executable,'-B','run.py'],cwd=d,env={**os.environ,'TEMP':str(tmp),'TMP':str(tmp)},creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,check=True)
for name,i in [('thief',17),('course',16)]:
 f=d/'fixture'/(name+'.json')
 assert f.is_file(), 'missing source '+name
 state=json.loads(f.read_text())
 assert state['active'] and not state['fails'] and state['start']['rate']==state['now']['rate']==1 and state['start']['l'][i]==1 and state['start']['xp'][i]==0 and state['now']['l'][i]==99 and state['now']['xp'][i]==state['evidence']['earnedXP']
 state['jar_sha256']=sha
 (trial/(name+'.json')).write_text(json.dumps(state,indent=1))
 print(name,'verified',state['name'],state['now']['xp'][i],state['evidence'])
for f in ['hunter','prayer','latest']:
 if (d/'fixture'/(f+'.json')).is_file():
  z=json.loads((d/'fixture'/(f+'.json')).read_text())
  assert z['active'] and not z['fails'] and z['start']['rate']==z['now']['rate']==1
  z['jar_sha256']=sha
  (trial/(f+'.json')).write_text(json.dumps(z,indent=1))
  print('Verified',f,z['name'],z['now']['l'][21],z['now']['l'][5],z['evidence'])
