from baseline import *
import subprocess as sp
core=['gp','groups','history','mind']
parts=['mind-host','social-host','outing-host','voice-host']
def assemble(src,out,mode):
 s=src
 def sub(a,b,c=1):
  nonlocal s
  assert s.count(a)==c,(s.count(a),a)
  s=s.replace(a,b)
 def after(a,b):sub(a,a+b)
 def before(a,b):sub(a,b+a)
 if mode=='on':
  pass
 mod='\n'.join((S/'core'/(n+'.js')).read_bytes().decode('utf8') for n in core)
 host='\n'.join((D/(n+'.js')).read_text(encoding='utf8') for n in parts)
 block='/* BEGIN LW16 */\n'+mod+'\n'+host.replace("var lw16Mode='on';","var lw16Mode='"+mode+"';")+'\n/* END LW16 */'
 # Keep original content owners in control. Undefined guard supports the historical unit probes.
 gate="if(typeof lw16!=='undefined')"
 def g(s):return gate+'{'+s+';}'
 before('if(cognitiveEnabled13())cognition13.tick(r,last.seconds);mark11(r);if(r.role!==role)',g("if(lw16On()&&role==='resident'&&w&&r.birth16===undefined&&!r.individual16)r.birth16=Number(w.created13!==undefined?w.created13:w.life13&&w.life13.createdDay||0)"))
 # RegionPlane.getChunkObject ignores the requested ID on ordinary static tiles.
 after('function findPortal14(b,ids,radius){',"\n var exact16=typeof lw16On==='function'&&lw16On();")
 sub('o=RM.getObject(z,x+dx,y+dy,ids[i]);if(o&&o.isActive()', 'o=RM.getObject(z,x+dx,y+dy,ids[i]);if(o&&(!exact16||Number(o.getId())===Number(ids[i]))&&o.isActive()')
 before('if(!goals.length)return null;',g("goals=lw16.run('sortRoute',goals,r,goals)"))
 before('  depart(v);AI.deregister(b.getUid());residents[i]=null;lifeMetrics13.logouts++;',g("lw16.run('stop',null,v)"))
 before("if(lw14Enabled()&&(v.outing14||r.curriculum12&&r.curriculum12.skill===7||","if(bank&&bag.freeSlots()>1&&r.plan==='train'&&(!r.curriculum12||r.curriculum12.skill===10)&&age>=(v.nextOuting16||0)&&typeof lw16On==='function'&&lw16On()){v.nextOuting16=age+60;if(lw16.run('visit',false,v,bank))return}")
 before(' var choice=LW14Skills.pick(r,last.seconds,ids,lv,base,{',g("base=lw16.run('pick',base,v,ids,lv,base,info,m,safeFight20(b,r))"))
 after('progression15.selected20(r,best);',g("lw16.run('chosen',null,v,best)"))
 after('planner19.observe(r,kind,value,now,place);',g("lw16.run('action',null,r,b,kind,value)"))
 sub("if(valid&&plus&&minus)trade20(t.p,t.b)", "if(valid&&plus&&minus){trade20(t.p,t.b);"+g("lw16.run('settlement',null,t)")+"}")
 after("var bank=nearest(b,sc.bank,99,35);",g("bank=lw16.run('bankChoice',bank,v,sc.bank,bank)"))
 after('var r=v.r11,l=v.b.getLocation(),now=last.seconds;', g("lw16.run('route',null,r,t.s,t.target,ok,v.b,t.at)"))
 after("if(stored){r.bankTrips=(r.bankTrips||0)+1;",g("lw16.run('bank',null,v,bank)"))
 after("q.buy++;r.spent+=cost;",g("lw16.run('receipt',null,v,'purchase',id,1,cost)"))
 after("r.earned+=unit*n;",g("lw16.run('receipt',null,v,'sale',id,n,unit*n)"))
 after('quote.buy+=filled;',g("lw16.run('receipt',null,v,'purchase',id,filled,cost)"))
 after("if(completed&&active&&v&&v.r11)planObservation20(v.r11,b,'success',0);","if(completed&&active&&v&&v.r11)"+g("lw16.run('receipt',null,v,'activity',x.key,1)"))
 after("q=LW14Community.interest(r,k,input,q,d.minimum,activityPopulation14[k]);",g("q=lw16.run('interest',q,v,k,q)"))
 after("planObservation20(r,b,'trade',0);",g("lw16.run('contact',null,r,nick(p),'trade')"))
 after("var t=social19.meet(r,q.names[j],now,kind,{skill:q.s,peer31:other.isArtificial()});","if(finish)"+g("lw16.run('contact',null,r,q.names[j],q.race?'rivalry':'attendance')"))
 after("var t=social19.meet(r,partner,now,'cooperate',{skill:q.s});",g("lw16.run('contact',null,r,partner,mine>0&&theirs>mine*2?'mentoring':'help')"))
 after("weight+=social19.affinity(r,x.name,last.seconds)*1.6;",g("weight+=lw16.run('bias',0,r,x.name)"))
 after("socialPulse20();meet20();visit32()",';'+g("lw16.run('organize',null)"))
 after("social19.meet(one,who,now,d.gift?(bought?'help':'talk'):'trade',details);",g("lw16.run('contact',null,one,who,d.gift?'help':'trade');if(!d.gift&&!d.other)lw16.run('peerReceipt',null,one,bought?'purchase':'sale',id,d.n)"))
 after("social19.meet(t.v.r11,String(t.p.getUsername()),last.seconds,'breach',place20(t.b));",g("lw16.run('contact',null,t.v.r11,nick(t.p),'trade-failed')"))
 after("var ended=v.activity14,key=ended.key;v.activity14=null;", "if(!ended.earned14)"+g("lw16.run('afterGroup',null,v.r11,key,false)"))
 before("  return choice ? choice.id : 0;",g("choice=lw16.run('gear',choice,v,rows,choice,armour)"))
 before("if(action==='wait'){v.next=age+8;return true;}", "if(p.absent&&p.absent.length&&action!=='wait')"+g("lw16.run('loss',null,v)"))
 after("function autonomous(v,i){\n var b=v.b;", "if(v.r11&&v.wear14&&v.wear14.length&&b&&b.isActive())"+g("var pendingWear16=v.wear14[v.wear14.length-1];lw16.run('wear',null,v,pendingWear16.id,pendingWear16.slot)"))
 after("e.replace(new Item(id,n),slot,false);e.refresh();b.getAppearance().sync();",g("lw16.run('wear',null,v,id,slot)"))
 before("var seed=lw15Hash(v.id+'|'+who+'|'+v.lastSeq+'|'+now+'|'+i);",g("lw16.run('tone',null,r,style)"))
 # v1.5 treats 'got it' as an acknowledgement. A precise ownership question in context is distinct.
 before("if(i==='reject'||i==='cancel'){if(q)q.context={};return ''}",g("if(lw16On()&&i==='cancel'&&ctx&&ctx.personal16&&/^(purchase|sale)$/.test(ctx.personal16.type)&&/^still got it$/.test(LWLex.tokens(t).join(' ')))i='follow'"))
 after("if(i==='reject'||i==='cancel'){if(q)q.context={};return ''}",g("if(lw16On()){var indVoice=lw15Voice(r),personal=lw16.run('respond',null,row,t,p,r,w,ctx,LWVoice.style(indVoice,{now:now,peer:lw15Id(who),channel:'public'}),lw15Hash(indVoice.id+'|'+who+'|'+indVoice.lastSeq+'|'+now));if(personal!==null)return personal}"))
 sub("?'Cognitive bots 1.5 | ':", "?(typeof lw16On==='function'&&lw16On()?'Cognitive bots 1.6 | ':'Cognitive bots 1.5 | '):")
 after("/* END LW15 */",'\n'+block)
 for n in core:assert (S/'core'/(n+'.js')).read_bytes() in s.encode()
 out.mkdir(exist_ok=True,parents=True)
 (out/'Autonomy11.js').write_bytes(s.encode('utf8'))
 sp.run(['node','--check',str(out/'Autonomy11.js')],check=True)
 return s.encode('utf8')
def make(out,mode,gp):
 data=assemble((A/'Autonomy11.js').read_text(encoding='utf8'),out,mode)
 dest=out/'candidate.jar';temp=out/'nogp.jar'
 with zipfile.ZipFile(A/'candidate.jar') as a,zipfile.ZipFile(temp,'w') as b:
  for e in a.infolist():b.writestr(e,data if e.filename==J else a.read(e))
 if gp:
  sp.run([sys.executable,'-B',str(D/'gp/build.py'),'patch',str(temp),str(out/'merged.jar')],check=True)
  (out/'merged.jar').replace(dest)
  with zipfile.ZipFile(dest) as j:
   data=j.read(J);(out/'Autonomy11.js').write_bytes(data)
   (out/'LocalEconomy.class').write_bytes(j.read('core/game/system/command/sets/LocalEconomy.class'))
  from gp.build import controller
  (out/'controller.js').write_bytes(controller((out/'LocalEconomy.class').read_bytes()))
 else:
  temp.replace(dest)
  for n in ['controller.js','LocalEconomy.class']:shutil.copyfile(A/n,out/n)
 print(out.name,mode,digest(dest),sha(data),flush=True)
if __name__=='__main__':
 validate()
 root=D/'rebuild' if 'final' in sys.argv else D/'pilot'
 for k,mode in [('C','on'),('B','off'),('O','observe')]:
  if len(sys.argv)>2 and k not in sys.argv[2:]:continue
  make(root/k if k!='C' else root,mode,'final' in sys.argv)