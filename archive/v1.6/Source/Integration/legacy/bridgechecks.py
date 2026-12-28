from run import *
J=L/'extra'
T=J/'work'
Y=J/'outputs';Y.mkdir(exist_ok=True,parents=True)
def create():
 for name in ('soakchat/soak.js','soakchat/burst.js','v13/soak.js','v13/burst.js','v13/peers.js','v13/group-test.js','v13/persona/routing.js','v12/test-team.js','v12/controller12.js','i14/fixtures/soakchat/single.js','i14/fixtures/soakchat/soak.js','i14/fixtures/v12/test-trading.js','i14/social-scale.cjs'):copy(P/name,T/name)
 for name in ('soakchat/soak.js','v13/soak.js','i14/fixtures/soakchat/soak.js','v12/test-team.js'):
  f=T/name;s=f.read_text()
  tag=r"].join('\n'));"
  assert s.count(tag)==1,name
  loader="""(function(){
  const begin=source.indexOf('/* BEGIN LW15 */'),end=source.indexOf('/* END LW15 */',begin);
  if(begin<0)return '';
  assert(end>begin);
  return 'var lw14Configured=true;\\n'+source.slice(begin,end);
 })()"""
  s=s.replace(tag,','+loader+tag)
  ev='bundle.runInNewContext(g);' if 'test-team' in name else 'worldJS.runInNewContext(g);'
  assert s.count(ev)==1
  s=s.replace(ev,ev+"""
 if(source.includes('var lw15Configured=true;')){
  assert(g.lw15Enabled()&&g.LWLex.forms===36000);
  if(g.dispatch21)assert(g.dispatch21===g.lw15Dispatch);
 }
 if(source.includes('var lw15Configured=false;'))assert(!g.lw15Enabled());
""")
  code(f,s)
 f=T/'i14/fixtures/soakchat/single.js'
 code(f,f.read_text().replace("a('var lw14Configured=','var cognition13=')","a('var lw14Configured=','var cognition13=').replace(/\\/\\* BEGIN LW15 \\*\\/[\\s\\S]*?\\/\\* END LW15 \\*\\//,'')"))
def probes(m,opt='quick'):
 src=D if m=='C' else D/m
 js,ctrl=[src/name for name in ('Autonomy11.js','controller.js')]
 cases={'team':['v12/test-team',js,ctrl],'group':['v13/group-test',js,ctrl],'single':['i14/fixtures/soakchat/single',js,0,ctrl],'burst':['soakchat/burst',js,0,ctrl],'crowd':['v13/burst',js,0,ctrl],'routing':['v13/persona/routing',js,0,ctrl]}
 if opt=='quick':pass
 elif opt=='minute':cases={'shortpeer':['v13/peers',js,1]}
 elif opt=='soak':cases={'traffic':['v13/soak',js,3600,ctrl]}
 elif opt=='month':cases={'month':['v13/peers',js,720]}
 elif opt=='scale':cases={'bridge'+str(n):['i14/social-scale.cjs',js,n,1] for n in (500,750,1000,1250,1500,1800,2000)}
 else:cases={opt:cases[opt]}
 a={}
 for tag,(file,*args) in cases.items():
  title='direct-'+m+'-'+tag
  try:
   lab(title,J,['node','--max-old-space-size=800',T/(file if file.endswith('cjs') else file+'.js'),*map(str,args)],.9)
   rc=0
  except RuntimeError:rc=1
  f=L/(title+'.out')
  a[tag]=[rc,sha(f)]
  code(Y/(m+'-'+opt+'.json'),json.dumps(dict(mode=m,source=sha(js),results=a)))
 return all(row[0]==0 for row in a.values())
if __name__=='__main__':
 if sys.argv[1]=='create':create()
 else:sys.exit(0 if all([probes(mode,opt) for mode in sys.argv[1] for opt in sys.argv[2:]]) else 1)
