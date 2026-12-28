from pathlib import Path
import hashlib,json,re,sys,zipfile,sqlite3
P=Path(__file__).resolve().parent
D=P.parent
if D.name=='supplement':D=D.parent/'release3'
assert len(sys.argv)==2 and sys.argv[1].isalnum()
trial=D.parent/'supplement'/sys.argv[1]
folder=trial/'i14/expand'; target=D/'candidate.jar'
report=P/'reports'; report.mkdir(exist_ok=True)
def sha(data):return hashlib.sha256(data).hexdigest()
frozen=sha(target.read_bytes())
assert frozen=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691' and sha((folder.parent/'candidate.jar').read_bytes())==frozen
log=(folder/'runtime.log').read_text(errors='replace')
assert 'LAB_NATIVE_OK' in log and 'LAB_FAILURE' not in log and 'LAB_FINISHED' in log
raw=json.loads((trial/'combat.json').read_text())
assert raw['jar_sha256']==frozen and raw['id']==5 and raw['name']=='Jade 1005'
a=raw['start'];b=raw['now'];e=raw['evidence']
assert raw['active'] and not raw['fails'] and a['rate']==b['rate']==1
assert a['eq']==a['inv']==[] and a['cash']==500 and 0<raw['spent']<=500 and raw['earned']==0 and b['cash']==500-raw['spent']
assert b['eq']==[[3,1277,1]]
for key in [0,1,2,3,18]:
 assert a['xp'][key]==(1154 if key==3 else 0)
 assert a['l'][key]==(10 if key==3 else 1)
assert e['meals']==raw['fish']['cooked'] and raw['fish']['caught']==e['meals']+raw['fish']['burnt']
left={};bag={};bank={}
for array,out in [(b['inv'],bag),(raw['bank'],bank)]:
 for _,id,qty in array:
  out[id]=out.get(id,0)+qty
  left[id]=left.get(id,0)+qty
foods=[315,319,379,385];waste=[7954,323,381,387]
assert sum(left.get(id,0) for id in foods)==e['meals']-e['ate']
assert sum(bag.get(id,0) for id in foods)==e['withdrawals']-e['ate']
assert sum(left.get(id,0) for id in waste)==raw['fish']['burnt']
assert all(left.get(id)==1 for id in [303,301,311])
assert e['hp']>0 and e['received']>=0 and e['ticks']>0 and e['kills']>0 and e['clicks']>0
assert e['damage']>=e['kills'] and e['remaining']<=e['contract'] and e['contract']>0
assert e['remaining']==0 and e['contract']*3==e['earnedXP'][4]
assert e['events'][4]==e['contract']
credit=sum(e['earnedXP'][0:3])/4
assert int(credit)==credit and 0<credit
assert abs(e['earnedXP'][3]-credit*1.33)<0.01
raw['credited_damage']=int(credit)
assert all(e['events'][i]>0 for i in range(5))
names=['core/game/node/entity/'+n+'.class' for n in ['npc/NPC','player/Player','skill/Skills','combat/DeathTask','combat/equipment/WeaponInterface','combat/CombatPulse','combat/CombatSwingHandler','combat/BattleState','combat/MeleeSwingHandler']]
names+=['core/game/bots/ScriptAPI.class','content/global/skill/gather/fishing/FishingPulse.class','content/global/skill/cooking/StandardCookingPulse.class']
names+=['content/global/skill/slayer/'+n+'.class' for n in ['SlayerManager','SlayerUtils','Tasks','Master']]
names+=['core/game/bots/AIPlayer.class','core/game/node/item/GroundItemManager.class','core/api/utils/PlayerStatsCounter.class']
with zipfile.ZipFile(target) as c,zipfile.ZipFile(folder/'fixture/game/server.jar') as h:
 assert all(c.read(n)==h.read(n) for n in names)
 handlers={n:sha(c.read(n)) for n in names}
signed={n:sha((folder/n).read_bytes()) for n in ['Fight.java','grow.js','actions.js','RuntimeLab.java','Earn.java','labhook.js']}
db=folder/'fixture/game/data/playerstats/player_stats.db'
with sqlite3.connect(db.as_uri()+'?mode=ro',uri=True) as c:
 assert c.execute('PRAGMA integrity_check').fetchall()==[('ok',)]
 rows=c.execute('SELECT player_uid,entity_id,kills FROM kills').fetchall()
 assert len({row[0] for row in rows})==1
 tally={int(k):int(v) for u,k,v in rows}
 assert set(tally.keys())<={41,1017} and sum(tally.values())==e['kills']
c.close()
raw['untouched_handlers']=handlers
raw['test_harness_hashes']=signed
raw['sqlite']={'integrity':'ok','counts':tally,'isolated_fixture_uid':rows[0][0],'db_sha256':sha(db.read_bytes())}
rows=[l for l in log.splitlines() if l.startswith(('FISH ','SWORD ','MOB ','STYLE ','CONTRACT ','FIGHT_TICK ','COMBAT_RESULT '))]
assert json.loads(rows[-1].split(' ',2)[-1])==e
series=[json.loads(l.split(' ',2)[-1]) for l in rows if l.startswith('COMBAT_RESULT ')]
assert len(series)>=2
for x,y in zip(series,series[1:]):
 assert y['ms']>x['ms'] and y['ticks']>x['ticks'] and y['kills']>=x['kills']
for x in series:
 assert abs(sum(x['earnedXP'][0:3])/4*1.33-x['earnedXP'][3])<0.01
 assert x['earnedXP'][4]==3*(x['contract']-x['remaining'])
 assert x['withdrawals']>=x['ate']
span=(e['ms']-series[0]['ms'])/1000
raw['accelerated_measurement']=dict(wall_ms=e['ms'],ticks_per_s=e['ticks']*1000/e['ms'],kills_per_s=e['kills']*1000/e['ms'],post_4000_ticks_per_s=(e['ticks']-series[0]['ticks'])/span,post_4000_kills_per_s=(e['kills']-series[0]['kills'])/span,selector='One resident, three native NPCs, accelerated discrete ticks. Excludes server start, supply acquisition and shutdown.')
raw['native_credit_ledger']=dict(melee_xp_per_point=4,hitpoints_xp_per_point=1.33,slayer_xp_per_assigned_bird=3,note='BattleState uses credited attack damage. Separate net HP observations over a tick include regeneration and can differ.')
raw['evidence_lines']=rows
for i,(key,name) in enumerate([(0,'Attack'),(1,'Defence'),(2,'Strength'),(3,'Hitpoints'),(18,'Slayer')]):
 xp=b['xp'][key]-a['xp'][key]
 assert abs(xp-e['earnedXP'][i])<0.01 and xp>0
 row=dict(raw,skill_id=key,skill=name,level_99=b['l'][key]==99,reconciled_xp=xp,earnedXP=xp,evidence=dict(e,earnedXP=xp,all_earned_XP=e['earnedXP'],all_skill_order=[0,1,2,3,18]))
 (report/(name+'.json')).write_text(json.dumps(row,indent=2))
 print(name,b['l'][key],xp,e['events'][i])
print(e,tally)