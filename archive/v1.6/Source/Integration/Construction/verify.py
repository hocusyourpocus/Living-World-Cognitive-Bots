from pathlib import Path
import json,sys,hashlib
P=Path(__file__).resolve().parent
d=P/sys.argv[1]/'i14/expand'
assert d.parent.parent.parent==P
f=d/'fixture'
def h(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p):return json.loads(p.read_text(encoding='utf8'))
jar=d.parent/'candidate.jar'
assert h(jar)=='10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691'
log=(d/'runtime.log').read_text(encoding='utf8',errors='replace')
assert 'LAB_NATIVE_OK' in log and 'LAB_FINISHED' in log and not any(x in log for x in ['TRIAL_ERROR','LAB_FAILURE','Exception'])
keys='initial more restock restock2 round2 blocked lobsters alternative reentered complete'.split()
data={n:read(f/(n+'.json')) for n in keys}
def count(n,id,scope='inv'):
 return sum(q[2] for q in (data[n]['now']['inv'] if scope=='inv' else data[n]['bank']) if q[1]==id)
def xp(n,k=22):return data[n]['now']['xp'][k]
def money(n):return data[n]['now']['cash']
q=data['complete'];start=q['start'];end=q['now'];a=q['construction']
assert all(row['active'] and not row['fails'] and row['start']==start and row['now']['rate']==1 for row in data.values())
assert all(row['now']['cash']==500+row['earned']-row['spent']>=100 for row in data.values())
assert start['l'][22]==1 and start['xp'][22]==0 and not start['inv'] and not start['eq'] and start['cash']==500
assert xp('initial')==58 and xp('more')==174 and xp('round2')>xp('more')
assert count('restock',1539)<30 and count('restock2',1539)==30
assert money('restock')-money('restock2')==31*(30-count('restock',1539))
assert xp('blocked')>xp('round2') and count('blocked',383,'bank')>=12
assert xp('lobsters',10)-xp('blocked',10)==1080 and count('lobsters',377)==12 and count('alternative',377)==0
assert money('alternative')-money('lobsters')==12*176 and data['blocked']['earned']==60*704
assert count('complete',383,'bank')==count('blocked',383,'bank')
assert xp('complete')==xp('reentered')>xp('alternative')==xp('blocked')
assert a['built']>125 and a['built']==a['removed']+1 and a['paid']==2000 and a['bought']==1
series=read(f/'series.json')
assert sum(row['gained'] for row in series)==xp('blocked')-xp('round2') and all(r['gained']>0 for r in series)
assert all(h(d/n)==h(P/n) for n in ['initial.js','labhook.js'])
out=P/'reports';out.mkdir(exist_ok=True)
evidence=dict(build=h(jar),log=h(d/'runtime.log'),files={n:h(d/n) for n in ['initial.js','labhook.js','Earn.java','actions.js']},starts=start,ledger=a,observations=data,rounds=series)
(out/'Construction.json').write_text(json.dumps(evidence,indent=1),encoding='utf8')
s=f"""# Construction and market recovery

{q['name']} started at level 1 with 500 GP, no tools and 0 Construction XP. The resident caught fish with purchased gear, sold sharks, paid 2,000 GP for a house and parlour, and built its first crude chair at the native hotspot. This trial used a new copy of the account.

- The first resupply obtained {count('restock',1539)} of 30 requested nails. The missing {30-count('restock',1539)} were purchased after advancing the active disposable market one day. No item was granted.
- The worker reached {xp('blocked'):,} Construction XP. The test market then held its limit of 60 sharks. The worker retained {count('blocked',383,'bank')} raw sharks in its bank.
- The harness selected a different product. The character caught 12 lobsters for 1,080 Fishing XP and sold them for 2,112 GP. The same house was reentered after a paid restock. Construction gained another {xp('complete')-xp('blocked'):,} XP. The unsold sharks stayed in the bank.
- Across {a['entered']} entries the resident built {a['built']} chairs and removed {a['removed']}. At 1x it reached level {end['l'][22]} with {xp('complete'):,} XP. Cash reconciled to {money('complete'):,} GP from 500 plus {q['earned']:,} earned less {q['spent']:,} spent.

The test controlled travel, pulses, supply requests, alternate product selection and {1+series[-1]['days']+1} active daily market clock steps. Native handler outcomes, prices, item counts and balances were checked at each boundary. The separate time model awards no XP. These results do not establish spontaneous recovery, room construction through level 99, or unlimited buyers. No funding or finished result was imported.

The exploratory harness failed due to script variable scope and subsequently omitted a catch counter. The clean run loads the actions and scenario in one scope, tracks actual newly caught fish and reconciles all sales to the bank and wallet. Only clean-run records appear here.
"""
(out/'Construction.md').write_text(s,encoding='utf8')
print(s[:1170])
