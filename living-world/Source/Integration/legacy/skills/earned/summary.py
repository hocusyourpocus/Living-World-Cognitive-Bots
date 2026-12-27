"""Summarise direct native skill counters in a local isolated test. No world writes."""
from pathlib import Path
from decimal import Decimal as D
import csv, hashlib, json, re, sys, zipfile
from collections import defaultdict
p=Path(__file__).resolve().parent
base=p/'fixture'
out=p/'results'
names="Attack Defence Strength Hitpoints Ranged Prayer Magic Cooking Woodcutting Fletching Fishing Firemaking Crafting Smithing Mining Herblore Agility Thieving Slayer Farming Runecrafting Hunter Construction Summoning".split()
xp=[0,0,0,1154,0,0,0,0,0,0,0,0,0,0,0,174,0,0,0,0,0,0,0,276]
lv=[1,1,1,10,1,1,1,1,1,1,1,1,1,1,1,3,1,1,1,1,1,1,1,4]
goal=13034431
def read(path):return json.loads(path.read_text(),parse_float=D)
def save(name,fields,rows):
 with (out/name).open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f)
  w.writerow(fields.split())
  w.writerows(rows)
def count(L,ID):return sum(x[2] for x in L if x[1]==ID)
def sha(b):return hashlib.sha256(b).hexdigest()
log=(p/'runtime.log').read_text(errors='replace')
debits={int(i):(int(a),int(b),int(cost)) for i,a,b,cost in re.findall(r'^CHARMPAID (\d+) (\d+) (\d+) (\d+)',log,re.M)}
t=[]
check=[]
actors=[]
fish_audit=[]
food=[315,319,379,385]
ashes=[7954,323,381,387]
slots=[301,303,311,590,946,1265,1351]
incomplete=defaultdict(list)
data=defaultdict(list)
progress='--partial' in sys.argv
for i in range(100):
 f=base/f'fished-{i}.json'
 g=base/f'verified-{i}.json'
 if not f.exists() and progress:continue
 fish=read(f)
 a=read(g) if g.exists() else fish
 st=a['start']
 last=a['now']
 z=fish['fish']
 assert a['id']==fish['id']==i and a['name']==fish['name']=='Jade '+str(1000+i)
 assert st==fish['start'] and st['l']==lv and st['xp']==xp
 assert st['rate']==last['rate']==fish['now']['rate']==1 and a['active']
 assert st['inv']==st['eq']==[] and st['cash']==500
 assert [x[1] for x in fish['now']['inv'] if x[1]!=383]==slots
 assert count(fish['now']['inv'],383)+count(fish['bank'],383)==z.get('retained',0)
 assert all(count(fish['now']['inv'],k)==1 for k in slots)
 assert z['caught']==z['cooked']+z['burnt']+z['kept'] and z.get('sold',12)==12 and z['kept']==12+z.get('retained',0)
 assert z['cooked']==sum(count(fish['bank'],k) for k in food)
 assert z['burnt']==sum(count(fish['bank'],k) for k in ashes)
 landed=[count(fish['bank'],k)+count(fish['bank'],burn)+(z['kept'] if k==385 else 0) for k,burn in zip(food,ashes)]
 cooked=[count(fish['bank'],k) for k in food]
 assert sum(landed)==z['caught'] and sum(cooked)==z['cooked']
 fishing=sum(n*value for n,value in zip(landed,[10,40,90,110]))
 cooking=sum(n*value for n,value in zip(cooked,[30,30,120,210]))
 assert fishing==fish['now']['xp'][10]==last['xp'][10] and cooking==fish['now']['xp'][7]==last['xp'][7]
 retained_final=count(a['bank'],383)+count(last['inv'],383)
 sold_total=z['kept']-retained_final
 assert retained_final<=z.get('retained',0) and sold_total*704==a['earned'], (i,retained_final,sold_total,a['earned'])
 fish_audit.append([i,a['name'],*landed,*cooked,fishing,cooking,z['burnt'],sold_total,retained_final,z.get('retained',0)])
 assert fish['spent']==69 and fish['earned']==12*704 and fish['now']['cash']==8879
 assert a['spent']+last['cash']==st['cash']+a['earned']+a['spentCoins'],(i,a['spent'],last['cash'],st['cash'],a['earned'],a['spentCoins'])
 if not progress:
  assert i in debits and sum(debits[i][:2])==debits[i][2]==500
  assert a['spentCoins']==debits[i][1]
  assert a['ledger']['paid']==a['earned'] and a['spent']==a['ledger']['received']+2500
  assert count(a['bank'],385)+count(last['inv'],385)+a.get('ate',0)==count(fish['bank'],385)

  assert g.exists() and not a['fails'] and a['fish']==fish['fish']
 c=0
 for j,s in enumerate(names):
  assert last['xp'][j]>=fish['now']['xp'][j]>=st['xp'][j]
  assert st['l'][j]<=last['l'][j]<=99
  dx=last['xp'][j]-st['xp'][j]
  won=last['l'][j]==99
  assert won==(last['xp'][j]>=goal)
  if dx==0:incomplete[s].append(i)
  c+=int(dx>0)
  t.append([i,a['name'],j,s,1,st['l'][j],st['xp'][j],last['l'][j],last['xp'][j],dx,max(0,goal-last['xp'][j]),'earned_99' if won else 'earned_below_99' if dx>0 else 'no_observed_gain'])
  data[j].append((dx,last['l'][j],last['xp'][j]))
 actors.append([i,a['name'],c,last['l'].count(99),500,z['tries'],z['caught'],z['cooked'],z['burnt'],sold_total,z['ms'],a['earned'],a['spent'],a['spentCoins'],last['cash'],*debits.get(i,('','','')),a.get('ate',0),retained_final,a['minHP'],sha(f.read_bytes()),sha(g.read_bytes()) if g.exists() else ''])
for j,s in enumerate(names):
 if not data[j]:continue
 gains,lvs,xps=zip(*data[j])
 check.append([j,s,len(gains),lv[j],xp[j],sum(d>0 for d in gains),lvs.count(99),min(lvs),max(lvs),min(xps),max(xps),sum(gains)])
print('Actors',len(actors),'rows',len(t),'99s',sum(a[3] for a in actors),'positive gains',sum(a[2] for a in actors),'purchases',len(debits))
print(*[(s,ids[:12],len(ids)) for s,ids in incomplete.items() if len(ids)<len(actors)],sep='\n')
if progress:sys.exit(0)
assert not incomplete, incomplete
out.mkdir(exist_ok=True)
save('progression-100x24.csv','actor_index resident skill_id skill xp_multiplier start_level start_xp end_level end_xp earned_xp xp_remaining_to_99 status',t)
save('progression-skills.csv','skill_id skill residents start_level start_xp earned_any earned_99 min_end_level max_end_level min_end_xp max_end_xp total_earned_xp',check)
save('fishing-cooking-reconciliation.csv','actor_index resident caught_shrimps caught_anchovies caught_lobsters caught_sharks cooked_shrimps cooked_anchovies cooked_lobsters cooked_sharks recomputed_fishing_xp recomputed_cooking_xp burnt sold_raw retained_raw retained_after_initial_sale',fish_audit)
save('progression-supplies.csv','actor_index resident skills_with_gain skills_99 starting_gp fish_reward_calls fish_caught fish_cooked fish_burnt raw_sharks_sold fish_and_cook_ms resident_sales_gp resident_purchases_gp carried_coins_used ending_resident_gp charm_resident_gp charm_carried_gp charm_total_gp own_sharks_eaten raw_sharks_retained minimum_observed_hp fishing_snapshot_sha256 final_snapshot_sha256',actors)
print('Sums',[(j,sum(r[j] for r in actors)) for j in range(2,19)])
print('Jar',sha((p/'tested.jar').read_bytes()))
with zipfile.ZipFile(p/'tested.jar') as z:print('Autonomy11.js',sha(z.read('local/livingworld/Autonomy11.js')))
