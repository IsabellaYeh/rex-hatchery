const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');

const {chars,rounds,sample}=require(process.cwd()+'/summon-rules.js');
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.__PT_DEFAULT_OFF=true;});
 await p.goto(process.env.REX_TEST_URL || 'http://127.0.0.1:8769/',{waitUntil:'domcontentloaded'});
 const fixture=await p.evaluate(()=>{const s=HATCH.newGame();s.pearls=50;s.inc[0]={k:'little_ancient',a:'water',b:'water',left:0,need:10};HATCH.hatch(s,0);HATCH.ptAdult(s,'off');return JSON.stringify({at:Date.now(),s:HATCH.save(s)});});
 assert.equal(JSON.parse(JSON.parse(fixture).s).dragons.length,1);
 await p.addInitScript(f=>{if(window===top&&!sessionStorage.getItem('summon-fixture-seeded')){localStorage.setItem('rexlambo_hatchery_save_v1',f);sessionStorage.setItem('summon-fixture-seeded','1');}},fixture);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForTimeout(1000);
 // Use the existing adult-config setup for test, without changing production defaults.
 await p.evaluate(()=>{window.__PT_DEFAULT_OFF=true;});
 await p.waitForTimeout(1800);
 if(await p.locator('#ptlock').isVisible()){console.log('time lock',await p.locator('#ptlock').innerText());}
 await p.locator('#racb').click({timeout:5000});
 await p.getByRole('button',{name:'開始漢字召喚'}).click();
 const f=p.frameLocator('#racef');
 await f.locator('#character').waitFor();
 await p.waitForTimeout(350);
 await p.screenshot({path:'/tmp/rex-v39-story-initial.png'});
 const old=await p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('rexlambo_hatchery_save_v1')).s));
 const paper=f.locator('#paper');
 const cdp=await p.context().newCDPSession(p);
 async function draw(points){
  await paper.scrollIntoViewIfNeeded();const q=await paper.boundingBox();const cv=x=>[q.x+x[0]*q.width/100,q.y+x[1]*q.height/100];
  const start=cv(points[0]);await p.mouse.move(...start);await p.mouse.down();
  for(const pt of sample(points,15).slice(1)){await p.mouse.move(...cv(pt));}
  await p.mouse.up();
 }
 await paper.scrollIntoViewIfNeeded();const bb=await paper.boundingBox();const path=sample([...chars['水'].strokes[0]].reverse(),10).map(([x,y])=>({x:bb.x+x*bb.width/100,y:bb.y+y*bb.height/100}));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[path[0]]});
 for(const q of path.slice(1))await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[q]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.doesNotMatch(await f.locator('#status').innerText(),/差一點/);await f.locator('#reset').click();
 for(const [i,r] of rounds.entries()){
  assert.equal(await f.locator('#character').innerText(),r.element);
  assert.equal(await f.locator('#weakness').innerText(),'弱點：'+r.element);
  for(const stroke of chars[r.element].strokes)await draw(stroke);await f.locator('#roughConfirm').click();
  await f.locator('#next').waitFor({state:'visible',timeout:3000});await f.locator('#next').click();
  for(let hit=0;hit<2+(i===2?1:0);hit++){
   assert.equal(await f.locator('#character').innerText(),r.action);
   if(hit===0){await f.locator('#battle').scrollIntoViewIfNeeded();
    if(i===0)await f.locator('#battle').evaluate(canvas=>{const stream=canvas.captureStream(24);const parts=[];const recorder=new MediaRecorder(stream,{mimeType:'video/webm'});window.__battleClip=new Promise(resolve=>{recorder.ondataavailable=e=>parts.push(e.data);recorder.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(parts,{type:'video/webm'}).arrayBuffer())));});window.__stopBattleClip=()=>{recorder.stop();stream.getTracks().forEach(t=>t.stop());};recorder.start();});
   }
   for(const stroke of chars[r.action].strokes)await draw(stroke);await f.locator('#roughConfirm').click();
   if(hit===0){await p.waitForTimeout(540);await f.locator('#battle').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/rex-v39-story-'+r.id+'.png'});}

   await f.locator('#next').waitFor({state:'visible',timeout:5000});assert.match(await f.locator('#battleFeedback').innerText(),/弱點命中！ −2 HP/);
   if(i===0&&hit===0){await p.screenshot({path:'/tmp/rex-v39-story-impact.png'});const bytes=await f.locator('#battle').evaluate(async()=>{window.__stopBattleClip();return await window.__battleClip;});require('node:fs').writeFileSync('/tmp/rex-v39-story-battle.webm',Buffer.from(bytes));}
   await f.locator('#next').click();
  }
 }
 await f.locator('#finish').waitFor({state:'visible'});
 assert.match(await f.locator('#finalReward').innerText(),/12/);
 await p.screenshot({path:'/tmp/rex-v39-story-finished.png'});
 await f.locator('#home').click();
 await p.locator('#raceov').waitFor({state:'hidden'});
 const next=await p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('rexlambo_hatchery_save_v1')).s));
 assert.deepEqual(next.summon.done,['water','fire','wood']);
 assert.ok(next.pearls>=old.pearls+12);
 assert.equal(old.dragons.length,1);assert.deepEqual(next.dragons.map(d=>[d.id,d.k,d.stage]),old.dragons.map(d=>[d.id,d.k,d.stage]));
 await p.locator('#racb').click();await p.getByRole('button',{name:'開始漢字召喚'}).click();
 await f.locator('#backpackOpen').click();assert.equal(await f.locator('#scrolls button:enabled').count(),20);await f.locator('#backpackOpen').click();
 for(const ch of ['水','打','打']){for(const stroke of chars[ch].strokes)await draw(stroke);await f.locator('#roughConfirm').click();await f.locator('#next').waitFor({state:'visible',timeout:5000});await f.locator('#next').click();}
 await f.locator('#exit').click();await p.locator('#raceov').waitFor({state:'hidden'});
 const again=await p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('rexlambo_hatchery_save_v1')).s));
 assert.equal(again.pearls,next.pearls);
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: existing entry, reversed stroke accepted, all 3 stages, 12 pearls once, old dragon IDs unchanged, replay no extra reward, no browser errors');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
