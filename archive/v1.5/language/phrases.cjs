'use strict'
// Original short, typed utterances. No generated numbers, typo padding,
// player names or mechanically varied greetings and punctuation.
// Lower rank = higher priority. All distribution tiers use one shared index.
// "out" entries are available to the planner only for matching verified facts.
module.exports=function phrases(rows,put){
 const teamGames=new Set('castle wars|pest control|fishing trawler|clan wars|fight pits|barrows|bounty hunter|duel arena|blast furnace|pyramid plunder|rat pits|fist of guthix|great orb project|stealing creation|trouble brewing|barbarian assault|vinesweeper|brimhaven agility arena|soul wars|temple trekking|gnome ball|team pking|boss hunting|dragon hunting|hide and seek|group fishing|clan war practice|clan pking|chompy hunting|penguin hide and seek'.split('|'))
 const schools={attack:'att',defence:'def',strength:'str',hitpoints:'hp',ranged:'range',prayer:'pray',magic:'mage',cooking:'cook',woodcutting:'wc',fletching:'fletch',fishing:'fish',firemaking:'fm',crafting:'craft',smithing:'smith',mining:'mining',herblore:'herb',agility:'agil',thieving:'thieving',slayer:'slay',farming:'farm',runecrafting:'rc',hunter:'hunt',construction:'con',summoning:'summ'}
 const seafood=new Set('shrimp|crayfish|anchovy|sardine|herring|mackerel|cod|pike|trout|salmon|tuna|lobster|swordfish|bass|shark|monkfish|manta ray|sea turtle'.split('|'))
 const plainPlace=new Set('varrock|lumbridge|catherby|edgeville|draynor village|port sarim|al kharid|falador|karamja|seers village|camelot|ardougne|east ardougne|west ardougne|brimhaven|rimmington|taverley|burthorpe|shilo village|yanille|canifis|rellekka|zanaris|morytania|misthalin|asgarnia|kandarin|barbarian village|lumbridge swamp|lumbridge castle|draynor manor|tzhaar city|varrock palace|ape atoll|miscellania|port phasmatys'.split('|'))
 const hubs=new Set('bank|grand exchange|fishing guild|cooking guild|crafting guild|mining guild|ranging guild|lobby|supply shop|farm patch|anvil|furnace|fishing spot|altar|duel arena|mage arena|slayer tower'.split('|'))
 const destinations=new Set('wilderness|stronghold of security|gnome stronghold|gnome agility course|dwarven mine|slayer dungeon|fremennik isles|grand tree|abyss|river lum|abyss outer ring|abyss inner ring|stronghold of player safety|underground pass|kharidian desert|coal trucks|ancient cavern|guild of runecrafters|watchtower|kharazi jungle|mountain camp|gnome maze|ectofuntus|grand exchange entrance|grand exchange wall|grand exchange counter|grand exchange shortcut|dwarven pass|grand exchange plaza|house|shantay pass|lava maze|black knights fortress|white knights castle|rogues castle|dark warriors fortress|chaos tunnels|desert mining camp|bandit camp in the desert'.split('|'))
 function destination(x){
  const article=hubs.has(x)||destinations.has(x)||/ (guild|bank|docks|guild bank|guild entrance|mine|altar|course|dungeon|shrine|inn|shop|tower|furnace|range|patch|anvil|shop|store|pits|arena|gate|mill|market|caves|mine entrance|bridge|farm|quarry|outpost|pyramid|lair)$/.test(x)
  if(x==='house')return 'the house'
  if(/ bank$/.test(x)&&!x.startsWith('grand exchange'))return x
  if(/^(?:draynor|seers|varrock|edgeville|lumbridge|falador|ardougne|catherby|shilo|al kharid|ape atoll|yanille|canifis) /.test(x))return x
  return (article&&!x.startsWith('the ')||/ (stall|rocks|ladder|ditch|lever|portal|field|fishing spots|lobby|entrance|yews|maples|willows|tunnels|sewers|chest|party room|pub|swamp caves|canoe pond|obelis[k]|graveyard|crater|altar|dark altar|wall|camp|pen|range|spot|anvils|maze|gates|room|mill|area|courtyard)$/.test(x)?'the ':'')+x
 }
 function prep(x){return ((plainPlace.has(x)&&x!=='karamja'&&x!=='ape atoll'||/ (dungeon|caves|mine|swamp|city|village)$/.test(x)||x==='wilderness')?'in ':x==='karamja'||x==='ape atoll'||/ island$/.test(x)?'on ':'at ')+destination(x)}
 for(const row of rows){
  const x=row.label
  function emit(tag,rank,terms,base=x,ready=false,quality=''){
   for(const term of terms.split('|'))put(row,term.replace('#',base),tag,rank,quality,ready)
  }
  if(row.kind==='skill'){
   const mini=schools[x]
   for(const t of new Set([x,mini].filter(Boolean))){
    emit('level',1,'# lvl|# level|what level #|what lvl #|what level is your #|whats your # level|whats ur # lvl|your # level|ur # lvl|what lvl is ur #|how high is your #|how high is ur #|what level are you in #|what lvl r u in #|whats your # at|whats ur # at|how far along are you in #|where are you at with #',t)
    emit('goal',1,'# goal|# target|whats your # goal|whats ur # goal|what are you aiming for in #|what lvl are you going for in #|what level are you aiming for in #|got a # goal|what are you going for in #|how high are you taking #|what level do you want in #|how high are you aiming in #',t)
    emit('advice',1,'# tips|any # tips|tips for #|any advice for #|how do you train #|how do u train #|best way to train #|good way to train #|what do you do for #|what do u do for #|any tips on #|how should i train #|whats good for #|what works for #|any ideas for #|what would you suggest for #',t)
    emit('training',1,'you training #|are you training #|still training #|working on #|are you working on #|u training #|training # today|getting your # up|you doing #|doing # today|are you still doing #',t)
    emit('why',1,'why #|why train #|why are you training #|why are u training #|what are you training # for|whats the # grind for|why work on #',t)
    emit('eta',1,'how long left on #|how long till your next # level|how long till your # goal|how much longer on #|how long to go on #',t)
   }
   emit('doing',0,'training #|im training #|doing some #|working on my #|getting my # up|just training #|training # atm|mostly #|just doing some #|grinding #|doing a bit of #|back to #|im working on #|busy with #|doing # for now|trying to get my # up',x,true)
  }else if(row.kind==='quest'){
   emit('quest',0,'doing #|are you doing #|u doing #|still doing #|are you on #|you on #|working on #|are you working on #|questing on #|you still on #|is it #|started # yet')
   emit('questing',0,'im doing #|im on #|im working on #|working through #|busy with #',x,true)
  }else if(row.kind==='activity'&&teamGames.has(x)){
   for(const t of [x,...row.forms.filter(f=>f.send&&!f.retired&&f.text.length<=5&&f.text!=='pest'&&f.text!=='the').map(f=>f.text)]){
    emit('invite',1,'wanna do #|up for #|anyone up for #|anyone doing #|wanna join us for #|fancy #|join me for #|lets do #|come do #|anyone want to do #|who wants to do #|down for #|u up for #|join us for #|want to join me for #|who is up for #|want in on #|you coming to #|meet for #|anyone for #|wanna try #|feel like doing #|whos doing #',t)
   }
  }else if(row.kind==='location'){
   const loc=prep(x),dest=destination(x)
   emit('position',1,'#|im #|im over #|currently #',loc,true)
   emit('location',1,'are you #|you #|u #|are you still #|anyone #',loc)
   emit('directions',1,'how do i get to #|which way to #|how do i reach #',dest)
   emit('meet',1,'meet me #|can we meet #',loc)
  }else if(row.kind==='action'){
   emit('actionAdvice',1,'any tips for #|any advice on #|can you help with #|got any tips on #')
  }else if(row.kind==='creature'){
   const single=['king black dragon','kalphite queen','fishing tutor'].includes(x)
   const plural=single?'the '+x:x==='jad'||x==='sheep'?x:row.forms[0]&&row.forms[0].text||x
   emit('sighting',1,'where can i find #|have you seen #|where do i find #|seen # around|where should i look for #',plural)
  }else if(row.kind==='item'&&x!=='coins'){
   // Bind quotes to an item, never to an arbitrary previous offer. Distinguish
   // a request for stock from someone announcing their own goods for sale.
   if(!/^(?:raw |cooked |burnt )/.test(x)&&seafood.has(x)){
    const terms=row.forms.filter(f=>f.send&&!f.retired&&f.text!=='monks').map(f=>f.text)
    for(const t of [x,...terms])for(const state of ['raw','cooked']){
     const z=state+' '+t
     emit('price',0,'price of #|how much for #|going rate for #|pc #|# price|hm for #|price check on #|# price check',z,false,state)
     emit('buy',0,'wtb #|buying #|looking to buy #|anyone selling #|got any #|need #|can i buy #|looking for #|any # for sale|anyone got #',z,false,state)
     emit('sell',0,'selling #|wts #|anyone buying #|looking to sell #',z,false,state)
    }
   }
   // Keep base names for mass nouns and single pieces. Use explicit plural
   // spellings when a construction needs a countable plural.
   const forms=row.forms.filter(f=>f.send&&!f.retired).map(f=>f.text)
   const plural=forms.find(t=>t===x+'s'||t===x+'es'||t===x.replace(/y$/,'ies')||t.startsWith(x.split(' ')[0]+'s of '))
   const p=plural||x
   emit('price',1,'pc #|# price',x)
   emit('buy',1,'wtb #',p)
   emit('sell',1,'wts #',p)
   emit('price',2,'how much for #',p)
   emit('buy',2,'anyone selling #|buying #',p)
   emit('sell',2,'selling #|anyone buying #',p)
  }
 }
}
