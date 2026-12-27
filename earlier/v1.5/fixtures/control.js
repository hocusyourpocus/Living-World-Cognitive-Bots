// Offline comparison only. This is an original template responder, not a host version.
var LWControl=(function(){
 function render(p,f,style,options){
 var s='',t=p.topic||f.skill,inv=f.inventory||{},n=(inv.raw||0)+(inv.cooked||0);
 if(p.intent==='greet')s='Hi there!';
 if(p.intent==='thanks')s='No problem.';
 if(p.intent==='level'&&p.subject!=='player'&&f.levels&&f.levels[t])s='My '+t+' level is '+f.levels[t]+'.';
 if(p.intent==='goal'&&f.goal&&t===f.skill)s='I want to reach level '+f.goal+' in '+t+'.';
 if(p.intent==='why'&&t===f.skill&&f.reason)s='My reason is '+f.reason+'.';
 if(p.intent==='eta')s='I am not sure how long it will take.';
 if(p.intent==='training'){var skill=p.subject==='player'?f.playerSkill:f.skill;if(skill)s=(p.subject==='player'?'You are':'I am')+' training '+skill+'.'}
 if(p.intent==='price')s=f.quoteValid&&f.price&&(!t||t===f.quoteTopic)?'My asking price is '+f.price+' gp.':'Which item do you mean?';
 if(p.intent==='location'&&f.area)s='I am at the '+f.area+'.';
 if(p.intent==='buy'&&t==='lobster'&&n)s=!p.qty?'How many would you like?':!p.prep?'Raw or cooked?':inv[p.prep]?'I have '+inv[p.prep]+' '+p.prep+' lobsters.':'I do not have any of those.';
 if(p.intent==='sell')s='I am not buying right now.';
 if(p.intent==='invite'&&f.inviteStatus!=='expired')s=f.inviteStatus==='accepted'?'I accepted the invitation.':'I will think about it.';
 if(p.intent==='clarify')s='What do you mean?';
 if(p.intent==='advice'&&f.experience&&f.experience[t])s='I have tried '+t+'.';
 if(p.negated||s.length>options.limit)s='';
 return {text:s,lines:s?[s]:[],meaning:p.intent+'/'+t,frame:'template',support:[]};
 }
 return {render:render};
})();
