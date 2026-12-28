"""Make residents and traders speak like players instead of explaining the interface.

Usage: python -B build.py path/to/server.jar path/to/output.jar
Works on V12.9 or any later build in which every line below still occurs exactly once.
Run it on a copy. The source JAR is only read, and the output must not exist.
Edits stay on their original lines, because the fast-forward reads Autonomy11.js by line number."""
from pathlib import Path
import hashlib,struct,sys,zipfile
D=Path(__file__).resolve().parent
for p in (D.parent/'Integration'/'gp',D):
 if (p/'build.py').exists() and p!=D:sys.path.insert(0,str(p));from build import controller,parts,ctl;break
else:
 from ctlbuild import controller,parts,ctl
AUTO='local/livingworld/Autonomy11.js'
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,why):
 if not ok:raise SystemExit('Stopped: '+why)
# Workers, merchants, duel opponents.
CONTROLLER=[
 ("sendLine(r,'Selling '+itemName(jobs[r.w.job][1])+'. Right-click Trade with me.')",
  "sendLine(r,choose(['Selling ITEM','Selling ITEM, trade me','selling ITEM here','anyone buying ITEM?','got ITEM for sale','selling ITEM','ITEM for sale, trade me']).replace('ITEM',String(itemName(jobs[r.w.job][1])).toLowerCase()))"),
 ("return 'Right-click Trade with me for '+itemName(jobs[r.w.job][1])+' stock.'","return phrase('shop19','yeah, selling |yep, got |just ')+String(itemName(jobs[r.w.job][1])).toLowerCase()+', trade me'"),
 ("'Right-click Trade with me to see my prices.|Choose Trade with and I will show you what I need.'","'yeah trade me|sure, trade me and have a look|got a few bits, trade me'"),
 ("['Fancy a friendly? Right-click me and choose Challenge.','Challenge me for a friendly duel. No stakes.','Up for a duel? Right-click and choose Challenge.']",
  "['anyone up for a friendly?','friendly duel anyone? no stakes','want a duel? just a friendly','duel me, no stakes']"),
 ("['Fancy a friendly? Try ::gamebots challenge','No stakes, just a friendly? ::gamebots challenge','Up for a duel? ::gamebots challenge']",
  "['fancy a friendly?','no stakes, just a friendly?','up for a duel?']"),
 ("'I am '+r.name+'. Say hi with ::bond.'","phrase('met7','dont think weve met|have we met?|not sure i know you')"),
 ("return agenda6[last.frontier.event.mode]+' is on. See ::events.'","return agenda6[last.frontier.event.mode]+' is on atm'"),
 ("return 'Try ::party here for a patrol. Use ::living for the other jobs.'","return phrase('party7','maybe later|not right now|bit busy atm')"),
 ("'Hans has news by the castle.|Have you tried ::story list?|I heard the bell is broken.'","'hans has news by the castle|i heard the bell is broken'"),
 ("'Yep, local bot. Ask me about my goals.|Simulated player here. How is training going?|Bot here. Want a price check?'","'lol no|what? no|do i look like one'"),
 ("'Try fishing near a bank. Less running.|Ask me price coal or price shark.|Save some gp for food and teleports.'","'Try fishing near a bank. Less running.|Save some gp for food and teleports.'"),
]
YES="/^(yes|yes please|yeah|yep|yup|ya|sure|ok|okay|k|fine|alright|sounds good|done)$/.test(t)"
NO="/^(no|no thanks|no thank you|nah|nope|too much|too little|too expensive)$/.test(t)"
AUTONOMY=[
 # A plain yes or no answers a price the resident has just proposed.
 (" if(!(buy||sell||quote||why||less||more||amount||deal||cancel||smaller))return null;",
  " var yes=%s,no=%s;if(yes||no){var open=tradeQuote22(p,row.b,false);if(!open||!open.pending)return null;deal=yes;cancel=no}if(!(buy||sell||quote||why||less||more||amount||deal||cancel||smaller))return null;"%(YES,NO)),
 (" if(!active||!q.reactive23&&quiet22(g,key,now)"," var open=tradeQuote22(p,row.b,false);if(open&&open.pending)return null;if(!active||!q.reactive23&&quiet22(g,key,now)"),
 # Yes to an invitation joins it. The usual checks still decide.
 ("if(topic==='group')ans='Say join group if you want to join us.';","if(topic==='group')return groupChat32(row,'join group',p,r,now);"),
 ("else if(topic==='cooperate'&&skill)ans='Say train with me in '+skill+' if you want to team up.';","else if(topic==='cooperate'&&skill)return teamChat22(row,'train with me in '+skill.toLowerCase(),p,r,now);"),
 ("else if(topic==='challenge')ans='Say race me in a skill, like race me in Mining.';","else if(topic==='challenge')return askRace20(r,row.b,p,'race me',now);"),
 ("'train '+skill+' together? Say train with me in '+skill+'.'","'want to train '+skill+' together?'"),
 ("(q32.race?' race?':' group?')+' Say join group.'","(q32.race?' race?':' group?')"),
 ("'Sure, let us all earn some XP. Others can say join group.'","'sure, anyone else can join too'"),
 ("'No group going. Ask me to start a group.'","'no group going right now'"),
 ("'I am not training a skill right now. Ask me again when I am.'","'not training anything right now, maybe later'"),
 ("'I am focused on '+skillKeys12[s]+'. Ask me to train that together.'","'im on '+skillKeys12[s]+' atm, up for that instead?'"),
 ("'I cannot start a team in '+skillKeys12[s]+' right now.'","'cant team up for '+skillKeys12[s]+' right now'"),
 ("'Ask me about traders at a bank or the Exchange.'","'no idea, try asking around a bank or the ge'"),
 # Greeting settings are game messages now. The resident just answers.
 ("return 'Residents will not approach you. Say greetings on to change that.';","{p.getPacketDispatch().sendMessage('Residents will not approach you. Say \"greetings on\" to change that.');return 'ok, ill leave you alone'}"),
 ("return 'Greetings paused for '+Math.ceil((1800-now+g.prefs[key])/60)+' more world minutes.';","{p.getPacketDispatch().sendMessage('Greetings paused for '+Math.ceil((1800-now+g.prefs[key])/60)+' more world minutes.');return 'ok, ill be quiet'}"),
 ("return last.settings.chat===2?'Greetings are on. Say quiet please for a half hour break.':","p.getPacketDispatch().sendMessage(last.settings.chat===2?'Greetings are on. Say \"quiet please\" for a half hour break.':"),
 ("   'Greetings allowed, but this world is in replies-only mode.'","   'Greetings allowed, but this world is in replies-only mode.');return 'ok, cool'"),
 # Haggling.
 ("'I have no current offer to price. Ask what I am buying or selling.'","'price on what?'"),
 ("'Finish or decline the open trade before changing the price.'","'lets sort this trade out first'"),
 ("q?'No deal. I have cleared our offer.':'We have no offer open.'","q?'ok, no worries':'we werent trading anything'"),
 ("terms.buy?'I can buy ':'I can sell '","terms.buy?'buying ':'selling '"),
 ("var price=' at '+terms.gp+' gp total.';","var price=', '+terms.gp+' gp for the lot';"),
 ("var line=text+terms.label+reason+price,ttl=' ('+Math.ceil(90-(now-terms.at))+'s)';","var line=text+terms.label+reason+price;"),
 ("return line.length+ttl.length<=78?line+ttl:line","return line"),
 ("'I cannot quote that lot right now.'","'cant do that right now, sorry'"),
 ("'I cannot quote another lot yet. Please try again shortly.'","'bit busy, ask me again in a minute'"),
 ("'I have no supplies to buy right now.':'I have nothing spare to sell right now.'","'dont need anything right now':'nothing spare right now'"),
 ("'That list is long. Open a normal trade to see what I have.'","'got loads of stuff, trade me and have a look'"),
 ("'Ask what I need or what I am selling first.'","'for what?'"),
 ("'Things have changed. Please ask for a new quote.'","'hang on, thats changed now. ask me again'"),
 ("'Market value is '+q.market+' gp. '+context","'it goes for about '+q.market+' gp. '+context"),
 ("'I gave you a friendlier price.'","'thats mates rates'"),("'I keep my costs down.'","'im on a budget'"),("'I leave room to bargain.'","'we can haggle a bit'"),
 ("'I need supplies for '+q.reason+'.'","'i need it for '+q.reason"),
 ("'Choose an item in my offer and a quantity I quoted, like \"just 1 log\".'","'which one, and how many?'"),
 ("return 'Deal at '+q.gp+' gp total. Finish both trade screens in '+Math.ceil(90-(now-q.at))+'s.'","return 'deal, '+q.gp+' gp. trade me'"),
 ("return 'We agreed on '+q.gp+' gp. Say \"no deal\" to cancel or open the trade.';","return 'we said '+q.gp+' gp, trade me';"),
 ("'I am buying. Ask if I can pay more.':'I am selling. Ask if I can take less.'","'im buying, not selling lol':'im the one selling lol'"),
 ("'That is too far from market value. My price is '+q.gp+' gp.'","'nah way off, i want '+q.gp+' gp'"),
 ("return 'Let us stick to '+q.gp+' gp total. Say \"deal\" to confirm.'","return q.gp+' gp is fine, deal?'"),
 ("return (q.gp===old?'My best price is ':'How about ')+q.gp+' gp total? Say \"deal\" or \"no deal\".'","return q.gp===old?q.gp+' gp is the best i can do, ok?':'how about '+q.gp+' gp?'"),
 ("'Ask for the price or open trade to see the whole lot.'","'got a few things, trade me and have a look'"),
 (r"/^I (can sell|can buy) /.test(t)",r"/^(selling|buying) .* for the lot/.test(t)"),
 # Lines from the resident while the trade window is open.
 ("'Let me finish this action before we trade.'","'one sec, just finishing this'"),
 ("'Trading is busy. Please try again shortly.'","'cant trade right now, try me again in a bit'"),
 ("'The price changed. Ask me for a new offer.'","'price has changed, ask me again'"),
 ("'Our quote expired. Please ask for a new price.'","'that offer ran out, ask me again'"),
 ("'That is too much. My price is '+t.ask21+' gp. Let us start again.'","'thats too much, i only want '+t.ask21+' gp. trade me again'"),
 ("'That does not match our current terms. Please ask for a fresh quote.'","'thats not what we said, ask me again'"),
 ("'My price is '+t.ask21+' gp. Ask what I am selling to negotiate.'","'i want '+t.ask21+' gp for it, we can haggle first if you like'"),
 ("'Say \"deal\" to agree or \"no deal\" to cancel my counteroffer.'","'so '+q.gp+' gp, yes or no?'"),
 ("'That offer is out of date. Please ask for a new quote.'","'that was a while ago, ask me again'"),
 ("'Offer exactly '+q.label+' for '+q.gp+' gp total. Check both screens.'","'ill give you '+q.gp+' gp for '+q.label"),
 ("'Offer exactly '+t.ask21+' gp for this lot. Check both screens.'","'its '+t.ask21+' gp for the lot'"),
 ("'I am asking '+t.ask21+' gp for the whole offer.'","'i want '+t.ask21+' gp for all of it'"),
 ("'Our quote expired. Ask for a new price or trade again for my usual offer.'","'that offer ran out, trade me again for the normal price'"),
 ("'I can buy up to '+wanted[k]+' x '+tradeItem21(k)+purpose+'. Offer supplies to see my bid.'","'i need up to '+wanted[k]+' x '+tradeItem21(k)+purpose+', put some in and ill make an offer'"),
 ("'I cannot buy supplies right now.':'I have nothing to trade right now.'","'cant buy anything right now':'got nothing to trade right now'"),
 ("'To sell me supplies, ask \"What do you need?\" and trade again.'","'if youre selling, ask what i need first'"),
]
def apply(s,edits):
 lines=s.count('\n')
 for a,b in edits:
  n=s.count(a);require(n==1,'expected one place for '+a[:70]+' but found '+str(n));s=s.replace(a,b)
 require(s.count('\n')==lines,'line numbers moved');return s
def replace_script(raw,script):
 chunks=parts(raw);k=len(chunks);out=bytearray();last=0
 for i,(at,b) in enumerate(chunks):
  piece=script[len(script)*i//k:len(script)*(i+1)//k];require(0<len(piece)<=65535,'controller constant size')
  out+=raw[last:at]+struct.pack('>H',len(piece))+piece;last=at+2+len(b)
 out+=raw[last:];require(controller(bytes(out))==script,'controller rebuild');return bytes(out)
def build(src,dest):
 src=Path(src);dest=Path(dest);require(not dest.exists(),'choose a new output file')
 with zipfile.ZipFile(src) as j:
  c=apply(controller(j.read(ctl)).decode('utf8'),CONTROLLER).encode('utf8');require(c.isascii(),'controller must stay ASCII')
  changed={ctl:replace_script(j.read(ctl),c),AUTO:apply(j.read(AUTO).decode('utf8'),AUTONOMY).encode('utf8')}
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED) as z:
   for f in j.infolist():z.writestr(f,changed.get(f.filename) or j.read(f))
 with zipfile.ZipFile(src) as a,zipfile.ZipFile(dest) as b:
  require(b.testzip() is None and a.namelist()==b.namelist(),'JAR entries differ')
  for n in a.namelist():require(b.read(n)==changed.get(n,a.read(n)),n)
 print('From',sha(src.read_bytes()))
 for n in changed:print(sha(changed[n]),n)
 print('JAR ',sha(dest.read_bytes()),dest.name)
if __name__=='__main__':
 if len(sys.argv)!=3:raise SystemExit(__doc__)
 build(*sys.argv[1:])
