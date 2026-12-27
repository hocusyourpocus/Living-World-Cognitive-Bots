// A bounded CLI process for checkpoint and identity tests.
// Its only writable state is an isolated file in its current directory.
const rt=require('./runtime.cjs'),fs=require('node:fs')
rt.nice()
const files=rt.box(process.cwd()),api=rt.load(false)
const cap=Number(process.argv[2])
const engine=api.LWChat
const read=()=>JSON.parse(files.read('resume.json'))
const state=fs.existsSync(files.resolve('resume.json'))?read():{at:0,blocks:[],emitted:0}
const stop=Math.min(4,state.at+cap)
for(let b=state.at;b<stop;b++){
 rt.guard()
 const r=rt.actor(api),e=engine.create({seed:b}),lines=[]
 for(let i=0;i<125;i++){
  const ev=rt.event('m'+(b*125+i),i%2?'what are you training?':'fishing lvl?',{to:r.id})
  const q=rt.run(e,[r],i*40,[ev]),a=rt.run(e,[r],i*40+20)
  rt.assert.equal(a.delivered.length,1)
  state.emitted++;lines.push([q.trace,a.delivered])
 }
 state.at=b+1;state.blocks.push(rt.digest(JSON.stringify(lines)));files.write('resume.json',state)
}
console.log(JSON.stringify({outcome:state.at===4?'complete':'paused',at:state.at,emitted:state.emitted}))
