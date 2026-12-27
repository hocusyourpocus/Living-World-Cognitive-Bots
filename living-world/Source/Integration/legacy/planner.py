from fresh import *
import subprocess as sp
L=S/sys.argv[1];D=L/'work/i14';R=L/'reports'
def run(n,p,args):
 cmd=['node','--max-old-space-size=512',S/(n+'.cjs'),p,*args]
 r=sp.run(cmd,cwd=L,capture_output=True,timeout=1200,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
 put(L/(n+p.parent.name+'.log'),r.stdout+r.stderr)
 if r.returncode:raise RuntimeError(r.stderr[-1100:].decode('ascii','replace'))
 return json.loads(r.stdout)
scores={}
for m in 'ABC':
 p=D/m if m!='C' else D
 s=p/'Autonomy11.js'
 csv=R/('Legal-selections.csv') if m=='C' else L/('legal-'+m+'.csv')
 scores[m]=r=run('boundaries',s,['100',csv])
 print(m,r,flush=True)
 assert r['sha']==sha(s)
 assert r['atCap']==2400 and r['probes']==233800
 assert (m=='C')==r['enabled']
 if m!='A':assert sha(csv)==sha(L/'legal-A.csv')
put(R/'Selection-counts.json',json.dumps(scores,indent=2))
before=text(S/'uniform-before.log')
before=json.JSONDecoder().raw_decode(before)[0]
assert all(z['weights']==1 and z['streams']==1 for z in before['trials'])
after=run('diversity',D/'Autonomy11.js',[])
assert after['script']==sha(D/'Autonomy11.js')
print('Distinct streams and weights',[(x['streams'],x['weights']) for x in after['trials']])
put(R/'Seed-regression.json',json.dumps(dict(failedPilot=before,qualified=after),indent=2))
