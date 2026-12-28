'use strict'
// Reconstruct two private 1.2.2 references in scratch only. A 1.2.2
// server needs no patch folders. V12.7 requires the original three extracts.
const fs=require('node:fs'),path=require('node:path'),{digest,base}=require('./compose.cjs')
const extracts=process.argv[2]
const revisions=['1.0-from-V12.7/Cognitive-Bots-from-V12.7','1.2-Social/Cognitive-Bots-1.2/from-1.0',
 '1.2.2-Social/Cognitive-Bots-1.2.2/from-1.2']
function read(name,file,expected){
 let b=fs.readFileSync('dev/'+file)
 if(digest(b)===expected)return b
 if(!extracts)throw Error('Provide 1.2.2, or V12.7 plus extracted patch folders.')
 for(const rev of revisions){
  const p=path.join(extracts,'Living-World-Cognitive-Bots-'+rev)
  const e=JSON.parse(fs.readFileSync(path.join(p,'patch.json'))).entries.find(f=>f.name===name)
  if(!e||digest(b)!==e.before||!/^files\/[A-Za-z0-9.-]+\.json$/.test(e.payload))throw Error('Unknown baseline or payload '+rev)
  const data=fs.readFileSync(path.join(p,e.payload))
  if(digest(data)!==e.payloadHash)throw Error('Mismatched payload')
  let at=0,parts=[]
  for(const [lo,hi,s] of JSON.parse(data).changes){
   if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<at||hi<lo||hi>b.length)throw Error('Invalid delta')
   parts.push(b.subarray(at,lo),Buffer.from(s,'base64'));at=hi
  }
  b=Buffer.concat([...parts,b.subarray(at)])
  if(digest(b)!==e.after)throw Error('Failed patch verification '+rev)
 }
 if(digest(b)!==expected)throw Error('Unexpected final reference')
 return b
}
const ref=read('local/livingworld/Autonomy11.js','base.js',base)
const cls=read('core/game/system/command/sets/LocalEconomy.class','base.class','A8DCD58F08C171DF1A608BC7F15FE0523E61EEEBCB9D17C9CE1A42B40ED701E6')
let off=10,strings=[]
for(let i=1;i<cls.readUInt16BE(8);i++){
 const tag=cls[off++]
 if(tag===1){
  const size=cls.readUInt16BE(off);off+=2
  if(size>600)strings.push(cls.toString('utf8',off,off+size))
  off+=size
 }else{
  const n=({3:4,4:4,5:8,6:8,7:2,8:2,9:4,10:4,11:4,12:4,15:3,16:2,17:4,18:4,19:2,20:2})[tag]
  if(!n)throw Error('Invalid reference constant')
  off+=n;if(tag===5||tag===6)i++
 }
}
if(digest(strings.join(''))!=='552AD3ABBC2701203D094DC3731305003BABE8021BEC2A6E5C4058D8ECF00D15')throw Error('Mismatched economy reference')
fs.writeFileSync('dev/Autonomy122.js',ref)
fs.writeFileSync('dev/economy.txt',strings.join(''))
console.log('PASS exact private 1.2.2 resident and economy references')
