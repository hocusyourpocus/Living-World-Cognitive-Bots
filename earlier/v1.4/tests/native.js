/* Java 11 / Nashorn. Unregistered in-memory players, no game server startup.
 * Advance actual skill rewards, never write XP/levels. Scenery positions,
 * visibility, social session and pulse timing are controlled fixtures. */
'use strict';
var J=Java.type,Files=J('java.nio.file.Files'),Paths=J('java.nio.file.Paths');
function assert(ok,msg){if(!ok)throw new Error(msg)}
var engine=new (J('javax.script.ScriptEngineManager'))().getEngineByName('nashorn');
['off','on'].forEach(function(mode){
 engine.compile(Files.readString(Paths.get('Autonomy14.'+mode+'.js')));
 print('PASS Java 11 compilation '+mode);
});
load('fixture-host.js');
var Cache=J('core.cache.Cache'), folder=J('java.lang.System').getProperty('lw14.cache');
Cache.init(folder+'/');
// As no server is booted, the host's config prefix is null. The runner
// stages just interface_configs.json using the name the parser resolves.
new (J('core.game.system.config.InterfaceConfigParser'))().load();
// Level-up logic consults the world rules. Supply process-local offline
// defaults without starting a scheduler, network listener or persistence.
var GS=J('core.game.world.GameSettings');
J('core.game.world.GameWorld').setSettings(new GS('Fixtures',false,false,false,1,0,'',true,false,false,false,
 'localhost',false,false,false,false,false,false,false,0,false,false,false,0,false,false,0,''));
var Details=J('core.game.node.entity.player.info.PlayerDetails'),Player=J('core.game.node.entity.player.Player');
var L=J('core.game.world.map.Location'),NPC=J('core.game.node.entity.npc.NPC'),Scenery=J('core.game.node.scenery.Scenery');
var Item=J('core.game.node.item.Item'),Cooking=J('content.global.skill.cooking.StandardCookingPulse');
var FP=J('content.global.skill.gather.fishing.FishingPulse'),FO=J('content.global.skill.fishing.FishingOption');
var FI=J('content.global.skill.fishing.Fish'),CI=J('content.global.skill.cooking.CookableItems');
var spot=new NPC(316,new L(3239,3150,0)),range=new Scenery(2728,new L(3240,3150,0));
var fish={},verified=0;
Java.from(FI.values()).forEach(function(f){fish[f.getId()]=f.getLevel()});
LW14Outing.recipes.forEach(function(row){
 var c=CI.forId(row[0]);
 assert(c&&row[1]===c.cooked&&row[2]===c.level&&row[3]===fish[row[0]]&&row[4]===c.burnt,'Recipe '+row[0]);
 verified++;
});
print('PASS Java recipe comparisons '+verified);
var last={settings:{chat:2,cognitive13:1},seconds:0},lw14Configured=true,age=0,progMetrics15={withdrawn:0};
// A detached session gives level-up notifications a window mode. No channel
// or network executor is attached. The harness owns this JVM only.
var Detached=J('core.net.IoSession');
function actor(name) {
 var details=new Details(name);
 var p=new Player(details);
 details.setSession(new Detached(null,null,'fixture'));
 p.getInterfaceManager().openWindowsPane(new (J('core.game.component.Component'))(548));
 p.setAttribute('tutorial:complete',java.lang.Boolean.TRUE);
 p.setLocation(new L(3239,3151,0));
 return {b:p,r11:{name:name,produced:{},reserve15:{},curriculum12:{skill:7,until:100}},
         w:{cash:0},next:0};
}
var a,b,teamStats22={done:0,ended:0},teams22=[],nCatch=0,netXP=0,cookXP=0;
function nick(x){return String(x.getUsername()).toLowerCase()}
function profile20(x){return x===a.b?a.r11:b.r11}
function here20(x){return x===a.b||x===b.b}
function mark11(){}function capture(){}function finiteEnabled13(){return false}
function canPick20(){return true}
function scene(){return {bank:[],cook:[]}}
function nearest(){return {node:range,d:1}}
var metal20={touch:function(){return true}},budgetMiss19=0;
var studySites16={'cook:3240:3150':{name:'cook:3240:3150',x:3239,y:3151}};
function stationOf12(){return {node:range}}
function goto12(v,n){return dist(v.b.getLocation(),n.getLocation())<=1}
function dist(x,y){return Math.max(Math.abs(x.getX()-y.getX()),Math.abs(x.getY()-y.getY()))}
function start12(v,s,out,callback){v.pending12={skill:s,output:out};callback();return true}
var pending=null;
function runPulse12(p,pulse){assert(!pending,'pulse overlap');pending=pulse}
function finishCooking14(c){
 // start() can consume the first input immediately. Only advance via
 // pulse(), which honors completion of a single requested portion.
 assert(c&&c.checkRequirements(),'native cooking requirements');
 c.start();
 for(var j=0;j<20;j++)if(c.pulse()){c.stop();return}
 throw Error('native cooking timeout');
}
function tierGather17(v,skill){
 var p=v.b,bag=p.getInventory(),raw=bag.getAmount(317),xp=p.getSkills().getExperience(skill);
 assert(skill===10&&bag.getAmount(303)===1,'net');
 var f=new FP(p,spot,FO.SMALL_NET);
 assert(f.checkRequirements(),'native fishing requirements');f.start();
 for(var i=0;i<1024&&bag.getAmount(317)===raw;i++){if(f.reward())break}
 assert(bag.getAmount(317)===raw+1&&p.getSkills().getExperience(skill)>xp,'native catch');
 nCatch++;return true;
}
function step(v){
 assert(lw14Cooking(v),'planner yielded');
 if(pending){
  var c=pending;pending=null;
  finishCooking14(c);
  var outcome=lw14Result(v,v.pending12);
  assert(outcome==='cooked'||outcome==='burnt','pulse not reconciled: '+outcome);
  v.pending12=null;
 }
 age+=4;last.seconds+=2;
}
function trip(turn){
 a=actor('first'+turn);b=actor('second'+turn);age=0;last.seconds=0;
 var oldCatches=nCatch;
 assert(a.b.getInventory().add(new Item(303),false)&&b.b.getInventory().add(new Item(303),false),'fixture equipment');
 tierGather17(a,10);
 assert(lw14Move(a.b.getInventory(),a.b.getBank(),317,1),'native bank deposit');
 a.r11.reserve15[317]=1;
 var q={a:a.b,b:b.b,r:a.r11,x:b.r11,s:7,nameA:nick(a.b),nameB:nick(b.b),
        at:0,until:900,goal:teamGoal22(a.b,b.b,7),baseA:teamXP22(a.b,7),baseB:teamXP22(b.b,7),gainA:0,gainB:0};
 teams22.push(q);
 step(a);assert(a.b.getInventory().getAmount(317)===1&&a.b.getBank().getAmount(317)===0,'withdraw before buying');
 step(b);assert(b.b.getInventory().getAmount(317)===1,'second actor fished');
 for(var i=0;i<60&&teams22.length;i++){
  step(a);step(b);
  updateTeam22(q);
 }
 assert(teams22.length===0&&teamStats22.done===turn+1&&q.gainA>0&&q.gainB>0,'both must contribute');
 var contactA=JSON.parse(JSON.stringify(a.r11)).cognitive13.relationships['p:'+nick(b.b)].lastTeam22;
 var contactB=JSON.parse(JSON.stringify(b.r11)).cognitive13.relationships['p:'+nick(a.b)].lastTeam22;
 assert(contactA.mine===q.gainA&&contactA.other===q.gainB&&contactB.mine===q.gainB&&contactB.other===q.gainA,'wrong saved attribution');
 var total=0;
 [a,b].forEach(function(v){
  var bag=v.b.getInventory();
  total+=bag.getAmount(317)+bag.getAmount(315)+bag.getAmount(7954);
 });
 assert(total===nCatch-oldCatches&&lw14Counts.unverified===0&&lw14Counts.cooked===2*(turn+1),'item reconciliation');
 netXP+=teamXP22(a.b,10)+teamXP22(b.b,10);cookXP+=q.gainA+q.gainB;
}
try {
for(var round14=0;round14<100;round14++)trip(round14);
assert(lw14Counts.cooked+lw14Counts.burnt===nCatch&&teamStats22.done===100&&progMetrics15.withdrawn===100,'team rollup');
print('PASS 100 paired native inventory, fishing, cooking, and saved team credit checks | catches '+nCatch+
      ' | cooked '+lw14Counts.cooked+' | burnt '+lw14Counts.burnt+' | Cooking XP '+cookXP+' | Fishing XP '+netXP);
load('../tests/native-production.js');
load('../tests/native-capacity.js');
load('../tests/native-progress.js');
}catch(err){print('FAIL '+err+' '+err.stack);if(err.printStackTrace)err.printStackTrace();quit(1)}
quit(0);
