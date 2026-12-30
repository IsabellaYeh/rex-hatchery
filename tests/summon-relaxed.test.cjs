const assert=require('node:assert/strict');
const {chars,sample,roughMatch,roughScore}=require('../summon-rules.js');
for(const [ch,c] of Object.entries(chars)){
 const used=[];
 for(const [i,s] of [...c.strokes.entries()].reverse()){
  const rough=sample([...s].reverse()).map(([x,y],j)=>[x*.87+8+Math.sin(j)*1.8,y*.91+5+Math.cos(j)*1.5]);
  const found=roughMatch(c.strokes,rough,used);assert.notEqual(found,-1,ch+' loose stroke '+i);used.push(found);
 }
 assert.equal(new Set(used).size,c.strokes.length,ch+' unique coverage');
}
assert.equal(roughMatch(chars['水'].strokes,[[2,2],[2,2]]),-1);
assert.equal(roughMatch(chars['水'].strokes,[[3,3],[95,95],[3,95],[95,3],[3,3]]),-1);
assert.equal(roughMatch(chars['水'].strokes,[[0,3],[2,7],[3,13]]),-1);
const water=chars['水'].strokes;
assert.equal(roughMatch(water,[...water[2]].reverse()),2);
assert.equal(roughMatch(water,[...water[2]].reverse(),[2]),-1);
console.log('PASS: 75 rough strokes, reverse order/direction, scale and jitter, no taps/scribbles or duplicate match.');
