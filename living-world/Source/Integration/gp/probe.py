from build import *
sys.path.insert(0,str(G.parent.parent.parent/'i15/native'))
import run
lab=G/'probe'
def test(src,folder,label='probe',restart=False):
 import shutil,time
 folder=folder/'fixture'
 if not folder.exists():run.setup(folder)
 require(folder.resolve().is_relative_to(G),'outside test root')
 hook=(G/'probe.js').read_text()
 hook+=';\n'+(G/'native.js').read_text() if (G/'native.js').is_file() else ''
 if restart:hook=(G/'restart.js').read_text();label+='-restart'
 hook+=";if(issues16.length)throw Error('GP16: '+JSON.stringify(issues16));"
 run.prepare(src,folder/'game/server.jar',hook.encode('ascii'))
 lines=(run.v13/'trade/lab.js').read_text().split('if(mapper.get(')[0]
 lines+="\nassert(mapper.get('gp16')!==null,'GP16 unavailable');status('labcheck');\n"
 (folder/'lab.js').write_text(lines)
 args=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:TieredStopAtLevel=1','-Xmx1500m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(folder/'tmp'),'-Duser.home='+str(folder),'-cp','server.jar;..','RuntimeLab']
 log=G/(label+'.log')
 with log.open('wb') as fp:
  z=sp.run(args,cwd=folder/'game',stdout=fp,stderr=sp.STDOUT,timeout=550,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
 t=log.read_text(errors='replace')
 print('exit',z.returncode,flush=True)
 for l in t.splitlines():
  if any(k in l for k in ['LAB_FAILURE','GP16','Exception','Error:']):print(l[:280])
 require(z.returncode==0 and 'LAB_NATIVE_OK' in t and 'LAB_FINISHED' in t and 'LAB_FAILURE' not in t,'probe failed')
if __name__=='__main__':
 test(Path(sys.argv[1]) if len(sys.argv)>1 else out/'test.jar',G/sys.argv[2] if len(sys.argv)>2 else lab,sys.argv[2] if len(sys.argv)>2 else 'probe')

 if "--restart" in sys.argv:test(Path(sys.argv[1]),G/sys.argv[2],sys.argv[2],True)
