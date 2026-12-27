'use strict'
// Read-only staging against the known 1.2.2 reference only. Does not open a
// game installation or write any JAR. Fail closed for every other revision.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto')
const base='7749E35ACB02BF5BB954AA3D640ED6DC77FCB2387CC5D3B7A9DED4513278811A'
function digest(s){return crypto.createHash('sha256').update(s).digest('hex').toUpperCase()}
function skills(text){
 function edit(a,b){
  if(!text.includes(a)||text.indexOf(a)!==text.lastIndexOf(a))throw Error('Host mismatch at '+a)
  text=text.replace(a,()=>b)
 }
 function before(a,b){edit(a,b+'\n'+a)}
 function after(a,b){edit(a,a+'\n'+b)}
 after('function questAllows20(b,s){',
  ' if(lw14Enabled())return LW14Skills.allowed(s,function(k){return lw14Quest(b,k)});')
 after("function tradePurpose22(r,id){",
  " if(lw14Enabled()&&activeSkill21(r)===7&&LW14Outing.recipe(+id,99))return 'Cooking';")
 edit('if(skill===7&&![317,331,335,377].some(function(id){return need[id]||held(id)}))batch(317,1);',
  `if(lw14Enabled()&&skill===7){
    var usable14=LW14Outing.recipes.some(function(f){
     var id=f[0];
     return lvl>=f[2]&&(need[id]||held(id)||tradeUnits21(r.vault&&r.vault[id])||tradeUnits21(r.activityLocker14&&r.activityLocker14[id]));
    });
    if(!usable14)batch(317,1);
   }else if(skill===7&&![317,331,335,377].some(function(id){return need[id]||held(id)}))batch(317,1);`)
 edit('if(i===7&&lv>=fishLevels[id])return false;',
  'if(i===7&&(lw14Enabled()?LW14Outing.recipe(+id,lv):lv>=fishLevels[id]))return false;')
 before('v.before11={};Object.keys(sellable11).forEach',
  `if(lw14Enabled()&&kind==='fish'){
    LW14Outing.recipes.forEach(function(f){if(spec[f[0]])sellable11[f[0]]=1});
   }`)
 after('var best=planner19.skill(r,ids,now,info);',
  '  if(lw14Enabled())best=lw14Skill(v,lv,ids,best,info);')
 after('var r=v.r11,sk=v.b.getSkills(),cur=r.curriculum12;',
  ` if(lw14Enabled()){
   var q14=teamFor22(v.b);
   if(q14&&q14.until>last.seconds&&canPick20(r,q14.s,last.seconds)&&
      questAllows20(v.b,q14.s)&&sk.getStaticLevel(q14.s)<99&&
      ([0,1,2,3,4,6,18].indexOf(q14.s)<0||safeFight20(v.b,r))&&
      (!cur||cur.skill===q14.s||!r.want12)){
     r.curriculum12={skill:q14.s,until:age+35};return q14.s;
   }
   if(v.outing14&&v.outingTeam14!==q14)lw14Cancel(v);
   if(v.outing14&&sk.getStaticLevel(7)<99&&canPick20(r,7,last.seconds)&&
      last.seconds<v.outing14.until&&last.seconds>=v.outing14.at)return 7;
  }`)
 before('progression15.earned(r,s,delta,lv[s]);',
  'if(lw14Enabled())LW14Skills.earned(r,s,last.seconds,delta,Number(lv[s]));')
 before("planObservation20(r,v.b,'blocked',s);",
  "if(lw14Enabled()){LW14Skills.blocked(r,s,last.seconds,r.want12?'supplies':'blocked');if(v.outing14)lw14Cancel(v);}")
 before("if(r.plan==='explore')return false;\n var s=chooseSkill12(v);",
  "if(lw14Enabled()&&(v.nativeTrade14||v.activity14||counter18.waiting(v)))return true;")
 // The host's generic full-bag path can bank the whole catch before the
 // range is considered. A one-for-one recipe needs no additional slot.
 before("if(countGoods(b,r)>=6||bag.freeSlots()<=2){\n  var fb=",
  `if(lw14Enabled()&&(v.outing14||r.curriculum12&&r.curriculum12.skill===7||teamFor22(b)&&teamFor22(b).s===7)&&
      sk.getStaticLevel(7)<99&&canPick20(r,7,last.seconds)&&
      LW14Outing.recipes.some(function(f){return sk.getLevel(7)>=f[2]&&sk.getStaticLevel(7)>=f[2]&&bag.getAmount(f[0])>0})){
    if(v.pending12||v.activity14||v.nativeTrade14||b.getPulseManager().hasPulseRunning()){v.next=age+4;return}
    if(curriculum12(v))return;
   }`)
 before("if(v.rcTrip12){if(runecrafting126(v))return true;v.rcTrip12=null}",
  `if(lw14Enabled()&&v.rcTrip12&&!questAllows20(b,20)){
    v.rcTrip12=null;v.rcTarget126=null;lw14ResolvedSkill(v,20);return true;
   }`)
 edit("if(r.plan==='explore')return false;\n var s=chooseSkill12(v);",
  "if(r.plan==='explore'&&!lw14Committed(v))return false;\n var s=lw14ResolvedSkill(v,chooseSkill12(v));if(lw14Enabled()&&s===7)return lw14Cooking(v);")
 // Recheck support-skill access, even for in-progress trips. No movement
 // can supply a missing quest flag. Do not cancel an already started pulse.
 before("if(v.studyTrip16&&studyPulse16(v))return;",
  `if(lw14Enabled()&&v.studyTrip16&&(!questAllows20(b,v.studyTrip16.s)||
      v.outing14&&(v.outingTeam14!==teamFor22(b)||last.seconds>=v.outing14.until))){
    studyTrips16=Math.max(0,studyTrips16-1);v.studyTrip16=null;v.studyNav17=null;
    if(v.outing14)lw14Cancel(v);r.curriculum12=null;mark11(r);
   }`)
 after('function studyStart16(v,s){',
  'if(lw14Enabled()&&!questAllows20(v.b,s))return false;')
 before('if(!known.length)return false;var route=route20(r,s,from,known,maps);',
  `if(lw14Enabled()&&v.site14){
    known=maps.nodes.filter(function(n){
     return (v.site14.bank?n.name.indexOf('bank:')===0:n.name===v.site14.name)&&
      trainingGraph16.distance(from,n)>8&&(!v.studyDenied16||!(v.studyDenied16[n.name]>age))
    }).map(function(n){return n.name});
   }`)
 edit("v.r11.curriculum12={skill:t.s,until:age+180};",
  "v.r11.curriculum12={skill:lw14Enabled()&&v.outing14?7:t.s,until:age+180};")
 // A level-80 fisher who just began Cooking needs an edible catch at level 1.
 edit('if(f.getLevel()<=level)xp=Math.max(xp,Number(f.getExperience()))',
  'if(f.getLevel()<=level&&(!lw14Enabled()||!v.outing14||LW14Outing.recipe(Number(f.getId()),Math.min(b.getSkills().getLevel(7),b.getSkills().getStaticLevel(7)))))xp=Math.max(xp,Number(f.getExperience()))')
 edit('if(!row.ready&&supplyPossible126(v,need)){',
  'if(!row.ready&&(lw14Enabled()?lw14FishSupplies(v,need):supplyPossible126(v,need))){')
 edit('r=tierFish17(v,lv);if(!r)return gatherGoal15(v,s);',
  'r=tierFish17(v,lv);if(!r)return lw14Enabled()&&v.outing14?false:gatherGoal15(v,s);')
 after("if(s===7){\n  n=stationOf12(v,'cook');",
  "  if(lw14Enabled())return lw14Cooking(v);")
 before('if(delta>0){if(p.skill===22)houseSave127(b,r);',
  `var result14=lw14Enabled()&&p.input14?lw14Result(v,p):'';
   if(result14==='unverified'){
    qaReport(v,'unverified_cooking',p.output);
    v.pending12=null;mark11(r);capture(b,r,true);return false;
   }`)
 before("else if(delta===0&&made19){qaReport(v,'produced_no_xp',p.output)}",
  "else if(result14==='burnt'){qaReport(v,'burnt',p.output)}")
 // A missing scene, busy path budget or active order are pending, not
 // evidence of a failed recipe. Route workers to existing stock first.
 after("function need12(v,needs){",
  ` if(lw14Enabled()&&!v.activity14&&!v.nativeTrade14&&!v.pending12&&!v.hunterTrip126){
    var wanted14=Object.keys(needs).some(function(k){
      return needs[k]>v.b.getInventory().getAmount(+k)&&lw14Held(v,+k)>0;
    });
    if(wanted14){
     var response14=lw14Bank(v,needs);
     if(response14==='ready'){v.r11.want12=null;return true}
     if(response14==='walking'){
      var deficit14={};Object.keys(needs).forEach(function(k){
       var missing14=needs[k]-v.b.getInventory().getAmount(+k);
       if(missing14>0)deficit14[k]=missing14;
      });
      v.r11.want12=deficit14;mark11(v.r11);return false;
     }
    }
   }`)
 before("say('Mood | caution '+Math.round(c.emotion.fear)",
  "if(lw14Enabled())say('World 1.4 | '+LW14Skills.summary(r));")
 before("say('Cognitive bots 1.2.2 | '",
  "if(lw14Enabled())say('World 1.4 | plans '+lw14Counts.plans+' | cooked '+lw14Counts.cooked+' | burnt '+lw14Counts.burnt+' | deferred '+lw14Counts.deferred);")
 return text
}
function modules(){
 return ['Outing','Skills','Journey','Market','Community','Bridge'].map(name=>
  fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8').replace(/\r\n/g,'\n')).join('\n')
}
function compose(source,enable){
 if(digest(source)!==base)throw Error('Unverified reference. Only Cognitive Bots 1.2.2 is supported for isolated testing.')
 let code=source.toString('utf8')
 for(const transform of [skills,require('./market.cjs'),require('./journey.cjs'),require('./community.cjs')])code=transform(code)
 const first="(function(){\n'use strict';\n"
 if(!code.startsWith(first))throw Error('Unknown module entry point')
 const js=first+'var lw14Configured='+(enable===true?'true':'false')+';\n'+modules()+'\n'+code.slice(first.length)
 new vm.Script(js,{filename:'Autonomy14.reference.js'})
 return js
}
module.exports={compose,digest,base,modules}
if(require.main===module){
 const ref=fs.readFileSync('dev/Autonomy122.js')
 for(const enabled of [false,true]){
  const code=compose(ref,enabled)
  console.log('Reference compile PASS | enabled='+enabled+' | SHA-256 '+digest(code))
  if(process.argv.includes('--scratch'))fs.writeFileSync('dev/Autonomy14.'+(enabled?'on':'off')+'.js',code)
 }
}
