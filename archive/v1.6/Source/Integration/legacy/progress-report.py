from fresh import *
import csv,itertools
L=S/sys.argv[1];D=L/'work/i14';R=L/'reports'
def records(p):return list(csv.DictReader((R/p).open(encoding='utf-8-sig')))
def write(p,rows):
 with (R/p).open('w',newline='',encoding='utf8') as f:
  out=csv.DictWriter(f,fieldnames=list(rows[0].keys()))
  out.writeheader();out.writerows(rows)
def info(p):return json.loads(text(R/p))
data=records('progression-100x24.csv');summary=records('progression-skills.csv')
actors=records('progression-supplies.csv');primary=info('Earned-checks.json')
assert len(data)==2400 and len(summary)==24 and len(actors)==100
assert sum(int(x['unique_actor_skill_99']) for x in summary)==501
assert all(float(x['earned_xp'])>0 for x in data)
extra=[info(name) for name in ('Fletching.json','Metals.json')]
trials=extra[0]['evidence'],extra[1]['evidence'];f,t=trials
assignments={extra[0]['name']:'Fletching',extra[1]['name']:'Metals'}
additional=[(extra[0]['name'],9),(extra[1]['name'],12),(extra[1]['name'],13)]
extras=info('Additional-trials.json') if (R/'Additional-trials.json').exists() else []
for x in extras:
 assert x['jar']==sha(D/'candidate.jar') and x['xp1']==1 and x['level']==99 and x['end_xp']>=13034431 and x['start_xp']=={3:1154,15:174,23:276}.get(x['skill_id'],0)
 assert (x['name'],x['skill_id']) not in additional
 assignments[(x['name'],x['skill_id'])]=x['skill']
 additional.append((x['name'],x['skill_id']))
total_99=501+len(additional)
pending=2400-total_99
other=''.join('| '+x['skill']+' | 1 fresh copy | '+x['name']+' reached 99 in '+x['skill']+' |\\n' for x in extras)
other=other.replace('\\n','\n')
partial=info('Additional-progress.json') if (R/'Additional-progress.json').exists() else []
for x in partial:other+='| '+x['skill']+' | '+x['name']+' | Level '+str(x['level'])+' and '+format(x['end_xp'],',.2f')+' XP, outside the 99 count |\\n'
other=other.replace('\\n','\n')
seen=set()
for row in data:
 pair=row['resident'],int(row['skill_id'])
 row['supplemental_99']=''
 if pair in additional:
  assert row['level_99_evidence']=='pending',pair
  tag=assignments[pair] if pair in assignments else assignments[pair[0]]
  row['level_99_evidence']=row['supplemental_99']=tag
  seen.add(pair)
assert seen==set(additional)
for row in summary:
 skill=int(row['skill_id']);add=sum(skill==k for _,k in additional)
 row['supplemental_pairs_99']=add
 row['unique_actor_skill_99']=int(row['unique_actor_skill_99'])+add
 row['pending_99']=int(row['pending_99'])-add
assert sum(x['unique_actor_skill_99'] for x in summary)==total_99
assert sum(x['pending_99'] for x in summary)==pending
write('progression-100x24.csv',data)
write('progression-skills.csv',summary)
craft=S/('craft'+L.name)/'i14/expand'
assert text(craft/'build.sha').split()==[sha(D/'Autonomy11.js'),sha(D/'candidate.jar')]
log=text(craft/'runtime.log').splitlines()
assert 'LAB_NATIVE_OK' in log and 'LAB_FINISHED' in log and not any(x.startswith('LAB_FAILURE') for x in log)
evidence=[x for x in log if x.startswith(('FLETCH_END','MOULDS ','PRE ','ACTIVE_MARKET_DAY','METAL_END','LAB_NATIVE_OK','LAB_FINISHED'))]
put(R/'Crafting-checkpoints.log','\n'.join(evidence)+'\n')
cash_before=int(next(x for x in evidence if x.startswith('MOULDS ')).split()[1])
prices=[x.split() for x in evidence if x.startswith('PRE ')]
assert len(prices)==10 and all(x[2:]==['3','0','null'] and int(x[1])==cash_before-(i+1)*465 for i,x in enumerate(prices))
assert [int(x.split()[1]) for x in evidence if x.startswith('ACTIVE_MARKET_DAY')]==[86400,172800]
runes=records('Air-runes.csv')
assert len(runes)==100 and sum(int(x['RunecraftingLevel'])==99 for x in runes)==1
trees=records('Native-Woodcutting-Firemaking-Mining.csv')
assert len(trees)==300 and all(int(x['end_level'])==99 for x in trees)
assert all(float(x['xp_multiplier'])==1 for x in data+trees)
assert sum(int(x['skills_99']) for x in actors)==200
back=info('Combat-recovery.json')['cases']
short=primary['minimum_hp_zero'];late=primary['late_active_without_death_ui']
assert late==100
dep=primary['resident_purchases_gp'];sale=primary['resident_sales_gp'];cash=primary['ending_resident_gp'];used=primary['carried_coins_used']
wood=sum(int(x['units']) for x in trees if x['skill']=='Woodcutting')
woodLit=sum(int(x['units']) for x in trees if x['skill']=='Firemaking')
assert wood>=woodLit
assert primary['fish_caught']==primary['fish_cooked']+primary['fish_burnt']+primary['raw_sharks_sold']+sum(int(x['raw_sharks_retained']) for x in actors)
put(R/'Native-progression.md',f"""# Evidence for 24 skills

At the ordinary 1× multiplier, all 100 detached Java actors gained positive native XP in all 24 skills. **{total_99:,} of 2,400 distinct name and skill combinations reached 99 across fresh trials.** There is no recorded 99 for the other {pending:,} combinations. No actor has a verified all-99 playthrough.

| Scenario | Actors | Confirmed results |
| --- | ---: | --- |
| Primary | 100 | Fishing and Cooking for all 100 |
| Gathering and fire | 100 fresh copies | Woodcutting, Firemaking and Mining for all 100 |
| Air altar | 100 fresh copies | One actor in Runecrafting and Mining |
| Cut logs to finished products | 1 fresh copy | Fletching and Woodcutting |
| Ores to jewellery | 1 fresh copy | Smithing, Crafting, Mining, Fishing and Cooking |
{other}
The summary counts a given name and skill once even when independent trials reach the same endpoint. Hunter and Prayer share a single actor and its catches. The five additional combat rows share one further actor and one test. They count only as partial progress. The supplemental columns identify which trial reached 99 for a skill absent from the earlier trials. Primary end levels and XP always refer to the first trial.

## What the actors did

- Each trial began with normal server starting levels, 500 resident GP, no equipment and an empty carried inventory. Actors paid for tools and supplies using starter balances and sale receipts. The primary cohort recorded {sale:,} GP from sales and {dep:,} GP in purchases, with {cash:,} GP left in resident balances. The ledger tracks {used:,} carried GP separately.
- The primary actors caught {primary['fish_caught']:,} fish in {primary['fish_reward_calls']:,} reward attempts. They cooked {primary['fish_cooked']:,}, burnt {primary['fish_burnt']:,} and sold {primary['raw_sharks_sold']:,} raw sharks. The test reconciled catches and inventory. A separate reserve case protected six sharks and sold only eligible stock. It then verified a paid restock of 24 iron arrows.
- Combat-recovery.json compares {len(back)} incomplete combat cases with the same actors after a scripted retry. Those actors spent {sum(r['paid'] for r in back):,} GP in total on retries. The test checked resident debits against shop receipts, preserved bank items that were unavailable for use and verified positive game-awarded Ranged and Magic XP after recovery. Native-checkpoints.log records the requests. Native-tick-windows.csv separates sampled events from complete totals for each reported interval.
- In the primary cohort, {short} actors sampled zero health at some point. All {late} were active with positive health and no death flag or open death summary at the final check. A zero sample alone cannot prove an entire death and equipment recovery sequence.
- The gathering cohort cut {wood:,} logs and used {woodLit:,} in Firemaking. The Runecrafting cohort mined its own essence and completed {sum(int(x['Batches']) for x in runes):,} altar batches.
- In a separate fresh trial, {extra[0]['name']} cut and fletched {f['logs']:,} logs. {extra[1]['name']} sold self-caught fish and purchased moulds, leather, needle and thread. The harness spread ten purchases of three leathers across two simulated daily restock windows on an active disposable market. All ten lots were paid in full. This actor crafted {t['gloves']} gloves, smelted {t['bronze']:,} bronze and {t['gold']:,} gold bars from its own ores, then made {t['rings']:,} rings and {t['amulets']:,} amulets.

## Evidence limits

These are accelerated native handler trials. The lab directed activities, placed actors at working locations, drove pulses, moved inventory through native containers and supplied controlled resource nodes. Some trials skipped ordinary waiting, travel and respawn delays. The v1.4 free-roaming activity scheduler was paused during the dedicated primary trial. These controls establish the rewards, debits and endpoints of the tested actions. They cannot establish autonomous navigation, real-world timing, shared-market carrying capacity or player-like long-term progression.

The isolated planner received one allowed skill at a time. It evaluated each legal starting-to-98 boundary and rejected the cap for all 2,400 actor and skill pairs. Its supplied levels, inventories and world state are eligibility fixtures. None contribute to the earned totals.
""")
print('Verified merged',total_99,'endpoints')
