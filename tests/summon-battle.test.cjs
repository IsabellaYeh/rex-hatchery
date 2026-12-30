const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};
vm.runInNewContext(fs.readFileSync('summon-rpg.js','utf8'),context);
const {damage,rooms,types}=context.window.SUMMON_RPG;
assert.equal(rooms.length,3);
for(const room of rooms){assert.equal(damage([room.weak,'打'],room.weak),2);assert.equal(damage(['日','打'],room.weak),1);}
assert.equal(damage(['水','火','守'],'火'),2);
assert.equal(new Set(Object.values(types).map(x=>x.style)).size,3);
for(const type of Object.values(types)){assert.ok(type.name&&type.en&&type.asset);}
console.log('PASS: 3 distinct elemental attack types, weakness vs normal HP damage, combo affinity.');
