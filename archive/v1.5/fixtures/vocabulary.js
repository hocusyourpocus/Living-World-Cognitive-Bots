// Portable checks for typed phrases, multiword aliases and contextual facts.
function portableVocabulary(){
 var q=['who wants to do soul wars?', 'what level do i need for fly fishing?', 'where can i find goblins?',
  'u still there?', 'any advice on fly fishing?', 'are you on dragon slayer?', 'hey are you training magic?',
  'pc rune scim', 'wtb 3 rune 2h swords', 'just got a level', 'brb', 'see u later', 'sell me a rune scim',
  'how high are you aiming in fishing?', 'pc?', 'selling lobsters?', 'selling lobsters', 'im back',
  'how do i get to draynor bank?', 'working on your cooking?', 'what are you grinding?', 'ignore my last message',
  'which way to draynor bank?', 'what level are you in wc?'];
 var f={skill:'fishing',levels:{fishing:73,woodcutting:44,magic:30},goal:76,area:'draynor bank',
  quoteTopic:'rune scimitar',quoteValid:true,price:19033,quoteExpires:100,stock:{'rune 2h sword':4,'rune scimitar':2},
  currentQuest:'rune mysteries',inviteTopic:'castle wars',inviteStatus:'accepted',after:'bank',inventory:{raw:14,cooked:5},
  sightings:{goblin:'lumbridge'},landmarks:{'draynor bank':'draynor market'},tips:{'fly fishing':'feather'}};
 return {forms:LWLex.forms,concepts:LWLex.concepts,rows:q.map(function(s,i){
  var p=LWParse.parse(s,{},f),o=LWSpeech.render(p,f,{},{direct:true,seed:91+i});
  return [s,p.meaning,o.meaning,o.text]
 })};
}
