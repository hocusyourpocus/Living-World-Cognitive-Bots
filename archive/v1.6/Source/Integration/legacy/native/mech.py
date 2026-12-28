from run import *
import re
label=sys.argv[1]
require(label.isalnum(),'label')
folder=root/(label+'-mechanics')
f=folder/'fixture'
setup(f)
src=candidate
expected=sys.argv[2].lower()
require(len(expected)>=8 and digest(src.read_bytes()).startswith(expected),'mismatch')
expected=digest(src.read_bytes())
shutil.copyfile(src,folder/'source.jar')
src=folder/'source.jar'
h='var attempt=1;\n'+(root/'smoke.js').read_text().replace("print('MECH_DONE '", (root/'autoload.js').read_text()+"\nprint('MECH_DONE '")
prepare(src,f/'game/server.jar',h.encode('ascii'))
a=(v13/'nativeC/lab.js').read_text()
(f/'lab.js').write_text(a[:a.index('else {')])
cmd=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:TieredStopAtLevel=1','-Xmx2600m','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(f/'tmp'),'-Duser.home='+str(f),'-cp','server.jar;..','RuntimeLab']
t=time.monotonic()
log=folder/'exercise.log'
with log.open('wb') as out:
 ec=sp.run(cmd,cwd=f/'game',stdout=out,stderr=sp.STDOUT,timeout=1800,creationflags=sp.BELOW_NORMAL_PRIORITY_CLASS).returncode
s=log.read_text(errors='replace')
print(s[-2430:].encode('ascii','replace').decode(),flush=True)
require(ec==0 and all(k in s for k in ['LAB_NATIVE_OK','LAB_FINISHED','MECH_DONE']) and 'LAB_FAILURE' not in s and 'Exception' not in s,'mechanical smoke failed')
record=json.loads(re.findall('MECH_DONE (.+)',s)[-1])
record['elapsed']=round(time.monotonic()-t,2)
record['jar']=expected
record['script']=digest(zipfile.ZipFile(src).read(script))
(folder/'evidence.json').write_text(json.dumps(record,indent=1))