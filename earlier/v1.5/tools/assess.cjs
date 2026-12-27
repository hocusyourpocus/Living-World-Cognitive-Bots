'use strict'
// Input is an annotated trace. Count silence separately instead of dropping it.
module.exports=function assess(turns){
 const errors={},history=new Map(),emissions=new Set(),pass=(k)=>errors[k]=(errors[k]||0)+1
 let direct=0,answered=0,quiet=0,suppressed=0,substantive=0,frames=0,redundant=0
 for(const {event,recipient,required,forbidden,price,cancelled,lines} of turns){
  if(required){direct++;if(lines.length)answered++;else pass('missing')}
  if(forbidden){quiet++;if(!lines.length)suppressed++;else pass('unwanted')}
  for(const l of lines){
   if(l.recipient!==recipient)pass('recipient')
   if(price!==undefined&&!(new RegExp('\\b'+price+'\\b')).test(l.text))pass('price')
   if(l.eventId!==event||cancelled)pass('stale')
   const key=JSON.stringify([l.eventId,l.speaker,l.part])
   if(emissions.has(key))pass('duplicate');else emissions.add(key)
   if(l.part!==0||/^(hello|thanks|welcome|greet|congrats)\b/.test(l.meaning))continue
   let window=history.get(l.speaker)||[]
   substantive++
   if(window.some(w=>w.frame===l.frame))frames++
   if(window.some(w=>w.meaning===l.meaning))redundant++
   window.push(l);history.set(l.speaker,window.slice(-10))
  }
 }
 return {errors,direct,answered,quiet,suppressed,substantive,frames,redundant}
}
