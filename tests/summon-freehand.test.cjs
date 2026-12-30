const assert=require('node:assert/strict');
const {chars,roughGlyph,sample}=require('../summon-rules.js');
const rough=p=>sample(p,15).map(([x,y],j)=>[x*.88+7+Math.sin(j)*3,y*.9+6+Math.cos(j)*2]);
for(const [ch,c] of Object.entries(chars)){
 const partial=c.strokes.slice(0,Math.max(1,Math.ceil(c.strokes.length*.6))).map(rough);
 assert.ok(roughGlyph(c.strokes,partial).ok,ch+' approximate partial');
 const joined=[c.strokes.flatMap(p=>rough(p))];assert.ok(roughGlyph(c.strokes,joined).ok,ch+' continuous drawing');
}
assert.equal(roughGlyph(chars['水'].strokes,[[[50,50],[50,50]]]).ok,false);
assert.equal(roughGlyph(chars['水'].strokes,[[[1,1],[8,1]]]).ok,false);
assert.equal(roughGlyph(chars['水'].strokes,[]).ok,false);
console.log('PASS: 20 glyphs approximate partial and joined freehand inks; no taps or tiny unrelated marks.');
