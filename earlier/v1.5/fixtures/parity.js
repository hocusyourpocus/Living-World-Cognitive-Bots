// Portable fixtures. No file, clock or host access.
function portable15(){
 var rows=[],q=['hey','fishing lvl?','what am i training?','going for 99?','why 76?','how long?','anyone selling lobs?','100','raw btw','nvm got some','wanna cw?','whip price?','what are you training?','ty','cook lvl?'];
 for(var n=0;n<8;n++){
  var p=LWVoice.create('speaker'+n,n+130);
  p=LWAdapt.apply(p,{resident:p.id,seq:1,now:0,confirmed:true,kind:'mood',action:'level'});
  var m=LWChat.create({seed:n+12}),residents=[{id:p.id,profile:p,facts:{
   skill:'fishing',area:'bank',playerSkill:'cooking',levels:{fishing:72+n%3,cooking:56},
   inventory:{raw:40+n,cooked:0},goal:76,reason:'sharks',price:1210,quoteValid:true,
   quoteTopic:'whip',quoteExpires:380,inviteStatus:'accepted',after:'bank'
  }}];
  for(var j=0;j<q.length;j++){
   var out=m.step({now:j*24,residents:residents,events:[{id:'e'+j,channel:n%2?'private':'public',thread:'q',to:p.id,sender:'buyer',text:q[j]}]});
   var delivered=m.step({now:j*24+20,residents:residents,events:[]}).delivered;
   rows.push([out.trace[0].intent,out.trace[0].topic,out.pending,delivered.map(function(x){return [x.speaker,x.channel,x.text,x.meaning,x.frame]})]);
  }
 }
 return rows;
}
