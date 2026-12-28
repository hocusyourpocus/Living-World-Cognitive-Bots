'use strict';
const R=require('./tools/runtime.cjs'),{pilot}=require('./tools/scenes.cjs');
const api=R.load();
const rows=[...pilot(api),...pilot(api,19,0,false,true)];
if(process.argv.includes('--verify'))console.log(JSON.stringify({build:R.digest(R.inputs()),trace:R.digest(rows),decisions:rows.map(x=>x.trace.action),facts:rows.map(x=>x.fact.claim)}));
else console.table(rows.map(x=>({resident:x.name,plan:x.trace.action,alternative:x.trace.alternative.id,verified:x.reloaded.claim,example:x.sample})));
