from results import *
def matrix():
 items=[
 ('1.3.1','Personality','Traits, priorities and tone after reloads','v13-test-dialogue, year, dialogue-routing','Deterministic players and profiles'),
 ('1.3.2','Conversation','Addressed replies, speaker isolation, preference and goal recall, follow-ups, queue budgets','v11-test-router, soakchat-single, soakchat-burst, v13-burst, dialogue-routing, direct dispatch','Controller and scheduler with scripted input'),
 ('1.3.3','Relationships','Returning friends and rivals, trust after cooperation, fair refusals','v12-test-peers, v12-test-prior, year, social','Deterministic players and profiles'),
 ('1.3.4','Trade','Negotiated lots, collateral, rejection, withdrawal and single settlement','v12-test-trading, trade-review-regression, soaktrade-boundaries, peer-ledger, player-ledger','Native policies with controlled containers and escrow'),
 ('1.3.5','Cooperative training and races','Teams, invitations, races, group commitments, verified individual contributions and ties','v12-test-team, v13-group-test, social, social handoff, 61 edge checks','Observed XP doubles, separate native handler checks'),
 ('1.3.6','Resident approaches','Crowded room greetings, opt-outs, pending speech, priority and area cooldowns','soakchat, dialogue-routing, social, crowd scheduler','Synthetic proximity and player availability'),
 ('1.3.7','Social memory','Per-contact information, expiry, 32-contact bounds and reload behavior','year, v13-test-dialogue, v13-group-test, social','Serialized scripted state'),
 ('1.3.8','Local information','First-hand information, contact privacy and remembered seller tips','v13-group-test, v12-test-peers, peer-ledger, v13-test-dialogue','Controlled player and peer events'),
 ('1.4.1','Goals and progression','24 skill eligibility, caps, quest changes, stale goals and unlocked choices','skills, workflows, integration, injected selection waves','Selection and dispatch only. Earned progression recorded separately.'),
 ('1.4.2','Supplies, Fishing and Cooking','Shared outings, interruption, level rules, 15 recipes, partner evidence, full inventories and burns','outing, workflows, Java native handlers','Controlled fixtures and detached game skill actions'),
 ('1.4.3','Banking and inventory','Banked deficits, retries, transfer failure, slot and reserve accounting','workflows, integration, Java container actions, edge','Controlled inventory and actual detached containers'),
 ('1.4.4','Equipment','Requirements, affordability, bank and held alternatives, equip failure','journey, Java handlers, edge','Controlled choices and equipment containers'),
 ('1.4.5','Travel and recovery','Failed legs, deferred path budgets, route fallback and interrupted goals','journey, edge','Controlled location and path observations'),
 ('1.4.6','Combat and survival','Retreat, danger memory, death summary, delayed UI, respawn and equipment','journey, edge','Synthetic hazard and UI state, separate native smoke'),
 ('1.4.7','Quest access','Restricted training, resumption, quest changes, order revalidation','skills, integration, workflows, edge, planning','No quest unlock rewards inferred'),
 ('1.4.8','Trade and Grand Exchange','Order lifecycle, receipts, repricing, supplies protected from sale, ledger conservation','market, edge, peer-ledger, player-ledger, horizon','Finite economic models, controlled orders and peer offers'),
 ('1.4.9','Minigames','Spotlight, five games or tiers, interruption, reward caps, reload and clock changes','community, integration, edge','Controlled participants and ledger'),
 ('1.4.10','Population','Absences, returns, caps, newcomers, retirements and wealth ownership','community, horizon','Modelled careers and independent economy scenarios'),
 ]
 w('P8.06-coverage.csv',[dict(Feature=k,System=n,Behavior=b,Evidence=e,Method=method) for k,n,b,e,method in items])
def status():
 files=['edge','extract','stageC','native','launcher','stability','scaleB','scaleC','benchmark','horizon','marketQA','day','direct-C-routing','direct-C-group','direct-C-team','direct-C-single','direct-C-burst','direct-C-crowd','direct-C-traffic','direct-C-shortpeer','checkB','checkC','accelerated-social','accelerated-peer-ledger','accelerated-player-ledger','full-social','full-peer-ledger','full-player-ledger']
 candidate=sha(D/'candidate.jar')
 rows={}
 for title,rc,secs,low,stamp,target in map(json.loads,(L/'timings.jsonl').read_text().splitlines()):
  if target!=candidate or not (L/(title+'.out')).exists() or sha(L/(title+'.out'))!=stamp:continue
  rows[title]=dict(Probe=title,Result=('PASS' if rc==0 else 'ERROR'),Elapsed_seconds=secs,Minimum_free_system_GiB=low,Output_sha256=stamp)
 print('Missing',[n for n in files if n not in rows])
 print('Failed',[r['Probe'] for r in rows.values() if r['Result']!='PASS'])
 if rows:w('Run-log.csv',rows.values())
def report():
 txt=[]
 for n in ['stageC','native','launcher','stability','marketQA','day','direct-C-routing','direct-C-team','direct-C-group','direct-C-single','direct-C-burst','direct-C-crowd','direct-C-traffic','direct-C-shortpeer']:
  f=L/(n+'.out')
  if not f.exists():continue
  text=log(f)
  lines=[line for line in text.splitlines() if not re.search(r'(?i)warning:|:\\|\.exe|^sandbox|^Nashorn/server|^OpenJDK|^Runtime\s',line)]
  parts='\n'.join(lines).strip()
  if not parts:continue
  txt.append('## '+n+'\n\n```text\n'+parts+'\n```\n')
 header="""# Legacy probe output

These are controlled regression tests. References to the 1.3 host identify the historical harness. The integration, workflow and social handoff probes use the frozen candidate for their enabled path. Historical policy probes exercise the original 1.4 modules and reference transforms. Engine-side output appears separately from policy models.

Launcher probes use a disposable copy of launcher 0.2.8 build 2 and the isolated Java 11 toolchain. No launcher GUI or network connection is involved. Timing lines count host wall time spent running the probes. Concurrency and scheduling affect those times.

"""
 code(O/'Probe-output.md',header+'\n'.join(txt))
if __name__=='__main__':matrix();status();report()
