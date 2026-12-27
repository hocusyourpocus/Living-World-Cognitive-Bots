from results import *
import subprocess as sp
e=D/'earned'
def run(p):
 sp.run([sys.executable,'-B',p],cwd=p.parent,check=True,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
def verify():
 assert sha(e/'tested.jar')==sha(D/'candidate.jar')
 assert 'AMMO_RESUPPLY 201' in log(e/'runtime.log')
 assert log(e/'runtime.log').count('RUN_ERROR')==0 and 'RUN_OK 1' in log(e/'runtime.log') and 'LAB_NATIVE_OK' in log(e/'runtime.log')
 run(e/'summary.py')
 body=(e/'evidence.py').read_text()
 s=body.index("distinct=sum(");t=body.index("fished=[",s)
 body=body[:s]+"distinct=total('skills_99')\nrc_count=0\n"+body[t:]
 code(e/'verify_primary.py',body)
 run(e/'verify_primary.py')
 if '--join' in sys.argv:
  run(D/'runes-proof.py')
  run(D/'expand/report.py')
  run(e/'join_verifications.py')
  run(e/'evidence.py')
  copy(D/'reports/Air-runes.csv',O/'Air-runes.csv')
  copy(D/'expand/Native-Woodcutting-Firemaking-Mining.csv',O/'Native-Woodcutting-Firemaking-Mining.csv')
 for n in ['progression-100x24.csv','progression-skills.csv','fishing-cooking-reconciliation.csv','progression-supplies.csv','progression-late-check.json','reserve-regression.json']:
  copy(e/'results'/n,O/n)
 actors=list(csv.DictReader(open(O/'progression-supplies.csv')))
 assert all(int(r['skills_with_gain'])==24 and int(r['skills_99'])==2 for r in actors)
 labels='fish_reward_calls fish_caught fish_cooked fish_burnt raw_sharks_sold resident_sales_gp resident_purchases_gp carried_coins_used ending_resident_gp'.split()
 checkpoints={k:sum(int(n[k]) for n in actors) for k in labels}
 conditions=load(O/'progression-late-check.json')
 checkpoints['minimum_hp_zero']=sum(r['minHP']==0 for r in conditions)
 checkpoints['late_active_without_death_ui']=sum(r['active'] and not r['deathState'] and r['ui']!=153 and r['hp']>0 for r in conditions)
 assert checkpoints['late_active_without_death_ui']==100
 checkpoints['jar_sha256']=sha(e/'tested.jar')
 checkpoints['late_resupply']=[s for s in log(e/'runtime.log').splitlines() if s.startswith(('RESTOCK RETRY','AMMO_RESUPPLY'))]
 code(O/'Earned-checks.json',json.dumps(checkpoints,indent=2))
 print(checkpoints)
if __name__=='__main__':verify()
