from fresh import *
L=S/sys.argv[1];D=L/'work/i14';R=L/'reports'
records=[];partial=[]
for p in sorted((target(L.name)/'supplement/reports').glob('*.json')):
 x=json.loads(text(p))
 if 'skill_id' not in x:continue
 k=x['skill_id'];s=x['start'];e=x['now'];h=x['evidence']
 assert x['jar_sha256']==sha(D/'candidate.jar')
 startXP,startLV={3:(1154,10),15:(174,3),23:(276,4)}.get(k,(0,1))
 assert s['xp'][k]==startXP and s['l'][k]==startLV and e['rate']==1
 if e['l'][k]<99:
  assert e['xp'][k]>0
  partial.append(dict(name=x['name'],skill_id=k,skill=x['skill'],start_xp=s['xp'][k],end_xp=e['xp'][k],level=e['l'][k],xp1=e['rate'],jar=x['jar_sha256'],source=p.name,receipt=sha(p)))
  continue
 xpField={5:'prayerXP',21:'hunterXP'}.get(k,'earnedXP')
 assert x['active'] and not x['fails'] and abs(h[xpField]+startXP-e['xp'][k])<.001
 if k in (5,21):
  assert h['bones']==h['buried']==h['caught'] and abs(h['buried']*4.5-h['prayerXP'])<.001
  assert abs(x['reconciled_xp']-h[xpField])<.001
 if k==16:assert h['actions']==7*h['laps'] and h['laps']*86.5==e['xp'][k]
 if k==17:assert h['products']==h['successfulStalls']
 records.append(dict(name=x['name'],skill_id=k,skill=x['skill'],start_xp=s['xp'][k],end_xp=e['xp'][k],level=e['l'][k],xp1=e['rate'],jar=x['jar_sha256'],source=p.name,receipt=sha(p)))
print('Additional ledgers',[(r['name'],r['skill_id']) for r in records])
put(R/'Additional-trials.json',json.dumps(records,indent=2))

if partial:put(R/'Additional-progress.json',json.dumps(partial,indent=2))
