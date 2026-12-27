"""Verified 1.6 server money adapter. Requires JDK 11. Build under a private development root."""
from pathlib import Path
import os,sys,re,hashlib,json,zipfile,subprocess as sp,struct,tempfile
G=Path(__file__).resolve().parent
A=G.parent.parent/'i15'
jdk=Path(os.environ.get("LW_JAVA11_BIN","D:/2009Scape-Bridge/Toolchain/jdk11/bin"))
out=G/'out'
ctl='core/game/system/command/sets/LocalEconomy.class'
auto='local/livingworld/Autonomy11.js'
hooks=['core/game/container/Container','core/game/node/entity/player/link/request/trade/TradeModule','core/game/ge/GrandExchange$Companion','content/global/handlers/iface/ge/StockMarket','content/global/handlers/iface/ge/StockMarket$Companion']
money='core/game/system/MoneyPouch.class'
exports=['--add-exports','java.base/jdk.internal.org.objectweb.asm=ALL-UNNAMED','--add-exports','java.base/jdk.internal.org.objectweb.asm.tree=ALL-UNNAMED']
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,what):
 if not ok:raise ValueError(what)
def parts(raw):
 # Work with the final register() script constants. V4-R2 retains a dormant
 # copy of old constants and its own second script. Only the latter runs.
 def u2(p):return int.from_bytes(raw[p:p+2],'big')
 i=10;cur=1;data={};active=[]
 while cur<u2(8):
  tag=raw[i];i+=1
  if tag==1:
   length=u2(i)
   data[cur]=(i,raw[i+2:i+2+length]);i+=2+length
  else:i+={3:4,4:4,5:8,6:8,7:2,8:2,9:4,10:4,11:4,12:4,15:3,16:2,18:4}[tag]
  if tag==1 and data[cur][1].startswith(b"(function(){\n'use strict'\nvar J=Java.type, GW="):
   active=[];start=cur
  if tag==1 and 'start' in locals() and (cur==start or len(data[cur][1])>450 or data[cur][1].endswith(b'Boot(1))\n})()\n\n')):
   active.append(data[cur])
  cur+=2 if tag in (5,6) else 1
 require(active and active[-1][1].endswith(b'Boot(1))\n})()\n\n'),'Controller end')
 return active
def controller(raw):return b''.join(v for _,v in parts(raw))
def replace_script(raw,script):
 chunks=parts(raw);i=0;out=bytearray();last=0
 for j,(at,b) in enumerate(chunks):
  piece=script[i:i+len(b)] if j<len(chunks)-1 else script[i:]
  require(0<len(piece)<=65535,'Unexpected JS literal size')
  out.extend(raw[last:at]);out.extend(struct.pack('>H',len(piece)));out.extend(piece)
  last=at+2+len(b);i+=len(piece)
 out.extend(raw[last:]);require(controller(bytes(out))==script,'Controller rebuild');return bytes(out)
def apply(source,edits):
 for a,b in edits:
  require(source.count(a)==1,'expected one %r, got %d'%(a,source.count(a)));source=source.replace(a,b)
 return source
def host(raw):
 s=controller(raw).decode('utf8')
 start=s.index(' // All validation takes place before either side is modified. Revert a partial container write.')
 end=s.index(' function show(p){',start)
 s=s[:start]+(G/'purse.js').read_text(encoding='utf8')+'\n'+s[end:]
 s=apply(s,[
 ("var key='money-pouch27',cap=2147483647,Trade=", "var key='money-pouch27',cap=100000000000000,Trade="),
 (" purse27.handler=new Bridge()", (G/'commands.js').read_text(encoding='utf8')),
 ("function clearOffer(o,quoted){",(G/'finance.js').read_text(encoding='utf8')+"\nfunction clearOffer(o,quoted){"),
 ("if(ask>v.p)return\n unit=ask","if(ask>v.p)return\n unit=ask\n if(!o.isBot())left=min(left,floor(purse27.saleRoom(o)/unit))"),
 (" GE.exchange(o,other)\n check("," GE.exchange(o,other)\n if(o.getCompletedAmount()===before)return\n check("),
 ("cash:Number(r.w.cash||0),receive:buy?", "cash:Math.min(2147483647,Number(r.w.cash||0)),receive:buy?"),
 ("if(!validNum(cash))return","if(!gp16Valid(cash))return"),
 ("||!validNum(cash))return null","||!gp16Valid(cash))return null"),
 ("!validNum(cash+(buy?sum:-sum))||","!gp16Valid(cash+(buy?sum:-sum))||buy&&!gp16Room(w,sum,b)||"),
 ("w.cash=cash+(buy?sum:-sum);h.o", "w.cash=gp16Move(cash,buy?sum:-sum);h.o"),
 (" w.funds.sell+=q*v.p;w.cash+=q*v.p;"," if(!gp16Room(w,q*v.p))continue\n w.funds.sell+=q*v.p;w.cash+=q*v.p;"),
 (" var pay=amount*v.p;w.bank-=amount;"," var pay=amount*v.p;if(!gp16Room(w,pay))return;w.bank-=amount;"),
 (" coin=q*p.p;w.cash+=coin;", " coin=q*p.p;if(!gp16Room(w,coin))return;w.cash+=coin;"),
 ("if(stock(id)<spec[id][1]&&S.gp>fee+100000){","if(stock(id)<spec[id][1]&&S.gp>fee+100000&&gp16Room(w,fee)){"),
 ("if(S.gp>100000+n*fee){","if(S.gp>100000+n*fee&&gp16Room(w,n*fee)){"),
 ("if(use5(b,6970)){record5(v,6);v.w.cash+=1000}", "if(gp16Room(v.w,1000,v.b)&&use5(b,6970)){record5(v,6);v.w.cash+=1000}"),
 ("p.cash=(p.cash||0)+pay;", "if(!gp16Room(p,pay)){p.commissionDue16=gp16Move(p.commissionDue16||0,pay);pay=0}else if(p.commissionDue16&&gp16Room(p,p.commissionDue16+pay)&&S.gp>=p.commissionDue16+pay){pay=gp16Move(pay,p.commissionDue16);delete p.commissionDue16}p.cash=gp16Move(p.cash||0,pay);"),
 (" h.bank+=deposit;w.cash-=deposit", " h.bank=gp16Move(h.bank,deposit);w.cash-=deposit"),
 ])
 def move(m):return m[1]+'=gp16Move('+m[1]+','+('' if m[2]=='+' else '-')+'('+m[3]+'))'
 s=re.sub(r'\b((?:v\.)?w\.cash|p\.cash)([+-])=([^;}\\\r\n]+)',move,s)
 require(s.count('var GP16=')==1,'GP helpers')
 return replace_script(raw,s.encode('utf8'))
def bots(raw):
 s=raw.decode('utf8')
 s=apply(s,[
 ('if(w&&w.cash!==undefined)r.cash=Number(w.cash);',"""if(w&&w.cash!==undefined){
  if(typeof GP16!=='undefined'&&b&&b.isArtificial&&b.isArtificial()){
   GP16.linkBot(b,w);
   if(w['due16-Quest']||w['due16-Activity']||w['due16-Reward']||w['due16-Random-event']||w['due16-Barrows'])GP16.claimDue(b)
  }
  r.cash=Number(w.cash)
 }"""),
 ('tradeUnits21(cash)!==cash||typeof gp',"(typeof cash!=='number'||cash<0||cash>100000000000000||cash!==Math.floor(cash))||typeof gp"),
 ('gp-n*price<150000||cash+n*price>2147483647','gp-n*price<150000||cash+n*price>100000000000000||typeof gp16Room===\'function\'&&!gp16Room(w,n*price,v.b)'),
 ('need:before+n,bag:before,bank:0,cash:cash,','need:before+n,bag:before,bank:0,cash:Math.min(2147483647,cash),'),
 ('bag:0,bank:0,cash:Math.floor(v.w.cash),','bag:0,bank:0,cash:Math.min(2147483647,Math.floor(v.w.cash)),'),
 ('w.cash=cash-sign*cost;S.gp=gp+sign*cost;',"""w.cash=typeof gp16Move==='function'?gp16Move(cash,-sign*cost):cash-sign*cost;S.gp=gp+sign*cost;"""),
 ('plan=tradeUnits21(Number(r.cash));','plan=tradeUnits21(Math.min(2147483647,Number(r.cash)));'),
 ('plan=Math.min(plan,tradeUnits21(Number(worker.cash)));','plan=Math.min(plan,tradeUnits21(Math.min(2147483647,Number(worker.cash))));'),
 ('if(!bag.add(new Item(995,shortage),false))return false;converted=shortage;v.w.cash-=shortage','v.w.cash-=shortage;if(!bag.add(new Item(995,shortage),false)){v.w.cash+=shortage;return false}converted=shortage'),
 ('if(!bag.add(new Item(995,fund),false))return false;v.w.cash-=fund','v.w.cash-=fund;if(!bag.add(new Item(995,fund),false)){v.w.cash+=fund;return false}'),
 ('||!bag.add(new Item(995,withdraw),false)||bag.getAmount(995)!==existing+withdraw)return false;v.w.cash-=withdraw;mark11',')return false;v.w.cash-=withdraw;if(!bag.add(new Item(995,withdraw),false)){v.w.cash+=withdraw;return false}if(bag.getAmount(995)!==existing+withdraw)throw Error("Resident cash mismatch");mark11'),
 ])
 s=s.replace('if(!bag.add(new Item(995,convert),false))return false;v.w.cash-=convert','v.w.cash-=convert;if(!bag.add(new Item(995,convert),false)){v.w.cash+=convert;return false}')
 def move(m):
  var=m[1];amount=m[3];delta=('-' if m[2]=='-' else '')+'('+amount+')'
  return var+"=typeof gp16Move==='function'?gp16Move("+var+","+delta+"):"+var+"+("+delta+")"
 s=re.sub(r'\b((?:v\.)?w\.cash)([+-])=([^;}\\\r\n]+)',move,s)
 return s.encode('utf8')
def compile(base=None):
 if not base:base=A/'candidate.jar'
 dest=out/'classes';dest.mkdir(parents=True,exist_ok=True)
 sp.run([jdk/'javac','-proc:none','-encoding','UTF-8',*exports,'-d',dest,'-cp',base,G/'MoneyPouch.java',G/'Inject.java'],check=True)
 with zipfile.ZipFile(base) as j:
  hashes={}
  for k in hooks:
   p=dest/(k+'.class');p.parent.mkdir(parents=True,exist_ok=True)
   data=j.read(k+'.class');p.write_bytes(data);hashes[k+'.class']=sha(data)
  for k in [money]:hashes[k]=sha(j.read(k))
 (out/'original.json').write_text(json.dumps(hashes))
 sp.run([jdk/'java',*exports,'-cp',dest,'Inject',dest,*hooks],check=True)
def patch(src,dest):
 src=Path(src);dest=Path(dest)
 require(src.resolve()!=dest.resolve(),'Provide separate files')
 hashes=json.loads((out/'original.json').read_text())
 with zipfile.ZipFile(src) as j:
  for k,h in hashes.items():require(sha(j.read(k))==h,'Native handler differs: '+k)
  changed={p.relative_to(out/'classes').as_posix():p.read_bytes() for folder in ('core','content') for p in (out/'classes'/folder).rglob('*.class')}
  changed[ctl]=host(j.read(ctl));changed[auto]=bots(j.read(auto))
  with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,changed[f.filename] if f.filename in changed else j.read(f))
   for key in sorted(set(changed)-set(j.namelist())):z.writestr(zipfile.ZipInfo(key,date_time=(2026,12,26,0,0,0)),changed[key],compress_type=zipfile.ZIP_DEFLATED)
 with zipfile.ZipFile(dest) as z:
  for n,t in changed.items():require(z.read(n)==t,n)
  for n,h in hashes.items():require(n in changed and sha(z.read(n))!=h,'Missing guard '+n)
 return changed
if __name__=='__main__':
 if sys.argv[1]=='compile':compile(Path(sys.argv[2]) if len(sys.argv)>2 else None)
 if sys.argv[1]=='patch':patch(*sys.argv[2:])
 if sys.argv[1]=='self':
  compile()
  edits=patch(A/'candidate.jar',out/'test.jar')
  for n,k in [(auto,'Autonomy11.js'),(ctl,'controller.js')]:
   p=out/k;p.write_bytes(edits[n] if n==auto else controller(edits[n]))
   if n==auto:sp.run(['node','--check',p],check=True)
  print('Patched',sorted(edits))
