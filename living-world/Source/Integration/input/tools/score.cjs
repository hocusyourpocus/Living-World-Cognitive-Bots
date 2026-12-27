'use strict';

// Usage: node tools/score.cjs <Key.json> <Votes-A.json> <Votes-B.json>
// Reviewers must receive only their own packet. This tool reads the separate
// organizer key and two completed files. It never writes to the test record.
const {plan} = require('./runtime.cjs');
const assert = require('node:assert/strict');

// Also embedded in the offline packet, with no answer key or policy labels.
function validVote(v, silent, complete) {
    const choices = ['', 'left', 'right', 'tie'];
    if (!v || !choices.includes(v.initial) || !choices.includes(v.final) ||
        typeof v.revealed !== 'boolean' || typeof v.note !== 'string' || v.note.length > 360 ||
        typeof v.clean !== 'boolean' || (v.clean && v.note.trim())) return false;
    if (!v.revealed && (v.final || v.left || v.right || v.clean || v.note)) return false;
    if (v.revealed && !v.initial) return false;
    for (const lane of ['left', 'right']) {
        if (!(silent[lane] ? ['', 'silent'] : ['', 'fits', 'unclear', 'conflicts']).includes(v[lane])) return false;
    }
    return !complete || !!(v.revealed && v.initial && v.final && v.left && v.right &&
        (v.clean || v.note.trim().length >= 3) && !(v.clean && [v.left,v.right].includes('conflicts')));
}

function result(preference, lane) {
    return preference === 'tie' ? 'tie' : preference === lane ? 'win' : 'loss';
}
function summarize(pairs) {
    const counts = {win:0, tie:0, loss:0};
    const means = pairs.map(pair => {
        let points = 0;
        for (const v of [pair.A, pair.B]) {
            counts[v.result]++;
            points += v.result === 'win' ? 1 : v.result === 'tie' ? 0.5 : 0;
        }
        return points/2;
    });
    const points = counts.win + counts.tie/2, n = pairs.length;
    const score = points/(2*n);
    const se = Math.sqrt(means.reduce((total,x)=>total+(x-score)**2,0) / (n*(n-1)));
    return {judgments:2*n, ...counts, points, score,
        approximate95ByPair:[Math.max(0,score-1.96*se),Math.min(1,score+1.96*se)]};
}
function score(key, file1, file2) {
    assert.equal(key.schema,'review-map-1');
    assert.equal(key.settings.length,6);
    assert.equal(new Set(key.settings).size,6);
    const pairs = new Map();
    const files = [file1,file2];
    for (const reader of ['A','B']) {
        const map = key[reader], doc = files.find(x=>x.reader===reader);
        assert.ok(doc && doc.schema==='review-1' && doc.packet===map.packet &&
                  doc.attest===true && doc.complete===true,'Missing independent final votes for reader '+reader);
        assert.ok(Array.isArray(map.rows) && Array.isArray(doc.votes));
        assert.equal(doc.votes.length,60);
        assert.equal(map.rows.length,60);
        for (let i=0;i<60;i++) {
            const row = map.rows[i], v = doc.votes[i];
            assert.ok(['left','right'].includes(row.lane) && key.settings.includes(row.setting));
            assert.ok(validVote(v,row.silent,true),'Incomplete or invalid response '+reader+' '+(i+1));
            const pair = pairs.get(row.pair) || {id:row.pair, setting:row.setting};
            assert.ok(!pair[reader] && pair.setting===row.setting,'Inconsistent pair mapping');
            pair[reader] = {position:i+1, initial:result(v.initial,row.lane), result:result(v.final,row.lane),
                fit:v[row.lane], otherFit:v[row.lane==='left'?'right':'left'], firstIssue:v.note.trim() || null};
            pairs.set(row.pair,pair);
        }
    }
    const rows = [...pairs.values()];
    assert.equal(rows.length,60);
    const overall = summarize(rows);
    const bySetting = Object.fromEntries(key.settings.map(setting=>{
        const subset = rows.filter(r=>r.setting===setting);
        assert.equal(subset.length,10);
        return [setting,summarize(subset)];
    }));
    return {comparison:key.control, overall, bySetting, thresholds:{overall:plan.thresholds.human,
        each:plan.thresholds.perSetting}, met:overall.score>=plan.thresholds.human &&
        Object.values(bySetting).every(r=>r.score>=plan.thresholds.perSetting),
        disagreements:rows.filter(r=>r.A.result!==r.B.result).map(r=>r.id),
        intervalMethod:'Approximate normal interval over paired scene means. Two readers cannot estimate population variation.',
        details:rows};
}
module.exports = {score,validVote,result,summarize};
if (require.main===module) {
    const fs = require('node:fs');
    if (process.argv.length!==5) throw Error('Expected Key.json, Votes-A.json and Votes-B.json');
    const docs = process.argv.slice(2).map(file=>JSON.parse(fs.readFileSync(file,'utf8')));
    console.log(JSON.stringify(score(...docs),null,2));
}
