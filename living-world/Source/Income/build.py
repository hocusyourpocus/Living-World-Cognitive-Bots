"""Add resident income 1.9 to a Living World server and to the fast-forward script.

Usage: python3 -B build.py server.jar output.jar
       python3 -B build.py --fast-forward Living-World-Fast-Forward.cmd output.cmd output.jar
Works on any later build in which every edited line still occurs exactly once.
The input is only read and the output must not exist. No line in Autonomy11.js
moves, because the fast-forward reads that file by line number. The second form
also sets $expectedJar to the hash of output.jar."""
from pathlib import Path
import hashlib,re,sys,zipfile
D=Path(__file__).resolve().parent
AUTO='local/livingworld/Autonomy11.js';RESOURCE='local/livingworld/Income19.js';NEEDS='local/livingworld/Society18.js'
ON="typeof lw19!=='undefined'"
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,why):
 if not ok:raise SystemExit('Stopped: '+why)
def after(line,code):return (line,line+"if(%s){%s}"%(ON,code))
EDITS=[
 # Loot appears with the resident's own kill.
 after("lw18.run('event',null,r,b,kind,value);}","lw19.run('event',null,r,b,kind);"),
 after("lw18.run('pulse',null);}","lw19.run('pulse',null);"),
 ("if(typeof lw18!=='undefined'&&lw18.run('hold',false,v))return;","if(typeof lw18!=='undefined'&&lw18.run('hold',false,v))return;if("+ON+"&&lw19.run('hold',false,v))return;"),
 # Bank stops and exchange sales.
 (" if(stored){r.bankTrips=(r.bankTrips||0)+1;"," if("+ON+"){stored+=lw19.run('bank',0,v);}if(stored){r.bankTrips=(r.bankTrips||0)+1;"),
 after("lw18.run('shop',null,v);}","lw19.run('shop',null,v);"),
 # Stronger opponents close by.
 (" return best\n}\nfunction hazardKey13("," return "+ON+"?lw19.run('target',best,b,best):best\n}\nfunction hazardKey13("),
 # Load after 1.8, in the same scope.
 ("var jsonOwner11=null,","var lw19=eval(String(new java.lang.String(J('core.game.system.command.sets.LocalEconomy').class.getResourceAsStream('/%s').readAllBytes(),'UTF-8')));var jsonOwner11=null,"%RESOURCE)]
FAST=[
 ("  $reader=[IO.StreamReader]::new($zip.GetEntry('local/livingworld/Autonomy11.js').Open()",
  "  $reader=[IO.StreamReader]::new($zip.GetEntry('local/livingworld/Income19.js').Open(),[Text.Encoding]::UTF8)\n  try{$income=$reader.ReadToEnd()}finally{$reader.Dispose()}\n  $reader=[IO.StreamReader]::new($zip.GetEntry('local/livingworld/Autonomy11.js').Open()"),
 (" return 'var market17='+$market+';'+[Environment]::NewLine+"," return 'var market17='+$market+';'+[Environment]::NewLine+'var income19='+$income+';'+[Environment]::NewLine+"),
 (",ledgerEnd=0;",",ledgerEnd=0,made19=0,gone19=0;"),
 (" var hours=seconds/3600;\n"," var hours=seconds/3600,cash19=w.cash,sold19=0;\n"),
 ("  if(plan.c[0])deal(v,plan.c[0],true,plan.ops*plan.c[3])\n","  if(plan.c[0])sold19=deal(v,plan.c[0],true,plan.ops*plan.c[3])\n"),
 (" if(knobs.demand)r.spent+=market17.shop(S,w);\n",
  " // Loot, gathered goods and spending. New GP comes only from coin drops, alchemy and general stores.\n"
  " var pay19=income19.offline({S:S,v:v,skill:k,xp:n,rate:xpRate/1000,before:cash19,sold:sold19,shopping:!!knobs.demand,fundCap:180000,rand:rand,room:room,deal:deal,stocked:function(id){return !!products[id]&&products[id].target>0}});\n"
  " made19+=pay19.made;gone19+=pay19.gone;\n"),
 ("ledgerStart+budget===ledgerEnd+S.gp+S.buyers","ledgerStart+budget+made19-gone19===ledgerEnd+S.gp+S.buyers")]
def edit(text,edits):
 for a,b in edits:
  require(text.count(a)==1,'expected one place for '+a[:70]+' but found '+str(text.count(a)));text=text.replace(a,b)
 return text
def build(src,dest):
 src=Path(src);dest=Path(dest);module=(D/'Income19.js').read_bytes()
 require(module.isascii() and b'/*FIELD*/[]' not in module,'module must be ASCII and have its drop averages')
 require(not dest.exists(),'choose a new output file')
 with zipfile.ZipFile(src) as j:
  names=j.namelist();require(NEEDS in names,'Cognitive Bots 1.8 must be in this server first');require(RESOURCE not in names,'this change is already applied')
  old=j.read(AUTO).decode('utf8');new=edit(old,EDITS);require(new.count('\n')==old.count('\n'),'line numbers moved');auto=new.encode('utf8')
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,auto if f.filename==AUTO else j.read(f))
   z.writestr(zipfile.ZipInfo(RESOURCE,date_time=(2026,12,28,0,0,0)),module,compress_type=zipfile.ZIP_DEFLATED)
 with zipfile.ZipFile(src) as a,zipfile.ZipFile(dest) as b:
  require(b.testzip() is None and sorted(b.namelist())==sorted(a.namelist()+[RESOURCE]),'JAR entries differ')
  for n in a.namelist():require(b.read(n)==(auto if n==AUTO else a.read(n)),n)
 print('Base  ',sha(src.read_bytes()));print('Script',sha(auto));print('Module',sha(module));print('JAR   ',sha(dest.read_bytes()),dest.name)
def fast(src,dest,jar):
 raw=Path(src).read_bytes().decode('utf8');crlf='\r\n' in raw;t=edit(raw.replace('\r\n','\n'),FAST)
 t,n=re.subn(r"\$expectedJar='[0-9A-F]{64}'","$expectedJar='%s'"%sha(Path(jar).read_bytes()).upper(),t);require(n==1,'expected one server hash')
 dest=Path(dest);require(not dest.exists(),'choose a new output file');dest.write_bytes((t.replace('\n','\r\n') if crlf else t).encode('utf8'));print('Script',sha(dest.read_bytes()),dest.name)
if __name__=='__main__':
 if len(sys.argv)==5 and sys.argv[1]=='--fast-forward':fast(*sys.argv[2:])
 elif len(sys.argv)==3:build(*sys.argv[1:])
 else:raise SystemExit(__doc__)
