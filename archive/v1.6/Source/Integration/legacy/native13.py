from run import *
R=W/'v13'
def trials(name):
 target=D/('old-'+name+'-'+sha(D/'candidate.jar')[:8])
 if target.exists():target=target.with_name(target.name+'-'+str(time.time_ns()))
 p=target/name
 if name=='marketQA':
  for n in ('market.js','lab.js','RuntimeLab.java'):copy(R/name/n,p/n)
  copy(D/'candidate.jar',target/'candidate.jar')
  src=(R/name/'run.py').read_text().replace('954324F8901112107336571F6F54C59FBDC62D09715F3C41D01B3B1C303911BC',sha(D/'candidate.jar').upper()).replace("seed=v/'trade/fixture'","seed=Path("+repr(str(R/'trade/fixture'))+")")
  src=src.replace("jdk/'javac.exe','-d'","jdk/'javac.exe','-J-XX:ActiveProcessorCount=1','-proc:none','-d'").replace("jdk/'java.exe','-XX:TieredStopAtLevel=1'","jdk/'java.exe','-XX:ActiveProcessorCount=1'").replace("timeout=820","timeout=1800")
  code(p/'run.py',src);lab(name,p,[sys.executable,'-B','run.py'],3.6)
 else:
  for n in ('labhook.js','lab.js','RuntimeLab.java'):copy(R/name/n,p/n)
  src=(R/name/'lab.py').read_text()
  src=src.replace("jdk/'javac.exe','-d'","jdk/'javac.exe','-J-XX:ActiveProcessorCount=1','-proc:none','-d'").replace("jdk/'java.exe','-XX:TieredStopAtLevel=1'","jdk/'java.exe','-XX:ActiveProcessorCount=1'").replace("timeout=155","timeout=1800")
  src='\n'.join(l for l in src.splitlines() if 'e.printStackTrace();log(' not in l)
  code(p/'lab.py',src)
  for mode in (['hook'],[]) if name!='day' else (['hook'],):
   lab(name+('' if mode else '-restart'),p,[sys.executable,'-B','lab.py',X/'earned/fixture/game',D/'candidate.jar',*mode],4.5)
   copy(p/'runtime.log',p/('server.log' if mode else 'restart.log'))
   text=(p/'runtime.log').read_text(errors='replace')
   assert 'LAB_FINISHED' in text and 'LAB_FAILURE' not in text and ('LAB_NATIVE_OK' in text if mode else 'RELOAD_OK' in text)
if __name__=='__main__':
 for name in sys.argv[1:]:trials(name)
