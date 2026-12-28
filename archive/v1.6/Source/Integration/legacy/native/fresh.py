"""Migrate a synthetic pre-ai11 world with a deliberately saved 500 target."""
from migration import *
def fresh(label):
 dest=root/(label+'-fresh')
 f=dest/'fixture';setup(f)
 db=dbpath(f)
 prior=root/(label+'-baseline/committed.db')
 shutil.copyfile(prior,db)
 d=sqlite3.connect(db)
 test=json.loads(d.execute('SELECT state FROM hybrid_world_v2 WHERE id=1').fetchone()[0])
 del test['ai11']
 test['settings']['worldTarget']=500
 d.execute('UPDATE hybrid_world_v2 SET state=? WHERE id=1',(json.dumps(test,separators=(',',':')),))
 d.commit();d.close()
 expected=query_hash(db)
 shutil.copyfile(candidate,f/'game/server.jar')
 lines=(root/'capture.js').read_text()+'\n'+(v13/'nativeC/lab.js').read_text().split('advance(31);')[0]
 lines+="""
 var before=state();
 assert(!before.ai11&&before.settings.worldTarget===500,'prior world should have no resident ledger');
 advance(31);
 var after=state();
 assert(after.ai11&&after.ai11.profiles,'resident ledger absent');
 print('FRESH_AI11',before.settings.worldTarget,after.settings.worldTarget,Object.keys(after.ai11.profiles).length);
 assert(after.settings.worldTarget===500,'requested bot target changed during ai11 initialization');
 """
 (f/'lab.js').write_text(lines)
 args=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:TieredStopAtLevel=1','-Xmx3000m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
 log=dest/'startup.log';t=time.monotonic()
 with log.open('wb') as fOut:ec=sp.run(args,cwd=f/'game',stdout=fOut,stderr=sp.STDOUT,timeout=1800,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS).returncode
 msg=log.read_text(errors='replace')
 row=dict(status=ec==0 and 'FRESH_AI11 500 500' in msg and 'COMMIT_DIGEST '+expected in msg and 'LAB_FINISHED' in msg and 'Exception' not in msg,hash=digest((f/'game/server.jar').read_bytes()),elapsed=round(time.monotonic()-t,2),old=500,new=state(db)['settings']['worldTarget'])
 print('FIRST LEDGER',row,flush=True)
 (dest/'results.json').write_text(json.dumps(row,indent=1))
 if not row['status']:print(msg[:1600]);raise RuntimeError('verify first resident ledger')
if __name__=='__main__':
 require(sys.argv[1].replace('-','').isalnum(),'unsafe label')
 fresh(sys.argv[1])
