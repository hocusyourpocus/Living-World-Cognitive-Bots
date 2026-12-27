from pathlib import Path
import json
Q=Path(__file__).resolve().parent
def proof(p):return hashlib.sha256(p.read_bytes()).hexdigest()
import csv,hashlib,collections,statistics
O=Q/'reports';O.mkdir(exist_ok=True)
D=Q/'final'
def table(name,rows):
 p=O/(name+'.csv')
 with p.open('w',newline='',encoding='utf-8') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]))
  w.writeheader()
  w.writerows(rows)
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,data): (O/p).write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
def digest(m):
 return proof((Q/m if m!='C' else Q)/'Autonomy11.js')
def runes():
 r=Q/'runes';l=(r/'runtime.log').read_text(errors='replace')
 assert 'LAB_FINISHED' in l and 'LAB_NATIVE_OK' in l and 'LAB_FAILURE' not in l
 assert (r/'build.sha').read_text().split()==[digest('C'),proof(Q/'candidate.jar')]
 rows=[]
 for i in range(100):
  t=read(r/'fixture'/f'air{i}.json');x=t['actions'];old=t['initial'];now=t['now']
  assert old['cash']==500 and t['paid']==500-now['cash']==3 and t['tag']==f'Jade {1000+i}'
  assert old['rate']==now['rate']==1 and not old['inv'] and not old['eq']
  assert sorted(row[1:] for row in now['inv'])==[[1265,1],[1438,1]]
  assert old['xp'][20]==old['xp'][14]==0 and old['l'][20]==old['l'][14]==1
  assert x['normal']+x['pure']==24*x['runs'] and x['air']>=24*x['runs']
  assert now['xp'][20]==now['xp'][14]==120*x['runs']
  assert now['l'][20]==now['l'][14]==(37 if i else 99)
  rows.append(dict(Actor=t['tag'],StartGP=old['cash'],ToolsGP=t['paid'],EndGP=now['cash'],StartLevel=1,StartXP=0,MiningXP=now['xp'][14],MiningLevel=now['l'][14],RunecraftingXP=now['xp'][20],RunecraftingLevel=now['l'][20],Batches=x['runs'],RuneEssence=x['normal'],PureEssence=x['pure'],AirRunesBanked=x['air'],MineRewardCalls=x['mineTries'],HandlerTimeMs=x['ms']))
 table('Air-runes',rows)
 print('RC',len(rows),{k:sum(t[k] for t in rows) for k in list(rows[0])[6:]})

runes()
