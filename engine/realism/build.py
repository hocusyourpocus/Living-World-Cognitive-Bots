"""Add the Cognitive Bots 1.7 prototype to a Living World server.

Usage: python -B build.py path/to/server.jar path/to/output.jar
Run it on a copy. The source JAR is only read, and the output must not exist.
Hooks stay on their original lines, because the fast-forward reads Autonomy11.js by line number."""
from pathlib import Path
import hashlib,sys,zipfile
D=Path(__file__).resolve().parent
AUTO='local/livingworld/Autonomy11.js'
RESOURCE='local/livingworld/Realism17.js'
# Accepted starting builds. Review the hooks before adding another.
BASES={'81281c4ee3d149d6d5dbb30e9e0594f91c882a556af7aa49668ee1b137e8ef4a':'V12.9',
 '89fcc587b018262595e005bec10303043f86017d51d8dd8bb4d25fbb7158b703':'V12.9 + Grand Exchange fix'}
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,why):
 if not ok:raise SystemExit('Stopped: '+why)
G="if(typeof lw17!=='undefined'){%s}"
def call(code):return G%code
EDITS=[
 # Conversation: polite refusals, everyday topics first, and a fallback when nothing else answers.
 ("if(lw15Muted(row.b)||LWParse.parse(source15,{},{}).intent==='reject')return ''",
  "if(lw15Muted(row.b))return '';if(LWParse.parse(source15,{},{}).intent==='reject')return typeof lw17!=='undefined'?lw17.run('deflect','',row,source15,p):''"),
 ("  cognition13.tick(r,now);mark11(r);\n  var news=groupChat32(row,t,p,r,now);",
  "  cognition13.tick(r,now);mark11(r);if(voice15on&&typeof lw17!=='undefined'){var own17=lw17.run('first',null,row,p,r,t);if(own17!==null){if(own17){social19.meet(r,who,now,'request',place);social11.replies++}return own17}}\n  var news=groupChat32(row,t,p,r,now);"),
 ("if(voice15on)out=lw15Reply(row,t,p,r,w,d,out);",
  "if(voice15on){out=lw15Reply(row,t,p,r,w,d,out);if(typeof lw17!=='undefined')out=lw17.run('finish',out,row,p,r,t,out)}"),
 # Confirmed events and receipts.
 ("planner19.observe(r,kind,value,now,place);if(typeof lw16!=='undefined'){lw16.run('action',null,r,b,kind,value);}",
  "planner19.observe(r,kind,value,now,place);if(typeof lw16!=='undefined'){lw16.run('action',null,r,b,kind,value);}"+call("lw17.run('event',null,r,b,kind,value);")),
 ("lw16.run('organize',null);}","lw16.run('organize',null);}"+call("lw17.run('pulse',null);")),
 # Dream items: save a little, then buy through shop12.
 ("reserve:100,atBank:ready,upgrade:allow,","reserve:typeof lw17!=='undefined'?lw17.run('reserve',100,100,v.r11,v.w.cash):100,atBank:ready,upgrade:allow,"),
 ("if(r.want12&&!v.pending12&&!v.before11)shop12(v);\n","if(r.want12&&!v.pending12&&!v.before11)shop12(v);"+call("lw17.run('shop',null,v);")+"\n"),
 ("options[0][1]+=55;\n","options[0][1]+=55;"+call("options[1][1]=lw17.run('saving',options[1][1],options[1][1],r,cash);")+"\n"),
 ("lw16.run('receipt',null,v,'purchase',id,filled,cost);}","lw16.run('receipt',null,v,'purchase',id,filled,cost);}"+call("lw17.run('receipt',null,v,'purchase',id,filled,cost);")),
 # Habits. The first line is also read by the fast-forward, where lw17 does not exist.
 ("o.gearReady=!!mat[k];o.repeat=","if(typeof lw17!=='undefined')o.utility-=lw17.run('bore',0,v.r11,k);o.gearReady=!!mat[k];o.repeat="),
 ("lw16.run('chosen',null,v,best);}","lw16.run('chosen',null,v,best);}"+call("lw17.run('picked',null,r,best);")),
 ("b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked())return;mark11(r);strategy(b,r,v.w,\"resident\");",
  "b.getWalkingQueue().hasPath()||b.getLocks().isInteractionLocked())return;if(typeof lw17!=='undefined'&&lw17.run('pause',false,v))return;mark11(r);strategy(b,r,v.w,\"resident\");"),
 # Wording between residents and in openers.
 (" if(s.caps<.46)t=t.charAt(0).toLowerCase()+t.slice(1);\n"," if(typeof lw17!=='undefined')t=lw17.run('casual',t,t,s);if(s.caps<.46)t=t.charAt(0).toLowerCase()+t.slice(1);\n"),
 (" if(!sendLine({b:b,name:nick(b)},line))return false;\n if(!r.voice15||"," if(typeof lw17!=='undefined')line=lw17.run('casual',line,line,s);if(!sendLine({b:b,name:nick(b)},line))return false;\n if(!r.voice15||"),
 # A place where this resident died goes to the back of the list.
 ("goals=lw16.run('sortRoute',goals,r,goals);}","goals=lw16.run('sortRoute',goals,r,goals);}"+call("goals=lw17.run('route',goals,r,goals);")),
 # Load the module in the script's own scope.
 ("var jsonOwner11=null,","var lw17=eval(String(new java.lang.String(J('core.game.system.command.sets.LocalEconomy').class.getResourceAsStream('/%s').readAllBytes(),'UTF-8')));var jsonOwner11=null,"%RESOURCE)]
def hook(text):
 lines=text.count('\n')
 for a,b in EDITS:
  require(text.count(a)==1,'expected one place for '+a[:60]+' but found '+str(text.count(a)));text=text.replace(a,b)
 require(text.count('\n')==lines,'line numbers moved')
 return text
def build(src,dest):
 src=Path(src);dest=Path(dest);module=(D/'Realism17.js').read_bytes()
 require(module.isascii(),'module must stay ASCII')
 require(not dest.exists(),'choose a new output file')
 base=sha(src.read_bytes());require(base in BASES,'this server.jar is not an accepted starting build ('+base+'). No files changed')
 with zipfile.ZipFile(src) as j:
  names=j.namelist();require(RESOURCE not in names,'this change is already applied')
  script=hook(j.read(AUTO).decode('utf8')).encode('utf8')
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,script if f.filename==AUTO else j.read(f))
   z.writestr(zipfile.ZipInfo(RESOURCE,date_time=(2026,12,28,0,0,0)),module,compress_type=zipfile.ZIP_DEFLATED)
 with zipfile.ZipFile(src) as a,zipfile.ZipFile(dest) as b:
  require(b.testzip() is None and sorted(b.namelist())==sorted(a.namelist()+[RESOURCE]),'JAR entries differ')
  for n in a.namelist():require(b.read(n)==(script if n==AUTO else a.read(n)),n)
 print('Base  ',BASES[base]);print('Script',sha(script));print('Module',sha(module));print('JAR   ',sha(dest.read_bytes()),dest.name)
if __name__=='__main__':
 if len(sys.argv)!=3:raise SystemExit(__doc__)
 build(*sys.argv[1:])
