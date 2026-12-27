"""Join evidence by starter identity and skill. Never add XP across separate runs."""
from pathlib import Path
import csv,json
from decimal import Decimal as D
import hashlib
base=Path(__file__).resolve().parent
result=base/'results'
alt=base.parent/'expand'/'Native-Woodcutting-Firemaking-Mining.csv'
air=base.parent/'runes'/'fixture'
jar=hashlib.sha256((base/'tested.jar').read_bytes()).hexdigest().lower()
import zipfile
with zipfile.ZipFile(base/'tested.jar') as archive:
 script_hash=hashlib.sha256(archive.read('local/livingworld/Autonomy11.js')).hexdigest()
for directory in [air.parent,alt.parent]:
 stamp=(directory/'build.sha').read_text().strip().lower().split()
 assert stamp==[script_hash,jar],(directory,stamp)
def load(path):
 with path.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def store(filename,rows):
 with (result/filename).open('w',encoding='utf-8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]))
  w.writeheader()
  w.writerows(rows)
records=load(alt)
wood={(row['actor'],int(row['skill_index'])):row for row in records}
assert len(records)==len(wood)==300
assert set(wood)==set(('Jade '+str(n),s) for n in range(1000,1100) for s in [8,11,14])
rows=load(result/'progression-100x24.csv')
assert len(rows)==2400
for row in rows:
 idx=int(row['actor_index'])
 s=int(row['skill_id'])
 key=(row['resident'],s)
 seen=[]
 if row['status']=='earned_99':seen.append('primary')
 row['wood_fire_mining_trial_level']=row['wood_fire_mining_trial_xp']=''
 row['air_altar_trial_level']=row['air_altar_trial_xp']=''
 if key in wood:
  other=wood[key]
  assert other['Jar_SHA256'].lower()==jar
  assert other['skill'].lower()==row['skill'].lower()
  for k in ['start_level','start_xp','xp_multiplier']:assert D(other[k])==D(row[k])
  assert D(other['end_level'])==99 and D(other['end_xp'])>=13034431
  row['wood_fire_mining_trial_level']=other['end_level']
  row['wood_fire_mining_trial_xp']=other['end_xp']
  seen.append('wood_fire_mining')
 if s in (14,20):
  other=json.loads((air/f'air{idx}.json').read_text())
  assert other['tag']==row['resident'] and idx==other['initial']['i']==other['now']['i']
  assert other['initial']['rate']==other['now']['rate']==1
  assert other['initial']['cash']==other['now']['cash']+other['paid']==500
  assert other['initial']['xp'][s]==D(row['start_xp'])==0 and other['initial']['l'][s]==D(row['start_level'])==1
  xp,lv=other['now']['xp'][s],other['now']['l'][s]
  act=other['actions']
  assert xp==(act['pure']+act['normal'])*5 and lv>=37
  assert (lv==99)==(xp>=13034431)
  row['air_altar_trial_level']=lv
  row['air_altar_trial_xp']=xp
  if lv==99:seen.append('air_altar')
 row['level_99_evidence']='+'.join(seen) or 'pending'
assert sum(row['level_99_evidence']=='primary' for row in rows)==200
assert sum('wood_fire_mining' in row['level_99_evidence'] for row in rows)==300
assert sum('air_altar' in row['level_99_evidence'] for row in rows)>=2
store('progression-100x24.csv',rows)
summary=load(result/'progression-skills.csv')
for row in summary:
 slots=[a for a in rows if a['skill_id']==row['skill_id']]
 row['separate_wood_fire_mining_99']=sum('wood_fire_mining' in a['level_99_evidence'] for a in slots)
 row['separate_air_altar_99']=sum('air_altar' in a['level_99_evidence'] for a in slots)
 row['unique_actor_skill_99']=sum(a['level_99_evidence']!='pending' for a in slots)
 row['pending_99']=100-row['unique_actor_skill_99']
 assert len(slots)==100 and 0<=row['pending_99']<=100
store('progression-skills.csv',summary)
print('Joined 300 wood/fire/mining + 200 air altar pairs. Distinct 99 pairs',sum(r['unique_actor_skill_99'] for r in summary))
