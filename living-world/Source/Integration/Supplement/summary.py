"""Verify actual 1x XP, receipts, bank totals, class fingerprints and starting state."""
from pathlib import Path
import hashlib,json,re,sys,zipfile
P=Path(__file__).resolve().parent
assert len(sys.argv)==2 and sys.argv[1].isalnum()
T=P.parent.parent/'supplement'
C=P.parent/'candidate.jar'
def sha(b):return hashlib.sha256(b).hexdigest()
frozen=sha(C.read_bytes())
assert frozen=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
out=P/'reports'
out.mkdir(exist_ok=True)
for source in sys.argv[1:]:
 d=T/source/'i14/expand'
 assert sha((d.parent/'candidate.jar').read_bytes())==frozen
 log=(d/'runtime.log').read_text(errors='replace')
 assert 'LAB_NATIVE_OK' in log and 'LAB_FINISHED' in log and 'LAB_FAILURE' not in log
 for tag,key,title,prefix,classes in [('thief',17,'Thieving','content/global/skill/thieving/',['Stall','StallThiefPulse','ThievingListeners$defineListeners$1','Pickpockets']),('course',16,'Agility','content/global/skill/agility/',['GnomeStrongholdCourse','AgilityCourse','AgilityHandler','AgilityHandler$4','AgilityHandler$6','AgilityHandler$8'])]:
  file=T/source/(tag+'.json')
  assert file.is_file(), 'missing native output for '+tag
  row=json.loads(file.read_text());a=row['start'];b=row['now'];ev=row['evidence']
  assert row['id']==a['i']==b['i']==(2 if key==17 else 3)
  assert row['name']==('Jade 1002' if key==17 else 'Jade 1003')
  assert row['active'] and not row['fails'] and a['l'][key]==1 and a['xp'][key]==0 and b['l'][key]==99
  assert a['rate']==b['rate']==1 and a['eq']==[] and a['inv']==[] and a['cash']==500
  assert b['xp'][key]==ev['earnedXP'] and b['xp'][key]>=13034431 and frozen==row['jar_sha256']
  if tag=='thief':
   counts=dict((k,int(n)) for k,n in re.findall(r'([A-Z_]+)=(\d+)',ev['stalls']))
   rates={'VEGETABLE_STALL':10,'BAKER_STALL':16,'SILK_STALL':24,'FUR_STALL':36,'SILVER_STALL':54,'SPICE_STALL':81,'GEM_STALL':160}
   assert counts and counts.keys()<=rates.keys() and sum(counts.values())==ev['successfulStalls']
   pick=ev['successfulPickpockets']*8
   assert pick>=83
   xp=pick+sum(n*rates[k] for k,n in counts.items())
   settled={int(i):int(n) for i,n in re.findall(r'(\d+)=(\d+)',ev['deposits'])}
   assert sorted((r[1],r[2]) for r in row['bank'])==sorted(settled.items())
   assert sum(n for i,n in settled.items() if i!=995)==ev['products']
   assert settled[995]==3*ev['successfulPickpockets'] and ev['products']==ev['successfulStalls']
   assert ev['successfulPickpockets']<=ev['attempts'] and ev['successfulStalls']<=ev['stallAttempts']
  else:
   assert ev['actions']==ev['laps']*7
   xp=ev['laps']*(7.5+7.5+5+7.5+5+7.5+7.5+39)
  assert xp==ev['earnedXP']
  names=[prefix+n+'.class' for n in classes]+['core/game/node/entity/skill/Skills.class']
  with zipfile.ZipFile(C) as c,zipfile.ZipFile(d/'fixture/game/server.jar') as patch:
   assert all(c.read(n)==patch.read(n) for n in names)
   row['untouched_handlers']={n:sha(c.read(n)) for n in names}
  row['skill_id']=key;row['skill']=title;row['reconciled_xp']=xp
  row['test_harness_hashes']={n:sha((d/n).read_bytes()) for n in ['Supplement.java','Hunt.java','grow.js','actions.js','labhook.js','RuntimeLab.java','Earn.java']}
  row['evidence_lines']=[l for l in log.splitlines() if l.startswith(('OBSTACLE ','LAPS ','AGILITY_END ') if key==16 else ('MEN ','STALL ','THIEF_END '))]
  (out/(title+'.json')).write_text(json.dumps(row,indent=2))
  print(title,row['name'],a['xp'][key],xp,b['l'][key])
