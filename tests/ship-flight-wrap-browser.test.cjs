const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
try{
 for(const [width,height] of [[1366,1024],[1024,768],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});
  let errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.__PT_DEFAULT_OFF=true;window.__SHIP_NORAF=true;window.__warningDraws=[];const orig=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(s,x,y,...extra){if(this.fillStyle==='#ffd0a0'&&y>=170&&y<=390)window.__warningDraws.push({s:String(s),x,y,w:this.measureText(s).width,font:this.font});return orig.call(this,s,x,y,...extra);};});
  await p.goto((process.env.REX_TEST_URL||'http://127.0.0.1:8777/')+'ship.html#all=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>!!window.__ship&&!!window.SHIPUI?.SCR?.fsel);
  const initial=await p.evaluate(()=>{
   const U=SHIPUI;U.SH.fly.orbit=1;U.SH.fly.moon=1;
   Object.assign(U.D(),{name:'龍族探險號',tanks:1});U.go('fsel');
   window.__warningDraws=[];__ship.step(0,1);
   return {draws:window.__warningDraws,hits:__ship.hits(),design:JSON.stringify(U.D()),flight:JSON.stringify(U.SH.fly),reasons:U.H.SF_MISSION.map(M=>U.H.flyReady(U.CTX(),M.k,U.D(),U.GENES,U.ALL).why)};
  });
  assert.ok(initial.draws.length>=4,'fixture shows warnings in all mission cards');
  for(const d of initial.draws){const left=d.x<450?12:456;assert.ok(d.x>=left+12&&d.x+d.w<=left+436-10,`warning crosses card at ${width}x${height}: ${JSON.stringify(d)}`);}
  for(const k of ['mission_orbit','mission_moon','mission_mars','mission_rescue','drive_0','drive_1','drive_2','fly_fix'])assert.ok(initial.hits.includes(k),k);
  await p.screenshot({path:`/tmp/rex-flight-wrap-${width}x${height}.png`});
  const result=await p.evaluate(()=>{const hits=__ship.HITS;const h=hits.find(x=>x.id==='mission_rescue');__ship.tapAt(h.x+h.w/2,h.y+h.h/2);__ship.step(0,2);return {design:JSON.stringify(SHIPUI.D()),flight:JSON.stringify(SHIPUI.SH.fly),hits:__ship.hits()};});
  assert.equal(result.design,initial.design);assert.equal(result.flight,initial.flight);assert.ok(result.hits.includes('fly_fix'));assert.deepEqual(errors,[]);
  await p.close();console.log(`PASS ${width}x${height}, ${initial.draws.length} warning lines, no cross-card text; design/progress unchanged`);
 }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
