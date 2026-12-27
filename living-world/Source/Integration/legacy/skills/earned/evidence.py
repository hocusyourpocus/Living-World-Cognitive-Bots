from pathlib import Path
import json,csv,hashlib,zipfile,re
base=Path(__file__).resolve().parent
out=base/'results'
f=base/'fixture'
def read(name):
 with (out/name).open(newline='') as stream:return list(csv.DictReader(stream))
def digest(bs):return hashlib.sha256(bs).hexdigest()
jar=digest((base/'tested.jar').read_bytes())
with zipfile.ZipFile(base/'tested.jar') as src,zipfile.ZipFile(f/'game'/'server.jar') as qajar:
 names=src.namelist()
 assert set(names)==set(qajar.namelist())
 changed=[name for name in names if src.getinfo(name).CRC!=qajar.getinfo(name).CRC]
 assert changed==['local/livingworld/Autonomy11.js']
 js=digest(src.read(changed[0]))
 native=[n for n in names if n.endswith('.class')]
 assert all(digest(src.read(n))==digest(qajar.read(n)) for n in native)
 hook=qajar.read(changed[0])
 before=src.read(changed[0])
 token=b"registerExtra('botcognition',"
 start=before.index(token)
 assert hook[:start]==before[:start] and hook[hook.index(token):]==before[start:]
assert jar=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
assert js=='40101870d3dcc439affa2f9716813df4912e686591d94fab80b3d72c4f96c18f'
actor=read('progression-supplies.csv')
rows=read('progression-100x24.csv')
assert len(actor)==100 and len(rows)==2400
def total(key):return sum(int(r[key]) for r in actor)
def skill(s,key):return [r[key] for r in rows if r['skill']==s]
assert total('skills_with_gain')==2400
assert total('skills_99')==200
assert total('fish_caught')==total('fish_cooked')+total('fish_burnt')+total('raw_sharks_sold')+total('raw_sharks_retained')
distinct=sum(r['level_99_evidence']!='pending' for r in rows)
rc_count=sum('air_altar' in r['level_99_evidence'] for r in rows if r['skill']=='Runecrafting')
assert 0<rc_count<=100 and distinct==500+rc_count
note=f'''The supplemental runs for Woodcutting, Firemaking and Mining used another set of 100 fresh actors with the same names and starting conditions. Those runs reached 99 for all 300 pairs. A third set independently mined essence and crafted air runes. All 100 in that set reached at least level 37 in both Mining and Runecrafting. {rc_count} of the 100 starters reached level 99 in both skills in the air altar trial. Mining appears in two supplemental runs and counts once per identity.

The last five columns of the per-skill CSV distinguish the supplemental cohorts and their level 99 evidence from the primary results. Each run kept its own inventories, purchases and balances. XP gains are never added across accounts. **Across these controlled trials, {distinct:,} distinct pairs have earned level 99 evidence and {2400-distinct:,} pairs still need it.**'''
fished=[(f/f'fished-{n}.json').read_bytes() for n in range(100)]
checked=[(f/f'verified-{n}.json').read_bytes() for n in range(100)]
for n,r in enumerate(actor):
 assert digest(fished[n])==r['fishing_snapshot_sha256'] and digest(checked[n])==r['final_snapshot_sha256']
assert len(set(x['resident'] for x in actor))==100
states=json.loads((f/'condition.json').read_text())
assert len(states)==100
for n,state in enumerate(states):
 assert state['i']==n and state['name']==actor[n]['resident'] and int(actor[n]['minimum_observed_hp'])==state['minHP']
assert all(r['active'] and not r['deathState'] and r['ui']!=153 and r['hp']>0 for r in states)
(out/'progression-late-check.json').write_text(json.dumps(states,indent=2)+'\n',encoding='utf-8')
unassigned=sum(1 for r in states if r['observedRole']=='other')
hp_zero=sum(1 for r in states if r['minHP']<=0)

with (out/'progression-native-snapshots.jsonl').open('wb') as stream:
 for a,b in zip(fished,checked):stream.write(a+b'\n'+b+b'\n')
log=(base/'runtime.log').read_text(errors='replace')
assert 'LAB_NATIVE_OK' in log and 'LAB_FINISHED' in log and 'LAB_FAILURE' not in log
assert len(re.findall('^PAID99 ',log,re.M))==100
assert len(re.findall('^CHARMPAID ',log,re.M))==100
lines=[line.rstrip() for line in log.splitlines() if re.match('^(PAID99|CHARMPAID|COVERED|TEST-|GROUP SIZE|READY|TRIAL|DEFICIT|EXTRA_CATCH|RESERVE_REGRESSION|HEALTH|RECOVERY|CONDITION|SKIRMISH|HUNTINGS|RUN_|BETWEEN_|LAB_)',line)]
(out/'progression-native-events.log').write_text('\n'.join(lines)+'\n',encoding='utf-8')
probe=json.loads((f/'reserve-regression.json').read_text())
begin,end=probe['before'],probe['after']
assert probe['firstSold']==6 and end['fish']['retained']==6 and end['fish']['sold']==12
assert begin['earned']==4224 and end['earned']==8448
assert end['fish']['caught']==begin['fish']['caught']+6
assert end['now']['xp'][10]==begin['now']['xp'][10]+660 and end['now']['cash']==8879
assert all(z['now']['rate']==1 and z['spent']==69 for z in (begin,end))
(out/'reserve-regression.json').write_bytes((f/'reserve-regression.json').read_bytes())
print('Verified native actors; hp zero',hp_zero,'at-99 evidence',distinct,'RC99',rc_count)
