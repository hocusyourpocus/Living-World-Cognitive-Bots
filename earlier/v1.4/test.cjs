'use strict'
const os=require('node:os'),fs=require('node:fs'),{spawnSync}=require('node:child_process')
process.chdir(__dirname)
try{os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const reference=fs.existsSync('dev/Autonomy122.js')&&fs.existsSync('dev/economy.txt')
if(process.argv.includes('--reference')&&!reference)throw Error('Verified private references required.')
const suites=['outing','skills','journey','market','community','integration','workflows','social','scale']
for(const name of suites){
 const r=spawnSync(process.execPath,['--max-old-space-size=192','tests/'+name+'.cjs'],{stdio:'inherit',windowsHide:true})
 if(r.status!==0)throw Error('Suite failed: '+name)
}
console.log(reference?'PASS JS suites including private reference checks':'PASS portable suites only | private reference and Java checks require separate runner')
