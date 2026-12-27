from baseline import *
import subprocess as sp, time, statistics,re
sys.path.insert(0,str(V/'native'))
import run
def lab(tag,mode,extended):
 src=((D/tag.split("-")[0] if tag.startswith('dev') else D) if mode=='C' else D/mode)/'candidate.jar'
 folder=D/'native'/tag/mode;f=folder/'fixture';run.setup(f)
 if extended:
  cfg=f/'game/worldprops/default.conf'
  old=cfg.read_text();assert 'enable_castle_wars = false' in old
  cfg.write_text(old.replace('enable_castle_wars = false','enable_castle_wars = true'))
 lab=V/'native';text=(lab/'dialogue.js').read_text()
 js="var mode15='on',mode16='"+mode+"';\n"+text.replace("print('DIALOGUE_OK')",(D/'native16.js').read_text()+'\n'+(lab/'gates.js').read_text()+"\nprint('DIALOGUE_OK')")
 if "fast" in sys.argv:js=js.replace("j<500;j++","j<0;j++").replace("k<58;k++","k<0;k++")
 if extended:js+='\n'+(D/'catherby.js').read_text()
 js=js.replace("var start=countWorld();","var bean16=J('java.lang.management.ManagementFactory').getOperatingSystemMXBean(),startCPU16=Number(bean16.getProcessCpuTime()),heap16=J('java.lang.Runtime').getRuntime(),maxHeap16=0;var start=countWorld();")
 js=js.replace("var elapsed=(Number(clock.nanoTime())","maxHeap16=Math.max(maxHeap16,(heap16.totalMemory()-heap16.freeMemory())/1048576);var elapsed=(Number(clock.nanoTime())")
 js=js.replace("warmup:10,ms:samples","warmup:10,cpuMs:(Number(bean16.getProcessCpuTime())-startCPU16)/1e6,peakMiB:maxHeap16,ms:samples")
 js=js.replace("var initial=countWorld(),","var initial=countWorld(),")
 js=js.replace("if(k>=10){samples.push","if(k>=10){samples.push")
 js=js.replace("print('TICK_TIMINGS'", "print('METRICS',JSON.stringify(typeof lw16==='undefined'?{}:lw16.stats));print('TICK_TIMINGS'")
 if 'intro' in sys.argv:
  js=js.replace('j<500;j++','j<50;j++').replace('k<58;k++','k<210;k++')
 if 'refill' in sys.argv:
  assert 'intro' in sys.argv
  marker='var it=Repo.getPlayers().iterator(),n=0;'
  assert js.count(marker)==1
  js=js.replace(marker,'''var deficit=50-countWorld();
  if(deficit<0||deficit>4)throw Error('unexpected seat count '+deficit);
  for(var rr16=0;rr16<deficit;rr16++){
   var fresh16=actor('Trial '+(3000+4*k+rr16),0,5,1);
   fresh16.b.setLocation(new L(3180+Math.floor((k%50)/23),3410+(k%23),0))
  }
  '''+marker)
 if 'fixed500' in sys.argv:
  assert 'refill' in sys.argv
  js=js.replace('j<50;j++','j<500;j++').replace('var deficit=50-countWorld();','var deficit=500-countWorld();')
 if 'tiers' in sys.argv:
  i=js.index('(function(){\n var bean16=')
  j=js.index('})();',i)+5
  # Staged admissions, no cleanup between these steps. Separate from the matched 500 run.
  js=js[:i]+''.join(js[i:j].replace('j<500;j++','j<'+str(n)+';j++').replace('1000+j',str(n*10)+'+j').replace('k<58;k++','k<90;k++') for n in [64,125,250])+js[j:]
 if 'histogram' in sys.argv:
  sp.run([run.jdk/'javac.exe','-J-XX:ActiveProcessorCount=1','-proc:none','-d',str(f),str(D/'WarmStats.java')],check=True,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS)
  js=js.replace('var initial=countWorld(),',"var sample16=J('WarmStats');sample16.begin();var initial=countWorld(),").replace('var at=Number(clock.nanoTime());','sample16.mark(k);var at=Number(clock.nanoTime());').replace("print('TICK_TIMINGS',","sample16.end();print('TICK_TIMINGS',")
 run.prepare(src,f/'game/server.jar',js.encode('ascii'))
 (f/'lab.js').write_text((W/'v13/nativeC/lab.js').read_text().split('else {')[0])
 log=folder/'native.log'
 cmd=[run.jdk/'java.exe','-XX:ActiveProcessorCount=2','-XX:TieredStopAtLevel=1','-Xmx2800m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
 start=time.monotonic()
 with log.open('wb') as out:ec=sp.run(cmd,cwd=f/'game',stdout=out,stderr=sp.STDOUT,timeout=1200,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS).returncode
 txt=log.read_text(encoding='utf8',errors='replace')
 def records(key):return [json.loads(s[len(key)+1:]) for s in txt.splitlines() if s.startswith(key+' ')]
 checks=[s[9:] for s in txt.splitlines() if s.startswith('LAB pass ')]
 ok=ec==0 and 'LAB_NATIVE_OK' in txt and 'TypeError' not in txt and 'ReferenceError' not in txt and 'DIAG_MISS' not in txt and 'LAB_FAILURE' not in txt and 'Exception' not in txt and 'LAB_FINISHED' in txt and 'DIALOGUE_OK' in txt and ('CATHERBY_OK' in txt or not extended)
 row=dict(mode=mode,ok=ok,elapsed=round(time.monotonic()-start,2),jar=digest(src),script=sha(zipfile.ZipFile(src).read(J)),checks=checks,dialogue=records('DIALOGUE'),scenes=records('CATHERBY'),updates=records('TICK_TIMINGS'),metrics=records('METRICS'),plans=records('PLAN16'))
 write(folder/'log.json',row)
 print(mode,len(checks),len(row['dialogue']),ok,row['metrics'],row['elapsed'],flush=True)
 if not ok:print(txt[-1650:].encode('ascii','replace').decode());raise RuntimeError('verification failed')
if __name__=='__main__':
 for k in sys.argv[2]:lab(sys.argv[1],k,'extra' in sys.argv)
