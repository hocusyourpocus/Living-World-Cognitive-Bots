"""Run an isolated Java 11 + actual server regression.
Usage: python -B run.py baseline | on | off | all [--label name] [--tests nativeC trade nativegroups].
Real item transfers use synthetic inputs. Injected skill gains merely trigger social checks.
No progression or live-player conclusions can be drawn from this fixture.
"""
from pathlib import Path
import argparse,sys,subprocess as sp,shutil,sqlite3,hashlib,time,zipfile,json,os
root=Path(__file__).resolve().parent
v13=root.parent.parent/'v13'
jdk=Path('D:/2009Scape-Bridge/Toolchain/jdk11/bin')
base=root.parent/'A/candidate.jar'
candidate=root.parent/'candidate.jar'
seed=v13/'nativeC/fixture'
names=('nativeC','trade','nativegroups')
script='local/livingworld/Autonomy11.js'
def require(b,msg):
 if not b:raise RuntimeError(msg)
def digest(o):
 return hashlib.sha256(o).hexdigest()
def signature(o):
 return digest(json.dumps(o,sort_keys=True,ensure_ascii=True,separators=(',',':')).encode('ascii'))
def inspect(path,scope=None):
 with sqlite3.connect(path) as db:
  require(db.execute('PRAGMA integrity_check').fetchall()==[('ok',)],'SQLite corruption')
  state=json.loads(db.execute('SELECT state FROM hybrid_world_v2 WHERE id=1').fetchone()[0])
  lists={k:db.execute('SELECT * FROM '+k+' ORDER BY rowid').fetchall() for k in ('bot_offers','player_offers','price_index')}
 db.close()
 pr=state['ai11']['profiles']
 if scope is not None:
  require(scope<=set(pr),'resident profiles lost')
  pr={k:pr[k] for k in scope}
 money=['bag','gear','cash','produced','directSpend21','nativeTradeSpent18','earned','spent','peerGiftAt30']
 progress=['skills','levels','quests','questPoints','earnedXP','trawlRolls15','pestPoints15','pizazz15','warriorTokens15']
 def subset(keys):
  return {name:{k:row.get(k) for k in keys} for name,row in pr.items()}
 view={'ids':sorted(pr.keys()),'identity':subset(['name','style','traits','personality']),'inventory':subset(money),'skills':subset(progress),
  'relationships':{k:r.get('cognitive13',{}).get('relationships',{}) for k,r in pr.items()},'greetings':state['ai11'].get('greetings22',{}).get('prefs',{}),
  'economy':{k:state.get(k) for k in ['gp','trades','reserves','items','ledger','consigned']},'book':lists}
 return {'profiles':len(pr),'stateBytes':len(json.dumps(state,separators=(',',':'))),'seconds':state.get('seconds'),
   'sections':{k:signature(v) for k,v in view.items()},'all':signature(state),'settings':state['settings']}
def same(before,after,keys,context):
 changed=[k for k in keys if before['sections'][k]!=after['sections'][k]]
 if changed: print('NOTE',context,'changed sections after 39 ticks:',changed,flush=True)
 return changed
def setup(f):
 f.mkdir(parents=True)
 (f/'isolated.txt').write_text('Synthetic tests only. No client, no socket listener and no game saves from users.')
 for name in ['hero.js','simtest.js']:shutil.copyfile(seed/name,f/name)
 for name in ['cache','configs','botdata']:shutil.copytree(seed/'game/data'/name,f/'game/data'/name)
 for name in ['eco','players','playerstats','logs','serverstore','../worldprops']:
  (f/'game/data'/name).resolve().mkdir(exist_ok=True)
 shutil.copyfile(seed/'game/data/ObjectParser.xml',f/'game/data/ObjectParser.xml')
 cfg=(seed/'game/worldprops/default.conf').read_text()
 for phrase in ('use_auth = false','data_path = "data"','max_adv_bots = 0','enable_bots = false'):require(phrase in cfg,'config '+phrase)
 require(':\\' not in cfg,'unsafe path')
 (f/'game/worldprops/default.conf').write_text(cfg)
 (f/'tmp').mkdir()
 sp.run([jdk/'javac.exe','-d',f,v13/'nativeC/RuntimeLab.java'],check=True)
def prepare(src,dest,hook):
 if not hook:shutil.copyfile(src,dest);return
 with zipfile.ZipFile(src) as jar, zipfile.ZipFile(dest,'w') as z:
  for e in jar.infolist():
   data=jar.read(e)
   if e.filename==script:
    anchor=b"registerExtra('botcognition',"
    require(data.count(anchor)==1,'Missing command anchor')
    body=b"registerExtra('labcheck','::labcheck','test',function(testPlayer){try{(function(){\n"+hook+b"\n})();print('LAB_NATIVE_OK')}catch(problem){print('LAB_FAILURE',String(problem),problem.stack);if(problem.printStackTrace)problem.printStackTrace()}});\n"
    data=data.replace(anchor,body+anchor)
   z.writestr(e,data)
def prelude(mode):
 if mode=='baseline':return ''
 return ''
def run(f,suite,mode,src,stage,log,report):
 hook=(v13/suite/'labhook.js').read_bytes() if stage=='exercise' else None
 prepare(src,f/'game/server.jar',hook)
 code=(v13/suite/'lab.js').read_text()
 code=code.replace('advance(31);',prelude(mode)+'\nadvance(31);')
 if stage=='crash':code+='\n'+(root/'crash.js').read_text()
 (f/'lab.js').write_text(code)
 args=[jdk/'java.exe','-XX:ActiveProcessorCount=2','-XX:TieredStopAtLevel=1','-Xmx2900m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
 started=time.monotonic()
 with log.open('wb') as out:
  ret=sp.run(args,cwd=f/'game',stdout=out,stderr=sp.STDOUT,timeout=600,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
 txt=log.read_text(errors='replace')
 wanted='LAB_NATIVE_OK' if hook else 'RELOAD_OK'
 success=ret.returncode==(76 if stage=='crash' else 0) and wanted in txt and ('CRASH_PENDING' if stage=='crash' else 'LAB_FINISHED') in txt and 'LAB_FAILURE' not in txt and 'Exception' not in txt
 fields={'mode':mode,'scenario':suite,'phase':stage,'seconds':round(time.monotonic()-started,3),'checks':txt.count('LAB pass '),'status':success,'jar':digest(src.read_bytes()),'sourceHash':digest(zipfile.ZipFile(src).read(script))}
 print(mode,suite,stage,'PASS' if success else 'FAIL',fields['checks'],fields['seconds'],flush=True)
 if not success:
  print(txt[-1500:].encode('ascii','replace').decode(),flush=True);raise RuntimeError(str(log))

 report.append(fields)
 return fields
def dbpath(f):return f/'game/data/eco/grandexchange.db'
def exercise(folder,suite,mode,args,rows):
 f=folder/suite/'fixture'
 setup(f)
 db=dbpath(f)
 source={'baseline':base,'on':candidate,'off':root.parent/'B/candidate.jar'}[mode]
 def test(stage):
  return run(f,suite,mode,source,stage,f.parent/(stage+'.log'),rows)
 entry=test('exercise'); entry['snapshot']=before=inspect(db)
 shutil.copyfile(db,f.parent/'committed.db')
 from diffstate import state
 tracked=set(state(f.parent/'committed.db')['ai11']['profiles'])
 restart=test('restart'); restart['snapshot']=after=inspect(db,tracked)
 restart['changed']=same(before,after,before['sections'],suite)
 require(not set(restart['changed']).intersection(('ids','identity','inventory','skills','relationships','greetings')),'Identity, inventory, progress or memory drift')
 if suite=='trade' and not args.nocrash:
  crash=test('crash')
  journal=Path(str(db)+'-journal')
  require(journal.is_file() and journal.stat().st_size>0,'No pending journal')
  crash['journalBytes']=journal.stat().st_size
  recovery=test('recovery')
  recovery['snapshot']=saved=inspect(db,tracked)
  recovery['changed']=same(after,saved,after['sections'],'post-crash')
  require(not set(recovery['changed']).intersection(('ids','identity','inventory','skills','relationships','greetings')),'Recovered state drift')
def main():
 p=argparse.ArgumentParser()
 p.add_argument('mode',choices=['baseline','on','off','all']);p.add_argument('--label',default='default')
 p.add_argument('--tests',nargs='+',choices=names,default=names);p.add_argument('--nocrash',action='store_true')
 args=p.parse_args()
 require(args.label.replace('-','').replace('_','').isalnum(),'unsafe label')
 require(digest(base.read_bytes())=='5aaa344e88289f52cb3d7cdfd65464c96e3d5c408fbc7da7f307e1b825fc3ffc','1.4 reference changed')
 for mode in (['baseline','off','on'] if args.mode=='all' else [args.mode]):
  d=root/(args.label+'-'+mode)
  d.mkdir()
  rows=[]
  for suite in args.tests:
   try:exercise(d,suite,mode,args,rows)
   finally:(d/'summary.json').write_text(json.dumps(rows,indent=2))
if __name__=='__main__':main()
