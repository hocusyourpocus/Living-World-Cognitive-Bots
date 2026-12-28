'use strict'
const vm=require('node:vm'),cp=require('node:child_process')
module.exports=h=>{
 const {read,assert,pass,digest,api,files,root,jjs}=h
 if(!jjs)throw Error('Specify the isolated Java 11 interpreter using --jjs or LW15_JJS')
 const rows=vm.runInContext(read('fixtures/parity.js')+'\nportable15()',api)
 const pr=cp.spawnSync(jjs,['-J-XX:ActiveProcessorCount=1','-J-Xmx256m','-J-Duser.home='+files.directory,'tools/nashorn.js'],{encoding:'utf8',windowsHide:true,cwd:root,timeout:120000,maxBuffer:4194304})
 const line=pr.stdout?.split(/\r?\n/).find(l=>l.startsWith('RESULT '))
 assert(pr.status===0&&line,'Nashorn failed '+(pr.error||'')+' '+pr.stderr+' '+pr.stdout?.slice(-750))
 const expected=JSON.parse(JSON.stringify(rows))
 const actual=JSON.parse(line.slice(7))
 assert.equal(actual.length,120)
 actual.forEach((r,i)=>assert.deepEqual(r,expected[i],'Runtime disagreement at '+i+': '+JSON.stringify([r,expected[i]])))
 assert(actual.filter(r=>r[3].length).length>=84)
 files.write('runtime-comparison.json',actual)
 const extra=JSON.parse(JSON.stringify(vm.runInContext(read('fixtures/vocabulary.js')+'\nportableVocabulary()',api)))
 const extended=pr.stdout.split(/\r?\n/).find(l=>l.startsWith('VOCABULARY '))
 assert(extended,'Nashorn did not complete the vocabulary probes')
 assert.deepEqual(JSON.parse(extended.slice(11)),extra);assert.equal(extra.forms,36000);assert.equal(extra.rows.length,24)
 files.write('vocabulary-comparison.json',extra)
 pass('P7.01',{runtimes:[process.version,'Java 11 Nashorn'],identical:actual.length,emitted:actual.filter(r=>r[3].length).length,comparison:digest(line.slice(7)),vocabularyTurns:extra.rows.length,forms:extra.forms,expandedComparison:digest(extended.slice(11))})
}
