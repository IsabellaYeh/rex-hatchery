const assert=require('node:assert/strict');
const {chars,check,sample,rounds}=require('../summon-rules.js');
for(const c of Object.values(chars))for(const s of c.strokes){
 assert.ok(check(s,sample(s)), 'correct stroke');
 assert.ok(!check(s,[...s].reverse()), 'reverse stroke');
 assert.ok(!check(s,[s[0],s[0]]), 'tap');
 assert.ok(!check(s,s.map(([x,y])=>[x+35,y+35])), 'out of position');
}
assert.equal(rounds.length,3);
assert.equal(Object.keys(chars).length,20);console.log('All '+Object.values(chars).reduce((n,c)=>n+c.strokes.length,0)+' stroke templates: correct, reversed, taps, displaced passed.');
