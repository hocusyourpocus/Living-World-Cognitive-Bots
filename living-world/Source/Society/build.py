"""Add the Cognitive Bots 1.8 prototype to a Living World server that already has 1.7.

Usage: python -B build.py path/to/server.jar path/to/output.jar
Works on any later build in which every line below still occurs exactly once.
Run it on a copy. The source JAR is only read, and the output must not exist.
Hooks stay on their original lines, because the fast-forward reads Autonomy11.js by line number."""
from pathlib import Path
import hashlib,sys,zipfile
D=Path(__file__).resolve().parent
AUTO='local/livingworld/Autonomy11.js'
RESOURCE='local/livingworld/Society18.js'
NEEDS='local/livingworld/Realism17.js'
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,why):
 if not ok:raise SystemExit('Stopped: '+why)
ON="typeof lw18!=='undefined'"
def call(code):return "if(%s){%s}"%(ON,code)
def after(line,code):return (line,line+call(code))
EDITS=[
 # Conversation. This module answers first, then 1.7, then everything older.
 ("return typeof lw17!=='undefined'?lw17.run('deflect','',row,source15,p):''",
  "{var own18="+ON+"?lw18.run('reject',null,row,source15,p):null;if(own18!==null)return own18;return typeof lw17!=='undefined'?lw17.run('deflect','',row,source15,p):''}"),
 ("var own17=lw17.run('first',null,row,p,r,t);",
  "var own17="+ON+"?lw18.run('first',null,row,p,r,t):null;if(own17===null){own17=lw17.run('first',null,row,p,r,t);if(own17&&"+ON+")own17=lw18.run('finish',own17,row,p,r,t,own17)}"),
 ("out=lw17.run('finish',out,row,p,r,t,out)}","out=lw17.run('finish',out,row,p,r,t,out);if(out&&"+ON+")out=lw18.run('finish',out,row,p,r,t,out)}"),
 (" suggestTeam22(a,b,r,x,lines);suggest32(a,b,r,x,lines);\n"," suggestTeam22(a,b,r,x,lines);suggest32(a,b,r,x,lines);if("+ON+"&&lw18.run('pair',false,a,b,r,x,lines,visible))return;\n"),
 after(" pass32(y.r,y.x);pass32(y.x,y.r);","lw18.run('told',null,y.a,y.b,y.r,y.x,y.visible,ticket);"),
 (" if(!free20(b)||b.getSkills().getLifepoints()<=0)return false;\n return typeof tradeModule14"," if(!free20(b)||b.getSkills().getLifepoints()<=0||"+ON+"&&lw18.run('busy',false,b))return false;\n return typeof tradeModule14"),
 # Who they walk over to.
 after("weight+=lw16.run('bias',0,r,x.name);}","weight=lw18.run('bias',weight,weight,r,x.name);"),
 # Confirmed events and receipts.
 after("lw17.run('event',null,r,b,kind,value);}","lw18.run('event',null,r,b,kind,value);"),
 after("lw17.run('receipt',null,v,'purchase',id,filled,cost);}","lw18.run('receipt',null,v,'purchase',id,filled,cost);"),
 after("lw17.run('pulse',null);}","lw18.run('pulse',null);"),
 # Money.
 ("lw17.run('reserve',100,100,v.r11,v.w.cash):100,","("+ON+"?lw18.run('reserve',100,lw17.run('reserve',100,100,v.r11,v.w.cash),v.r11,v.w.cash):lw17.run('reserve',100,100,v.r11,v.w.cash)):100,"),
 after("options[1][1]=lw17.run('saving',options[1][1],options[1][1],r,cash);}","options[1][1]=lw18.run('saving',options[1][1],options[1][1],r);"),
 after("lw17.run('shop',null,v);}","lw18.run('shop',null,v);"),
 # Decisions. The first line is also read by the fast-forward, where lw18 does not exist.
 ("o.utility-=lw17.run('bore',0,v.r11,k);","o.utility-=lw17.run('bore',0,v.r11,k);if("+ON+")o.utility+=lw18.run('pull',0,v.r11,k);"),
 after("lw17.run('picked',null,r,best);}","lw18.run('plans',null,v,best);"),
 after("goals=lw17.run('route',goals,r,goals);}","goals=lw18.run('route',goals,r,goals);"),
 ("if(typeof lw17!=='undefined'&&lw17.run('pause',false,v))return;","if("+ON+"&&lw18.run('hold',false,v))return;if(typeof lw17!=='undefined'&&lw17.run('pause',false,v))return;"),
 ("function eligible13(w){if(!lifeEnabled13())return true;","function eligible13(w){if(!lifeEnabled13())return true;if("+ON+"&&lw18.run('gone',false,w))return false;"),
 # Team training, said the way a player would say it.
 ("skillKeys12[s]+' team! '+goal+' XP together in 15 min. We both need to earn XP.'","'sure, '+String(skillKeys12[s]).toLowerCase()+' it is. lets get '+goal+' xp between us'"),
 ("skillKeys12[q.s]+' team: '+total+'/'+q.goal+' XP. '","total+'/'+q.goal+' '+String(skillKeys12[q.s]).toLowerCase()+' xp so far. '"),
 ("return line+'We both need to earn XP.'","return line+'we both need to get going lol'"),
 ("return line+'Your turn to earn some XP.'","return line+'your turn'"),
 ("return line+'I still need to earn my share.'","return line+'i still need to do my bit'"),
 ("return line+'We both contributed!'","return line+'nice teamwork'"),
 ("return 'We do not have an active team.'","return 'were not on a team lol'"),
 ("return 'All right. We can train separately again.'","return 'ok, was fun'"),
 ("return 'One of us already has a training partner.'","return 'already training with someone'"),
 ("return 'Let us finish racing first.'","return 'lets finish the race first'"),
 ("return 'Give me a little break before another team goal.'","return 'need a bit of a break first'"),
 ("return 'We have not finished a team goal together yet.'","return 'we havent finished one yet'"),
 ("return 'We finished our '+a.goal+' XP '+skillKeys12[a.s]+' goal. You earned '+a.other+', I earned '+a.mine+'.'","return 'we got '+a.goal+' '+String(skillKeys12[a.s]).toLowerCase()+' xp. you did '+a.other+', i did '+a.mine"),
 ("lines[0]='Team up for '+goal+' '+skillKeys12[t.study]+' XP together?'","lines[0]='wanna train '+String(skillKeys12[t.study]).toLowerCase()+' together?'"),
 ("lines[1]='Yes! We both earn XP. Let us do it in 15 minutes.'","lines[1]='yeah sure, lets do it'"),
 # Load the module in the script's own scope, after 1.7.
 ("var jsonOwner11=null,","var lw18=eval(String(new java.lang.String(J('core.game.system.command.sets.LocalEconomy').class.getResourceAsStream('/%s').readAllBytes(),'UTF-8')));var jsonOwner11=null,"%RESOURCE)]
API=("topics:topics,like:like,","topics:topics,like:like,mix:mix,taste:taste,dress:dress,talk:talk,speak:speak,")
def edit(text,edits):
 lines=text.count('\n')
 for a,b in edits:
  require(text.count(a)==1,'expected one place for '+a[:60]+' but found '+str(text.count(a)));text=text.replace(a,b)
 require(text.count('\n')==lines,'line numbers moved')
 return text
def build(src,dest):
 src=Path(src);dest=Path(dest);module=(D/'Society18.js').read_bytes()
 require(module.isascii(),'module must stay ASCII')
 require(not dest.exists(),'choose a new output file')
 with zipfile.ZipFile(src) as j:
  names=j.namelist();require(NEEDS in names,'Cognitive Bots 1.7 must be in this server first');require(RESOURCE not in names,'this change is already applied')
  changed={AUTO:edit(j.read(AUTO).decode('utf8'),EDITS).encode('utf8'),NEEDS:edit(j.read(NEEDS).decode('utf8'),[API]).encode('utf8')}
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,changed.get(f.filename) or j.read(f))
   z.writestr(zipfile.ZipInfo(RESOURCE,date_time=(2026,12,28,0,0,0)),module,compress_type=zipfile.ZIP_DEFLATED)
 with zipfile.ZipFile(src) as a,zipfile.ZipFile(dest) as b:
  require(b.testzip() is None and sorted(b.namelist())==sorted(a.namelist()+[RESOURCE]),'JAR entries differ')
  for n in a.namelist():require(b.read(n)==(changed.get(n) or a.read(n)),n)
 print('Base  ',sha(src.read_bytes()));print('Script',sha(changed[AUTO]));print('Module',sha(module));print('JAR   ',sha(dest.read_bytes()),dest.name)
if __name__=='__main__':
 if len(sys.argv)!=3:raise SystemExit(__doc__)
 build(*sys.argv[1:])
