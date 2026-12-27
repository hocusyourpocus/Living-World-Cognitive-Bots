var GP16=J('core.game.system.MoneyPouch')
function gp16Valid(n){return typeof n==='number'&&n>=0&&n<=100000000000000&&Math.floor(n)===n}
function gp16Move(n,d){return Number(GP16.checkedCash(n,d))}
function gp16Room(w,n,b){
 var liquid=Number(w.cash===undefined?0:w.cash),vault=Number(w.home6&&w.home6.bank||0)
 if(!gp16Valid(liquid)||!gp16Valid(vault)||!gp16Valid(n)||!gp16Valid(liquid+vault+n))return false
 // Only worker records. Resident escrow lives in one native trade container,
 // never in player_offers. Limit the cheap path to a headroom strictly above
 // the maximum inventory, bank and trade capacities combined (all <4096 slots).
 if(liquid+vault+n<=100000000000000-4096*2147483647)return true
 if(!b&&typeof residents!=='undefined'&&residents)for(var i=0;i<residents.length;i++){
  var v=residents[i];if(v&&v.w===w){b=v.b;break}
 }
 if(b&&b.isArtificial&&b.isArtificial()){
  GP16.linkBot(b,w)
  var actual=Number(GP16.ownedLong(b))
  return actual>=liquid+vault&&actual+n<=100000000000000
 }
 // Near-cap offline records have no live bank or trade ledger. Keep stock at source.
 return false
}
