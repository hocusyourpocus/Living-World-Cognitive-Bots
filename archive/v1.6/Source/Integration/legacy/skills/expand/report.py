"""Validate isolated native progress records. No player files or world data are read."""
from pathlib import Path
import csv, hashlib, io, json, re, sys, zipfile
p=Path(__file__).resolve().parent
js_hash,jar_hash=(p/'build.sha').read_text().split()
assert (js_hash,jar_hash)==('40101870d3dcc439affa2f9716813df4912e686591d94fab80b3d72c4f96c18f','10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691')
cfg=json.loads((p/'case.json').read_text())
runtime=(p/'runtime.log').read_text(errors='replace')
done=re.findall(r'^FINISHED (\d+) (\d+) (\d+) (\d+) (.+)$',runtime,re.M)
assert [int(d[0]) for d in done]==list(range(len(done))) and done
assert 'LAB_FAILURE' not in runtime
preview='--preview' in sys.argv
if not preview:
    assert len(done)==cfg['n']==100
    assert 'LAB_FINISHED' in runtime and 'LAB_NATIVE_OK' in runtime
    jar=p.parent/'candidate.jar'
    assert hashlib.sha256(jar.read_bytes()).hexdigest()==jar_hash
    with zipfile.ZipFile(jar) as src,zipfile.ZipFile(p/'fixture/game/server.jar') as lab:
        assert src.namelist()==lab.namelist()
        for key in src.namelist():
            raw=src.read(key)
            if key=='local/livingworld/Autonomy11.js':
                assert hashlib.sha256(raw).hexdigest()==js_hash
                m=b"registerExtra('botcognition',"
                hook=(p/'labhook.js').read_bytes()
                assert raw.count(m)==1
                raw=raw.replace(m,b"registerExtra('labcheck','::labcheck','test',function(testPlayer){ try { (function(){\n"+hook+b"\n})(); print('LAB_NATIVE_OK'); } catch(problem){ print('LAB_FAILURE',String(problem),problem.stack);if(problem.printStackTrace)problem.printStackTrace() }});\n"+m)
            assert raw==lab.read(key),key
skills=[(8,'Woodcutting','cut',[25,37.5,67.8,100,175,250]),(11,'Firemaking','lit',[40,60,90,135,202.5,303.8]),(14,'Mining','dug',[17.5,35,50,80,95,125])]
logs=[1511,1521,1519,1517,1515,1513]
ores=[436,440,453,447,449,451]
skills_out=io.StringIO(newline='')
out=csv.writer(skills_out)
out.writerow(['actor','skill_index','skill','start_level','start_xp','xp_multiplier','end_level','end_xp','units','native_reward_calls','unit_item_ids','units_per_item','banked_after_combined_run_per_item','actor_combined_spend_gp','actor_final_gp','Jar_SHA256'])
totals=[0]*3
attempts=[0]*3
ms=[0,0]
spent=0
for s,level_cut,level_lit,level_dug,detail in done:
    idx=int(s)
    d=json.loads((p/'fixture'/f'grow-{idx}.json').read_text())
    first,last,ev=d['start'],d['now'],d['evidence']
    assert d['id']==idx and d['name']=='Jade '+str(1000+idx)
    assert d['active'] and not d['fails'] and ev==json.loads(detail)
    assert first['rate']==last['rate']==1 and first['cash']==500
    assert not first['inv'] and not first['eq'] and not last['eq']
    assert d['spent']==27==d['ledger']['received']==first['cash']-last['cash']
    assert d['ledger']['sold']==3 and d['earned']==d['spentCoins']==0
    assert sorted(r[1:] for r in last['inv'])==[[590,1],[1265,1],[1351,1]]
    bank={ident:amount for slot,ident,amount in d['bank']}
    assert len(bank)==len(d['bank'])
    assert all(ident in logs+ores+[1617,1619,1621,1623] for ident in bank)
    assert [bank.get(x,0) for x in logs]==[q-f for q,f in zip(ev['cut'],ev['lit'])]
    assert [bank.get(x,0) for x in ores]==ev['dug']
    assert [first['xp'][j] for j in range(24) if j not in (8,11,14)]==[last['xp'][j] for j in range(24) if j not in (8,11,14)]
    assert level_cut==level_lit==level_dug=='99'
    spent+=d['spent']
    for t,m in enumerate(ev['timing']):ms[t]+=m
    for t,(i,skill,key,rates) in enumerate(skills):
        quantities=ev[key]
        assert len(quantities)==6 and all(q>0 for q in quantities)
        assert first['l'][i]==1 and first['xp'][i]==0 and last['l'][i]==99
        assert 13034431 <= last['xp'][i]<13034431+rates[-1]+0.001
        assert abs(last['xp'][i]-sum(x*y for x,y in zip(rates,quantities)))<0.001
        ids=ores if key=='dug' else logs
        totals[t]+=sum(quantities)
        attempts[t]+=ev['attempts'][t]
        fmt=lambda seq:' '.join(map(str,seq))
        out.writerow([d['name'],i,skill,1,0,first['rate'],last['l'][i],f"{last['xp'][i]:.1f}",sum(quantities),ev['attempts'][t],fmt(ids),fmt(quantities),fmt(bank.get(iid,0) for iid in ids),d['spent'],last['cash'],jar_hash])
n=len(done)
print('Actors',n,'units',totals,'attempts',attempts,'spent',spent,'active ms',ms)
if preview:sys.exit()
(p/'Native-Woodcutting-Firemaking-Mining.csv').write_bytes(skills_out.getvalue().encode())

report=f"""# Woodcutting, Firemaking and Mining at 1Ã— XP

All {n} detached AIPlayer instances reached level 99 from level 1 and zero XP in each of these skills. Each used the same actor for all three skills. Jade 1000 through Jade 1099 are separate fresh copies of the identities used in other progression tests. Rows cannot be combined into a single continuous playthrough across the different tests.

| Skill | Completed | Earned items or consumed logs | Native reward calls |
| --- | ---: | ---: | ---: |
| Woodcutting | {n} | {totals[0]:,} | {attempts[0]:,} |
| Firemaking | {n} | {totals[1]:,} | {attempts[1]:,} |
| Mining | {n} | {totals[2]:,} | {attempts[2]:,} |

Each new resident started with 500 GP and empty inventory and equipment. The integrated bank and purchase functions used a separate finite market for each actor. The bronze axe, tinderbox and bronze pickaxe cost 27 GP combined per actor, or {spent:,} GP total. Each ledger recorded three sales. All actors kept 473 GP. All {totals[1]:,} logs consumed by firemaking came from their own woodcutting. The bank retained {totals[0]-totals[1]:,} surplus logs, all ore and incidental inventory gems. No XP, levels, tools, consumables or completions were awarded by the test harness.

The isolated Java 11 harness inserted a local test command in a disposable copy. It disabled normal background scheduling and network access. It selected tiers as both relevant levels qualified, placed actors at controlled sites and supplied adjacent native scenery instances. It called WoodcuttingSkillPulse, FireMakingPulse and MiningSkillPulse for native requirements and repeated rewards, including ordinary success rolls. It checked each XP increase and matching inventory change, expired fires after verifying their identities, reset walking and cleared queued effects between batches. It moved existing items directly between inventory and bank containers, checking both balances. It stopped on failed requirements, missing rewards, resource mismatches or excessive attempts. The final validator rejects unmet level targets.

The CSV gives one row per actor and skill. Reward calls include retries and pulse delays. Unit counts follow item IDs in column order, covering standard, oak, willow, maple, yew and magic logs, then copper, iron, coal, mithril, adamantite and runite ores on mining rows. Both log rows show the same final bank contents. Spend and remaining cash are shared actor totals. Each final XP value was reconciled to the native per-item schedule within 0.001 XP. The CSV rounds to tenths.

This test measures earned progression under controlled conditions. It does not establish autonomous routing, real travel and respawn times, sustained shared-market supply, persistence across restarts, live gameplay performance or simultaneous population capacity.

Source candidate SHA-256 {jar_hash}

Integrated script SHA-256 {js_hash}
"""
(p/'Native-Woodcutting-Firemaking-Mining.md').write_text(report,encoding='utf-8')
