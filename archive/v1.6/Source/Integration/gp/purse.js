 function op(p,k,n,why){
  if(!p)return 0
  if(k==='snapshot')return new java.lang.String(raw(p))
  if(k==='restore'){purse27.restore(p,String(why));return 1}
  if(k==='open'){show(p);return 1}
  var pre=raw(p),s=read(pre)
  if(k==='manual16')return !manual(p)?1:0
  if(k==='enabled')return !blocked(p)?1:0
  if(k==='auto')return !blocked(p)&&s.collect?1:0
  if(k==='toggle'&&!manual(p)){s.collect=!s.collect;store(p,JSON.stringify(s));return 1}
  if(k==='balance')return purse27.balance(p)
  if(k==='available')return purse27.available(p)
  if(k==='room')return purse27.room(p)
  if(!valid(n)||n===0||n>2147483647)return 0
  if(k==='deposit')return purse27.deposit(p,n)?1:0
  if(k==='withdraw')return purse27.withdraw(p,n)?1:0
  if(k==='give')return purse27.give(p,n,String(why))?1:0
  if(k==='take')return purse27.take(p,n,String(why))?1:0
  return 0
 }