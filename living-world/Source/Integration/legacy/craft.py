from fresh import *
import subprocess as sp
assert sys.argv[1].isalnum()
n=sys.argv[1]
L=S/n;D=L/'work/i14'
q=S/('craft'+n)/'i14';d=q/'expand'
if not d.exists():
 files(Orig/'work/i14/expand',d,{'.js','.java','.py'},['fixture'])
 put(d/'fixture/isolated.txt','Synthetic two-actor skill trial')
for nm in ['Autonomy11.js','candidate.jar']:cp(D/nm,q/nm)
for nm in ['Metals.java','Fletching.java']:cp(S/nm,d/nm)
t=text(Orig/'work/i14/expand/run.py').replace("p/'Grow.java'","p/'Fletching.java',p/'Metals.java'")
put(d/'run.py',t)
z=text(S/'fA/i14/expand/grow.js')
assert 'Fletching' in z and 'setup(0)' in z
code='(function(){\n'+z+'\n})();\n(function(){\n'+text(S/'metals.js').replace('setup(0)','setup(1)')+'\n})();'
put(d/'grow.js',code)
tmp=q/'temp';tmp.mkdir(exist_ok=True)
sp.run([sys.executable,'-B','run.py'],cwd=d,env={**os.environ,'TEMP':str(tmp),'TMP':str(tmp)},creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS,check=True,timeout=2400)
people=set()
for prefix,name,ks in [('f','fletch',[8,9]),('m','metals',[7,10,12,13,14])]:
 stats=json.loads(text(d/'fixture'/(name+'.json')))
 assert stats['active'] and stats['now']['rate']==1 and not stats['fails']
 assert all(stats['start']['l'][i]==1 and stats['now']['l'][i]==99 for i in ks)
 stats['jar_sha256']=sha(D/'candidate.jar')
 assert stats['name'] not in people
 people.add(stats['name'])
 put(S/(prefix+n)/'result.json',json.dumps(stats,indent=1))
 print(stats['name'],ks,stats['evidence'])
