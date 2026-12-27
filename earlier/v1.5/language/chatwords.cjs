'use strict'
// Original in-game chat. Each line groups a single sense with its shorter,
// longer and informal forms. A leading ~ marks a recognition-only spelling.
// No text here establishes inventory, intent to act or permission to speak.
// Facts, style and turn selection remain with the conversation engine.
module.exports=function chatwords(add){
 const sections=[
 // Opening, greeting, checking in, saying goodbye
 `hello|hey there|hi there|hiya there|hello there|hey hey|hey mate|hi mate|hey man|hey dude|hey guys|hi all|hey all|hello all|hi everyone|hello everyone|yo guys|yo mate|hiya all|~heyy|~helloo|~hii|~ello
good morning|morning all|good morning everyone|morning guys|mornin|morning mate|gm all
good evening|evening all|evening everyone|evening mate|evening folks
good night|goodnight|night all|night everyone|gn all|nite|night mate|night guys
welcome back|hey welcome back|good to see you back|good to have you back|wb mate|wb man|wb dude|wb again|welcome back mate
welcome aboard|welcome to the team|welcome to the clan|welcome to the group|glad you joined|nice to have you with us
goodbye|see you|see you later|see ya later|catch you later|catch ya later|cya later|see you around|see ya around|bye all|cya all|take care|later mate|later all|bye for now|see u later|see u|~cya l8r|~l8r
see you tomorrow|see ya tomorrow|catch you tomorrow|see you next time|see you next session|till next time
logging off|logging out|getting off now|gonna log|gonna log off|about to log|time to log|im off|calling it a night|done for today|thats me done for the day
have to go|gotta go|got to go|gtg|g2g|i have to go|gotta run|need to go|i gotta head out|gotta head off
how are you|how you doing|how are you doing|hows it going|how goes it|how are things|how you been|how have you been|hows things|how you doin|how u doing|hows it goin|u good|you good|u alright|you alright|how r ya
whats up|whats happening|whats going on|what up|whats new|wassup mate|sup dude|sup man|sup guys|sup mate|sup all|~wazzup
progress check|hows the grind|hows the grind going|how goes the grind|making any progress|hows your progress|hows it coming along|how are you getting on|how far along are you|how are you getting along|how far have you got|hows training going|hows the training|hows your training going
all good|all good here|pretty good|doing well|doing fine|doing alright|im good|im alright|not too bad|cant complain|things are good|not bad at all
rough day|had better days|could be better|been better|bit rough|its been rough|not going well|not so great
nothing much|not much|not a lot|nothing really|not much here|nothing going on
what about you|how about you|how about u|and you|and u|what about u|wbu|hbu
you too|u too|you too mate|same to you|you as well|likewise
nice to meet you|good to meet you|nice meeting you|nice to meet ya|pleased to meet you|nice to meet u
good to see you|nice to see you|good seeing you|long time no see|been a while|havent seen you in ages|havent seen you for a while
first time here|new here|im new here|just started playing|im new to this|just starting out|just started|new player
returning player|back after a break|just came back|just started again|back after ages|back after a long break|back to playing
anyone here|is anyone here|anybody around|anyone around|somebody there|anyone there|anyone online|anyone still here|anyone on|any1 here
are you there|you there|u there|still there|are u there|are you still there|you still there|you around|u around|still on
anyone free|anyone got a minute|anybody free|someone free|anyone got a sec|anyone available
got a minute|got a sec|you got a minute|you got a sec|u got a sec|do you have a minute|got a moment|can i ask something|can i ask you something|can i ask a question|quick question
who is this|whos this|who are you|who r u|who is that|whos that|do i know you|have we met
remember me|do you remember me|remember us|recognize me|recognise me|we met before
passing through|just passing by|just passing through|just looking around|having a look around|just exploring`,
 // Praise, humor, gratitude and courtesy
 `thanks|thanks a lot|thank you very much|thanks so much|thank you so much|thanks very much|thanks mate|thanks man|cheers mate|ty mate|ty man|ty dude|many thanks|much appreciated|appreciate it|thanks again|thanks for that|ty for that|thanks for the help|thanks for helping|ty for helping|ty for the help|thx mate|~thanx|~thnx|tysm mate
thanks anyway|ty anyway mate|ty though|thank you anyway|thanks tho|ty tho|cheers anyway|appreciate it anyway
no problem|no probs|no prob|dont worry about it|no big deal|not a problem|no trouble|no worries mate|np mate|np man|yw|you are welcome|my pleasure|happy to help|glad to help|glad i could help|any time
congratulations|grats mate|congrats mate|gz mate|gratz man|grats man|grats dude|big grats|huge grats|big gz|nice level|congrats on the level|grats on the level|gz on the lvl|nice one grats|well deserved|~gratzz
good luck|gl mate|gl man|good luck mate|good luck out there|hope you get it|hope you get one|hope it goes well|wish you luck|gl with that|best of luck mate
have fun|enjoy|enjoy it|hf|have a good one|have fun out there|hope you have fun
good luck have fun|gl hf|glhf|good luck and have fun|gl everyone|gl all|good luck everyone
good game|gg all|gg guys|great game|nice game|good round|gg wp|ggwp|well played all|well played guys
well done|good stuff|great work|great job|good work|nicely done|well done mate|gj|good job mate|well played mate|you did it|good effort
nice|nice one|thats nice|nice mate|oh nice|nice dude|nice man|nice nice|pretty cool|thats cool|very nice|thats awesome|awesome stuff|sick|~niice|~noice
acknowledgement|fair enough|makes sense|i see|gotcha|ah ok|ah okay|oh ok|oh right|ah right|i get it|i get it now|ok cool|right then|good to know|understood|that makes sense|sounds about right
impressive|thats impressive|thats amazing|amazing|incredible|thats insane|thats crazy|thats wild|unreal|thats huge
surprised|wow|woah|whoa|oh wow|no way|wait what|seriously|for real|are you serious|youre kidding|no kidding|omg|oh man
laugh|lol nice|lol what|lol same|haha nice|haha yeah|hahaha|haha fair|hehehe|thats funny|thats hilarious|made me laugh|lols|~loool|~loll
just kidding|kidding|i was joking|only joking|just joking|im joking|joking mate|jk|joking around
please|if you can|if you could|if possible|please do|pls mate|plz mate|pretty please|~plis|~plss
sorry|im sorry|sorry mate|sorry man|sorry about that|my fault|that was my fault|my mistake|oops sorry|sorry about that mate|didnt mean to|didnt mean it|apologies|~srry|~soz
excuse me|sorry to bother you|sorry to interrupt|pardon me|excuse me mate
all forgiven|we are good|were good|no harm done|its fine mate|its all good|dont sweat it|no hard feelings|its alright mate
good try|nice try|good attempt|good effort though|close one|so close|almost had it|unlucky mate|nearly got it
keep going|you got this|you can do it|dont give up|stick with it|keep it up|hang in there|keep at it|getting closer
lucky|so lucky|thats lucky|youre lucky|lucky you|nice luck|pretty lucky|got lucky
unlucky|so unlucky|bad luck mate|thats unlucky|unlucky man|tough luck|thats rough|rough one|what a shame
good idea|sounds good|sounds like a plan|good plan|great idea|thats a good idea|good call|i like that idea|works for me
not a good idea|bad idea|sounds risky|doesnt sound good|rather not risk it|too risky|bad plan
agreed|i agree|true|so true|exactly|thats true|youre right|fair point|good point|cant argue with that
disagree|i disagree|i dont agree|not really|i dont think so|not quite|thats not right|doesnt seem right
same|same thing here|me as well|same as you|same for me|im doing the same|so am i|same lol|same tbh
different|different for me|other way around|other way round|just the opposite|other way for me
favorite|favourite|my favorite|my favourite|my fave|my fav|the best one
fun|good fun|pretty fun|thats fun|really fun|loving it|i love it|this is fun|enjoying this
bored|so bored|kinda bored|bit bored|im bored|getting old|this is boring|kinda boring|tired of this
tired|im tired|getting tired|bit tired|pretty tired|need a break|time for a break
annoyed|so annoying|thats annoying|getting annoyed|driving me mad|getting frustrating|bit frustrating
happy|so happy|im happy|im glad|thats great|really happy|glad to hear it
excited|cant wait|looking forward to it|so excited|really looking forward to it|hyped
relieved|finally|at last|about time|took long enough|what a relief|glad thats over`,
 // Responses, clarification and timing
 `okay|ok then|okay then|ok mate|alright then|all right|okie|alright mate|alrighty|ok sure|k then|okey
yes|ya sure|yeah sure|sure thing|yep sure|yeah mate|yes please|yes pls|yes plz|yes mate|yeah please|of course|definitely|certainly|why not|yeah go on|yess|yea|aye
no|no ty|no thx|no thank you|nah thanks|nah ty|no thanks mate|nah im good|ill pass|no sorry|no chance|nah mate|nah im alright|not interested
maybe|maybe later|might do|could do|maybe in a bit|might be|perhaps|maybe yeah|might do later|possibly later
uncertain|not sure yet|im not sure|im not really sure|no clue|havent a clue|not too sure|havent decided|havent decided yet|hard to tell|hard to say|no idea yet|dunno yet|idk yet|cant tell|wish i knew|i have no idea
probably|probably yes|probably will|most likely|i think so|should be|i guess so|i reckon so|i think i will
probably not|unlikely|doubt it|i doubt it|i dont think i will|probably wont
up to you|your call|whatever you prefer|you choose|you pick|i dont mind|either works|either is fine|fine either way
wait|wait a sec|just a sec|one second|one minute|one moment|a sec|hold on|hold up|hang on a sec|give me a minute|gimme a minute|give me a sec|gimme a moment|bear with me|wait up|just a moment|sec mate|sec please|wait a moment|one min|a moment please
wait for me|dont leave yet|wait up for me|hold on for me|can you wait|can u wait|wait for us|hang on for me
take your time|no rush|no hurry|whenever youre ready|when youre ready|ill wait|i can wait|no need to rush|go ahead ill wait
hurry up|hurry|be quick|quickly|quick please|make it quick|hurry please|asap
away|gone afk|going afk|afk a bit|afk for a bit|afk atm|afk for a sec|afk a minute|afking
are you away|are you afk|u afk|you afk|still afk|afk again|are u afk
back soon|back in a minute|be back soon|back in a bit|back shortly|brb a sec|brb a minute|brb guys|brb soon|b right back
back|im here|i am back|back now|im back now|back again|back guys|sorry was afk|sorry i was afk|was afk
sorry for the wait|sorry that took so long|sorry for taking so long|sorry for the delay|sorry im late
now|at present|right this minute|right this second|just now|now please
soon|any minute|any minute now|pretty soon|in a little while|in a moment|in a minute|in a few minutes|in a few|shortly|any time now
later on|later today|some other time|another time|after this|after that one|when im done|once im done|once i finish
next time|another day|next time around|maybe next time|some other day|another time then
how long|how much time left|how long left|how long to go|how much longer now|how long till then|how long will that take|how long will it take|will that take long|will it take long|how longs that gonna take|any idea how long|much longer|gonna be long
time spent|how long have you been here|been here long|how long you been here|how long u been here|how long did it take|how long did that take|how long were you here
almost there|nearly done|almost done|nearly finished|almost finished|just about done|just about there|close now|not far off|almost ready|nearly ready
done|finished now|im done|all finished|done now|just finished|just got done|done with that|finished that|finally done|thats done
not yet|not quite yet|still going|still busy with it|still doing it|still at it|still on it|not finished yet|not done yet
busy|im busy|busy atm|busy right now|bit busy|in the middle of something|kind of busy|cant right now|a little busy|busy at the moment
are you busy|you busy|u busy|busy now|are u busy|busy today|you free|are you free|are u free|u free
again|another go|go again|one more go|try again|give it another go|give it another try|lets try again|once again
never mind|nvm then|nvm mate|no need now|ignore that|ignore my last message|forget that|dont worry about that|changed my mind|forget i asked|scratch that|leave it|nvm sorted|~nvmind
got some|got some now|got it now|got what i needed|already got some|i found some|got enough now|im sorted|all sorted|sorted it|found one|got one now
what do you mean|what do u mean|what did you mean|what does that mean|what do you mean by that|wdym|what you mean|whats that mean|what was that|huh|sorry what
didnt catch that|missed that|missed your message|i missed that|missed it|what did you say|pardon|say again|come again|can you say that again
i meant|i mean|meant to say|i was asking about|what i meant was|i meant the other one|i was talking about
typo|mistyped|typo sorry|sorry typo|spelling mistake|typed that wrong|wrong word
wrong chat|wrong person|wrong window|wrong channel|wrong pm|oops wrong chat
misclick|missclick|clicked wrong|clicked by mistake|misclicked
my turn|me next|im next|let me try|let me go next|my go
your turn|youre next|you next|your go|go ahead|you go first|you first|after you
whose turn|whos next|who goes first|who is next|who wants to go first|who wants to go next|whose go
why|why though|why that|why is that|how come though|any reason|whats the reason|whats that for
which|which ones|which one exactly|which do you mean|which one do you mean|which kind|what sort|what type
when|when is it|when exactly|when are we going|when do we start|when are we starting|when does it start
how many|how many do you need|how many you need|how many u need|how many do you want|how many u want|how many more|how many in total|how many altogether|how many you got|how many have you got`,
 // Friends, groups and navigation
 `friend|mates|pals|buddies|friend of mine|my friend|old friend|good friend|friend of a friend
add friend|add me|can you add me|add me please|add me pls|add each other|add you|can i add you|add me as a friend|add me back|added you|ive added you
friends list|friend list|list of friends|on my friends list|on your friends list|friends tab
private message|personal message|private messages|pms|direct message|pm me|send me a pm|message me|drop me a pm|send a pm|whisper me
private chat off|private off|pm off|pms off|private is off|turn private off
private chat on|private on|pm on|pms on|private is on|turn private on
public chat|public messages|local messages|public channel|public chat channel
quiet please|please be quiet|keep it down|less spam please|stop spamming|no spam|please stop spamming
ignore list|ignore tab|ignored players|blocked players|my ignore list
clan|our clan|your clan|my clan|clan channel|chat channel
clan member|clan members|clanmate|clanmates|clan mate|clan mates|people in the clan
clan leader|clan owner|owner of the clan|leader of the clan|clan founder
clan rank|rank in the clan|clan ranks|cc rank|rank in cc|ranked member
join clan|join a clan|join the clan|join my clan|join our clan|join clan chat|join cc|join my cc|join the cc|join us in cc
clan recruitment|recruiting|recruiting members|recruiting for our clan|clan recruiting|looking for new members|new members welcome
clan search|looking for a clan|need a clan|any clans recruiting|is your clan recruiting|can i join your clan|can i join the clan|can i join the cc|what clan are you in
clan event|clan events|group event|clan meeting|clan trip|clan outing|clan gathering
team|our team|my team|teammates|team mates|teammate|team mate|party members|group members
team leader|group leader|party leader|team captain
group search|looking for a group|looking for group|looking for team|looking for a team|need a group|need a team|any teams|any groups|lf team|lfg|looking for a partner|need a partner|anyone need a partner
recruiting players|looking for more|looking for players|need more players|need more people|anyone wanna join|anyone want to join|anyone joining|anyone coming|who wants in|whos in|who else is coming|lfm
one more player|one more needed|need one more|just need one more|one spot left|one space left|one more person|need one more person|last spot
room for one|room for one more|got room|any room|room for me|any space|space for one|space for one more|got a spot|any spots open|is there room
group full|team full|full team|party full|group is full|teams full|all spots taken|no spots left|no space left
can i join|can i come|can i come too|mind if i join|can i join you|can i tag along|can i play too|can i come along|can i get in|let me join|let me in|invite me|inv me|invite please|inv pls
play together|team up|wanna team up|wanna team|lets team up|lets play together|lets go together|go as a group|work together|lets work together
solo|on my own|by myself|going solo|doing it solo|soloing|ill go alone|just me
invitation accepted|ill join|ill come|im coming|im down|sounds fun im in|im up for it|im up for that|id love to|ill come along|yeah ill join
invitation declined|count me out|im out for now|ill sit this one out|sitting this one out|ill skip this one|another time maybe|not this time|cant make it|maybe another time
ready|im ready|ready now|ready to go|good to start|set to go|ready when you are|ready when u are|rdy
ready check|are you ready|you ready|u ready|u rdy|everyone ready|all ready|we ready|are we ready|ready yet|ready to start|everyone set|are we good to go
not ready|not ready yet|not quite ready|still getting ready|still gearing up|getting my stuff|getting ready
lets go|lets get going|lets start|lets get started|time to go|here we go|off we go|come on then|lets head out|lets begin
where are you|where you at|where u at|where are you at|whereabouts are you|where r ya|where are you now|where are u now|where did you go|where did u go|where you gone|where is everyone
meeting point|where do we meet|where should we meet|where are we meeting|where to meet|meet where|where should i go|meetup spot|meeting spot|where do i go
meet|meet us|meet you there|meet me there|see you there|meet there|meet up there|lets meet up|lets meet
come|come here|over here|come this way|come here mate|come with me|come with us|get over here|come to me|this way
follow|follow along|follow him|follow her|follow them|just follow|follow me please|stay close|stick with me|stay with me
on my way|omw|on the way|on my way now|im on my way|coming now|heading there|heading over|be right there|be there soon|ill be there soon|running over|heading that way
arrived|im here now|just got here|made it|just arrived|im there|im at the spot|here now|i made it
cant find you|cant see you|where did you disappear to|i cant see u|i cant find you|lost you|lost sight of you
which world|what world|what world are you on|which world are you in|what world u in|what world u on|which world are you on|what world are we in|world number
change worlds|hop worlds|world hop|world hopping|switch worlds|switching worlds|different world|lets hop|hop world
need directions|how do i get there|where do i go from here|which way|what way|which way is it|am i going the right way|can you show me the way|show me the way|im lost
wrong way|other way|the other way|wrong direction|turn around|go back|wrong turn
upstairs|up a floor|go upstairs|go up a floor|up the stairs|up the ladder
downstairs|down a floor|go downstairs|go down a floor|down the stairs|down the ladder
outside|just outside|out front|out the front|by the entrance
inside|just inside|in here|indoors|through the door
leaving now|heading off|gotta head out|off i go|im leaving|im heading out|off to the next spot`,
 // Skilling, milestones and supplies
 `training question|what are you training|what are u training|what u training|what you training|what r u training|what are you working on|what are u working on|what you working on|whats the grind today|what are you grinding|what are you up to|what u up to|what are you doing|what skill are you training|what are you levelling|what skill are you working on|watcha doing|wyd|~wat u doin
level question|what level are you|what lvl are you|what level r u|what lvl r u|what level are u|what lvl are u|whats your level|whats ur lvl|what level you at|what lvl u at|what level now|what lvl now|what level you got|what level have you got|what level did you get|what level is it|whats your lvl|~wut lvl|~wat lvl
goal question|what are you aiming for|what are you going for|what u going for|what you going for|what are you trying to get|what are you working towards|what level are you going for|what lvl u going for|what level are you aiming for|what level do you want|whats your goal|whats ur goal|whats the target|how high are you going|what level are you stopping at|what are you trying to reach|got a goal
advice request|any tips|any suggestions|any advice|got any tips|got any advice|what would you suggest|what do you recommend|what works best|whats the best way|how should i train|how do you train|any pointers|can you give me some advice|know a good method|any good methods|best method|fastest method
level requirement|what level do i need|level needed|required level|minimum level|level req|level reqs|what level is required|what lvl do i need|what level do you need|what lvl do u need
level too low|too low level|need a higher level|need more levels|not high enough|my level is too low|cant do that yet
nearly levelled|nearly leveled|close to a level|almost levelled|almost leveled|one more level|just one level left|one level to go|almost a level
gained a level|got a level|leveled|levelled|level up finally|just levelled|just got a level|leveled again|levelled again
next level|next lvl|another level|next unlock|next milestone|next target
maxing out|going for max|maxed|max level|maximum level|max stats|all skills maxed
experience rate|xp rate|xp rates|xp per hr|exp per hour|xp an hr|how much xp per hour|how much xp an hour|how much xp do you get
good experience|good xp|great xp|decent xp|nice xp|fast xp|pretty good xp
slow experience|slow xp|terrible xp|bad xp|poor xp|hardly any xp|xp is slow
long grind|slow going|its taking ages|taking forever|takes forever|this takes ages|been here ages|been at it for hours
this spot taken|is this spot taken|are you using this spot|mind if i use this spot|can i use this spot|any free spots|got a free spot
crowded spot|too crowded|too many people|too busy here|this place is packed|busy spot|packed here
quiet spot|empty spot|quiet place|nice and quiet|no one else here
changing spots|moving spots|finding another spot|moving on|trying somewhere else|looking for another spot
bank trip|bank run|banking run|going to bank|heading to the bank|gotta bank|need to bank|bank first|banking first|ill bank first|bank and back
after banking|once i bank|after i bank|when ive banked|after i deposit|when i get back from the bank
after this inventory|after this inv|after this load|once i finish this inventory|let me finish this inv|when my inventory is full
inventory full|inv full|bags full|my inventory is full|my inv is full|no inventory space|out of inventory space
inventory space|inv space|free slot|free slots|empty slots|space in my inventory|space in my bag
out of supplies|need supplies|low on supplies|restocking|need to restock|getting supplies|supply run
food request|any food|got any food|have any food|any spare food|got spare food|got any spare food|got food|anyone got food|anyone got spare food|do you have any food|spare food|can i get some food|can i have some food|anyone have food
food shortage|low on food|out of food|ran out of food|no food left|need more food|running low on food
back to training|back to the grind|back to it|back to skilling|time to train|more grinding|time to get back to it
training together|train together|skill together|train with me|wanna train together|skilling together|wanna skill together
help|need help|need some help|can you help|can u help|can you help me|can u help me|help please|help pls|can anyone help|anyone able to help|could use a hand|i need help
offer help|need a hand|do you need help|want a hand|can i help|can i help you|do you need a hand|want some help|i can help|happy to help out
stuck|im stuck|got stuck|stuck on this part|cant work it out|cant figure it out|what do i do next
requirements|reqs|requirements needed|what are the requirements|what do i need|anything i need
completed quest|finished the quest|quest complete|quest done|done with the quest|quest finished|quest completed`,
 // Trading and negotiating
 `price inquiry|how much each|how much ea|how much per|what price|whats the price|whats your price|what are you asking|how much are you asking|how much is that|how much is it|what do you charge|how much per item|what price each|whats it worth|price please|price pls|price check please|hm each|hm ea
price per unit|each one|per one|per piece|a piece|for each|per unit|per item price
total price|how much for all|how much for both|price for all|how much altogether|how much total|what is the total|whats the total|for the lot|all together
best price|lowest price|whats your lowest|best you can do|lowest youll go|bottom price|how low can you go
negotiable|open to offers|price negotiable|taking offers|willing to negotiate|can negotiate
fixed price|firm price|price is firm|thats my lowest|take it or leave it|no lower|cant go lower|not going lower
counteroffer|counter offer|can you do less|any cheaper|can you lower it|go a bit lower|how about less|could you go lower|can you go higher|any better offer
too expensive|too much for me|too high|too pricey|too steep|bit much|thats too much|overpriced|out of my price range
too cheap|too low|way too low|worth more|thats too low|underpriced
fair price|good price|reasonable price|fair deal|good deal|sounds fair|thats fair|bargain price
cant afford it|cant afford that|short on cash|not enough cash|need more money|not enough gp|im broke|out of cash
trade request|trade me|trade please|trade pls|can we trade|send trade|send me a trade|trade with me|open trade|trade req
trade cancellation|cancel trade|cancel the trade|forget the trade|no deal|deal is off|trades off|dont need it now|no longer needed|not buying anymore|not selling anymore|no longer selling|no longer buying
trade accepted|deal|you have a deal|its a deal|deal then|ill take it|ill take those|ill take them|ill buy it|ill buy them
trade pending|waiting for trade|still waiting for trade|trade open|trade in progress|waiting for you to accept
trade completed|trade complete|trade went through|trade done|deal done|traded|thanks for the trade|ty for trade
trade declined|trade failed|trade didnt go through|declined trade|trade cancelled|trade canceled|cancelled trade
bulk order|buying in bulk|buy in bulk|bulk buy|buying bulk|large order|buying lots
entire stack|all of it|all of them|the whole stack|the lot|everything you have|all you have|all youve got|ill take all
partial order|some of them|just a few|a few of them|half of them|only some|small amount|a few more
in stock|any in stock|still got any|do you have any left|any left|got any left|still available|is it still available|still got some|still selling
out of stock|none in stock|all gone|all sold out|sold them all|already sold|sold it already|nothing left|ive run out
noted items|noted|in notes|bank notes|noted goods|in note form|noted please
unnoted items|unnoted|not noted|no notes|without notes|unnoted please
market price|market value|going price|going rate|current price|ge price|guide price`,
 // Combat, teamwork, and minigame chatter
 `watch out|look out|careful|be careful|stay safe|heads up|watch your back|careful there
fall back|back up|retreat|get back|run away|get out of there|time to leave|get out now|go back now
regroup|group up|stick together|stay together|everyone together|meet back up|gather up|come back here
need backup|need help here|help over here|send help|need backup here|backup please|cover me|help us out
low health|low hp|hp low|almost dead|nearly dead|im low|getting low on health
heal up|eat up|eat some food|heal first|eat first|you need to eat|heal yourself
out of prayer|prayer down|no prayer left|low prayer|prayer low|low on prayer|out of pray
out of ammo|need ammo|no arrows left|ran out of arrows|out of bolts|need more arrows
out of runes|need runes|no runes left|ran out of runes|need more runes
special attack|spec|special atk|spec attack|special move|use spec
special energy|spec energy|special attack energy|spec bar|spec left
missed hit|splash|splashed|missed again|hit a zero|hit zero|no damage
big hit|nice hit|huge hit|good hit|high hit|hit hard
maximum hit|max hit|highest hit|whats your max hit|what can you hit
kill count|kc|kills so far|how many kills|total kills|kills left
loot split|split loot|split the drops|split the loot|share loot|even split|split evenly|equal split
drop luck|any drops|anything good|any good drops|did you get anything|what did you get|what dropped|any luck
no drops|nothing good|nothing yet|got nothing|no luck|dry streak|still dry
good drop|nice drop|good loot|nice loot|lucky drop|got something good
lost items|lost my items|lost my stuff|dropped my gear|lost my gear|lost everything
get my items back|recover my items|get my stuff back|pick up my stuff|grab my gear|get my gear back
good fight|gf|nice fight|great fight|close fight|gf mate|good fight mate
rematch|another fight|fight again|go again mate|another duel|wanna rematch|want a rematch
defend base|defend the base|guard the base|stay back and defend|on defence|on defense|play defence|play defense
defend flag|defend the flag|protect the flag|guard our flag|guard the flag|keep the flag safe
capture flag|capture the flag|get their flag|grab the flag|take their flag|go for the flag
flag carrier|whos got the flag|who has the flag|whos carrying the flag|who has our flag
return flag|bring the flag back|return the flag|get our flag back|bring it back to base
score check|whats the score|who is winning|whos winning|are we winning|are we ahead|whos ahead
time remaining|time left|how much time is left|how long left in the game|when does the round end
next round|next game|next match|another round|another game|one more round|one more game|play again|another match
last round|last game|last match|last one for me|this is my last one|last one then
we won|we did it|we got it|we win|we beat them|nice win|great win
we lost|we lose|they won|they beat us|we got beaten|better luck next time
draw|tie|tied|we drew|its a draw|its a tie|even score`
 ]
 for(const section of sections)for(const row of section.split('\n')){
   const [label,...aliases]=row.split('|')
   add('talk',label,aliases,[])
 }
}
