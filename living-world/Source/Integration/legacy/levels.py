"""Derive maxima from independent, complete trials. Never pool XP across saves."""
from fresh import *
import csv,collections
R=S/sys.argv[1]/'reports'
def data(name):
 with (R/name).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def write(name,rows):
 with (R/name).open('w',encoding='utf8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def load(name):return json.loads(text(R/name))
actors=data('progression-100x24.csv');skills=data('progression-skills.csv')
assert len(actors)==2400 and len(skills)==24
endpoints=collections.defaultdict(list)
for name in ['Fletching.json','Metals.json']:
 d=load(name)
 for i,(lvl,xp) in enumerate(zip(d['now']['l'],d['now']['xp'])):
  if xp>d['start']['xp'][i]:endpoints[d['name'],i].append((lvl,float(xp),name))
for trial in load('Additional-trials.json')+load('Additional-progress.json'):
 endpoints[trial['name'],trial['skill_id']].append((trial['level'],float(trial['end_xp']),trial['source']))
for row in actors:
 key=(row['resident'],int(row['skill_id']))
 samples=endpoints[key]
 size=len(samples)
 samples.append((int(row['end_level']),float(row['end_xp']),'Primary'))
 for field,source in [('wood_fire_mining','Gathering'),('air_altar','Air altar')]:
  if row[field+'_trial_level']:
   samples.append((int(row[field+'_trial_level']),float(row[field+'_trial_xp']),source))
 level,xp,source=max(samples)
 assert (level==99)==(row['level_99_evidence']!='pending')
 assert (level==99)==(xp>=13034431)
 row.update(best_observed_level=level,best_observed_xp=xp,best_trial=source)
for skill in skills:
 matching=[r for r in actors if r['skill_id']==skill['skill_id']]
 assert len(matching)==100
 assert sum(r['best_observed_level']==99 for r in matching)==int(skill['unique_actor_skill_99'])
 best=max(matching,key=lambda r:(r['best_observed_level'],r['best_observed_xp']))
 skill.update(max_observed_level=best['best_observed_level'],max_observed_xp=best['best_observed_xp'],max_observed_actor=best['resident'],max_observed_trial=best['best_trial'])
write('progression-100x24.csv',actors)
write('progression-skills.csv',skills)
p=R/'Native-progression.md';body=text(p).split('\n## Best individual results')[0].rstrip()
body+="""

## Best individual results

The original end-level and XP columns reflect the primary cohort. The best-observed and max-observed columns include independent trials recorded in these legacy reports. They select one result per name and skill. No values are added across copies. The supplemental combat rows refer to the matching JSON files in the supplementary evidence. Dedicated integration demonstrations outside these cohorts are reported separately.

| Skill | Actors with any gain | Actors at 99 | Highest individual level |
| --- | ---: | ---: | ---: |
"""
body+=''.join('| '+row['skill']+' | '+row['earned_any']+' | '+row['unique_actor_skill_99']+' | '+str(row['max_observed_level'])+' |\n' for row in skills)
body+='\nThe table excludes a separate Construction market recovery trial in another disposable copy. Jade 1015 built 145 chairs, earned 12,209 XP at 1x and reached level 29. See reports/Construction/Construction.md in the package.\n'
put(p,body)
print('Skills with at least one 99:',sum(r['max_observed_level']==99 for r in skills))
