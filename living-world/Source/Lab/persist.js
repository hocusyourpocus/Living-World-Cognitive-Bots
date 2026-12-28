// Plant one of everything, save, then run lab case "restart" with the second half.
function labScenario(t,live,p){
 var S18=lw18,F=J('java.nio.file.Files'),P=labPath.get('expect18.json');
 if(labCase==='restart'){
  if(t===2){var e=JSON.parse(String(labFile.readString(P))),r=last.ai11.profiles['p_'+e.n],twn=S18.town();
   if(typeof e.off!=='undefined'){}
   labOK(JSON.stringify(r.soc18)===e.s,'notes survived: '+JSON.stringify(r.soc18).length+' bytes');labOK(twn.clans.length>=1&&twn.clans[0].name===e.c&&S18.clanOf(e.n)&&twn.clans[0].pl[0]==='lab_rose','clan survived: '+e.c);
   labOK(S18.stats.dropped===0&&S18.stats.errors===0,'nothing dropped, no errors');labEnd()}return true}
 if(t===3){var v=live[0],r=v.r11,c=S18.found(live[0].b,live[1].b,r,live[1].r11);c.pl.push('lab_rose');
  S18.learn(r,['d','zed','Varrock',0,Math.floor(last.seconds),1,'old_mate']);S18.note(r,'lab_rose','w','whip',0);S18.note(r,'lab_rose','g',10,70);S18.drift(r,0,1);S18.state(r,true).own.push(1059);mark11(r);interactionsDirty21=true;
  lab.k=nick(v.b);lab.c=c.name;v.next=age+200}
 if(t===20){labFile.writeString(P,JSON.stringify({n:lab.k,c:lab.c,s:JSON.stringify(last.ai11.profiles['p_'+lab.k].soc18)}));labOK(true,'planted');labEnd()}
 return true
}
