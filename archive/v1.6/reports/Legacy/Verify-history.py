"""Read-only cross-check of the supplied regression evidence (Python 3).

Run from this directory. This checks recorded assertions and provenance.
It does not start a server or rerun gameplay.
"""
from pathlib import Path
import csv,json
R=Path(__file__).resolve().parent
def rows(name):
 with (R/name).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def read(name):return json.loads((R/name).read_text(encoding='utf8'))
if not __debug__:raise SystemExit('Run without the -O switch.')
targets={r['Build']:r for r in rows('Targets.csv')}
assert set(targets)==set('ABC')
assert targets['A']['Jar']=='7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5'
assert targets['B']['Jar']=='5bee51ac9ba687222b8534600fe9b5839812ddcda77009d3a5f46050fa05cede'
assert targets['C']['Jar']=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
assert targets['C']['Script']=='40101870d3dcc439affa2f9716813df4912e686591d94fab80b3d72c4f96c18f'
assert len(set(r['Jar'] for r in targets.values()))==3
assert targets['C']['Controller']==targets['B']['Controller']
for m in 'ABC':
 t=targets[m];folder='v15-'+m+'/'
 r=read(folder+'Recheck.json')
 assert r['mode']==m and r['modes']['C']['script']==t['Script'] and r['modes']['C']['archive']==t['Jar']
 assert read(folder+'defects.json')['passed']==20
 d=read(folder+'Embedded-Dictionary.json')
 assert (d['forms'],d['permissions'])==(36000,144000)
 if m!='B':
  checks=read(folder+'results.json')['checks']
  assert len(checks)==69 and all(x['status']=='Passed' for x in checks.values())
  checks={k:v['metrics'] for k,v in checks.items()}
  assert checks['P1.08']['messages']==100000
  assert checks['P2.09']['questions']==checks['P2.09']['conversations']==50000
  assert checks['P3.09']['emitted']==1000000 and checks['P3.09']['facts']==1000000
  assert checks['P4.08']['identities']==2000
  assert checks['P5.03']['recovered']==25000 and checks['P5.03']['unsafe']==0
  assert checks['P5.04']['encounters']==10000 and checks['P6.07']['friendships']==10000
  assert checks['P6.08']['days']==365 and checks['P7.01']['identical']==120
  assert checks['P7.02']['unaccounted']==checks['P7.03']['stale']==checks['P7.03']['pendingAfterDrain']==0
  population=read(folder+'population.json')
  assert len(population)==21 and all(r['delivered']+r['dropped']==r['processed'] and r['peak']==64 for r in population)
 matched=[x for x in rows('Legacy-matched.csv') if x['Mode']==m]
 assert len(matched)==19 and all(x['Outcome']=='PASS' for x in matched)
 if m=='B':assert all(x['EqualToBaseline']=='True' for x in matched)
 p=read('Selection-counts.json')[m]
 assert p['sha']==t['Script'] and p['probes']==233800 and p['atCap']==2400
 assert p['enabled']==(m=='C') and p['picked']==(233800 if m=='C' else 0)
 if p['stats']:assert p['stats']['errors']==p['stats']['invalid']==0
 snap=read('Native-save.json')[m]
 assert snap['committedProfiles']==502
 stages=snap['stages']
 assert len(stages)==(4 if m=='C' else 2)
 assert stages[0]['probe']==stages[1]['probe']
 assert all(x['jar']==t['Jar'] and x['script']==t['Script'] and x['status'] for x in stages)
 if m=='C':
  assert stages[2]['journalBytes']>0 and stages[2]['dirtyFile']
  assert stages[2]['probe']==stages[3]['probe']
a=read('Native-assertions.json')
assert all(len(x['assertions'])==read('Native-save.json')[m]['stages'][0]['invoked'] for m,x in a.items())
assert a['A']['profiles']==a['B']['profiles'] and a['A']['social']==a['B']['social']
assert a['A']['selected']==a['B']['selected'] and len(set(a['C']['selected']))>=2
for probe in ('declined player trade gave no receipt','rejected overpayment gave no receipt','single player sale receipt','single player purchase receipt'):
 assert a['C']['assertions'].count(probe)==1
seed=read('Seed-regression.json')['qualified']
assert seed['script']==targets['C']['Script'] and [p['seed'] for p in seed['trials']]==[19,83,271]
assert all(p['residents']==p['identities']==p['streams']==p['weights']==sum(p['primaryMotives'])==2000 for p in seed['trials'])
mig=read('Native-migration.json')
assert mig['full_restore']['allFilesMatch'] and mig['full_restore']['server']==targets['A']['Jar']
assert len(mig['boots'])==3
for m,x in zip('CBA',mig['boots']):
 assert x['status'] and x['hash']==targets[m]['Jar'] and x['player']==mig['full_restore']['player']
 assert not x['afterTicks']['lost'] and not set(x['vs15']).intersection(('ids','identity','inventory','skills','relationships','greetings'))
assert read('Native-first-save.json')['status'] and read('Native-first-save.json')['hash']==targets['C']['Jar']
mechanics=read('Native-mechanics.json')
assert mechanics['jar']==targets['C']['Jar'] and mechanics['script']==targets['C']['Script']
assert mechanics['open']['reached'] and mechanics['door']['movement']['reached'] and mechanics['door']['clipAfter']==0
assert mechanics['autonomousDismissal'] and mechanics['phaseAfterDismissal']=='rest'
assert mechanics['before']['eq']==mechanics['refit']['eq'] and mechanics['before']['eq']
assert mechanics['afterDeath']['eq']==[] and mechanics['refit']['j']['phase']=='ready'
roster=mechanics['roster']
assert roster['openAt']<roster['dismissedAt']<=roster['readyAt']
assert roster['finalPhase']=='ready' and roster['deaths']==roster['priorDeaths']+1 and roster['hp']>0
assert read('Native-disable.json')['jar']==targets['B']['Jar']
assert read('Native-disable.json')['status']
assert read('Native-disable.json')['retained']>=8
idle=read('Native-idle.json')
assert idle['status'] and idle['jar']==targets['C']['Jar'] and idle['idleSeconds']>=518400 and idle['preTick']==idle['probe']
assert idle['probe']==read('Native-save.json')['C']['stages'][0]['probe']
late=read('Six-day-replay.json')
assert late['simulatedIdleSeconds']==518400 and late['activeGameSeconds']==0 and late['immediate']==late['late']
assert late['immediate']['counts']['historyReplay']>0
assert len(rows('P8.06-coverage.csv'))==18
assert read('Edge-checks.json')['passed']==61
portal=read('Static-tile-portal.json')
assert portal['C']['script']==targets['C']['Script']
assert portal['A']['checks']==portal['B']['checks']
assert portal['C2']['checks']['blocked']==4484 and portal['C']['checks']['blocked']==4387
assert len(rows('Planner-waves.csv'))==len(rows('Scheduler-hours.csv'))==21
market=read('Market-500.json')
assert market['script_sha256']==targets['C']['Script'] and market['jar_sha256']==targets['C']['Jar']
init,checks=market['init'],market['audits']
assert len(checks)==9 and init['controlled']==500
assert all(r['tick']==500*i and r['actors']==500 and r['gp']==init['coins'] and r['logs']==init['logs'] and r['essence']==init['essence'] and r['peer']['errors']==r['errors']==0 for i,r in enumerate(checks))
assert checks[-1]['peer']['paid']>0 and checks[-1]['peer']['barters']>0
assert len(rows('Java-social-day.csv'))==144
assert len(rows('Social-month.csv'))==120
assert len(rows('Horizon.csv'))==8
assert len(rows('Legal-selections.csv'))==2400
assert all(x['Result']=='PASS' for x in rows('Run-log.csv'))
assert all(x['candidate']==targets['C']['Jar'] and int(x['status'])==0 for x in rows('Worker-times.csv'))
expected='earned expand language boundaries core on off scale day market extra runes migration languageB dormant month fresh mech craft'.split()
assert set(expected)=={x['trial'] for x in rows('Worker-times.csv')}
actors=rows('progression-100x24.csv')
assert len(actors)==2400 and len({(x['resident'],x['skill']) for x in actors})==2400
assert all(float(x['earned_xp'])>0 and float(x['xp_multiplier'])==1 for x in actors)
skills=rows('progression-skills.csv')
assert len(skills)==24 and all(int(x['earned_any'])==100 for x in skills)
assert sum(int(x['max_observed_level'])==99 for x in skills)==13
for s in skills:
 cohort=[r for r in actors if r['skill_id']==s['skill_id']]
 assert len(cohort)==100 and max(int(x['best_observed_level']) for x in cohort)==int(s['max_observed_level'])
 assert sum(int(x['best_observed_level'])==99 for x in cohort)==int(s['unique_actor_skill_99'])
 assert all((int(x['best_observed_level'])==99)==(float(x['best_observed_xp'])>=13034431) for x in cohort)
extras=read('Additional-trials.json') if (R/'Additional-trials.json').exists() else []
assert all(x['jar']==targets['C']['Jar'] and x['level']==99 and x['end_xp']>=13034431 for x in extras)
assert sum(int(x['unique_actor_skill_99']) for x in skills)==504+len(extras)
assert sum(int(x['pending_99']) for x in skills)==1896-len(extras)
assert read('Earned-checks.json')['jar_sha256']==targets['C']['Jar']
recovery=read('Combat-recovery.json')
assert recovery['jar']==targets['C']['Jar'] and recovery['cases']
for pair in recovery['cases']:
 b=pair['before']
 e=pair['after']
 assert b['name']==e['name'] and min(e['magicXP'],e['rangedXP'])>0
 assert pair['paid']==b['GP']-e['GP']==e['shopReceived']-b['shopReceived']==e['spent']-b['spent']
 assert all(b['bank'][k]==e['bank'][k]==n for k,n in pair['protected'].items())
assert len(extras)==4 and len(read('Additional-progress.json'))==5
for r in read('Additional-progress.json'):
 assert r['jar']==targets['C']['Jar'] and r['xp1']==1 and r['start_xp']<r['end_xp'] and r['level']<99
assert sum(r['level_99_evidence']!='pending' for r in actors)==504+len(extras)
assert sum(r['supplemental_99']!='' for r in actors)==3+len(extras)
assert len(rows('Air-runes.csv'))==100 and sum(int(r['RunecraftingLevel'])==99 for r in rows('Air-runes.csv'))==1
assert len(rows('Native-Woodcutting-Firemaking-Mining.csv'))==300
assert all(int(r['end_level'])==99 for r in rows('Native-Woodcutting-Firemaking-Mining.csv'))
assert sum(int(r['skills_99']) for r in rows('progression-supplies.csv'))==200
for k in ['Fletching','Metals']:assert read(k+'.json')['jar_sha256']==targets['C']['Jar']
print('Regression evidence verified for',targets['C']['Jar'])
