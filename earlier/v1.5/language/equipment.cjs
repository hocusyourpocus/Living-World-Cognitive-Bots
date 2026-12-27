'use strict'
// Original English game vocabulary. Each family specifies the applicable materials,
// heads and number forms. A label is vocabulary only, never an assertion about
// the installed content, an item ID, its exchange status or its crafting recipe.
module.exports=function(add){
 const merged=new Map()
 const parts=t=>t.split('|')
 const row=(skill,terms,kind='item')=>{
  const [label,...aliases]=[...new Set(terms)]
  if(!merged.has(label))merged.set(label,{kind,forms:new Set(),links:new Set()})
  const record=merged.get(label)
  aliases.forEach(a=>record.forms.add(a))
  if(skill)record.links.add('skill.'+skill)
 }
 function list(skill,lines){
  for(const line of lines.trim().split('\n'))row(skill,parts(line.trim()))
 }
 function family(skill,prefix,heads){
  for(const head of heads)row(skill,parts(prefix).flatMap(p=>parts(head).map(h=>p+' '+h)))
 }
 const metal=['bronze','iron','steel','mithril|mith','adamant|addy','rune']
 const plate=['platebody|platebodies|plate|plate body|plate bodies','platelegs|plate legs|legs','plateskirt|plateskirts|plate skirt|plate skirts|skirt|skirts',
   'kiteshield|kiteshields|kite|kites|kite shield|kite shields','full helm|full helms|full helmet|full helmets']
 const basic=['med helm|med helms|medium helm|medium helms|medium helmet|medium helmets|med','sq shield|sq shields|square shield|square shields|square|sq',
  'chainbody|chainbodies|chainmail|chain body|chain bodies|chain','mace|maces','battleaxe|battleaxes|battle axe|battle axes|baxe|baxes',
  'warhammer|warhammers|war hammer|war hammers','sword|swords|shortsword|shortswords|short sword|short swords',
  '2h sword|2h swords|two handed sword|two handed swords|2h|2hs','halberd|halberds|hally|hallys',
  'claws|claw set','boots|pair of boots','spear|spears']
 const extra=['scimitar|scimitars|scim|scims|scimmy|scimmies','dagger|daggers|dag|dags','longsword|longswords|long sword|long swords|long|longs',
 'axe|axes|hatchet|hatchets']
 for(const m of metal.concat('black','white','dragon|d')){
  if(m==='dragon|d'){
   // The dragon tier has gaps. Do not make a dragon kiteshield or generic dragon sword.
   family('attack',m,[...plate.slice(0,3),plate[4],...basic.filter((_,i)=>![4,5].includes(i)),...extra])
  }else{
   family('smithing',m,[...plate,...basic.filter((_,i)=>i!==11||m!=='white'),...extra])
  }
  if(m!=='white'){
   const venom=['dagger','spear']
   if(m!=='dragon|d'&&m!=='black')venom.push('knife','dart','arrow','javelin')
   if(m==='black')venom.push('knife','dart')
   if(m==='dragon|d')venom.push('dart','arrow')
   for(const w of venom){
    const many=w==='knife'?'knives':w+'s'
    const names=parts(m).map(x=>x+' '+w)
    for(const [poison,suffix] of [['poisoned','p'],['extra poisoned','extra poison'],['super poisoned','super poison']]){
     const terms=names.flatMap(n=>[poison+' '+n,poison+' '+n.slice(0,-w.length)+many,n+' '+suffix])
     if(m==='dragon|d'&&w==='dagger'){
      if(suffix==='p')terms.push('ddp')
      if(suffix==='super poison')terms.push('dds')
     }
     row('herblore',terms)
    }
   }
  }
 }
 for(const m of metal){
  family('smithing',m,['nails|nail','arrowtips|arrow tips|arrowhead|arrowheads','dart tip|dart tips|darttip|darttips','bolts unf|unfinished bolts|unfeathered bolts','hasta|hastas'])
  family('ranged',m,['knife|knives|throwing knife|throwing knives','dart|darts','javelin|javelins|jav|javs','brutal|brutals|brutal arrow|brutal arrows','bolts|bolt'])
 }
 for(const m of metal.concat('blurite')){
  family('fletching',m,['crossbow|crossbows|cross bow|cross bows|xbow|xbows|c bow|c bows',
   'crossbow u|unstrung crossbow|unstrung crossbows|unstrung xbow|unstrung xbows',
   'limbs|crossbow limbs|xbow limbs'])
 }
 list('ranged',[
  'black knife|black knives|black throwing knife|black throwing knives','black dart|black darts','black brutal|black brutals|black brutal arrows',
  'dragon arrow|dragon arrows|d arrows','dragon arrowtips|dragon arrow tips|d arrowtips|d arrow tips',
  'dragon dart|dragon darts|d darts','dragon dart tip|dragon dart tips|d dart tips',
  'broad arrow|broad arrows|broads','broad arrowheads|broad arrow heads|broad arrow tips',
  'broad bolts|broad tipped bolts|broad bolt','unfinished broad bolts|broad bolts unf',
  'bone bolts|bone bolt','blurite bolts|blurite bolt','silver bolts|silver bolt','barbed bolts|barbed bolt',
  'barb bolttips|barb bolt tips','mith grapple|mithril grapple|mith grapples','dark bow|dark bows|dbow|d bow','ogre bow|ogre bows',
  'comp ogre bow|comp ogre bows|composite ogre bow','ogre arrow|ogre arrows','flighted ogre arrow|flighted ogre arrows',
  'wolfbone arrowtips|wolf bone arrow tips','dorgeshuun crossbow|dorgeshuun xbow|bone crossbow|bone xbow',
  'karils bolt rack|bolt rack|bolt racks','crystal bow|crystal bows','crystal seed|crystal seeds',
  'cannonball|cannonballs|cannon ball|cannon balls|cballs','cannon base|cannon bases','cannon stand|cannon stands',
  'cannon barrels|cannon barrel','cannon furnace|cannon furnaces','dwarf multicannon|dwarf cannon|multicannon|dwarven cannon',
  'ava accumulator|avas accumulator|accumulator','ava attractor|avas attractor|attractor','archer helm|archer helmets|archer helms',
  'robin hood hat|robin hood hats|robin hat','ranger boots|rangers boots|ranger boot','archers ring|archer ring|archers rings'
 ].join('\n'))
 for(const gem of ['opal','pearl','jade','red topaz|topaz','sapphire|saph','emerald','ruby','diamond|dia','dragonstone|dstone','onyx']){
  family('fletching',gem,['bolt tips|bolt tip|bolttips|bolttip','bolts|bolt'])
  row('magic',parts(gem).flatMap(g=>['enchanted '+g+' bolts','enchanted '+g+' bolt',g+' bolts e',g+' bolt e']))
 }
 for(const material of ['oak','willow','maple','yew','magic|mage']){
  for(const type of ['short','long']){
   const bow=type+'bow'
   family('fletching',material,[bow+'|'+bow+'s|'+type+' bow|'+type+' bows'])
   row('fletching',parts(material).flatMap(m=>['unstrung '+m+' '+bow,'unstrung '+m+' '+bow+'s',m+' '+bow+' u',m+' '+type+' bow u']))
  }
 }
 for(const m of ['willow','yew','magic'])family('ranged',m,['comp bow|composite bow|comp bows|composite bows'])
 for(const m of ['wooden','oak','willow','teak','maple','mahogany','yew'])family('fletching',m,['stock|stocks|crossbow stock|crossbow stocks|xbow stock'])
 list('fletching',[
  'arrow shaft|arrow shafts|shaft|shafts','headless arrow|headless arrows','crossbow string|crossbow strings|xbow string|xbow strings',
  'unstrung shortbow|shortbow u|unstrung shortbows','unstrung longbow|longbow u|unstrung longbows','sinew|sinews',
  'achey tree logs|achey log|achey logs'
 ].join('\n'))
 // Decorated armour is specified by material and ornament, never by price.
 for(const m of ['black','adamant|addy','rune']){
  for(const head of plate){
   for(const [prefix,suffix] of [['trimmed','t'],['gold trimmed','g']]){
    const terms=[]
    for(const mat of parts(m)){
     for(const name of parts(head).slice(0,3))terms.push(prefix+' '+mat+' '+name,mat+' '+name+' '+suffix)
    }
    row('defence',terms)
   }
  }
 }
 for(const m of ['saradomin|sara','zamorak|zammy','guthix']){
  family('defence',m,plate)
  family('ranged',m,['coif|coifs|dhide coif','body|bodies|dhide body|dragonhide body','chaps|dhide chaps|dragonhide chaps','bracers|vambraces|dhide bracers'])
  family('prayer',m,['mitre|mitres','stole|stoles','crozier|croziers','cloak|cloaks','robe top|robe tops','robe legs|robe bottoms','page|pages|book pages'])
  family('magic',m,['staff|staves|god staff','cape|capes|god cape'])
  if(m!=='guthix')family('attack',m,['godsword|godswords|god sword|god swords','hilt|hilts'])
 }
 for(const m of ['green','blue','red','black']){
  family('crafting',m,['dragonhide|dragonhides|dragon hide|dragon hides|d hide|d hides|dhide|dhides','dragon leather|d leather'])
  const hides=['dragonhide','dragon hide','dhide','d hide']
  for(const head of ['body|bodies','chaps','vambraces|vambs|bracers']){
   row('ranged',hides.flatMap(h=>parts(head).map(k=>m+' '+h+' '+k)))
  }
 }
 for(const m of ['green','blue']){
  for(const head of ['body','chaps']){
   for(const [prefix,suffix] of [['trimmed','t'],['gold trimmed','g']]){
    row('ranged',['dragonhide','dhide','d hide'].flatMap(h=>[prefix+' '+m+' '+h+' '+head,m+' '+h+' '+head+' '+suffix]))
   }
  }
 }
 family('defence','gilded',plate)
 family('crafting','leather',['body|bodies|armour|armor','chaps|legs','vambraces|vambs','cowl|cowls'])
 family('ranged','snakeskin|snake skin',['body|bodies','chaps|legs','vambraces|vambs','boots','bandana|bandanas'])
 list('crafting',[
  'snake hide|snake hides|snakes hide','snakeskin|snakeskins|snake skin','hardleather body|hard leather body|hardleather bodies',
  'studded body|studded bodies|studded leather body','studded chaps|studded leather chaps','steel studs|studs','coif|coifs|leather coif'
 ].join('\n'))
 const sets=[
  ['ahrims|ahrim',['hood|hoods','staff|staves','robetop|robetops|robe top|top','robeskirt|robeskirts|robe skirt|skirt|bottom']],
  ['dharoks|dharok|dh',['helm|helms|helmet','greataxe|great axe|axe','platebody|body|plate','platelegs|plate legs|legs']],
  ['guthans|guthan',['helm|helms|helmet','warspear|war spear|spear','platebody|body|plate','chainskirt|chain skirt|skirt']],
  ['karils|karil',['coif|coifs','crossbow|crossbows|xbow','leathertop|leather top|top','leatherskirt|leather skirt|skirt']],
  ['torags|torag',['helm|helms|helmet','hammers|hammer','platebody|body|plate','platelegs|plate legs|legs']],
  ['veracs|verac',['helm|helms|helmet','flail|flails','brassard|brassards|body','plateskirt|plate skirt|skirt']]
 ]
 for(const [name,heads] of sets){
  family('defence',name,heads)
  row('defence',parts(name).flatMap(n=>[n+' set','full '+n,n+' armour',n+' armor']))
 }

 for(const name of ['bandos','armadyl|arma'])family('attack',name,['godsword|godswords|god sword|god swords','hilt|hilts'])
 list('attack',[
  'armadyl godsword|ags','bandos godsword|bgs','zamorak godsword|zgs','saradomin godsword|sgs',
  'godsword blade|god sword blade|godsword blades','godsword shard|godsword shards|god sword shards',
  'zamorakian spear|zamorak spear|zammy spear|zspear','saradomin sword|sara sword|sara swords',
  'granite maul|granite mauls|gmaul|g maul','granite mace|granite maces','abyssal whip|abyssal whips|abby whips',
  'dragon longsword|d long|dlong','dragon battleaxe|dbaxe|d baxe','dragon halberd|dhally|d hally','dragon mace|dmace|d mace',
  'dragon claws|dclaws|d claws','dragon scimitar|dscimmy|d scims','dragon spear|dspear','dragon 2h sword|d2h',
  'dragon dagger|ddagger','barrelchest anchor|barrel chest anchor','obsidian maul|obby maul|obby mauls|tzhaar ket om',
  'obsidian sword|obby sword|toktz xil ak','obsidian knife|obby knife|toktz xil ek','obsidian mace|obby mace|tzhaar ket em',
  'berserker ring|berserker rings|zerker ring|b ring','warrior ring|warrior rings'
 ].join('\n'))
 list('defence',[
  'bandos chestplate|bandos chestplates|bandos platebody|bandos body|bcp','bandos tassets|bandos legs|tassets','bandos boots|bandos boot',
  'armadyl helmet|armadyl helm|arma helm','armadyl chestplate|arma chestplate|arma body|acp','armadyl chainskirt|armadyl skirt|arma skirt',
  'dragonfire shield|dragon fire shield|dfs','anti dragon shield|antidragon shield|anti dragonfire shield|anti dragon fire shield',
  'draconic visage|draconic visages|visage|visages','shield left half|left shield half|left half of shield','shield right half|right shield half|right half of shield',
  'dragon boots|dragon boot|dboots|d boots','dragon platelegs|dlegs','dragon platebody|dplate','dragon sq shield|dsq','dragon med helm|dmed',
  'helm of neitiznot|neitiznot helm|neit helm|nezzy helm','berserker helm|berserker helmet|zerker helm','warrior helm|warrior helmet',
  'granite body|granite bodies|granite platebody','granite helm|granite helmet','granite shield|granite shields','granite legs|granite platelegs',
  'obsidian shield|obby shield|toktz ket xil','obsidian cape|obby cape|obby capes','fire cape|fire capes|firecape|firecapes',
  'legends cape|cape of legends','team cape|team capes','spotted cape|spotted capes','spottier cape|spottier capes',
  'ring of life|rings of life|life ring','ring of wealth|rings of wealth|wealth ring|row ring',
  'crystal shield|crystal shields','fremennik shield|fremmy shield','mirror shield|mirror shields',
  'spirit shield|spirit shields','blessed spirit shield|blessed spirit shields','holy elixir|holy elixirs',
  'barrows gloves|barrow gloves|b gloves','klanks gauntlets|klank gauntlets','chaos gauntlets|chaos gaunts','cooking gauntlets|cooking gaunts',
  'goldsmith gauntlets|goldsmithing gauntlets|goldsmith gaunts','penance gloves|penance glove','boots of lightness|lightness boots'
 ].join('\n'))
 for(const m of ['divine','elysian|ely','arcane','spectral'])family('defence',m,['spirit shield|spirit shields|shield','sigil|sigils'])
 for(const m of metal.concat('black','white','dragon|d')){
  if(m!=='dragon|d'&&m!=='white')family('defence',m,['defender|defenders'])
  family('defence',m,['gloves|pair of gloves'])
 }
 for(const name of ['strength|str','attack|att','defence|defense|def','hitpoints|hp','ranged|range','prayer|pray','magic|mage','cooking|cook','woodcutting|wc','fletching|fletch','fishing|fish','firemaking|fm','crafting|craft','smithing|smith','mining','herblore|herb','agility|agil','thieving','slayer|slay','farming|farm','runecrafting|rc','hunter','construction|con','summoning|summ']){
  const skill=parts(name)[0]
  family(skill,name,['cape|capes|skillcape|skill cape','hood|hoods|skill hood'])
  row(skill,parts(name).flatMap(n=>['trimmed '+n+' cape',n+' cape t','trimmed '+n+' skillcape']))
 }
 for(const elem of ['air','earth','water','fire']){
  row('magic',['staff of '+elem,'staves of '+elem,elem+' staff',elem+' staves'])
  family('magic',elem,['battlestaff|battlestaves|battle staff|battle staves|bstaff','orb|orbs|charged orb|charged orbs'])
  family('magic','mystic '+elem,['staff|staves|battlestaff'])
 }
 for(const e of ['mud','lava','steam']){
  family('magic',e,['battlestaff|battlestaves|battle staff|battle staves|bstaff'])
  family('magic','mystic '+e,['staff|staves|battlestaff'])
 }
 for(const e of ['mud','lava','steam','mist','dust','smoke'])family('runecrafting',e,['rune|runes'])
 for(const e of ['air','mind','water','earth','fire','body','cosmic','chaos','nature|nat','law','death','blood','omni']){
  family('runecrafting',e,['talisman|talismans|tally|tallies','tiara|tiaras'])
 }
 for(const size of ['small','medium|med','large','giant'])family('runecrafting',size,['pouch|pouches|essence pouch|ess pouch'])
 for(const m of ['mystic','dark mystic|black mystic','light mystic|white mystic']){
  family('magic',m,['hat|hats','robe top|robe tops|top|tops','robe bottom|robe bottoms|bottom|bottoms','gloves','boots'])
 }
 for(const tone of ['blue','black'])family('magic',tone,['wizard hat|wizard hats|wiz hat','wizard robe|wizard robes|wiz robe','skirt|skirts'])
 list('magic',[
  'battlestaff|battlestaves|battle staff|battle staves|bstaff|bstaves','staff|staves','magic staff|magic staves','ancient staff|ancient staves',
  'slayers staff|slayer staff|slayer staves','ibans staff|iban staff|staff of iban','dramen staff|dramen staves','lunar staff|lunar staves',
  'infinity hat|infinity hats','infinity top|infinity tops','infinity bottoms|infinity bottom',
  'infinity boots|infinity boot','infinity gloves|infinity glove','mages book|mage book','master wand|master wands','teacher wand|teacher wands',
  'apprentice wand|apprentice wands','beginner wand|beginner wands','seers ring|seer ring','farseer helm|farseer helmet','splitbark helm|splitbark helmet',
  'splitbark body|splitbark bodies','splitbark legs|splitbark leg armour','splitbark gloves|splitbark gauntlets','splitbark boots|splitbark boot',
  'teleport to house|house tab|house tabs|house teleport tablet|house teleport tablets|home tab|poh tab',
  'bones to peaches tablet|bones to peaches tablets|b2p tab|b2p tabs','bones to bananas tablet|bones to bananas tablets|b2b tab'
 ].join('\n'))
 for(const dest of ['varrock|varr','lumbridge|lumby','falador|fally','camelot|cammy','ardougne|ardy','watchtower']){
  family('magic',dest,['teleport tablet|teleport tablets|tab|tabs|tele tab|tele tabs|teletab|teletabs'])
 }
 list('crafting',[
  'gold bar|gold bars','silver bar|silver bars','gold ring|gold rings','gold necklace|gold necklaces','gold bracelet|gold bracelets','gold amulet|gold amulets',
  'unstrung gold amulet|gold amulet u','onyx|cut onyx|cut onyxes','uncut onyx|uncut onyxes','uncut opal|uncut opals','opal|opals|cut opal|cut opals',
  'jade|cut jade|cut jades','uncut jade|uncut jades','red topaz|cut red topaz','uncut red topaz|uncut topaz','onyx ring|onyx rings',
  'onyx necklace|onyx necklaces','onyx bracelet|onyx bracelets','onyx amulet|onyx amulets','ring of recoil|recoil ring|rings of recoil|recoils',
  'ring of forging|rings of forging|forging ring','ring of stone|rings of stone|stone ring','amulet of magic|magic ammy|magic amulet|mage ammy',
  'amulet of defence|amulet of defense|def ammy|defence amulet|defense amulet','amulet of strength|strength amulet|str ammy|strength ammy',
  'amulet of power|power amulet|power ammy','amulet of fury|amulets of fury|fury|furies|fury ammy','amulet of accuracy|accuracy amulet',
  'amulet of nature|nature amulet','amulet of glory|glory amulet|glory ammy','amulet of glory t|trimmed glory|trimmed amulet of glory',
  'salve amulet|salve ammy','salve amulet e|enchanted salve amulet|enchanted salve','berserker necklace|zerker necklace',
  'skills necklace|skill necklace|skills necklaces','binding necklace|binding necklaces','digsite pendant|digsite pendants',
  'phoenix necklace|phoenix necklaces','combat bracelet|combat bracelets|combat brace','regen bracelet|regeneration bracelet|regen bracelets',
  'bracelet of clay|clay bracelet|bracelets of clay','castle wars bracelet|cw bracelet|cw bracelets','inoculation brace|inoculation bracelet',
  'bracelet of the abyss|abyssal bracelet|abyss bracelet','holy symbol|holy symbols','unholy symbol|unholy symbols',
  'unblessed symbol|unblessed symbols','unpowered symbol|unpowered symbols','silver sickle|silver sickles','blessed silver sickle|silver sickle b',
  'bolt of cloth|bolts of cloth|cloth bolt','molten glass','glassblowing pipe|glass blowing pipe|glassblowing pipes',
  'bucket of sand|buckets of sand|sand bucket|sand buckets','soda ash|soda ashes','seaweed|sea weed','unpowered orb|unpowered orbs|uncharged orb',
  'beer glass|beer glasses','empty oil lamp|oil lamp|oil lamps','candle lantern|candle lanterns','oil lantern|oil lanterns',
  'bullseye lantern|bullseye lanterns|bulls eye lantern','sapphire lantern|sapphire lanterns','lantern lens|lantern lenses',
  'empty light orb|empty light orbs','light orb|light orbs','pot|empty pot|empty pots','bowl|bowls|empty bowl|empty bowls',
  'pie dish|pie dishes','plant pot|plant pots|flower pot|flower pots','unfired pot|unfired pots','unfired bowl|unfired bowls',
  'unfired pie dish|unfired pie dishes','unfired plant pot|unfired plant pots','chisel|chisels','shears|pair of shears'
 ].join('\n'))
 for(const gem of ['sapphire','emerald','ruby','diamond','dragonstone','onyx']){
  row('crafting',['unstrung '+gem+' amulet','unstrung '+gem+' amulets',gem+' amulet u'])
 }
 for(const shape of ['ring','necklace','amulet','bracelet','tiara','holy','unholy','sickle']){
  family('crafting',shape,['mould|moulds|mold|molds'])
 }
 for(const colour of ['red','blue','yellow','green','purple','orange']){
  family('crafting',colour,['dye|dyes','cape|capes'])
 }

 // Farm produce and growth stages are separate meanings. Do not attach a
 // harvest, yield or skill level to a word.
 for(const plant of ['potato','onion','cabbage','tomato','sweetcorn|sweet corn','strawberry','watermelon','barley','hammerstone','asgarnian','jute','yanillian','krandorian','wildblood','marigold','rosemary','nasturtium','woad','limpwurt','redberry','cadavaberry','dwellberry','jangerberry','whiteberry','poison ivy','cactus','belladonna','mushroom','spirit']){
  family('farming',plant,['seed|seeds'])
 }
 for(const [tree,seed] of [['oak','acorn|acorns|oak seed|oak seeds'],['willow'],['maple'],['yew'],['magic'],['apple'],['banana'],['orange'],['curry'],['pineapple'],['papaya'],['palm'],['calquat']]){
  if(seed)row('farming',parts(seed))
  else family('farming',tree,['tree seed|tree seeds|seed|seeds'])
  family('farming',tree,['seedling|seedlings|tree seedling|tree seedlings','sapling|saplings|tree sapling|tree saplings'])
 }
 for(const tree of ['oak','willow','maple','yew','magic'])family('farming',tree,['roots|root|tree roots'])
 for(const plant of ['hammerstone','asgarnian','yanillian','krandorian','wildblood'])family('farming',plant,['hops|hop'])
 for(const product of ['potatoes','onions','cabbages']){
  const stem=product==='potatoes'?'potato':product.slice(0,-1)
  row('farming',['sack of '+product,'sacks of '+product,stem+' sack',stem+' sacks'])
 }
 for(const fruit of ['apples','oranges','bananas','tomatoes','strawberries']){
  const stem=fruit==='tomatoes'?'tomato':fruit==='strawberries'?'strawberry':fruit.slice(0,-1)
  row('farming',['basket of '+fruit,'baskets of '+fruit,stem+' basket',stem+' baskets'])
 }
 list('farming',[
  'empty basket|basket|baskets|empty baskets','empty sack|sack|sacks|empty sacks','gardening trowel|gardening trowels|garden trowel|trowel',
  'plant cure|plant cures|plant cure potion','magic secateurs|magic shears','scarecrow|scarecrows','barley|barley crop','jute fibre|jute fibres|jute fibers',
  'marigolds|marigold','rosemary|rosemary sprig','nasturtiums|nasturtium','woad leaf|woad leaves','limpwurt root|limpwurt roots|limps',
  'redberries|redberry|red berries','cadava berries|cadavaberries|cadava berry','dwellberries|dwellberry|dwell berries',
  'jangerberries|jangerberry|janger berries','white berries|whiteberries|whiteberry','poison ivy berries|poison ivy berry',
  'curry leaf|curry leaves','calquat fruit|calquats|calquat','papaya fruit|papayas|papaya','bittercap mushroom|bittercap mushrooms',
  'cactus spine|cactus spines','cave nightshade|nightshade|belladonna','spirit sapling|spirit tree sapling|spirit saplings'
 ].join('\n'))
 for(const herb of ['guam','marrentill','tarromin','harralander','ranarr','toadflax','irit','avantoe','kwuarm','snapdragon','cadantine','lantadyme','dwarf weed','torstol']){
  row('herblore',[herb+' potion unf',herb+' unf','unfinished '+herb+' potion','unfinished '+herb+' potions',herb+' unfinished potion'])
  const more={guam:['guam leaf','guam leaves'],ranarr:['ranarr weed','ranarr weeds'],irit:['irit leaf','irit leaves']}
  row('herblore',['clean '+herb,herb,...(more[herb]||[])])
 }
 for(const p of ['defence|defense|def','fishing|fish','magic|mage','ranging|range','agility|agil','hunter','combat|cmb','summoning|summ','super attack|super att','super strength|super str','super defence|super defense|super def','super energy']){
  family('herblore',p,['potion|potions|pot|pots'])
 }
 for(const h of ['guam','marrentill','tarromin','harralander'])family('herblore',h,['tar|swamp tar'])
 list('herblore',[
  'anti fire potion|antifire potion|antifire potions|antifire|antifires|antifire pots|anti fire pots','super antipoison|super antipoisons|super anti poison|super anti|super antis',
  'antipoison|anti poison potion|antipots|anti pots','energy potion|energy pot','prayer potion|prayer pot|prayer pots|ppot|p pots',
  'attack potion|attack pot|attack pots|att pot','strength potion|strength pot|strength pots|str pot',
  'super restore|super restore potion|super restore potions|super restore pots','restore potion|restore potions|restore pot',
  'saradomin brew|saradomin brews|sara brew|sara brews','zamorak brew|zamorak brews|zammy brew|zammy brews',
  'weapon poison|weapon poisons|wep poison','weapon poison plus|extra strong weapon poison','weapon poison plus plus|super strong weapon poison',
  'guthix balance|guthix balance potion','relicyms balm|relicyms balms','antidote plus|antidote potion','antidote plus plus|antidote plus plus potion',
  'eye of newt|eyes of newt|newt eye|newt eyes','unicorn horn|unicorn horns|uni horn|uni horns','unicorn horn dust|ground unicorn horn|crushed unicorn horn',
  'red spiders eggs|red spider eggs|red spider egg','chocolate dust|ground chocolate','snape grass|snapegrass','goat horn dust|ground goat horn',
  'desert goat horn|desert goat horns|goat horn|goat horns','mort myre fungus|mort myre fungi|mort myre mushrooms','blue dragon scale|blue dragon scales',
  'dragon scale dust|ground blue dragon scale|crushed dragon scale','wine of zamorak|wines of zamorak|zammy wine|zammy wines',
  'crushed nest|crushed nests|crushed birds nest','birds nest|birds nests|bird nest|bird nests','potato cactus|potato cacti',
  'toads legs|toad legs|toad leg','swamp toad|swamp toads','swamp tar','swamp paste','coconut milk|vial of coconut milk',
  'coconut|coconuts','coconut shell|coconut shells','ground mud runes|ground mud rune','kebbit teeth|kebbit tooth','kebbit teeth dust|ground kebbit teeth',
  'gorak claw|gorak claws','gorak claw powder|ground gorak claw','clean snapdragon|snapdragon herb'
 ].join('\n'))
 for(const pie of ['redberry','meat','apple','garden','fish','admiral','wild','summer']){
  family('cooking',pie,['pie|pies'])
  row('cooking',['uncooked '+pie+' pie','uncooked '+pie+' pies','unbaked '+pie+' pie'])
  row('cooking',['half '+pie+' pie',pie+' pie half'])
 }
 for(const type of ['plain','meat','anchovy','pineapple']){
  family('cooking',type,['pizza|pizzas'])
  row('cooking',['half '+type+' pizza',type+' pizza half'])
 }
 for(const ingredient of ['butter','cheese','chilli','egg','mushroom','tuna']){
  const topping=ingredient==='butter'||ingredient==='cheese'
  row('cooking',topping?['potato with '+ingredient,'potatoes with '+ingredient,ingredient+' potato',ingredient+' potatoes']:[ingredient+' potato',ingredient+' potatoes'])
 }
 list('cooking',[
  'bucket of milk|buckets of milk|milk bucket|milk','pot of cream|pots of cream|cream','pat of butter|pats of butter|butter',
  'cheese|wheel of cheese|cheese wheel','egg|eggs|chicken egg|chicken eggs','chocolate bar|chocolate bars|choc bar|choc bars',
  'cake tin|cake tins','uncooked cake|uncooked cakes','chocolate cake|chocolate cakes|choc cake','slice of cake|slices of cake|cake slice|cake slices',
  'chocolate slice|chocolate slices|slice of chocolate cake','grapes|bunch of grapes','jug|jugs|empty jug|empty jugs',
  'jug of wine|jugs of wine|wine jug','unfermented wine|unfermented wines','bad wine|jug of bad wine',
  'pizza base|pizza bases','incomplete pizza|incomplete pizzas','uncooked pizza|uncooked pizzas','pastry dough|pastry','pie shell|pie shells',
  'stew|stews|bowl of stew','spicy stew|spicy stews','curry|curries|bowl of curry','pot of spice|pots of spice|spice',
  'chilli con carne|chili con carne','egg and tomato|egg and tomatoes','tuna and corn|tuna and sweetcorn','mushroom and onion|mushrooms and onions',
  'baked potato|baked potatoes','bowl of water|bowls of water|water bowl','bowl of hot water|bowls of hot water|hot water bowl',
  'pineapple|pineapples','pineapple ring|pineapple rings',
  'pineapple chunks|pineapple chunk','cooking apple|cooking apples|apple|apples','banana|bananas','orange|oranges','lemon|lemons','lime|limes',
  'orange chunks|orange chunk','lemon chunks|lemon chunk','lime chunks|lime chunk','orange slices|orange slice','lemon slices|lemon slice','lime slices|lime slice',
  'cocktail shaker|cocktail shakers','cocktail glass|cocktail glasses','fruit blast|fruit blasts','pineapple punch|pineapple punches',
  'wizard blizzard|wizard blizzards','short green guy|short green guys','choc saturday|chocolate saturday','drunk dragon|drunk dragons',
  'blurberry special|blurberry specials','gianne dough|giannes dough','gnome spice|gnome spices','equa leaves|equa leaf',
  'toad crunchy|toad crunchies','worm crunchy|worm crunchies','chocchip crunchies|chocolate chip crunchies','spicy crunchies|spicy crunchy',
  'worm batta|worm battas','toad batta|toad battas','cheese and tomato batta|cheese tomato batta','fruit batta|fruit battas','vegetable batta|veg batta',
  'tangled toads legs|tangled toad legs','worm hole|worm holes','veg ball|veg balls','chocolate bomb|chocolate bombs|choc bomb',
  'raw beef|uncooked beef','raw rat meat|uncooked rat meat','raw bear meat|uncooked bear meat','raw chicken|uncooked chicken',
  'cooked chicken|roast chicken','cooked meat|roast meat','raw rabbit|uncooked rabbit','cooked rabbit|roast rabbit','raw chompy|raw chompy bird',
  'cooked chompy|cooked chompy bird','raw bird meat|uncooked bird meat','roast bird meat|roasted bird meat','raw beast meat|uncooked beast meat',
  'roast beast meat|roasted beast meat','karambwan|karambwans','karambwanji|raw karambwanji','lava eel|lava eels','slimy eel|slimy eels',
  'cave eel|cave eels','fish offcuts|fish offcut','leaping trout|barbarian trout','leaping salmon|barbarian salmon','leaping sturgeon|barbarian sturgeon',
  'roe|fish roe','caviar|sturgeon caviar','fishbowl|fish bowl|fish bowls'
 ].join('\n'))

 list('prayer',[
  'bat bones|bat bone','wolf bones|wolf bone','baby dragon bones|baby dragon bone|baby d bones|babydragon bones','burnt bones|burned bones',
  'jogre bones|jogre bone','ogre bones|ogre bone','fayrg bones|fayrg bone','raurg bones|raurg bone','ourg bones|ourg bone',
  'dagannoth bones|dagannoth bone|dag bones','wyvern bones|wyvern bone','monk robe|monks robe|monk robes',
  'monk robe top|monks robe top','holy book|saradomin book|sara book','unholy book|zamorak book|zammy book','book of balance|guthix book',
  'prayer book|prayer books','ectophial|ecto phial','ecto token|ecto tokens|ectotokens','bucket of slime|buckets of slime|slime bucket','pot of bonemeal|pots of bonemeal|bonemeal'
 ].join('\n'))
 list('hunter',[
  'butterfly net|butterfly nets','butterfly jar|butterfly jars','magic butterfly net|magic butterfly nets','impling jar|impling jars',
  'imp repellent|imp repellant','magic box|magic boxes','teasing stick|teasing sticks','noose wand|noose wands','rabbit snare|rabbit snares',
  'chinchompa|chinchompas|chin|chins','red chinchompa|red chinchompas|red chin|red chins',
  'swamp lizard|swamp lizards','orange salamander|orange salamanders|orange sally','red salamander|red salamanders|red sally','black salamander|black salamanders|black sally',
  'polar kebbit fur|polar kebbit furs','common kebbit fur|common kebbit furs','feldip weasel fur|feldip weasel furs','desert devil fur|desert devil furs',
  'spotted kebbit fur|spotted kebbit furs','dashing kebbit fur|dashing kebbit furs','kebbit claws|kebbit claw','kebbit spike|kebbit spikes',
  'long kebbit spike|long kebbit spikes','barb tailed harpoon|barb tail harpoon','hunters crossbow|hunter crossbow|hunters xbow',
  'kebbit bolt|kebbit bolts','long kebbit bolt|long kebbit bolts','rabbit foot|rabbits foot|rabbit feet','strung rabbit foot|strung rabbits foot',
  'graahk fur|graahk furs','kyatt fur|kyatt furs','larupia fur|larupia furs','tatty graahk fur|tatty graahk furs','tatty kyatt fur|tatty kyatt furs','tatty larupia fur|tatty larupia furs'
 ].join('\n'))
 for(const p of ['graahk','kyatt','larupia'])family('hunter',p,['headdress|headdresses|headgear','top|tops','legs|legwear'])
 for(const p of ['polar','wood','jungle','desert'])family('hunter',p,['camo top|camouflage top','camo legs|camouflage legs'])
 for(const p of ['baby','young','gourmet','earth','essence','eclectic','nature','magpie','ninja','dragon'])family('hunter',p,['impling jar|impling jars|impling in a jar'])
 for(const c of ['red','orange','yellow','blue','black'])family('hunter',c,['feather|feathers'])
 list('summoning',[
  'spirit shard|spirit shards|summoning shards','spirit shard pack|spirit shard packs|shard pack|shard packs','summoning pouch|summoning pouches',
  'summoning scroll|summoning scrolls|familiar scroll',
  'proboscis|proboscises','granite|piece of granite','obsidian charm|obsidian charms',
  'talon beast charm|talon beast charms','abyssal charm|abyssal charms','ravager charm|ravager charms','shifter charm|shifter charms',
  'spinner charm|spinner charms','torcher charm|torcher charms','barker toad pouch|barker toad pouches'
 ].join('\n'))
 // A pouch is the carried item. A summoned creature is a different concept.
 for(const familiar of [
  'spirit wolf','dreadfowl','spirit spider','thorny snail','granite crab','spirit mosquito','desert wyrm','spirit scorpion','spirit tz kih','albino rat','spirit kalphite',
  'compost mound','giant chinchompa','vampire bat','honey badger','beaver','void ravager','void shifter','void spinner','void torcher','bronze minotaur','bull ant',
  'macaw','evil turnip','spirit cockatrice','iron minotaur','pyrelord','magpie','bloated leech','spirit terrorbird|terrorbird|terror bird','abyssal parasite','spirit jelly',
  'steel minotaur','ibis','spirit graahk|graahk','spirit kyatt|kyatt','spirit larupia|larupia','karamthulhu overlord','smoke devil','abyssal lurker','spirit cobra','stranger plant',
  'mithril minotaur|mith minotaur','barker toad','war tortoise|war tort','bunyip','fruit bat','ravenous locust','arctic bear','phoenix','obsidian golem',
  'granite lobster','praying mantis','adamant minotaur|addy minotaur','forge regent','talon beast','giant ent','fire titan','moss titan','ice titan','hydra','spirit dagannoth',
  'lava titan','swamp titan','rune minotaur','unicorn stallion|unicorn','geyser titan','wolpertinger','abyssal titan','iron titan','pack yak|yak','steel titan'
 ])family('summoning',familiar,['pouch|pouches'])
 list('construction',[
  'saw|saws','crystal saw|crystal saws','hammer|hammers','limestone|limestones','limestone brick|limestone bricks','marble block|marble blocks',
  'gold leaf|gold leaves','magic stone|magic stones','bagged nice tree|bagged nice trees','bagged oak tree|bagged oak trees',
  'bagged willow tree|bagged willow trees','bagged maple tree|bagged maple trees','bagged yew tree|bagged yew trees',
  'bagged magic tree|bagged magic trees','rope|ropes','clockwork|clockworks','clockwork cat|clockwork cats','toy mouse|toy mice',
  'toy soldier|toy soldiers','toy doll|toy dolls','marble block|block of marble'
 ].join('\n'))
 for(const metalType of ['bronze','iron','steel','mithril|mith','adamant|addy','rune','black','dragon|d']){
  if(metalType!=='dragon|d'&&metalType!=='black')family('mining',metalType,['pickaxe|pickaxes|pick|picks|pick axe|pick axes'])
 }
 list('slayer',[
  'slayer helmet|slayer helm|slayer helmets|slay helm','black mask|black masks','facemask|face mask|facemasks|face masks',
  'earmuffs|ear muffs','nose peg|nosepeg|nose pegs','spiny helmet|spiny helm','slayer bell|slayer bells','insulated boots|insulated boot',
  'rock hammer|rock hammers','bag of salt|bags of salt','ice cooler|ice coolers','fishing explosive|fishing explosives',
  'rock thrown hammer|rock thrownhammer|rock thrownhammers','witchwood icon|witchwood icons','enchanted gem|enchanted gems|slayer gem',
  'ring of slaying|rings of slaying|slayer ring|slayer rings','leaf bladed sword|leafbladed sword|leaf bladed swords','leaf bladed spear|leafbladed spear|leaf bladed spears',
  'desert boots|desert boot','mystic gloves|mystic glove'
 ].join('\n'))
 // Fold repeated spellings from the same family. Canonical names win over
 // informal aliases when they disagree. The parent compiler checks old rows too.
 const seen=new Set(merged.keys())
 for(const [label,r] of merged){
  const aliases=[]
  for(const f of r.forms)if(!seen.has(f)){seen.add(f);aliases.push(f)}
  add(r.kind,label,aliases,[...r.links])
 }

}
