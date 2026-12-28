'use strict'
// Local conversation vocabulary. A name does not assert access, location,
// level requirements, drops or support for a game action. The first column
// is the preferred noun or phrase. A vertical bar separates true variants.
module.exports=function(add){
 function terms(kind,lines,links=[]){
  for(const row of lines.trim().split('\n')){
   const [name,...other]=row.trim().split('|')
   if(name)add(kind,name,other,links)
  }
 }
 function skill(name,lines){terms('action',lines,['skill.'+name])}
 terms('location',`
varrock square|varrock town square|varrock centre|varrock center
varrock fountain|varrock square fountain
varrock museum|museum in varrock
varrock sewers|varrock sewer|sewers under varrock
varrock sawmill|varrock lumber yard|varrock lumberyard
varrock south gate|south varrock gate
varrock east gate|east varrock gate
varrock west gate|west varrock gate
varrock east mine|east varrock mine|varrock southeast mine|varrock se mine
varrock west mine|west varrock mine|varrock southwest mine|varrock sw mine
varrock rune shop|varrock magic shop
varrock sword shop|varrock sword store
west varrock anvils|varrock west anvils|west varrock anvil
grand exchange bank|ge bank|exchange bank
grand exchange entrance|ge entrance|ge gate
grand exchange wall|ge wall
grand exchange shortcut|ge shortcut
grand exchange counter|ge counter|exchange counter
grand exchange plaza|ge plaza
edgeville bridge|edge bridge
edgeville furnace|edge furnace
edgeville monastery|edge monastery|monastery west of edgeville
edgeville yews|edge yews
edgeville ditch|edge ditch
lumbridge courtyard|lumby courtyard|lumbridge castle courtyard
lumbridge kitchen|lumby kitchen|lumbridge castle kitchen
lumbridge cellar|lumby cellar|lumbridge castle cellar
lumbridge church|lumby church
lumbridge mill|lumby mill|lumbridge windmill
lumbridge cow field|lumby cow field|lumbridge cows|lumby cows
lumbridge chicken farm|lumby chicken farm|lumbridge chickens|lumby chickens
lumbridge sheep pen|lumby sheep pen|lumbridge sheep field
lumbridge swamp caves|lumby swamp caves|lumbridge caves
lumbridge swamp mine|lumby swamp mine
river lum|lum river
champions guild mine|champion guild mine
draynor market|draynor marketplace|draynor village market
draynor jail|draynor prison
draynor sewers|draynor sewer
draynor pig pen|draynor pigpen
draynor farm|draynor farms
draynor crossroads|draynor crossing
barbarian village river|barb village river
barbarian village fishing spot|barb village fishing spot|barb village fish spot
barbarian village mine|barb village mine
stronghold of player safety|player safety stronghold|sops
falador square|fally square|falador town square
falador park|fally park
falador party room|fally party room|party room
falador north gate|fally north gate|north falador gate
falador south gate|fally south gate|south falador gate
falador farm|fally farm
falador farm patch|fally patch|fally farm patch|falador farming patch
falador mine|fally mine
falador furnace|fally furnace
falador shield shop|fally shield shop
ice mountain|ice mt
white wolf mountain|white wolf mt|wwm
black knights fortress|black knight fortress
goblin village|goblin settlement
dwarven pass|dwarf tunnel|dwarven tunnel
asgarnian ice dungeon|ice dungeon|port sarim ice dungeon
rimmington mine|rimmy mine
rimmington portal|rimmy portal|rimmington house portal
port sarim docks|sarim docks|port sarim pier
port sarim jail|port sarim prison
taverley circle|druid circle|stone circle
taverley portal|tav portal|taverley house portal
burthorpe games room|burthorpe game room|games room
death plateau|death plateau pass
trollheim|trollheim mountain
troll stronghold|troll fortress
trollheim herb patch|troll stronghold patch|troll herb patch
mountain camp|fremennik mountain camp
entrana|entrana island
entrana dungeon|entrana cave
entrana docks|entrana pier
crandor|crandor island
crandor dungeon|crandor cave
karamja volcano|karamja mountain
karamja dungeon|karamja volcano dungeon|karamja volcano caves
musa point|musa point docks
karamja banana plantation|banana plantation
karamja fishing spot|karamja fish spot|karamja fishing pier
brimhaven portal|brim portal|brimhaven house portal
tai bwo wannai|tai bwo village|tai bwo wannai village
tai bwo wannai grove|hardwood grove
shilo bank|shilo village bank
shilo furnace|shilo village furnace
shilo gem mine|shilo gem rocks|shilo village gem mine
shilo river|shilo village river
karamja jungle
kharazi jungle|kharazi
khazard battlefield|battlefield of khazard
port khazard|khazard port|khazard docks
watchtower|yanille watchtower
yanille bank|~yannile bank
yanille portal|yanille house portal
yanille agility dungeon|yanille dungeon|agility dungeon
yanille food shop|yanille cooking shop
gu tanoth|gutanoth
ogre enclave|ogre cave
feldip hills|feldip|feldip hunting area
castle wars bank|cw bank|castlewars bank
castle wars lobby|cw lobby|castlewars lobby
fight caves entrance|fight cave entrance
ardougne market|ardy market|ardy square|ardougne marketplace
ardougne zoo|ardy zoo
ardougne castle|ardy castle
ardougne monastery|ardy monastery
ardougne north bank|north ardougne bank|ardy north bank|north ardy bank
ardougne south bank|south ardougne bank|ardy south bank|south ardy bank
ardougne farming patch|ardy patch|ardy farm patch
ardougne docks|ardy docks
ardougne church|ardy church
ardougne furnace|ardy furnace
ardougne sewers|ardy sewers
ardougne lever|ardy lever|east ardougne lever
witchaven|~witchhaven
witchaven dungeon|witchaven cave
coal trucks|coal truck mine|coal trucks mine
seers village bank|seers bank|seer bank
seers flax field|seers flax|camelot flax field
seers maples|seers maple trees
seers yews|seers village yews
catherby patch|cath patch|catherby farming patch
catherby beach|cath beach
catherby fishing spots|catherby fishing spot|cath fishing spots
catherby range|cath range|catherby cooking range
catherby fruit tree patch|cath fruit tree patch
fishing guild bank|fish guild bank
fishing guild docks|fish guild docks|fishing guild pier
barbarian outpost|barb outpost
barbarian agility course|barb course|barb agility course
ba lobby|barbarian assault lobby
ancient cavern|ancient caverns
baxtorian falls|baxtorian waterfall
waterfall dungeon|baxtorian dungeon
grand tree|the grand tree
grand tree bank|gnome tree bank
gnome stronghold bank|gnome bank|stronghold bank
gnome maze|tree gnome maze
gnome ball field|gnomeball field
grand tree mine|grand tree rocks
ourania cave|zmi cave|ourania dungeon
ourania altar|zmi altar|zmi
west ardougne gate|west ardy gate
underground pass|underground passage
tirannwn|elf lands
lletya|~letya
lletya bank|~letya bank
isafdar|isafdar forest
elf camp|elven camp
port tyras|tyras port|tyras docks
tyras camp|tyras army camp
rellekka portal|rellekka house portal|~relleka portal
rellekka docks|fremennik docks|~relleka docks
fremennik province|fremennik lands|fremmy province
fremennik slayer dungeon|fremmy dungeon|fremennik slayer cave
neitiznot|neitz|~neitiz
jatizso|jatiz
etceteria|etceteria island
miscellania castle|misc castle
lunar isle|lunar island
lunar bank|lunar isle bank
lunar altar|astral altar
waterbirth dungeon|waterbirth island dungeon
dagannoth lair|dagannoth kings lair|dk lair
iceberg|penguin iceberg
eagles peak|eagle peak
piscatoris fishing colony|piscatoris|fishing colony|monkfish colony
piscatoris bank|fishing colony bank
piscatoris hunter area|piscatoris hunting grounds
keldagrim|dwarven city
keldagrim bank|dwarven city bank
dorgesh kaan|dorgeshkaan|cave goblin city
dorgesh kaan bank|dorgeshkaan bank
dorgesh kaan agility course|dorgesh course|dorg course
zanaris bank|fairy bank
zanaris market|fairy market
fairy ring|fairy rings|ring network
spirit tree|spirit tree network|spirit trees
al kharid bank|alkharid bank
al kharid palace|alkharid palace
al kharid gate|alkharid gate|lumbridge toll gate
al kharid furnace|alkharid furnace
al kharid tanner|alkharid tanner
al kharid gem shop|alkharid gem shop
duel arena bank|arena bank
duel arena lobby|dueling lobby|duelling lobby
shantay pass|shantay gate|~shanty pass
kharidian desert|the desert|desert
desert mining camp|mining camp
bedabin camp|bedabin
bandit camp in the desert|desert bandit camp
desert quarry|granite quarry|sandstone quarry
pollnivneach|pollni|~pollniveach
pollnivneach portal|pollni portal|pollnivneach house portal
nardah|nardah village
nardah bank|bank in nardah
sophanem|~sophamen
sophanem dungeon|soph dungeon
pyramid plunder entrance|plunder pyramid
uzer|ruins of uzer
agility pyramid base|pyramid base
mort myre swamp|mort myre|mortmyre swamp
salve river|river salve
paterdomus|salve temple
canifis bank|~canafis bank
canifis pub|canifis inn
ecto pool|slime pool
ectofuntus|ecto altar|~ectofungus
port phasmatys bank|phasmatys bank
port phasmatys furnace|phasmatys furnace
port phasmatys patch|ecto patch|morytania farming patch
fenkenstrains castle|castle fenkenstrain
werewolf agility course|werewolf course
mortton|mort ton
mortton temple|temple of mortton
shade catacombs|mortton catacombs
burgh de rott|burgh|~burg de rott
burgh de rott bank|burgh bank
meiyerditch|vampyre city
mos le harmless|mosleharmless|pirate island
mos le harmless cave|cave horror cave|cave horror dungeon
braindeath island|braindeath isle
barrows mounds|barrows hills
barrows crypt|barrows crypts|barrows tomb
barrows tunnels|barrows tunnel|barrows maze
barrows chest|barrows reward chest
void knights outpost|void knight outpost|pc island|pest control island
pest control bank|pc bank
pest control boat|pc boat|pest boat
guild of runecrafters|runecrafting guild|rc guild
abyss|the abyss|abyssal rift area
abyss outer ring|outer ring of the abyss
abyss inner ring|inner ring of the abyss
rune essence mine|essence mine|ess mine
chaos tunnels|chaos tunnel
wilderness ditch|wildy ditch|wild ditch
wilderness agility course|wildy course|wildy agility course
wilderness canoe pond|wildy canoe pond
wilderness rune rocks|wildy rune rocks|wildy runite rocks
wilderness bandit camp|wildy bandit camp
wilderness crater|bounty hunter crater|bh crater
wilderness obelisk|wildy obelisk|wildy obelisks
wilderness graveyard|wildy graveyard
wilderness lever|wildy lever
mage bank|mage arena bank|mb
mage arena lever|mage bank lever|mb lever
deep wilderness|deep wildy|deep wild
low wilderness|low wildy|low wild
lava maze|lava maze entrance
lava maze dungeon|lava maze cave
chaos temple|wilderness chaos temple
dark warriors fortress|dark warrior fortress
rogues castle|rogue castle
demonic ruins|greater demon ruins|gdz
red dragon isle|red dragon island
kbd lair|king black dragon lair
kbd ladder|king black dragon ladder
clan wars lobby|clanwars lobby
clan wars white portal|white portal
clan wars red portal|red portal
clan wars purple portal|purple portal
castle wars underground|castle wars tunnels|cw tunnels
castle wars middle|cw mid|cw middle
castle wars courtyard|cw courtyard
castle wars wall|cw wall
castle wars respawn room|cw spawn room
god wars entrance|gwd entrance
armadyl area|armadyl camp|arma camp
bandos area|bandos camp
saradomin area|saradomin camp|sara camp
zamorak area|zamorak camp|zammy camp
kalphite lair|kalphite hive|kalphite dungeon
kalphite queen chamber|kq room|kq lair
ape atoll agility course|ape course|ape atoll course
ape atoll dungeon|ape dungeon|monkey dungeon
ape atoll temple|monkey temple
ape atoll prison|monkey prison
crash island|crash isle
`)
 terms('activity',`
soul wars|soulwars|sw game
shades of mortton|shades of mort ton
temple trekking|temple trek|trekking
burgh de rott ramble|burgh ramble
tai bwo wannai cleanup|tai bwo cleanup|jungle cleanup
gnome ball|gnomeball
gnome restaurant|gnome deliveries|gnome cooking game
rogues den|rogue den
rogues den maze|rogues maze
chompy hunting|hunting chompies
barbarian fishing|barb fishing|barb fish
penguin hide and seek|penguin hunting|penguin spotting|penguin hunt
shooting stars|star hunting|star hunt|shooting star hunt
circus event|circus game|the circus
evil tree event|evil trees|evil tree
tears of guthix|tog game
champions challenge|champion challenge
kingdom management|managing miscellania|managing the kingdom
clue solving|solving clues|doing clues
easy clues|easy clue runs
medium clues|medium clue runs
hard clues|hard clue runs
duel tournament|duelling tournament|dueling tournament
team pking|team pk|group pking
solo pking|solo pk|solo player killing
clan pking|clan pk|clan pk trip
boss hunting|boss runs|boss trips
dragon hunting|hunting dragons|dragon runs
clan event|clan events|cc event
clan meeting|clan meetup|cc meeting
clan war practice|clan wars practice|clan practice
practice match|practice game|practice round
rematch|another match|return match
team training|group training|training together
drop party|drop parties
house party|house parties|poh party
house tour|poh tour
hide and seek|hide n seek
bank standing|bankstanding|standing at the bank
world hopping|hopping worlds|world hop|switching worlds
bargain hunting|looking for bargains
supply run|supply runs|restocking supplies
food run|food runs|restocking food
bank run|bank runs|bank trip|bank trips
clan recruitment|clan recruiting|recruiting clan members
group fishing|fishing together
achievement diaries|achievement diary|diary tasks
lumbridge diary|lumbridge and draynor diary|lumby diary
varrock diary|varrock achievement diary
falador diary|falador achievement diary|fally diary
karamja diary|karamja achievement diary
fremennik diary|fremennik achievement diary|fremmy diary
`)
 // The action links describe the activity subject, not XP or prerequisites.
 skill('attack',`
accurate attacks|accurate attack style|accurate melee
stabbing|stab attacks|using stab
slashing|slash attacks|using slash
crushing|crush attacks|using crush
melee practice|practising melee|practicing melee
weapon switching|switching weapons|swapping weapons
`)
 skill('strength',`
aggressive attacks|aggressive attack style|aggressive melee
max hit testing|testing max hits|testing my max hit
barehanded fighting|bare handed combat|unarmed combat
punching|throwing punches
kicking|kick attacks
`)
 skill('defence',`
defensive fighting|defensive attack style|fighting defensively
blocking hits|blocking attacks|taking hits
tanking|tanking hits|tanking damage
shield switching|shield swapping|switching shields
`)
 skill('hitpoints',`
healing|restoring health|restoring hp|recovering health
natural recovery|passive healing|regenerating health
food healing|eating to heal|healing with food
combo eating|eating a combo|combo eat
`)
 skill('ranged',`
rapid shooting|rapid style|rapid fire
longrange shooting|long range shooting|longrange style
safespotting|safe spotting|using a safespot
arrow retrieval|picking up arrows|collecting arrows
bolt retrieval|picking up bolts|collecting bolts
cannoning|using a cannon|firing a cannon
cannon setup|setting up a cannon|placing a cannon
cannon repair|repairing a cannon|fixing the cannon
chinning|throwing chinchompas|using chins
target practice|archery practice|shooting targets
`)
 skill('prayer',`
bone burial|burying bones|bone burying
bone offering|offering bones|using bones on an altar
bone grinding|grinding bones|crushing bones
ectofuntus worship|worshipping the ectofuntus|using the ectofuntus
prayer recharge|recharging prayer|restoring prayer|prayer refill
prayer switching|switching prayers|changing prayers
prayer flicking|flicking prayers|pray flicking
prayer drain|draining prayer|losing prayer points
protect from melee|melee protection|pray melee|melee pray
protect from missiles|protect from ranged|pray range|range pray
protect from magic|magic protection|pray mage|mage pray
protect item|item protection|protecting an item
quick prayers|quick prayer|quickprayers
`)
 skill('magic',`
autocasting|auto casting|autocast|auto cast
manual casting|manually casting|casting by hand
combat casting|casting combat spells
high level alchemy|high alchemy|high alch|high alching|highalching
low level alchemy|low alchemy|low alch|low alching|lowalching
alchemy|alching|alch
superheating|superheat item|super heating|superheat
splashing|spell splashing|splash training
teleport training|repeated teleports|tele training
enchanting jewellery|enchanting jewelry|jewellery enchanting
bolt enchanting|enchanting bolts
orb charging|charging orbs
bones to bananas|bones into bananas
bones to peaches|bones into peaches
telekinetic grab|telegrab|tele grab|telegrabbing
teleport block|teleblock|tele block|teleblocking|tb spell
teleport to house|house teleport|house tele|poh tele
home teleport|home tele|tele home
binding|binding spells|casting bind
freezing|casting freezes|freezing targets
bursting|casting bursts|burst spells
barraging|casting barrages|barrage spells
curse casting|casting curses|cursing targets
stunning|casting stun|stun casting
spellbook switching|switching spellbooks|changing spellbooks
`)
 skill('fishing',`
net fishing|netting fish|fishing with a net
small net fishing|fishing with a small net
big net fishing|fishing with a big net|large net fishing
bait fishing|baiting fish|fishing with bait
fly fishing|flyfishing|fishing with feathers
lure fishing|luring fish|fishing with a lure
cage fishing|caging fish|fishing with a cage
harpoon fishing|harpooning|fishing with a harpoon
barehanded fishing|bare handed fishing|hand fishing
heavy rod fishing|fishing with a heavy rod
power fishing|powerfishing|drop fishing
spot hopping|switching fishing spots|moving fishing spots
catching fish|bringing in fish|landing fish
`)
 skill('cooking',`
range cooking|cooking on a range|using a cooking range
fire cooking|cooking over a fire|cooking on a fire
fish cooking|cooking fish|cooking my catch
meat cooking|cooking meat|roasting meat
bread baking|baking bread|making bread
cake baking|baking cakes|making cakes
pie baking|baking pies|making pies
pizza baking|baking pizzas|making pizzas
stew making|making stew|cooking stew
dough making|mixing dough|kneading dough
wine making|making wine|fermenting wine
ale brewing|brewing ale|brewing ales
potato baking|baking potatoes|making baked potatoes
butter churning|churning butter|making butter
cheese making|making cheese|churning cheese
chocolate grinding|grinding chocolate
`)
 skill('woodcutting',`
tree cutting|chopping trees|cutting wood|chopping wood
log cutting|cutting logs|chopping logs
power chopping|powerchopping|power woodcutting
canoe making|making canoes|shaping a canoe
jungle clearing|clearing jungle|cutting jungle
tree hopping|switching trees|moving between trees
`)
 skill('firemaking',`
fire lighting|lighting a fire|making fires
log burning|burning logs|lighting logs
fire lines|making fire lines|lighting rows of fires
beacon lighting|lighting beacons|lighting the beacons
beacon tending|tending beacons|keeping beacons lit
pyre burning|lighting pyres|burning pyre logs
`)
 skill('fletching',`
bow cutting|cutting bows|fletching bows
bow stringing|stringing bows|putting strings on bows
arrow making|making arrows|fletching arrows
arrow shaft cutting|cutting arrow shafts|making arrow shafts
arrow feathering|feathering arrows|making headless arrows
arrow tipping|tipping arrows|attaching arrowheads
bolt making|making bolts|fletching bolts
bolt feathering|feathering bolts|adding feathers to bolts
bolt tipping|tipping bolts|attaching bolt tips
dart making|making darts|fletching darts
dart feathering|feathering darts
crossbow making|making crossbows|fletching crossbows
crossbow stringing|stringing crossbows
stock cutting|cutting crossbow stocks|cutting stocks
`)
 skill('crafting',`
gem cutting|cutting gems|cutting gemstones
glassblowing|glass blowing|blowing glass
glassmaking|glass making|making glass
pottery making|making pottery|shaping clay
pottery firing|firing pottery|firing pots
weaving|weaving cloth|making cloth
spinning|using a spinning wheel
flax spinning|spinning flax|making bowstrings|spinning bow strings
wool spinning|spinning wool|making balls of wool
hide tanning|tanning hides|tanning leather
leatherworking|leather working|crafting leather
hide crafting|crafting hides|making hide armour
jewellery making|jewelry making|making jewellery|making jewelry
ring making|making rings|crafting rings
bracelet making|making bracelets|crafting bracelets
necklace making|making necklaces|crafting necklaces
amulet making|making amulets|crafting amulets
amulet stringing|stringing amulets
battlestaff crafting|crafting battlestaves|making battlestaves
dragonhide crafting|crafting dragonhides|crafting dhides
`)
 skill('smithing',`
bar smelting|smelting bars|making bars
ore smelting|smelting ore|smelting ores
anvil smithing|using an anvil|smithing at an anvil
cannonball making|making cannonballs|smelting cannonballs
weapon smithing|smithing weapons|forging weapons
armour smithing|armor smithing|smithing armour|smithing armor
platebody smithing|smithing platebodies|making platebodies
nail making|making nails|smithing nails
dart tip smithing|smithing dart tips|making dart tips
arrowhead smithing|smithing arrowheads|making arrowheads
`)
 skill('mining',`
power mining|powermining|drop mining
ore mining|mining ore|mining ores
essence mining|mining essence|mining ess
gem mining|mining gems|mining gem rocks
granite mining|mining granite
sandstone mining|mining sandstone
clay mining|mining clay|digging clay
rock hopping|switching rocks|moving between rocks
star mining|mining stars|mining a shooting star
coal trucking|loading coal trucks|using coal trucks
`)
 skill('herblore',`
herb cleaning|cleaning herbs|cleaning grimy herbs
potion making|making potions|brewing potions|making pots
potion mixing|mixing potions|mixing pots
potion decanting|decanting potions|decanting pots
ingredient grinding|grinding ingredients|crushing ingredients
unfinished potion making|making unfinished potions|making unf pots
tar making|making tar|mixing swamp tar
secondary gathering|gathering secondaries|collecting secondaries
`)
 skill('agility',`
lap running|running laps|doing laps
course running|running courses|training on a course
shortcut jumping|using shortcuts|agility shortcuts
obstacle crossing|crossing obstacles|clearing obstacles
rope swinging|swinging on ropes|using a rope swing
log balancing|walking across logs|crossing balance logs
pipe crawling|crawling through pipes|using agility pipes
wall climbing|climbing walls|climbing over walls
ticket collecting|collecting agility tickets|tagging dispensers
`)
 skill('thieving',`
pickpocketing|picking pockets|pickpocket
stall stealing|stealing from stalls|thieving stalls
chest looting|looting chests|stealing from chests
lockpicking|lock picking|picking locks
safe cracking|safecracking|cracking safes
blackjacking|using a blackjack|black jacking
urn searching|searching urns|looting urns
`)
 skill('slayer',`
task skipping|skipping tasks|skipping a task|task skip
task blocking|blocking tasks|blocking a task|task block
task cancellation|cancelling a task|canceling a task
task assignment|getting a task|getting an assignment
task completion|finishing a task|completing a task
task streak|slayer streak|consecutive tasks
slayer points|slay points|slayer reward points
on task|on a slayer task|on assignment
off task|off a slayer task|without a task
`)
 skill('farming',`
farm run|farm runs|farming run|farming runs
herb run|herb runs|herb farming|herb patch run
tree run|tree runs|tree farming
fruit tree run|fruit tree runs|fruit tree farming
allotment run|allotment runs|allotment farming
seed planting|planting seeds|sowing seeds
tree planting|planting trees|planting saplings
crop harvesting|harvesting crops|gathering crops
herb harvesting|harvesting herbs|picking herbs
fruit picking|picking fruit|harvesting fruit
crop protection|protecting crops|paying the farmer
plant curing|curing plants|curing crops
patch raking|raking patches|raking weeds|weeding patches
crop watering|watering crops|watering plants
composting|making compost|filling compost bins
supercomposting|making supercompost|making super compost
checking tree health|checking plant health|checking crop health
pruning|pruning trees|trimming bushes
patch clearing|clearing patches|clearing dead crops
`)
 skill('runecrafting',`
rune making|making runes|crafting runes at altars
essence running|running essence|ess running|running ess
abyss running|abyss runs|running through the abyss
altar run|altar runs|running to the altar
combination runes|combination runecrafting|crafting combination runes
pouch repair|repairing pouches|fixing essence pouches
pouch filling|filling essence pouches|filling pouches
`)
 skill('hunter',`
bird trapping|snaring birds|catching birds
box trapping|setting box traps|using box traps
net trapping|setting net traps|using net traps
trap setting|setting traps|laying traps
trap checking|checking traps|checking snares
trap resetting|resetting traps|resetting snares
trap baiting|baiting traps|adding bait to traps
butterfly catching|catching butterflies|butterfly hunting
chinchompa hunting|hunting chinchompas|catching chins|chin hunting
salamander hunting|catching salamanders|hunting salamanders
impling catching|catching implings|impling hunting
falconry|hunting with falcons
tracking|tracking animals|following tracks
pitfall trapping|setting pitfall traps|using pitfall traps
rabbit snaring|snaring rabbits|catching rabbits
`)
 skill('construction',`
house building|building a house|house construction
room building|building rooms|adding rooms
room removal|removing rooms|deleting rooms
house moving|moving house|relocating a house
furniture building|building furniture|making furniture
furniture removal|removing furniture|taking out furniture
plank making|making planks|cutting planks
plank run|plank runs|sawmill run|sawmill runs
larder building|building larders|making larders
portal building|building portals|making portals
house decorating|decorating a house|decorating my house
building mode|build mode|construction mode
`)
 skill('summoning',`
pouch infusion|infusing pouches|making summoning pouches|pouch making
scroll creation|making scrolls|creating scrolls
shard exchange|trading in pouches|exchanging pouches for shards
familiar summoning|summoning familiars|calling a familiar
familiar renewal|renewing a familiar|renewing familiars
familiar dismissal|dismissing a familiar|dismissing familiars
charm collecting|collecting charms|charm hunting
familiar storage|storing items in a familiar|loading a familiar
pet care|looking after pets|feeding pets
summoning recharge|recharging summoning points|restoring summoning points
`)
 // Small compatible families. Keep a visible verb before skilling materials
 // so a standalone item or a direct level question remains independently usable.
 for(const [tree,plural] of [['oak','oaks'],['willow','willows'],['maple','maples'],['teak','teaks'],['mahogany','mahoganies'],['yew','yews'],['magic','magic trees']]){
  add('action','cutting '+tree+' logs',['chopping '+tree+' logs','cutting '+plural,'chopping '+plural],['skill.woodcutting'])
  add('action','burning '+tree+' logs',['lighting '+tree+' logs',...(tree==='magic'?[]:['burning '+plural])],['skill.firemaking'])
 }
 for(const ore of ['copper','tin','iron','coal','silver','gold','mithril','adamantite','runite']){
  const name=ore==='coal'?ore:ore+' ore'
  add('action','mining '+name,[ore+' mining',...(ore==='coal'?['mining coal rocks']:['mining '+ore])],['skill.mining'])
  add('location',ore+' rocks',[ore+' rock',ore+' mining spot'],['skill.mining'])
 }
 for(const metal of ['bronze','iron','steel','silver','gold','mithril','adamantite','runite']){
  add('action','smelting '+metal+' bars',['making '+metal+' bars','smelting '+metal],['skill.smithing'])
 }
 for(const rune of ['air','mind','water','earth','fire','body','cosmic','chaos','nature','law','death','blood','astral']){
  if(rune!=='astral')add('location',rune+' altar',[rune+' rune altar',rune+' runecrafting altar'],['skill.runecrafting'])
  add('action','crafting '+rune+' runes',['making '+rune+' runes','running '+rune+' runes'],['skill.runecrafting'])
 }
 for(const [school,alias] of [['wind','air'],['water',''],['earth',''],['fire','']]){
  for(const type of ['strike','bolt','blast','wave']){
   const spell=school+' '+type
   add('concept',spell,[spell+' spell',...(alias?[alias+' '+type]:[])],['skill.magic'])
  }
 }
 for(const style of ['ice','shadow','blood','smoke']){
  for(const type of ['rush','burst','blitz','barrage']){
   const spell=style+' '+type
   add('concept',spell,[spell+' spell'],['skill.magic'])
  }
 }
 for(const [town,short] of [['varrock',''],['falador','fally'],['lumbridge','lumby'],['camelot','cammy'],['ardougne','ardy'],['ape atoll',''],['watchtower',''],['trollheim','']]){
  add('concept',town+' teleport',[town+' tele','teleport to '+town,'tele to '+town,...(short?[short+' tele',short+' teleport']:[])],['skill.magic'])
 }
 for(const [name,short] of [['gnome','gnome'],['barbarian','barb'],['wilderness','wildy'],['ape atoll','ape'],['werewolf','werewolf'],['dorgesh kaan','dorg']]){
  add('action',name+' course laps',[short+' laps','running the '+name+' course'],['skill.agility'])
 }
 for(const [stall,alias] of [['bakers','cake'],['tea','tea'],['silk','silk'],['seed','seed'],['gem','gem'],['fur','fur'],['spice','spice'],['silver','silver'],['fish','fish']]){
  add('location',stall+' stall',[stall+' stalls',...(alias!==stall?[alias+' stall']:[])],['skill.thieving'])
  add('action','stealing from '+stall+' stalls',['thieving from '+stall+' stalls','looting '+alias+' stalls'],['skill.thieving'])
 }
 // Creatures and roles. Irregular plurals are explicit, and collective
 // terms such as a flock or a pack are not mapped to a single creature.
 function creatures(list){
  const irregular={wolf:'wolves',dwarf:'dwarves',goose:'geese',werewolf:'werewolves'}
  for(const line of list.trim().split('\n')){
   const [label,...aliases]=line.trim().split('|')
   if(!label)continue
   const ending=label.split(' ').pop()
   let plural=irregular[ending]
   if(!plural){
    if(/man$/.test(ending))plural=ending.replace(/man$/,'men')
    else if(/[sxz]$|ch$|sh$/.test(ending))plural=ending+'es'
    else if(/[^aeiou]y$/.test(ending))plural=ending.slice(0,-1)+'ies'
    else plural=ending+'s'
   }
   add('creature',label,[label.slice(0,-ending.length)+plural,...aliases],[])
  }
 }
 creatures(`
duck
duckling
goose
rooster
pig
ram
goat
yak
rabbit
squirrel
raccoon
penguin
kitten
cat
stray dog
guard dog
wild dog
war dog
fox
white wolf
ice wolf
black bear
grizzly bear
polar bear
unicorn
black unicorn
giant spider
spider
poison spider
deadly red spider|red spider|red spiders
jungle spider
ice spider
giant bat
bat
fruit bat
camel
crocodile
desert goat
desert wolf
king scorpion
poison scorpion
pit scorpion
giant frog
frog
toad
snake
poisonous snake
sea snake
sea snake hatchling
giant sea snake
jungle wolf
jungle horror
jogre
ogre
giant mole|mole boss
giant tortoise
terrorbird|terror bird|terror birds
gnome guard
gnome soldier
gnome pilot
gnome trainer
gnome mage
gnome archer
dwarf
dwarven guard|dwarf guard|dwarf guards
chaos dwarf
goblin guard
cave goblin
monkey
monkey guard
monkey archer
ape
gorilla
zombie monkey
skeletal monkey
cave bug
cave crawler
cave slime
cave horror
rock slug|rockslug|rockslugs
rock crab|rockcrab|rockcrabs
giant rock crab
giant skeleton
armoured zombie|armored zombie|armored zombies
undead cow
undead chicken
ghost
ghast
shade
vampire|vampyre|vampyres
feral vampire|feral vampyre|feral vampyres
vampyre juvinate
werewolf
revenant|revs
zombie pirate
pirate
pirate captain
highwayman
bandit
black knight
white knight
paladin
knight
rogue
warrior
desert warrior
barbarian
barbarian warrior
tribesman
fremennik warrior
city guard
al kharid warrior|alkharid warrior|alkharid warriors
dark warrior
chaos druid
chaos druid warrior
druid
priest
zamorak wizard
necromancer
sorceress
witch
witch doctor
evil chicken
mountain troll
ice troll
troll
thrower troll
sea troll
ice warrior
icefiend|ice fiend|ice fiends
waterfiend|water fiend|water fiends
pyrefiend|pyre fiend|pyre fiends
hellhound|hell hound|hell hounds
demon
tormented demon|tds
dust devil|dusties
gargoyle|gargs
banshee
basilisk
cockatrice
bloodveld|velds
mutated bloodveld
turoth
kurask
aberrant spectre|aberrant specter|aberrant specters|spectres
nechryael|nech|nechs
dark beast
infernal mage
spiritual ranger
spiritual mage
spiritual warrior
aviansie
jelly
crawling hand
wall beast
harpie bug swarm|harpie swarm|harpie swarms
fever spider
molanisk
brine rat
mogre
killerwatt|killer watt|killer watts
mutated zygomite|zygomite|zygomites
desert lizard
lizard
earth warrior
earth elemental
air elemental
water elemental
fire elemental
bronze dragon|bronze drags
baby blue dragon|baby blues
baby red dragon|baby reds
dragon|drags
skeletal wyvern|wyvern|wyverns
dagannoth|daggs|dags
dagannoth king|dks|dag kings
kalphite
kalphite worker
kalphite soldier
kalphite guardian
scarab swarm
scarab mage
locust rider
giant scarab
scarab
abyssal walker
abyssal guardian
abyssal leech
leech
abyssal creature
tentacle
swamp snail
swamp snake
vulture
seagull
bird
chinchompa|chin|chins
red chinchompa|red chin|red chins
butterfly
salamander
orange salamander
red salamander
black salamander
ferret
falcon
eagle
kebbit
spotted kebbit
dark kebbit
dashing kebbit
polar kebbit
common kebbit
wild kebbit
sabre toothed kebbit|sabretooth kebbit|sabretooth kebbits
prickly kebbit
crimson swift
golden warbler
tropical wagtail
copper longtail
cerulean twitch
impling
baby impling
young impling
gourmet impling
earth impling
essence impling
eclectic impling
nature impling
magpie impling
ninja impling
dragon impling
gardener
tool leprechaun|leprechaun|leprechauns
estate agent|housing agent|housing agents
servant|house servant|house servants
butler
demon butler
ferryman
sailor
ship captain
charter crew member
sawmill operator
tanner
miller
miner
fisherman
fisherwoman
woodcutter
blacksmith
baker
chef
bartender|barkeep|barkeeper
brewer
potter
jeweller|jeweler|jewelers
merchant
trader
gem trader
herbalist
apothecary
craftsman
squire
master crafter
guild master|guildmaster|guildmasters
guide
tutor
guild member
bank guard
bank clerk
exchange clerk|ge clerk|ge clerks
exchange tutor|ge tutor
shop assistant|store assistant|store assistants
stall owner|stallholder|stallholders
pet
`)
}
