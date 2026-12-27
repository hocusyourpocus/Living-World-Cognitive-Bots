"""Isolated integration test, one combined social scenario per build."""
from run import *
from diffstate import state
import re
def make_hook(mode):
 a=(v13/'nativeC/labhook.js').read_text()

 if mode=='on':
  a="""function sold16(kind,id){
    var x=r.individual16;
    return x?x.mind.history.recent.filter(function(e){return e[3]===kind&&e[4]===id&&e[5]===2}).length:0;
   }
  """+a
  for label,check in [
   ("no false trade memory","expect(!sold16(1,'i1511'),'declined player trade gave no receipt');"),
   ("excessive overpayment returned","expect(!sold16(1,'i1511'),'rejected overpayment gave no receipt');"),
   ("three logs transferred","expect(sold16(1,'i1511')===1&&r.individual16.lastSale==='i1511','single player sale receipt');"),
   ("bones and GP conserved","expect(sold16(0,'i526')===1&&r.individual16.lastBuy==='i526'&&sold16(1,'i1511')===1,'single player purchase receipt');")]:
   anchor="'"+label+"');"
   assert a.count(anchor)==1
   a=a.replace(anchor,anchor+"\n"+check)

 b=(v13/'trade/labhook.js').read_text()
 c=(v13/'nativegroups.js').read_text().replace('var team32=circle32(p);', 'var team32=circle32(p);\n'+(root/'overlap.js').read_text()+'\n')
 b=b.replace('Lab Trader','Lab Vendor').replace('Lab Partner','Lab Client').replace('lab trader','lab vendor').replace('lab partner','lab client')
 picker=(root/'decision.js').read_text().replace('MODE15',mode).replace('EXPECT14','true')
 items=["expect((typeof lw15Enabled==='function'&&lw15Enabled())==="+'true'+",'v1.5 adapter activation');"+a,picker,'(function(){\n'+b+'\n})();','(function(){\n'+c+'\n})();',"expect(!brainStats20.errors&&!peerStats30.errors&&!tradeStats14.errors,'no errors across integrated scenario');"]
 items.append((root/'charm.js').read_text())
 items.append((root/'toggle.js').read_text())
 if mode in ('on','off','baseline'):items.append((root/'canary.js').read_text())

 if mode=='on':items.append('''
 (function(){
  expect(lw16On()&&lw16Mode==='on','mode enabled');
  expect(lw16.stats.errors===0&&lw16.stats.invalid===0,'individuality failure '+JSON.stringify(lw16.stats));
  var ids={},streams={},personalities={},targets={};
  for(var k=30;k<190;k+=20){
   var v=extraRoster[k],r=v.r11,x=r.individual16;
   expect(!!x&&!!x.mind&&!!x.mind.id&&!!x.mind.world,'individual profile missing '+k);
   expect(x.mind.weights.length===12&&!ids[x.mind.id]&&x===lw16.get(r,false),'individual identifier or motivation mismatch '+k);
   expect(x.mind.world===last.ai11.world16,'individual world mismatch '+k);
   ids[x.mind.id]=1;
   streams[x.mind.stream]=1;
   personalities[JSON.stringify(x.mind.weights)]=1;
   targets[x.lastPick]=1;
  }
  expect(Object.keys(streams).length===8&&Object.keys(personalities).length===8,'native personality collapse');
  expect(Object.keys(targets).length>1,'native planner collapse');
  print('MIND_DIVERSITY',Object.keys(streams).length,Object.keys(personalities).length,Object.keys(targets).length);
  print('MIND_LOGIN',Object.keys(ids).length,JSON.stringify(lw16.stats));
 })()''')
 if mode=='off':items.append('''
 (function(){
  expect(!lw16On()&&lw16Mode==='off','mode disabled');
  expect(!last.ai11.world16&&!Object.keys(last.ai11.profiles).some(function(k){return !!last.ai11.profiles[k].individual16}),'disabled state mutation');
  print('MIND_OFF',JSON.stringify(lw16.stats));
 })()''')
 return '\n;\n'.join(items).encode('ascii')
def make_driver(mode,stage):
 a,b,c=[(v13/n/'lab.js').read_text() for n in names]
 br=b[b.index(' var reload=state()'):b.rindex('}')].replace('lab trader','lab vendor').replace('lab partner','lab client').replace('Lab Trader','Lab Vendor').replace('Lab Partner','Lab Client')
 cr=c[c.index(' var data=state()'):c.rindex('}')]
 cr=cr.replace("if(!who||!who.news32||!who.news32.length)continue;", "if(!who||!who.news32||!who.news32.length||keys[j].indexOf('p_jasper ')!==0)continue;")
 check="""
 var n14=0, rows=state().ai11.profiles;
 var buyerNews=rows['p_lab client'].news32;
 assert(buyerNews&&buyerNews.length===1&&buyerNews[0].who==='lab vendor'&&buyerNews[0].id===1511,'lost peer sale tip');

 Object.keys(rows).forEach(function(k){if(rows[k].worldSkills14&&rows[k].worldSkills14.turn>0)n14++});
 assert(n14>=8===EXPECT14,'integrated plan history missing or leaked');
 print('V14_RELOAD_OK',n14);
"""
 if mode in ('on','off','baseline'):
  check+="""
 var savedVoice=rows['p_lab trader'].voice15;
 assert(savedVoice&&savedVoice.lastSeq>0&&savedVoice.id,'persistent communication profile');
 assert(JSON.stringify(state()).toLowerCase().indexOf('canaryq98531')<0,'raw queued question persisted');
 assert(J('core.game.system.command.sets.LocalEconomy').nearby.isEmpty(),'Java ingress queue persisted');
 print('VOICE_RESTORED',savedVoice.id,savedVoice.lastSeq);
"""

 if mode=='on':
  check+="""
 var roster16=state().ai11,seen16={},count16=0;
 Object.keys(roster16.profiles).forEach(function(k){
  var x=roster16.profiles[k].individual16;
  if(!x)return;
  assert(x.schema===1&&x.mind&&x.mind.world===roster16.world16&&x.mind.id&&x.mind.weights.length===12&&!seen16[x.mind.id],'wrong or duplicate individual');
  assert(x.serial>=Math.max(x.mind.history.high,x.mind.seq,x.mind.learnSeq,x.mind.habitSeq,x.mind.moodSeq),'individual receipt serial mismatch');
  assert(x.ties.length<=16&&!x.ties.some(function(e){return e.owner!==x.mind.id||e.peer===x.mind.id}),'tie owner or capacity');
  seen16[x.mind.id]=true;
  count16++;
 });
 assert(count16>=8,'individuality profiles absent');
 var merchant=roster16.profiles['p_lab trader'].individual16;
 assert(merchant&&merchant.lastBuy==='i526'&&merchant.lastSale==='i1511','missing player trade memory after reload');
 print('PLAYER_TRADE_RESTORED',merchant.lastSale,merchant.lastBuy);
 print('MIND_RESTORED',count16);
 """
 if mode=='off':
  check+="""
 assert(!state().ai11.world16&&!Object.keys(rows).some(function(k){return !!rows[k].individual16}),'disabled profile writes');
 print('MIND_RESTORED',0);
 """
 tail=a[:a.rindex('}')]+ '\n(function(){\n'+br+'\n})();\n(function(){\n'+cr+'\n})();\n'+check.replace('EXPECT14','true')+'\n}\n'
 player=(root/'player.js').read_text()
 capture=(root/'capture.js').read_text()
 if stage in ('restart','recovery','rollback'):tail=capture+'\n'+tail
 if stage=='crash':tail+=player+'\n'+capture+'\n'+(root/'crash.js').read_text()
 elif stage=='exercise':tail+=capture
 return tail+'\n'+player if stage!='crash' else tail
def boot(f,mode,src,stage,record,tag=None):
 log=f.parent/((tag or stage)+'.log')
 prepare(src,f/'game/server.jar',make_hook(mode) if stage=='exercise' else None)
 (f/'lab.js').write_text(make_driver(mode,stage))
 cmd=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:TieredStopAtLevel=1','-Xmx3000m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
 t=time.monotonic()
 with log.open('wb') as out:ec=sp.run(cmd,cwd=f/'game',stdout=out,stderr=sp.STDOUT,timeout=1800,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS).returncode
 text=log.read_text(errors='replace');runs=re.findall(r'COMMIT_DIGEST (\S+)',text)
 match='LAB_NATIVE_OK' in text and ('V14_MODE '+mode) in text if stage=='exercise' else text.count('RELOAD_OK')==4
 ok=ec==(76 if stage=='crash' else 0) and ('CRASH_PENDING' if stage=='crash' else 'LAB_FINISHED') in text and 'LAB_FAILURE' not in text and 'Exception' not in text and 'PLAYER_PARSE_OK' in text and 'PLAYER_ENCODE_OK' in text and len(runs)==1 and match
 with zipfile.ZipFile(src) as z:js=digest(z.read(script))
 row=dict(mode=mode,stage=stage,status=ok,elapsed=round(time.monotonic()-t,2),jar=digest(src.read_bytes()),script=js,invoked=text.count('LAB pass '),probe=runs[-1] if runs else None,checks=text.count('RELOAD_OK'))
 record.append(row)
 print(mode,stage,'PASS' if ok else 'FAIL',ec,row['elapsed'],row['invoked'],row['checks'],flush=True)
 if not ok:print(text[-2080:].encode('ascii','replace').decode(),flush=True);raise RuntimeError(str(log))
 return row
def diff(a,b):
 before,after=state(a),state(b)
 x,y=before['ai11']['profiles'],after['ai11']['profiles']
 lost=sorted(set(x)-set(y))
 changed=[k for k in x if k in y and x[k]!=y[k]]
 details={k:[n for n in set(x[k])|set(y[k]) if x[k].get(n)!=y[k].get(n)] for k in changed[:4]}
 world=[k for k in before if before[k]!=after.get(k)]
 summary={'before':len(x),'after':len(y),'lost':len(lost),'new':len(set(y)-set(x)),'changed':len(changed),'sample':details,'world':world}
 print('after scheduled ticks',summary,flush=True)
 require(not lost,'lost resident profiles')
 active=0
 for k in changed:
  for n in ('name','style','personality','traits'):
   require(x[k].get(n)==y[k].get(n),'changed identity '+k+':'+n)
  # Offline seed profiles acquire real starting inventory and levels on first login.
  # Tick-zero exact snapshots are checked separately, prior to any processing.
  if k.startswith('p_lab bot '):
   require(x[k].get('persistent')==y[k].get('persistent'),'ambient persistence lost')
   require(set(x[k].get('cognitive13',{}).get('relationships',{}))<=set(y[k].get('cognitive13',{}).get('relationships',{})),'ambient relationships lost')
   active+=1
   continue
  require(x[k]==y[k],'changed controlled profile '+k)
 summary['ambientChanges']=active
 summary['controlledProfiles']=sum(not k.startswith('p_lab bot ') for k in x)
 require(before['ai11']['greetings22'].get('prefs',{})==after['ai11']['greetings22'].get('prefs',{}),'greetings drift')
 return summary
def one(args,mode):
 label=root/(args.label+'-'+mode)
 src={'baseline':base,'off':root.parent/'work/i14/B/candidate.jar','on':candidate}[mode]
 f=label/'fixture'
 require(src.is_file(),str(src))
 require(digest(base.read_bytes())=='7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5','1.5 reference changed')
 rows=[]
 if not args.resume:
  setup(f)
  shutil.copyfile(src,label/'source.jar')
  shutil.copyfile(v13/'real/game/data/players/lab_rose.json',f/'game/data/players/lab_rose.json')
 else:rows=json.loads((label/'results.json').read_text())
 frozen=label/'source.jar'
 if not frozen.exists():
  require(args.resume and rows[0]['jar']==digest(src.read_bytes()),'replay build changed')
  shutil.copyfile(src,frozen)
 src=frozen
 db=dbpath(f)
 try:
  if not args.resume:
   entry=boot(f,mode,src,'exercise',rows)
   entry['snapshot']=inspect(db)
   shutil.copyfile(db,label/'committed.db')
  if args.resume in ('exercise',None):
   nxt=boot(f,mode,src,'restart',rows)
   nxt['snapshot']=inspect(db)
   require(nxt['probe']==rows[0]['probe'],'cold startup changed committed state before first tick')
   nxt['afterTicks']=diff(label/'committed.db',db)
  if args.crash:
   if args.resume!='crash':
    abrupt=boot(f,mode,src,'crash',rows)
    journal=Path(str(db)+'-journal')
    require(journal.is_file() and journal.stat().st_size>0,'Missing rollback journal')
    abrupt['journalBytes']=journal.stat().st_size
    abrupt['journalMagic']=journal.read_bytes()[:8].hex()
    abrupt['dirtyFile']=b'corrupt uncommitted fixture' in db.read_bytes()
   prior=rows[-1]
   recovered=boot(f,mode,src,'recovery',rows)
   require(prior['probe']==recovered['probe'],'rollback did not recover full committed database')
   recovered['snapshot']=inspect(db)
   recovered['afterTicks']=diff(label/'committed.db',db)
 finally:(label/'results.json').write_text(json.dumps(rows,indent=1))
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('mode',choices=['baseline','off','on','all']);p.add_argument('--label',required=True);p.add_argument('--crash',action='store_true');p.add_argument('--resume',choices=['exercise','restart','crash'])
 args=p.parse_args()
 require(args.label.replace('-','').isalnum(),'unsafe label')
 for mode in (['baseline','off','on'] if args.mode=='all' else [args.mode]):one(args,mode)
