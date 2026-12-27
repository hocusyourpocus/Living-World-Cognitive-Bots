from fresh import *
import collections,csv
L=S/sys.argv[1];d=L/'work/i14/earned';R=L/'reports';names='Attack Defence Strength Hitpoints Ranged Prayer Magic Cooking Woodcutting Fletching Fishing Firemaking Crafting Smithing Mining Herblore Agility Thieving Slayer Farming Runecrafting Hunter Construction Summoning'.split()
records=collections.Counter();by=collections.defaultdict(set);clock=collections.defaultdict(list)
totals=[];log=[]
for i,line in enumerate(text(d/'runtime.log').splitlines()):
 if 'V19 BOT EVENT ' in line:
  x=json.loads(line.split('V19 BOT EVENT ',1)[1])
  key=(int(x['skill']),x['event'])
  records[key]+=1;by[key].add(x['session']);clock[key].append(x['tick'])
 if 'V19 BOT TOTALS ' in line:
  totals.append(json.loads(line.split('V19 BOT TOTALS ',1)[1]))
 if line.startswith(('TEST-START','TEST-COMPLETE','COVERED','DEFICIT','RECOVERY','RESERVE_PRESERVED','RESTOCK RETRY','AMMO_RESUPPLY','RESERVE_REGRESSION','RUN_OK','LAB_NATIVE_OK','LAB_FINISHED','RUN_ERROR','LAB_FAILURE','TEST-ERROR')):
  log.append(line)
assert all(t.get('loggerErrors')==0 for t in totals)
full=collections.Counter()
for t in totals:full.update(t['events'])
rows=[]
for k,c in sorted(full.items()):
 n,ev=k.split('/',1);n=int(n)
 key=(n,ev);a=clock[key]
 rows.append({'skill_id':n,'skill':names[n] if n>=0 else 'Preparation','event':ev,'count_in_tick_windows':c,'sample_lines':records[key],'sampled_sessions':len(by[key]),'first_sample_tick':min(a) if a else '', 'last_sample_tick':max(a) if a else ''})
with (R/'Native-tick-windows.csv').open('w',encoding='utf8',newline='') as f:
 out=csv.DictWriter(f,fieldnames=list(rows[0]))
 out.writeheader();out.writerows(rows)
put(R/'Native-checkpoints.log','\n'.join(log)+'\n')
print('Reporting windows',len(totals),'reported totals',sum(full.values()),'sampled records',sum(records.values()),'checkpoints',len(log))
