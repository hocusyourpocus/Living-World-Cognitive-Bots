from fresh import *
import sqlite3,subprocess as sp
def exercise(L,n):
 p=L/'native'/(n+'-on')/'committed.db'
 with sqlite3.connect('file:'+p.as_posix()+'?mode=ro',uri=True) as db:
  body=db.execute('select state from hybrid_world_v2 where id=1').fetchone()[0]
 out=sp.run(['node',S/'replay.cjs',L/'work/i14/Autonomy11.js'],input=body.encode('utf8'),capture_output=True)
 if out.returncode:raise RuntimeError(out.stderr.decode(errors='replace')[-1350:])
 result=json.loads(out.stdout)
 assert result['script']==sha(L/'work/i14/Autonomy11.js')
 put(L/'reports/Six-day-replay.json',out.stdout)
 print(result['immediate']['counts'])
if __name__=='__main__':exercise(S/sys.argv[1],sys.argv[2])
