'use strict'
// Extract named functions from the verified staging text for selective
// in-memory tests. No evaluation of server initialization or network code.
const vm=require('node:vm')
function declaration(s,name){
 const tag='function '+name+'(',start=s.indexOf(tag)
 if(start<0||s.indexOf(tag,start+tag.length)!==-1)throw Error('Nonunique function: '+name)
 let i=s.indexOf('}',start)
 while(i>=0){
  try{
   const f=s.slice(start,i+1)
   new vm.Script('('+f+')')
   return f
  }catch{ i=s.indexOf('}',i+1) }
 }
 throw Error('Cannot find end of '+name)
}
function extract(src,list){return list.map(n=>declaration(src,n)).join('\n')}
module.exports={declaration,extract}
if(require.main===module){
 const fs=require('node:fs'),{compose,modules}=require('./compose.cjs')
 const src=compose(fs.readFileSync('dev/Autonomy122.js'),true)
 const social=src.slice(src.indexOf('var cognition13='),src.indexOf('/* Integration for the V12.8 Testing 1 resident scheduler'))
 const tiers=src.slice(src.indexOf('var tierPolicy17='),src.indexOf('var nativeMining17='))
 fs.writeFileSync('dev/fixture-host.js',modules()+'\n'+social+'\n'+tiers+'\n'+extract(src,[
  'lw14Move','lw14Held','lw14Bank','lw14Prune','tradeUnits21','teamXP22','teamGoal22','finishTeam22',
  'updateTeam22','teamFor22','has12','cognitiveEnabled13','lw14Deposit','tradeSurplus21','owned',
  'tierFish17','lw14Exchange'
 ]))
}
