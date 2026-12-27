"""Cold upgrade and downgrade between clean server builds on a prior, synthetic v1.4 saved DB."""
from matrix import *
def query_hash(path):
 import base64
 h=hashlib.sha256()
 def add(v):
  h.update(("null" if v is None else str(v)).encode("utf8")+b"\n")
 d=sqlite3.connect(path)
 add(d.execute("SELECT state FROM hybrid_world_v2 WHERE id=1").fetchone()[0])
 for k in ('bot_offers','player_offers','price_index'):
  add(k)
  for rec in d.execute("SELECT * FROM "+k+" ORDER BY rowid"):
   for value in rec:add(value)
 d.close()
 return base64.b64encode(h.digest()).decode('ascii')
def migrate(label):
 prior=root/(label+'-baseline/committed.db')
 dest=root/(label+'-migration')
 f=dest/'fixture'
 setup(f)
 db=dbpath(f)
 shutil.copyfile(prior,db)
 player=f/'game/data/players/lab_rose.json'
 shutil.copyfile(v13/'real/game/data/players/lab_rose.json',player)
 playerHash=digest(player.read_bytes())
 scope={k for k in state(prior)['ai11']['profiles'] if not k.startswith('p_lab bot ')}
 original=inspect(db,scope)
 def index(tree):
  return {str(p.relative_to(tree)).replace(chr(92),'/'):digest(p.read_bytes()) for p in tree.rglob('*') if p.is_file()}
 shutil.copyfile(base,f/'game/server.jar')
 manifest=index(f/'game')
 backup=dest/'backup'
 shutil.copytree(f/'game',backup)
 require(index(backup)==manifest,'world backup mismatch')
 results=[]
 try:
  for mode,source in [('on',candidate),('off',root.parent/'work/i14/B/candidate.jar'),('baseline',base)]:
   shutil.copyfile(source,f/'game/server.jar')
   before=inspect(db,scope)
   frozen=query_hash(db)
   code=(root/'player.js').read_text()+'\n'+(root/'capture.js').read_text()+'\n'+(v13/'nativeC/lab.js').read_text()
   (f/'lab.js').write_text(code)
   args=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:TieredStopAtLevel=1','-Xmx3000m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
   log=dest/(mode+'.log')
   started=time.monotonic()
   with log.open('wb') as out:ec=sp.run(args,cwd=f/'game',stdout=out,stderr=sp.STDOUT,timeout=1800,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS).returncode
   result=log.read_text(errors='replace')
   ok=ec==0 and 'PLAYER_PARSE_OK' in result and 'PLAYER_ENCODE_OK' in result and 'RELOAD_OK' in result and 'LAB_FINISHED' in result and 'Exception' not in result and 'COMMIT_DIGEST' in result
   row=dict(mode=mode,hash=digest(source.read_bytes()),status=ok,elapsed=round(time.monotonic()-started,2));results.append(row)
   print('MIGRATION',mode,ok,row['elapsed'],flush=True)
   if not ok:print(result[-1400:]);raise RuntimeError('Migration error')
   require(digest(player.read_bytes())==playerHash,'player save changed')
   row['player']=playerHash
   row['preTick']=frozen
   require('COMMIT_DIGEST '+frozen in result,'startup changed saved economy before ticks')
   row['afterTicks']=diff(prior,db)
   row['before']=before
   row['after']=after=inspect(db,scope)
   row['vs15']=changed=same(original,after,original['sections'],mode)
   require(not set(changed).intersection(('ids','identity','inventory','skills','relationships','greetings')),'State changed')
   shutil.copyfile(db,dest/(mode+'.db'))
  restore=dest/'restored'
  shutil.copytree(backup,restore)
  require(index(restore)==manifest,'world restore mismatch')
  require(inspect(restore/'data/eco/grandexchange.db',scope)==original,'restored state mismatch')
  (dest/'restore.json').write_text(json.dumps(dict(allFilesMatch=True,files=len(manifest),ledgerFingerprint=signature(manifest),player=playerHash,server=digest(base.read_bytes()),world=original['all'],reference='Cold 1.5 synthetic world, copied before upgrade, restored separately and compared by path and SHA-256 prior to boot.'),indent=1))
 finally:
  (dest/'results.json').write_text(json.dumps(results,indent=1))
if __name__=='__main__':
 label=sys.argv[1]
 require(label.replace('-','').isalnum(),'unsafe label')
 migrate(label)
