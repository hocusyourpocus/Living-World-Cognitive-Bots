from fresh import *
import csv,time,re,subprocess as sp
L=S/sys.argv[1];D=L/'work/i14';R=L/'reports'
sys.path.insert(0,str(L))
from results import w,load,log,compare,stress,scales,month,digest
from matrix import matrix,status,report
def output(name,values):put(R/name,json.dumps(values,indent=2))
def readcsv(name):return list(csv.DictReader((R/name).open(encoding='utf-8-sig')))
def ensure(case):
 f=L/(case+'.out')
 result=[r for r in map(json.loads,text(L/'timings.jsonl').splitlines()) if r[0]==case]
 assert result and result[-1][1]==0 and result[-1][-1]==sha(D/'candidate.jar') and result[-1][4]==sha(f),case
 assert 'SKIP' not in log(f)
def audit():
 for tag in ['edge','extract','stageC','native','launcher','stability','scaleB','scaleC','benchmark','horizon','marketQA','direct-C-routing','direct-C-group','direct-C-team','direct-C-single','direct-C-burst','direct-C-crowd','direct-C-traffic','direct-C-shortpeer','checkB','checkC','accelerated-social','accelerated-peer-ledger','accelerated-player-ledger','full-social','full-peer-ledger','full-player-ledger','day','month']:ensure(tag)
 compare();stress();scales();matrix();status();report();month()
 checked=readcsv('Legacy-matched.csv')
 assert len(checked)==57 and all(v['EqualToBaseline']=='True' for v in checked if v['Mode']=='B')
 assert len(readcsv('P8.06-coverage.csv'))==18
 expected=load(D/'final/edges.json')
 assert expected['passed']==61 and expected['sha256']==digest('C')
 cp(D/'final/edges.json',R/'Edge-checks.json')
 h=load(D/'horizon/horizon.json');m=load(D/'horizon/buyers.json')
 assert h['provenance']['script']==m['provenance']['script']==digest('C')
 cp(D/'horizon/Horizon.csv',R/'Horizon.csv')
 put(R/'Horizon.txt',log(D/'horizon/Horizon.txt').replace('Cognitive Bots 1.4 | Accelerated policy simulations','Cognitive Bots 1.6 | Inherited policy simulations'))
 def jobs(tag):return [json.loads(s) for s in log(L/('direct-C-'+tag+'.out')).splitlines() if s.startswith('{"count":')]
 bursts=jobs('burst')+jobs('crowd')
 assert [x['players'] for x in bursts]==[4,5,6,10] and all(sum(x['counts'])==x['replies']==x['attempts'] and not x['expired'] and not x['overflow'] and not x['faults'] for x in bursts)
 traffic=jobs('traffic');assert len(traffic)==4 and traffic[-1]['delivered']==traffic[-1]['attempts']==300 and not any(r['faults'] for r in traffic)
 assert 'replies: 64,' in log(L/'direct-C-routing.out')
 assert 'Agreed private quote records checked 40 trades initiated 0' in log(L/'direct-C-single.out')
 rows=readcsv('Planner-waves.csv');assert len(rows)==21
 vals=sum(int(x['done']) for x in rows);assert vals==1900800
 sr=readcsv('Scheduler-hours.csv');assert len(sr)==21
 print('Legacy social/planner',sum(v['EqualToBaseline']=='True' for v in checked),sum(x['replies'] for x in bursts),vals)
def market():
 ensure('marketQA')
 p=next(D.glob('old-marketQA-*'))/'marketQA'
 assert 'socialLoop20()' in text(p/'market.js')
 t=log(L/'marketQA.out')
 assert 'MARKET_OK' in t and 'MARKET_FAILURE' not in t
 rows=[];init={}
 for line in t.splitlines():
  if line.startswith('MARKET_LOAD '):init=json.loads(line.split(' ',1)[1])
  if line.startswith('MARKET_CHECK '):rows.append(json.loads(line.split(' ',1)[1]))
 assert len(rows)==9 and init['active']==init['controlled']==500
 assert all(c['tick']==n*500 and c['actors']==500 and not c['errors'] and not c['peer']['errors'] for n,c in enumerate(rows))
 assert all(c['gp']==init['coins'] and c['logs']==init['logs'] and c['essence']==init['essence'] for c in rows)
 assert rows[-1]['peer']['paid'] and rows[-1]['peer']['barters']
 output('Market-500.json',{'method':'The disposable server JVM ran 500 artificial actors for 4,000 accelerated social ticks. The fixture supplied opening stock. This test checks native settlement and conservation. These actors did not earn progression credit.','jar_sha256':sha(D/'candidate.jar'),'script_sha256':digest('C'),'init':init,'audits':rows})
 print('Market',rows[-1]['peer'])
def day():
 ensure('day')
 t=next(D.glob('old-day-*'))/'day/server.log'
 raw=log(t)
 assert 'LAB_NATIVE_OK' in raw and 'LAB_FINISHED' in raw and 'LAB_FAILURE' not in raw and 'LAB pass sustained 500 actual AI actors' in raw
 marks=[s for s in raw.splitlines() if s.startswith('LONG STATS')]
 assert len(marks)==144
 r=[]
 for i,line in enumerate(marks,1):
  values=line.split()
  tick,seconds,pop,calls,chosen,actors,obs=map(int,values[2:9]);stat,team=[json.loads(v) for v in values[9:]]
  assert tick==i*1000 and seconds==i*600 and pop==500 and stat['errors']==0
  r.append(dict(ticks=tick,simulated_seconds=seconds,actors=pop,goal_queries=calls,targets=chosen,participants=actors,eligibility_checks=obs,meetings=stat['meetings'],conversations=stat['conversations'],races=stat['races'],race_results=stat['results'],teams_started=team['started'],team_done=team['done'],team_ended=team['ended']))
 assert r[-1]['goal_queries']==1200
 w('Java-social-day.csv',r)
 print('Social day',r[-1])
def builds():
 rows=[]
 for m in 'ABC':
  p=D if m=='C' else D/m
  with zipfile.ZipFile(p/'candidate.jar') as j:
   assert j.read('local/livingworld/Autonomy11.js')==(p/'Autonomy11.js').read_bytes()
   assert j.read('core/game/system/command/sets/LocalEconomy.class')==(p/'LocalEconomy.class').read_bytes()
   assert j.testzip() is None
  rows.append(dict(Build=m,Jar=sha(p/'candidate.jar'),Script=sha(p/'Autonomy11.js'),Controller=sha(p/'controller.js'),EconomyClass=sha(p/'LocalEconomy.class')))
 w('Targets.csv',rows)
 assert rows[1]['Controller']==rows[2]['Controller'] and rows[1]['EconomyClass']==rows[2]['EconomyClass']
 timings=[]
 for p in sorted((L/'status').glob('*.json')):
  row=load(p)
  assert row['candidate']==sha(D/'candidate.jar') and row['logDigest']==sha(p.with_suffix('.log'))
  if row['status']==0:timings.append(row)
 w('Worker-times.csv',timings)
 print('Targets, completed workers',len(rows),len(timings))
def language():
 for m in 'ABC':
  f=R/('v15-'+m)
  info=load(f/'Recheck.json')
  assert info['mode']==m and info['modes']['C']['script']==digest(m)
  assert load(f/'defects.json')['passed']==20
  assert load(f/'Embedded-Dictionary.json')['forms']==36000
  assert load(f/'Embedded-Dictionary.json')['permissions']==144000
  if m!='B':
   rows=load(f/'results.json')['checks'];assert len(rows)==69
   assert all(row['status']=='Passed' for row in rows.values())
  print('Communication',m,info['mode'])
def skills():
 import skill
 skill.report(L,D)
 sp.run([sys.executable,'-B','final-primary.py','--join'],cwd=L,check=True,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
 p=load(R/'Earned-checks.json')
 e=readcsv('progression-supplies.csv')
 assert len(e)==100
 for tag,pair,skills in [('Fletching','f',[8,9]),('Mining-laid supply chain','m',[12,13,14])]:
  r=load(S/(pair+L.name)/'result.json')
  assert r['jar_sha256']==sha(D/'candidate.jar')
  assert all(r['start']['l'][i]==1 and r['now']['l'][i]==99 for i in skills)
  assert r['start']['cash']==500 and r['now']['rate']==1 and r['active'] and not r['fails']
  cp(S/(pair+L.name)/'result.json',R/('Fletching.json' if pair=='f' else 'Metals.json'))
 print('Earned skill rows',len(readcsv('progression-100x24.csv')),'ending gp',p['ending_resident_gp'])
if __name__=='__main__':
 for part in sys.argv[2:]:globals()[part]()
