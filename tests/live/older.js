// Same saved world on 1.7, or on 1.8 with the switch off.
function labScenario(t,live,p){
 if(t===1){var is=typeof lw18!=='undefined',n=0,e=JSON.parse(String(labFile.readString(labPath.get('expect18.json'))));
  if(is)labOK(!lw18.on(),'1.8 is switched off');else labOK(true,'running plain 1.7');
  labOK(live.length>=5&&!!last.ai11.profiles['p_'+e.n],'residents loaded: '+live.length+' online, saved '+Object.keys(last.ai11.profiles).length);
  labOK(JSON.stringify(last.ai11.profiles['p_'+e.n].soc18)===e.s&&last.ai11.town18.clans.length===1,'1.8 notes are left alone');lab.v0=live[0];lab.n0=metrics.errors}
 if(t===10){labMove(p,lab.v0.b);lab.from=lab.lines.length;lastSpeak=0;labHear(nick(lab.v0.b)+', hello')}
 if(t>10&&t<30)labMove(p,lab.v0.b);
 if(t===30){var a=lab.lines.slice(lab.from)[0];labSay('CHAT',a||'silence');labOK(!!a,'still answers');labOK(metrics.errors===lab.n0&&brainStats20.errors===0,'no errors');if(typeof lw18!=='undefined')labOK(Object.keys(lw18.stats).every(function(k){return !lw18.stats[k]}),'1.8 did nothing');labEnd()}
 return t<9
}
