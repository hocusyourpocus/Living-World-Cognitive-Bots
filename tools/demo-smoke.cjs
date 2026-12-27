// Execute the browser scripts against a small DOM substitute. No rendering.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname,'../portable',name),'utf8');
const html = read('index.html');
class Element {
  children = [];
  style = {};
  parentElement = {textContent:'Switch'};
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  replaceChildren() { this.children = []; }
  get lastElementChild() { return {remove:() => this.children.pop()}; }
}
const nodes = Object.fromEntries([...html.matchAll(/ id="([\w-]+)"/g)].map(m => [m[1],new Element()]));
const api = vm.createContext({document:{getElementById:id => nodes[id],createElement:() => new Element()}});
for (const [,name] of html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)) {
  vm.runInContext(read(name),api,{filename:name});
}
function flip(k,on) { nodes[k].checked=on; nodes[k].onchange(); }
assert.equal(nodes.pick.textContent,'Repair the array');
assert.equal(nodes.board.children.length,4);
nodes.fail.onclick();
assert.ok(nodes.board.children[0].children[0].children[1].textContent === 'Retry later');
nodes.who.value='nia';
nodes.who.onchange();
assert.equal(nodes.pick.textContent,'Help the crew');
flip('consent',false);
assert.notEqual(nodes.pick.textContent,'Help the crew');
flip('storm',true);
assert.equal(nodes.pick.textContent,'Return to shelter');
nodes.fail.onclick();
assert.equal(nodes.pick.textContent,'Wait');
nodes.ok.onclick();
nodes.ok.onclick();
assert.equal(nodes.pick.textContent,'Return to shelter');
nodes.ok.onclick();
assert.equal(nodes.storm.checked,false);
nodes.reload.onclick();
assert.equal(nodes.log.children.length,5);
nodes.reset.onclick();
flip('hatch',false);
assert.notEqual(nodes.pick.textContent,'Repair the array');
nodes.reset.onclick();
nodes.ok.onclick();
assert.equal(nodes.energy.textContent,'65 / 80');
console.log('Demo event handlers passed with a simulated DOM. No visual check.');
