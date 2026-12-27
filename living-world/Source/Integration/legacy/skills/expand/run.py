from pathlib import Path
import shutil,subprocess,sys,os
p=Path(__file__).resolve().parent
fixture=p/'fixture'
assert fixture.resolve().parent==p and p.name=='expand' and p.parent.name=='i14'
dbpath=fixture/'game'/'data'/'eco'/'grandexchange.db'
assert not dbpath.is_symlink() and (fixture/'isolated.txt').exists()
if dbpath.exists(): dbpath.unlink()

game=fixture/'game'
w=Path(os.environ['LW_SYNTHETIC_GAME'])
import hashlib,zipfile
jar=p.parent/'candidate.jar'
with zipfile.ZipFile(jar) as src:
    js=src.read('local/livingworld/Autonomy11.js')
    assert js==(p.parent/'Autonomy11.js').read_bytes()
    (p/'build.sha').write_text(hashlib.sha256(js).hexdigest()+' '+hashlib.sha256(jar.read_bytes()).hexdigest())

bridge=Path(__import__('os').environ['LW_TEST_BRIDGE'])
jdk=bridge/'Toolchain/jdk11/bin'
h=bridge/'TestHarness'
fixture.mkdir(exist_ok=True)
(fixture/'isolated.txt').write_text('Local synthetic player fixture')
for name in ('botdata','eco','players','playerstats','logs','serverstore'):
 (game/'data'/name).mkdir(exist_ok=True,parents=True)
for name in ('cache','configs'):
 if not (game/'data'/name).exists():shutil.copytree(w/'data'/name,game/'data'/name)
shutil.copyfile(w/'data/ObjectParser.xml',game/'data/ObjectParser.xml')
(game/'worldprops').mkdir(exist_ok=True)
s=(w/'worldprops/default.conf').read_text()
assert 'data_path = "data"' in s and ':\\' not in s and 'use_auth = false' in s
(game/'worldprops/default.conf').write_text(s.replace('max_adv_bots = 500','max_adv_bots = 32'))
(game/'data/botdata/botnames.txt').write_text(''.join('lab bot %04d\n'%n for n in range(1,9001)))
shutil.copyfile(h/'ge_bot_appearances_and_equipment.json',game/'data/botdata/ge_bot_appearances_and_equipment.json')
shutil.copyfile(h/'simtest.js',fixture/'simtest.js')
shutil.copyfile(h/'econ/hero.js',fixture/'hero.js')
if True:
 import zipfile
 with zipfile.ZipFile(jar) as src,zipfile.ZipFile(game/'server.jar','w') as z:
  for f in src.infolist():
   b=src.read(f)
   if f.filename=='local/livingworld/Autonomy11.js':
    m=b"registerExtra('botcognition',"
    assert b.count(m)==1
    hook=(p/'labhook.js').read_bytes()


    b=b.replace(m,b"registerExtra('labcheck','::labcheck','test',function(testPlayer){ try { (function(){\n"+hook+b"\n})(); print('LAB_NATIVE_OK'); } catch(problem){ print('LAB_FAILURE',String(problem),problem.stack);if(problem.printStackTrace)problem.printStackTrace() }});\n"+m)
   z.writestr(f,b)
else:shutil.copyfile(jar,game/'server.jar')
shutil.copyfile(p/'lab.js',fixture/'lab.js')
shutil.copyfile(w/'data/botdata/bot_dialogue.json',game/'data/botdata/bot_dialogue.json')
conf=game/'worldprops/default.conf'
conf.write_text(conf.read_text().replace('enable_bots = true','enable_bots = false').replace('max_adv_bots = 32','max_adv_bots = 0'))
temp=fixture/'tmp';temp.mkdir(exist_ok=True)
subprocess.run([jdk/'javac.exe','-J-XX:ActiveProcessorCount=1','-proc:none','-cp',jar,'-d',fixture,p/'RuntimeLab.java',p/'Earn.java',p/'Grow.java'],check=True)
args=[jdk/'java.exe','-XX:ActiveProcessorCount=1','-XX:+UseSerialGC','-Xms512m','-Xmx2100m','-XX:CICompilerCount=2','-XX:Tier4InvocationThreshold=1500','-XX:Tier4MinInvocationThreshold=400','-Xss6m','-Djava.awt.headless=true','-Djava.io.tmpdir='+str(temp),'-Duser.home='+str(fixture),'-cp','server.jar;..','RuntimeLab']
with (p/'runtime.log').open('wb') as f:
 ret=subprocess.run(args,cwd=game,stdout=f,stderr=subprocess.STDOUT,timeout=7200,creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS)
print('Nashorn/server exit',ret.returncode)
print((p/'runtime.log').read_text(errors='replace')[-1150:].encode('ascii','replace').decode())
result=(p/'runtime.log').read_text(errors='replace')
sys.exit(ret.returncode or int('LAB_FAILURE' in result or 'LAB_FINISHED' not in result or 'LAB_NATIVE_OK' not in result))
