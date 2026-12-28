// Checks both the recorded results and the public kit. Requires only Node.js.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'living-world/Source/Integration');
const results = path.join(root, 'living-world/reports');
const read = p => JSON.parse(fs.readFileSync(path.join(results,p),'utf8'));
function node(cwd,...args) {
  cp.execFileSync(process.execPath,args,{cwd,stdio:'inherit'});
}
require('./build.cjs');
node(root,'--test','portable/test.cjs');
const script = fs.readFileSync(path.join(source,'Autonomy11.js'));
for (const file of ['core/adapt.js','core/chat.js','core/parse.js','core/speech.js','core/voice.js','language/lex.js']) {
  const text = fs.readFileSync(path.join(root,'earlier/v1.5',file));
  assert.ok(script.indexOf(text) >= 0 && script.indexOf(text) === script.lastIndexOf(text));
}
const q = read('Qualification/rebuild/results.json').checks;
assert.equal(Object.keys(q).length,74);
assert.equal(q['P7.09'].judgmentsCollected,0);
assert.equal(q['P7.05'].runs.length,63);
for (const [mode,hits] of Object.entries({personal:976,uniform:203,random:207})) {
  const score = q['P7.02'].scores[mode].overall;
  assert.equal(score.n,1000);
  assert.equal(score.k,hits);
}
const dialog = read('Legacy/v15-C/results.json');
assert.equal(Object.keys(dialog.checks).length,69);
assert.ok(Object.values(dialog.checks).every(v => v.status === 'Passed'));
assert.equal(read('Integration/bridge-results.json').checks.length,23);
const match = read('Integration/matching.json').modes;
for (const [mode,hits] of Object.entries({A:262,C:783})) {
  assert.equal(match[mode].anonymous.length,1000);
  assert.equal(match[mode].anonymous.filter(row => row[1] === row[2]).length,hits);
}
const gp = read('Money/GP-native.json');
assert.deepEqual([gp.passed,gp.failed],[106,0]);
for (const [run,count,p95,slow] of [['occupied-C',50,137.9,2],['large-C',500,443.6,6]]) {
  const t = read('Native16/'+run+'.json').updates[0];
  assert.deepEqual([t.initial,t.finalCount,t.ms.length],[count,count,200]);
  assert.equal(t.ms.filter(ms => ms > 600).length, slow);
  const value = t.ms.slice().sort((a,b) => a-b)[189];
  assert.equal(Math.round(value*10)/10,p95);
}
console.log('Archived comparison, capacity, language, finance and qualification figures verified.');
if (process.argv.includes('--current')) {
  // The scripts taken from the current game build, checked without a server.
  const now = path.join(root,'living-world/Current');
  const sources = path.join(root,'living-world/Source');
  const manifest = JSON.parse(fs.readFileSync(path.join(now,'manifest.json'),'utf8'));
  const sha = b => require('node:crypto').createHash('sha256').update(b).digest('hex');
  for (const [name,hash] of Object.entries(manifest.files)) assert.equal(sha(fs.readFileSync(path.join(now,name))),hash,name);
  const resident = fs.readFileSync(path.join(now,'Autonomy11.js'));
  for (const file of ['gp','groups','history','mind']) {
    const text = fs.readFileSync(path.join(source,'input/core',file+'.js'));
    assert.ok(resident.indexOf(text) >= 0 && resident.indexOf(text) === resident.lastIndexOf(text), file);
  }
  for (const name of ['Realism17','Society18','Income19']) assert.ok(resident.includes('/local/livingworld/'+name+'.js'), name);
  for (const file of ['Society/Society18.js','Income/Income19.js'])
    assert.ok(fs.readFileSync(path.join(now,path.basename(file))).equals(fs.readFileSync(path.join(sources,file))),file);
  const work = fs.mkdtempSync(path.join(os.tmpdir(),'current-'));
  for (const name of ['Autonomy11.js','controller.js','Realism17.js','Market17.js']) fs.copyFileSync(path.join(now,name),path.join(work,name));
  fs.copyFileSync(path.join(source,'host.cjs'),path.join(work,'host.cjs'));
  fs.cpSync(path.join(source,'fixtures'),path.join(work,'fixtures'),{recursive:true});
  fs.copyFileSync(path.join(sources,'Market/test.cjs'),path.join(work,'market.cjs'));
  node(work,path.join(sources,'Realism/test.cjs'),work);
  node(work,'market.cjs');
  console.log(manifest.version+' scripts verified. The four decision modules are unchanged since 1.6.');
}
if (process.argv.includes('--core')) {
  node(path.join(source,'input'),'--max-old-space-size=256','--single-threaded','--expose-gc',
    'test.cjs','--suite','isolation,mind,pilot,rhythm,experience,groups,history,gp,scale');
}
if (process.argv.includes('--host')) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(),'relay9-'));
  // Only copy source scripts used by this run. No game or player files are read.
  for (const name of ['A/Autonomy11.js','Autonomy11.js','controller.js','verified-A.js',
                      'fixtures/soak.js','bridge-tests.cjs','matching.cjs','host.cjs','freeze.json']) {
    const dest = path.join(work,name);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.join(source,name),dest);
  }
  const crypto = require('node:crypto');
  const freeze = read('freeze.json');
  for (const [mode,setting] of [['A',null],['B','off'],['O','observe'],['C','on']]) {
    const input = mode === 'A' ? fs.readFileSync(path.join(work,'A/Autonomy11.js')) : script;
    const js = setting ? Buffer.from(input.toString('utf8').replace("var lw16Mode='on';","var lw16Mode='"+setting+"';")) : input;
    const controller = fs.readFileSync(path.join(work,mode==='A'?'verified-A.js':'controller.js'));
    const hash = b => crypto.createHash('sha256').update(b).digest('hex');
    assert.equal(hash(js),freeze[mode].script);
    assert.equal(hash(controller),freeze[mode].controller);
    if (mode==='B'||mode==='O') {
      fs.mkdirSync(path.join(work,mode));
      fs.writeFileSync(path.join(work,mode,'Autonomy11.js'),js);
      fs.writeFileSync(path.join(work,mode,'controller.js'),controller);
    }
  }
  delete process.env.DEV;
  delete process.env.PILOT;
  for (const name of ['bridge-tests.cjs','matching.cjs']) node(work,'--expose-gc',name);
  for (const file of ['bridge-results.json','matching.json']) {
    const got = fs.readFileSync(path.join(work,file));
    assert.ok(got.equals(fs.readFileSync(path.join(results,'Integration',file))), file+' differs from the archive');
  }
  console.log('Reproduced both host reports byte for byte. Working copy:', work);
}
