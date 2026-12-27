"""Read the committed enabled world under the clean, disabled server and confirm retained state."""
from fresh import *
L=S/sys.argv[1];D=L/'work/i14';N=L/'native'
sys.path.insert(0,str(N))
from matrix import setup,boot,dbpath,diff,state,inspect,digest,v13
from migration import query_hash
base=N/'initial-on/committed.db'
assert json.loads(text(N/'initial-on/results.json'))[-1]['stage']=='recovery'
dest=N/'initial-dormant';f=dest/'fixture'
setup(f)
db=dbpath(f)
cp(base,db);cp(v13/'real/game/data/players/lab_rose.json',f/'game/data/players/lab_rose.json')
before=query_hash(db)
import time
clock=6*24*3600
when=time.time()-clock
player=f/'game/data/players/lab_rose.json'
ps=sha(player);snap=sha(db)
for path in (player,db):os.utime(path,(when,when))
age=int(time.time()-max(path.stat().st_mtime for path in (player,db)))
assert age>=clock and snap==sha(db)
q=D/'candidate.jar';idle=boot(f,'on',q,'restart',[],'aged')
assert ps==sha(player) and idle['probe']==before
idle.update(idleSeconds=age,player=ps,preTick=before,afterTicks=diff(base,db))
put(L/'reports/Native-idle.json',json.dumps(idle,indent=2))
print('C reopened after artificial age',age,flush=True)
# Restore the same committed bytes for the disabled boot.
cp(base,db)
assert query_hash(db)==before
src=D/'B/candidate.jar';records=[]
# Run the retained-data assertion set (including existing profiles) under B. The script itself remains disabled.
row=boot(f,'on',src,'rollback',records,'disable-existing')
row.update(mode='off',stage='disabled-on-enabled-save',jar=sha(src),script=sha(D/'B/Autonomy11.js'))
assert row['probe']==before
row['afterTicks']=diff(base,db)
def saved(db):
 s=state(db)['ai11']
 return s.get('world16'),{k:r['individual16'] for k,r in s['profiles'].items() if r.get('individual16')}
world,profiles=saved(base)
assert world and len(profiles)>=8 and (world,profiles)==saved(db)
row['retained']=len(profiles);row['snapshot']=inspect(db)
put(L/'reports/Native-disable.json',json.dumps(row,indent=2))
print('B retained',len(profiles),'individual records after C')
