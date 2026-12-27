var conditions=group.map(function(v){
 var b=v.b,ui=b.getInterfaceManager();
 return {i:v.i,name:v.w.name,observedRole:String(v.r11.role),minHP:v.minHP,hp:b.getSkills().getLifepoints(),deathState:!!b.getAttribute('state:death'),active:b.isActive(),inCombat:b.inCombat(),ui:ui.isOpened()?ui.getOpened().getId():null,position:String(b.getLocation())}
});
writeCase("condition.json",conditions);
print("CONDITION",conditions.length,JSON.stringify(conditions.filter(function(c){return c.minHP<=0||c.deathState||!c.active||c.ui===153})));
