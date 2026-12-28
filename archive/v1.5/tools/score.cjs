'use strict'
// Usage after independent human scoring:
// node tools/score.cjs answer-key.json review-1-votes.json review-2-votes.json
const assert=require('node:assert/strict'),fs=require('node:fs')
const reasons=['Wording','Timing','Repeated line','Ignored context','Wrong facts','Awkward silence','Other']
const choices=['A','B','Tie']
function score(key,...forms){
 const {rules,packets}=key
 assert.equal(packets.length,2);assert.equal(forms.length,2)
 assert.notEqual(packets[0].token,packets[1].token)
 assert.equal(rules.reviewers,2)
 const counter=()=>({votes:0,wins:0,losses:0,ties:0,candidateTotal:0,controlTotal:0})
 const all=counter(),bySetting=Object.create(null),byReader=[],judgments=[],outcomes=Object.create(null)
 const sets=new Set(),byPair=new Map()
 for(const packet of packets){
  const matches=forms.filter(f=>f&&f.packet===packet.token)
  assert.equal(matches.length,1,'Use one answer file per distinct packet from this run.')
  const form=matches[0],rows=packet.order,answers=form.answers
  assert.equal(rows.length,6*rules.perSetting)
  assert.equal(answers.length,rows.length,'The review is incomplete')
  const one=counter();byReader.push(one)
  const seen=new Set()
  for(let i=0;i<rows.length;i++){
   const a=answers[i],r=rows[i]
   assert(a&&r&&typeof r.id==='string'&&['A','B'].includes(r.side)&&!seen.has(r.id),'Invalid answer key')
   seen.add(r.id);sets.add(r.area)
   assert(choices.includes(a.choice),'Every pair needs A, B or Tie')
   assert([a.A,a.B].every(v=>Number.isInteger(v)&&v>=1&&v<=5),'Each side needs an integer rating from 1 through 5')
   assert(r.lines.includes(a.line),'Select the first awkward line or None')
   assert(a.line==='None'?a.reason==='':reasons.includes(a.reason),'Check the reason for each flagged line')
   const vote=a.choice==='Tie'?'ties':a.choice===r.side?'wins':'losses',other=r.side==='A'?'B':'A'
   if(!bySetting[r.area])bySetting[r.area]=counter()
   for(const x of [all,one,bySetting[r.area]]){
    x.votes++;x[vote]++;x.candidateTotal+=a[r.side];x.controlTotal+=a[other]
   }
   const pair=byPair.get(r.id)||[]
   if(pair.length)assert.equal(pair[0].area,r.area)
   pair.push({area:r.area,vote});byPair.set(r.id,pair)
   const flagged=a.line==='None'?null:a.line[0]===r.side?'candidate':'control'
   if(flagged)outcomes[flagged+' / '+a.reason]=(outcomes[flagged+' / '+a.reason]||0)+1
   judgments.push({reviewer:byReader.length,pair:i+1,id:r.id,area:r.area,vote,candidate:a[r.side],control:a[other],line:a.line,flagged,reason:a.reason})
  }
 }
 assert.equal(sets.size,6);assert.equal(byPair.size,6*rules.perSetting)
 let disagreement=0
 for(const pair of byPair.values()){
  assert.equal(pair.length,2)
  if(pair[0].vote!==pair[1].vote)disagreement++
 }
 for(const setting of Object.values(bySetting))assert.equal(setting.votes,rules.perSetting*2)
 for(const x of [all,...byReader,...Object.values(bySetting)]){
  x.preference=(x.wins*rules.win+x.ties*rules.tie+x.losses*rules.loss)/x.votes
  x.candidateMean=x.candidateTotal/x.votes;x.controlMean=x.controlTotal/x.votes
 }
 const meetsPreference=all.preference>=rules.overall&&Object.values(bySetting).every(x=>x.preference>=rules.minimumSetting)
 return {build:key.build,comparison:'Independent candidate and synthetic template control',meetsPreference,all,bySetting,byReader,disagreement,pairs:byPair.size,outcomes,judgments}
}
module.exports={score,reasons}
if(require.main===module){
 try{
  const paths=process.argv.slice(2);assert.equal(paths.length,3,'Expected answer key and two completed ballot files')
  const data=paths.map(f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')))
  console.log(JSON.stringify(score(...data),null,2))
 }catch(e){console.error('Cannot score this review. '+e.message);process.exitCode=1}
}
