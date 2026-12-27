'use strict'
// Inventory every distinct form once. The sole polyseme "pc" has two senses.
const fs=require('node:fs'),compiler=require('../language/compile.cjs')
const channelNames=['public','private','clan','overhead']
function index(rows){
 const terms=new Map()
 for(const r of rows)for(const f of [{text:r.label,send:true,channels:channelNames},...r.forms]){
  if(f.retired)continue
  if(terms.has(f.text)){
   if(f.text!=='pc')throw Error('Unresolved spelling '+f.text)
   const e=terms.get(f.text);e.id+=' / '+r.id;e.kind+=' / '+r.kind;e.label+=' / '+r.label;e.use='context';e.channels=[]
   continue
  }
  terms.set(f.text,{id:r.id,kind:r.kind,label:r.label,use:f.tag||'term',prep:f.prep||'',source:f.source||r.source||'foundation',channels:f.send?f.channels:[]})
 }
 return terms
}
function audit(h,rows){
 const {api,assert:A}=h,L=api.LWLex,P=api.LWParse
 const terms=index(rows),original=index(compiler.foundation())
 A.equal(terms.size,36000);A.equal(original.size,1974);A.equal(L.forms,terms.size);A.equal(rows.length,L.concepts)
 const report={entries:terms.size,concepts:rows.length,previous:original.size,unchangedSenses:0,newForms:terms.size-original.size,
  channels:{public:0,private:0,clan:0,overhead:0},inputOnly:0,typedPrompts:0,replyChoices:0,lookups:0,permissionChecks:0,
  bySource:{},byKind:{},byUse:{},conceptsByKind:{},retiredBlocked:0}
 const inc=(a,k)=>a[k]=(a[k]||0)+1
 for(const r of rows){
  inc(report.conceptsByKind,r.kind)
  for(const f of r.forms)if(f.retired){A(!terms.has(f.text));A(!L.lookup(f.text).length);report.retiredBlocked++}
 }
 for(const [name,prev] of original){
  const e=terms.get(name);A(e,name)
  A.equal(e.id,prev.id,name);A.deepEqual(e.channels,prev.channels,name)
  report.unchangedSenses++
 }
 for(const [name,e] of terms){
  const tokens=L.tokens(name)
  A.equal(tokens.join(' '),name,'non-canonical '+name)
  const a=L.lookup(name)
  A.equal(a.length,1,name)
  A.equal(a[0].at,0,name);A.equal(a[0].end,tokens.length,name)
  if(name==='pc')A.equal(a[0].kind,'ambiguous')
  else A.equal(a[0].id,e.id,name)
  report.lookups++
  inc(report.bySource,e.source);inc(report.byKind,e.kind);inc(report.byUse,e.use)
  if(!e.channels.length)report.inputOnly++
  for(const ch of channelNames){
   const okay=e.channels.includes(ch)
   A.equal(L.output(name,ch),okay?name:'',name+' '+ch)
   if(okay)report.channels[ch]++
   report.permissionChecks++
  }
  if(e.use==='term'||e.use==='context')continue
  if(e.channels.length){
   A(['doing','questing','position'].includes(e.use),name)
   A(L.choices(e.use,e.label).includes(name),name)
   report.replyChoices++
  }else{
   const q=P.parse(name,{},{});A.equal(q.intent,e.use,name);A.equal(q.topic,e.label,name)
   A.equal(q.prep,e.prep,name)
   report.typedPrompts++
  }
 }
 A.equal(report.channels.clan+report.inputOnly,terms.size)
 A.equal(report.lookups,36000);A.equal(report.permissionChecks,144000)
 return report
}
function tabulation(rows){
 const data=index(rows)
 const lines=['Form\tMeaning\tType\tUse\tPreparation\tOutput permission\tSource\tSense ID']
 for(const key of [...data.keys()].sort()){
  const e=data.get(key)
  lines.push([key,e.label,e.kind,e.use,e.prep,e.channels.length===4?'All channels':e.channels.join(',')||'Input only',e.source,e.id].join('\t'))
 }
 return lines.join('\r\n')+'\r\n'
}
module.exports={index,audit,tabulation}
if(require.main===module){
 const rt=require('./runtime.cjs');rt.nice()
 const rows=compiler.rows(),api=rt.load(false)
 rt.assert.equal(rt.read('language/lex.js').trim(),compiler.compile(rows).script.trim())
 const out=audit({...rt,api},rows)
 if(process.argv.includes('--tsv'))process.stdout.write(tabulation(rows))
 else console.log(JSON.stringify(out,null,2))
}
