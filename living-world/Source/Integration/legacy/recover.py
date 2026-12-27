"""Check verified pre- and post-retry snapshots without retaining whole profiles."""
from fresh import *
L=S/sys.argv[1];D=L/'work/i14';F=D/'earned';R=L/'reports'
assert sha(D/'candidate.jar')==sha(F/'tested.jar')
log=text(F/'runtime.log').splitlines();cases=[];ids=[556,558,1379,841,884]
def snap(p):
 r=json.loads(text(p));s=r['now']
 assert s['rate']==1 and r['active'] and not r['fails']
 def bag(items):return {str(i):sum(v[2] for v in items if v[1]==i) for i in ids}
 return {'name':r['name'],'magicXP':s['xp'][6],'rangedXP':s['xp'][4],'GP':s['cash'],'spent':r['spent'],'earned':r['earned'],'shopReceived':r['ledger']['received'],'bank':bag(r['bank']),'carriedOrEquipped':bag(s['eq']+s['inv']),'snapshot':sha(p)}
for p in sorted((L/'pre-restock').glob('verified-*.json')):
 i=int(p.stem.split('-')[1]);before=snap(p);after=snap(F/'fixture'/p.name)
 retries=[s.split() for s in log if s.startswith('RESTOCK RETRY '+str(i)+' ')]
 protected=[s.split() for s in log if s.startswith('RESERVE_PRESERVED '+str(i)+' ')]
 assert before['name']==after['name'] and before['earned']==after['earned']
 assert before['magicXP']==0 or before['rangedXP']==0
 assert after['magicXP']>0 and after['rangedXP']>0
 paid=sum(int(s[3]) for s in retries)
 assert before['GP']-after['GP']==paid==after['spent']-before['spent']==after['shopReceived']-before['shopReceived']
 for x in protected:assert before['bank'][x[2]]==int(x[3])==after['bank'][x[2]]
 cases.append({'actor':i,'before':before,'after':after,'paid':paid,'requests':[json.loads(s[4]) for s in retries],'protected':{x[2]:int(x[3]) for x in protected}})
 print(i,paid,'GP',before['rangedXP'],after['rangedXP'],before['magicXP'],after['magicXP'])
assert cases
out={'method':'Captured all-skills checkpoint snapshots of the actors still missing Magic or Ranged XP. A scripted retry asked the ordinary supply and combat handlers to respond, preserving any inaccessible bank items. Each payment is matched to the before/after resident balances, cumulative purchases and shop receipts. Game handlers credited the XP at 1x. These are selected cases, not frequency estimates.','jar':sha(D/'candidate.jar'),'cases':cases}
put(R/'Combat-recovery.json',json.dumps(out,indent=2))
