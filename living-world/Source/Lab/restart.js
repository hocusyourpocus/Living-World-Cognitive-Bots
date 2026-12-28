function labScenario(t,live,p){
 if(t===1){var saved=JSON.parse(String(labFile.readString(labPath.get('expect.json')))),bad=0,n=0,full=0;
  Object.keys(saved).forEach(function(k){var r=last.ai11.profiles[k],x=r&&r.real17;n++;if(saved[k].got||saved[k].log.length)full++;
   if(!x||JSON.stringify(x.log.slice(0,saved[k].log.length))!==JSON.stringify(saved[k].log)||x.got!==saved[k].got||saved[k].dream&&(!x.dream||x.dream.id!==saved[k].dream.id))bad++});
  labOK(n>10&&full>0&&bad===0,'notes, dreams and purchases survived the restart: '+n+' residents, '+full+' with memories, '+bad+' wrong')}
 if(t===2){var own=live.filter(function(v){return v.r11.real17&&v.r11.real17.log.some(function(e){return e[0]==='g'})})[0];
  if(own)labOK(Number(own.b.getInventory().getAmount(1333))+Number(own.b.getEquipment().getAmount(1333))+Number(own.b.getBank().getAmount(1333))===1,'exactly one rune scimitar after reload');else labSay('NOTE','buyer not online yet')}
 return false
}
