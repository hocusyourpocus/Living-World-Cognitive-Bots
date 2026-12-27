from pathlib import Path
import sys,json,re,zipfile,hashlib
P=Path(__file__).resolve().parent
assert len(sys.argv)==2 and sys.argv[1].isalnum()
T=P.parent.parent/'supplement'
D=P.parent
root=T/sys.argv[1]
folder=root/'i14/expand'
game=folder/'fixture/game/server.jar'
work=D/'candidate.jar'
report=P/'reports'
def sha(data):return hashlib.sha256(data).hexdigest()
frozen=sha(work.read_bytes())
assert frozen=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
log=(folder/'runtime.log').read_text(errors='replace')
assert 'LAB_NATIVE_OK' in log and 'LAB_FAILURE' not in log and 'LAB_FINISHED' in log
hooks=['hunter/Traps','hunter/TrapSetting','hunter/TrapSetting$1','hunter/TrapNode','hunter/TrapWrapper','hunter/HunterManager','hunter/HunterNPC','hunter/TrapCreatePulse','hunter/TrapDismantlePulse','prayer/BoneBuryListener','prayer/BoneBuryListener$defineListeners$1','prayer/BoneBuryListener$defineListeners$1$1','prayer/Bones']
names=['content/global/skill/'+n+'.class' for n in hooks]+['core/game/node/entity/skill/Skills.class']
with zipfile.ZipFile(work) as c,zipfile.ZipFile(game) as h:
 assert all(c.read(n)==h.read(n) for n in names)
 classes={n:sha(c.read(n)) for n in names}
assert sha((folder.parent/'candidate.jar').read_bytes())==frozen
signed={n:sha((folder/n).read_bytes()) for n in ['Supplement.java','Hunt.java','grow.js','actions.js','RuntimeLab.java','Earn.java','labhook.js']}
for tag,skill,name in [('hunter',21,'Hunter'),('latest',5,'Prayer')]:
 data=json.loads((root/(tag+'.json')).read_text())
 start=data['start'];end=data['now'];e=data['evidence']
 assert data['id']==start['i']==end['i']==4 and data['name']=='Jade 1004' and data['jar_sha256']==frozen and data['active'] and not data['fails']
 assert start['rate']==end['rate']==1 and start['cash']==500 and start['eq']==start['inv']==[]
 assert start['xp'][5]==start['xp'][21]==0 and start['l'][5]==start['l'][21]==1
 assert data['spent']>0 and data['earned']==0 and end['cash']==500-data['spent']
 assert end['l'][21]==99 and end['xp'][21]>=13034431 and end['xp'][5]>0
 catches={int(k):int(v) for k,v in re.findall(r'(\d+)=(\d+)',e['nodes'])}
 amounts={int(k):int(v) for k,v in re.findall(r'(\d+)=(\d+)',e['banked'])}
 assert sum(catches.values())==e['caught']==e['bones']==e['retained']+e['buried']
 assert e['tried']>=e['caught']>0
 xp10=sum({5073:340,5076:610,5072:952}[species]*n for species,n in catches.items())
 assert abs(end['xp'][21]-xp10/10)<0.05 and end['xp'][21]==e['hunterXP']
 assert end['xp'][5]==e['prayerXP']==4.5*e['buried']
 assert sorted((row[1],row[2]) for row in end['inv'])==[(10006,1)]
 for prey,count in catches.items():
  assert amounts[{5073:10088,5076:10091,5072:10087}[prey]]==8*count
 assert amounts[9978]==e['caught'] and amounts.get(526,0)==e['retained']
 assert sorted((row[1],row[2]) for row in data['bank'])==sorted(amounts.items())
 data['skill_id']=skill;data['skill']=name;data['level_99']=end['l'][skill]==99
 data['untouched_handlers']=classes;data['test_harness_hashes']=signed
 data['evidence_lines']=[]
 for line in log.splitlines():
  if line.startswith(('SNARE ','CATCH ','SNARE_RESULT ')):
   data['evidence_lines'].append(line)
   if line.startswith('SNARE_RESULT ') and json.loads(line.split(' ',4)[-1])==e:break
 assert data['evidence_lines'][-1].startswith('SNARE_RESULT ') and json.loads(data['evidence_lines'][-1].split(' ',4)[-1])==e
 data['reconciled_xp']=xp10/10 if skill==21 else e['buried']*4.5
 print(name,data['name'],data['level_99'],end['l'][skill],end['xp'][skill],data['spent'],e)
 (report/(name+'.json')).write_text(json.dumps(data,indent=2))

import sqlite3
db=next((folder/'fixture/game/data/playerstats').glob('player_stats.db'))
with sqlite3.connect(db.as_uri()+'?mode=ro',uri=True) as c:
 assert c.execute('PRAGMA integrity_check').fetchall()==[('ok',)]
 rows=c.execute('SELECT player_uid,entity_id,kills FROM kills').fetchall()
 assert len({row[0] for row in rows})==1
 tally={int(k):int(v) for u,k,v in rows}
 assert tally==catches
c.close()
(report/'Kills.json').write_text(json.dumps(dict(integrity='ok',jar_sha256=frozen,actor=data['name'],isolated_fixture_uid=rows[0][0],counts=tally,stats_db_sha256=sha(db.read_bytes())),indent=2))
