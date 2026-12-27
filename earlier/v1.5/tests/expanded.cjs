'use strict'
// Focused v1.5 regression cases with expected labels supplied independently of
// the construction generator. Run inside P2.07 after the original fact tests.
module.exports=function(h){
 const {api,assert:A,run,actor,event}=h,P=api.LWParse,S=api.LWSpeech
 const facts={area:'draynor bank',skill:'fishing',levels:{fishing:71,cooking:66,magic:29},
   inventory:{raw:80,cooked:42},stock:{'rune 2h sword':4,'rune scimitar':2,'raw shark':16},
   quoteTopic:'rune scimitar',quoteValid:true,price:19033,quoteExpires:200,
   landmarks:{'draynor bank':'draynor market'},sightings:{goblin:'lumbridge'},tips:{'fly fishing':'feather'},
   inviteStatus:'accepted',inviteTopic:'castle wars',after:'bank',currentQuest:'rune mysteries'}
 const probes=[
  ['wtb 3 rune 2h swords','buy','rune 2h sword',3],['u selling rune 2h?','buy','rune 2h sword',0],
  ['sell me a rune scim','buy','rune scimitar'],['how much for a rune scim?','price','rune scimitar'],
  ['anyone buying oak logs?','sell','oak logs'],['wts 100 d bones','sell','dragon bones',100],
  ['selling lobsters?','buy','lobster'],['selling lobsters','sell','lobster'],
  ['buying 50 raw sharks','buy','shark',50],['pc raw lobs','price','lobster'],
  ['pc?','clarify'],['wanna pc?','invite','pest control'],['wanna try soul wars?','invite','soul wars'],
  ['can we meet at draynor bank?','meet','draynor bank'],['which way to draynor bank?','directions','draynor bank'],
  ['where can i find goblins?','sighting','goblin'],['any advice on fly fishing?','actionAdvice','fly fishing'],
  ['what level do i need for fly fishing?','requirement'],['just got a level','recognize'],
  ['hey are you training magic?','training','magic'],['are you on dragon slayer?','quest','dragon slayer'],
  ['how high are you aiming in cooking?','goal','cooking'],['got any tips for wc?','advice','woodcutting'],
  ['u still there?','presence'],['u ready?','ready'],['wb mate','ack'],['im back','welcome'],
  ['brb','pause'],['gg','sportsmanship'],['see u later','farewell'],['ignore my last message','cancel'],
  ['what are you grinding?','training','fishing'],['selling someones password','reject']
 ]
 for(const [text,action,topic,n] of probes){
  const q=P.parse(text,{},facts)
  A.equal(q.intent,action,text);if(topic)A.equal(q.topic,topic,text);if(n!==undefined)A.equal(q.qty,n,text)
 }
 const draw=(text,extra={})=>{const f={...facts,...extra};return S.render(P.parse(text,{},f),f,{},{direct:true,seed:91})}
 const examples={}
 for(const [text,rx] of [
  ['just got a level',/gz|nice/i],['pc rune scim',/19033/],['sell me a rune scim',/\b2\b/],
  ['wtb 3 rune 2h swords',/\b3\b/],['buying 50 raw sharks',/16 raw/],
  ['where can i find goblins?',/lumbridge/i],['which way to draynor bank?',/draynor market/],
  ['any advice on fly fishing?',/feathers/],['what level do i need for fly fishing?',/sure|idk|dunno/],
  ['u still there?',/yep|here/],['are you on dragon slayer?',/rune mysteries/],['brb',/kk|time/]
 ]){
  const a=draw(text)
  A.match(a.text,rx,text+' '+a.text);examples[text]=a.text
 }
 const missing=[
  ['any advice on fly fishing?',{tips:{'fly fishing':'::spawn'}}],
  ['where can i find goblins?',{sightings:{goblin:'an unknown place'}}],
  ['which way to draynor bank?',{landmarks:{'draynor bank':'my house'}}],
  ['wtb 7 rune 2h swords',{stock:{}}],['wtb 7 rune 2h swords',{stock:{'rune 2h sword':-1}}],
  ['wtb 7 rune 2h swords',{stock:{'rune 2h sword':'42'}}],['u ready?',{}]
 ]
 for(const [text,bad] of missing){
  const a=draw(text,bad);A.match(a.meaning,/^uncertain\//,text)
  A(!/spawn|house|42|80|unknown place/.test(a.text))
 }
 for(const patch of [{quoteTopic:'whip'},{quoteValid:false},{quoteTopic:undefined}])
  A(!draw('pc rune scim',patch).text.includes('19033'))
 const otherInvite=draw('up for soul wars?')
 A.equal(otherInvite.meaning,'invite/requested');A.match(otherInvite.text,/^maybe( in a bit)?$/)
 A.equal(draw('can we meet at varrock east bank?').text,'')
 A.equal(draw('just got a level').text.includes('71'),false)
 const m=api.LWChat.create({seed:77}),r=actor(api,'kit',facts)
 const draft=run(m,[r],1,[event(1,'wtb 3 rune 2h swords',{to:'kit'})]);A.equal(draft.pending,1)
 r.facts.stock={'rune 2h sword':1}
 const invalidated=run(m,[r],12)
 A.equal(invalidated.delivered.length,0);A(invalidated.trace.some(x=>x.reason==='world-changed'))
 return {handwritten:probes.length,examples,invalidKnowledge:missing.length,quoteMismatches:3,stockRechecked:true}
}
