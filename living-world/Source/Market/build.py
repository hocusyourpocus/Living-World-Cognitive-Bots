"""Apply the shared Grand Exchange market to the exact Living World V12.9 server.

Usage: python -B build.py path/to/server.jar path/to/output.jar
Run it on a copy. The source JAR is only read, and the output must not exist."""
from pathlib import Path
import hashlib,struct,sys,zipfile
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D.parent/'Integration'/'gp'))
from build import controller,parts,apply,require,ctl,auto
BASE='81281c4ee3d149d6d5dbb30e9e0594f91c882a556af7aa49668ee1b137e8ef4a'
RESOURCE='local/livingworld/Market17.js'
STATS='core/game/ge/GrandExchange$Companion.class'
def sha(b):return hashlib.sha256(b).hexdigest()
def cut(s,start,end,new):
 require(s.count(start)==1 and s.count(end)==1,'Catalogue boundary');a=s.index(start);b=s.index(end,a)
 return s[:a]+new+s[b:]
def replace_script(raw,script):
 """The controller is shorter now, so spread it evenly over its existing string constants."""
 require(script.isascii(),'Controller must stay ASCII')
 chunks=parts(raw);k=len(chunks);out=bytearray();last=0
 for i,(at,b) in enumerate(chunks):
  piece=script[len(script)*i//k:len(script)*(i+1)//k];require(0<len(piece)<=65535,'Controller constant size')
  out+=raw[last:at]+struct.pack('>H',len(piece))+piece;last=at+2+len(b)
 out+=raw[last:];require(controller(bytes(out))==script,'Controller rebuild');return bytes(out)
def host(raw):
 """Replace the private catalogue and pricing copy with the shared module."""
 s=controller(raw).decode('utf8')
 load="new java.lang.String(J('core.game.system.command.sets.LocalEconomy').class.getResourceAsStream('/%s').readAllBytes(),'UTF-8')"%RESOURCE
 s=cut(s,'// [anchor GP, target units,','var paths=[[[',"// Products, recipes, stock targets and demand live in Market17.js, which the fast-forward also reads.\nvar market17=eval(String(%s)),spec=market17.spec,jobs=market17.jobs\n"%load)
 s=cut(s,'var extraJobs=[','var itemName=function','')
 s=cut(s,"jobs.push(['Poultry keeper'",'function isMerchant(i)','')
 s=cut(s,'var basics26=Object.create(null)','/* Original opt-in world policies.','var basics26=market17.basics\n\n')
 s=cut(s,'function revalue(){','function demand(){','''function context17(){
 return {S:S,stock:stock,put:put,price:price,room:gp16Room,commission:commission,pressure:recentPressure,evidence:priceEvidence13,customers:finiteEnabled13()}
}
function revalue(){market17.reprice(context17())}
''')
 return replace_script(raw,apply(s,[
  ("function factor(id){return id===556?4:id===2?4:(id===41||id===52?15:1)}","function factor(id){return market17.factor(id)}"),
  (" if(S.seconds%60===0)demand()\n"," // The 40 workers trade off-screen. After a gap in the clock, only one round runs.\n market17.advance(context17(),1)\n if(S.seconds%60===0)demand()\n"),
 ]).encode('utf8'))
def bots(raw):
 """Residents may list the cooked fish they already make. Line numbers must not move."""
 s=apply(raw.decode('utf8'),[("Object.keys(output12).forEach(function(k){sellable11[k]=1});starter12[1277]=1;",
  "Object.keys(output12).forEach(function(k){sellable11[k]=1});LW14Outing.recipes.forEach(function(f){if(spec[f[1]])sellable11[f[1]]=1});starter12[1277]=1;")])
 require(s.count('\n')==raw.decode('utf8').count('\n'),'Resident module line numbers')
 return s.encode('utf8')
def label(raw):
 """Basic supplies have a daily allowance, so show current stock instead of "Unlimited"."""
 for a,b in ((b'Bot Stock: .*',rb'Bot Stock: (<col=FFFFFF>\d+).*'),(b'Supply: <col=FFFFFF>Unlimited</col>   Price: <col=FFFFFF>',b'Bot Stock: $1</col> + daily supply   Price: <col=FFFFFF>')):
  old=b'\x01'+struct.pack('>H',len(a))+a;require(raw.count(old)==1,'Exchange label');raw=raw.replace(old,b'\x01'+struct.pack('>H',len(b))+b)
 return raw
def build(src,dest):
 src=Path(src);dest=Path(dest)
 require(not dest.exists(),'Choose a new output file')
 require(sha(src.read_bytes())==BASE,'Requires the exact V12.9 server.jar. No files changed.')
 with zipfile.ZipFile(src) as j:
  require(RESOURCE not in j.namelist(),'Already patched')
  changed={ctl:host(j.read(ctl)),auto:bots(j.read(auto)),STATS:label(j.read(STATS)),RESOURCE:(D/'Market17.js').read_bytes()}
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,changed.get(f.filename) or j.read(f))
   z.writestr(zipfile.ZipInfo(RESOURCE,date_time=(2026,12,27,0,0,0)),changed[RESOURCE],compress_type=zipfile.ZIP_DEFLATED)
 with zipfile.ZipFile(src) as a,zipfile.ZipFile(dest) as b:
  require(b.testzip() is None and set(b.namelist())==set(a.namelist())|{RESOURCE},'JAR entries')
  for n in a.namelist():require(b.read(n)==changed.get(n,a.read(n)),n)
 for n in changed:print(sha(changed[n]),n)
 print(sha(dest.read_bytes()),dest.name)
if __name__=='__main__':
 if len(sys.argv)!=3:raise SystemExit(__doc__)
 build(*sys.argv[1:])
