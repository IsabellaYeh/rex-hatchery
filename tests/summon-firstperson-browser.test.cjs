const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const {chars,sample}=require('../summon-rules.js');
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.__PT_DEFAULT_OFF=true;window.__texts=[];const o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...args){if((String(text).includes('Water Dragon Blast')||String(text).includes('水龍衝擊')||String(text)==='水火守')&& !window.__texts.includes(text))window.__texts.push(text);return o.call(this,text,...args);};});
 await p.goto(process.env.REX_TEST_URL||'http://127.0.0.1:8777/',{waitUntil:'domcontentloaded'});
 const fixture=await p.evaluate(()=>{const s=HATCH.newGame();s.pearls=50;s.inc[0]={k:'little_ancient',a:'water',b:'water',left:0,need:10};HATCH.hatch(s,0);HATCH.ptAdult(s,'off');return JSON.stringify({at:Date.now(),s:HATCH.save(s)});});
 await p.addInitScript(f=>{if(window===top&&!sessionStorage.getItem('workshop-fixture-seeded')){localStorage.setItem('rexlambo_hatchery_save_v1',f);sessionStorage.setItem('workshop-fixture-seeded','1');}},fixture);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2100);
 const readSave=()=>p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('rexlambo_hatchery_save_v1')).s));
 const old=await readSave();
 const launch=async()=>{await p.locator('#racb').click();await p.getByRole('button',{name:'開始漢字召喚'}).click();const frame=p.frameLocator('#racef');await frame.locator('#character').waitFor();await p.waitForTimeout(300);return frame;};
 let f=await launch();
 const battle=f.locator('#battle');await battle.waitFor();await p.waitForTimeout(200);
 await p.screenshot({path:'/tmp/rex-v39-entrance.png'});
 const z0=Number(await battle.getAttribute('data-camera-z'));
 const joy=await f.locator('#joystick').boundingBox();await p.mouse.move(joy.x+joy.width/2,joy.y+12);await p.mouse.down();await p.waitForTimeout(700);await p.mouse.up();
 assert.ok(Number(await battle.getAttribute('data-camera-z'))>z0+.4,'joystick moves forward');
 const yaw0=Number(await battle.getAttribute('data-camera-yaw'));const look=await f.locator('#lookpad').boundingBox();await p.mouse.move(look.x+18,look.y+30);await p.mouse.down();await p.mouse.move(look.x+56,look.y+30,{steps:8});await p.mouse.up();assert.ok(Math.abs(Number(await battle.getAttribute('data-camera-yaw'))-yaw0)>.1,'look drag rotates camera');
 await p.screenshot({path:'/tmp/rex-v39-moved.png'});
 await f.locator('#backpackOpen').click();assert.equal(await f.locator('#scrolls').getAttribute('data-open'),'true');await f.locator('#backpackOpen').click();
 await f.locator('#workshopOpen').click();
 assert.ok(await p.frames().find(fr=>fr.url().includes('summon-v37.html')).evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.equal(await f.getByRole('button',{name:'未解鎖 月'}).isDisabled(),true);
 await f.locator('#spellName').fill('水龍衝擊');
 await f.getByRole('button',{name:'加入 水',exact:true}).click();
 await f.getByRole('button',{name:'加入 火',exact:true}).click();
 await f.getByRole('button',{name:'加入 守',exact:true}).click();
 await f.locator('#spellSave').click();
 assert.equal(await f.locator('#spellEn').getAttribute('aria-invalid'),'true');
 await f.locator('#spellEn').fill('Water Dragon Blast');
 await f.locator('#workshopTitle').scrollIntoViewIfNeeded();
 await p.screenshot({path:'/tmp/rex-v39-design.png'});
 await f.locator('#spellPreview').click();
 await p.waitForTimeout(180);
 await f.locator('#previewArea').scrollIntoViewIfNeeded();
 await p.screenshot({path:'/tmp/rex-v39-test.png'});
 await p.waitForTimeout(1600);assert.match(await f.locator('#previewResult').innerText(),/擊中暗晶！/);
 const previewSave=await readSave();assert.equal(previewSave.pearls,old.pearls);
 const canvasTexts=await p.frames().find(fr=>fr.url().includes('summon-v37.html')).evaluate(()=>window.__texts);
 assert.ok(canvasTexts.includes('水龍衝擊'));assert.ok(canvasTexts.includes('Water Dragon Blast'));assert.ok(canvasTexts.includes('水火守'));
 await f.locator('#spellSave').click();await f.getByText('招式已儲存！可以帶入戰鬥。').waitFor();
 assert.match(await f.locator('#savedSpells').innerText(),/水龍衝擊/);assert.match(await f.locator('#savedSpells').innerText(),/Water Dragon Blast/);
 await f.locator('#savedSpells').scrollIntoViewIfNeeded();
 await p.screenshot({path:'/tmp/rex-v39-book.png'});
 const named=await readSave();assert.deepEqual(named.summon.spells,[{id:'s1',name:'水龍衝擊',en:'Water Dragon Blast',glyphs:['水','火','守']}]);
 await f.getByRole('button',{name:'帶入戰鬥'}).click();assert.match(await f.locator('#equippedLabel').innerText(),/Water Dragon Blast/);
 await p.frames().find(fr=>fr.url().includes('summon-v37.html')).evaluate(()=>{window.__texts=[];});
 const paper=f.locator('#paper');
 async function draw(points){await paper.scrollIntoViewIfNeeded();const q=await paper.boundingBox();const cv=x=>[q.x+x[0]*q.width/100,q.y+x[1]*q.height/100];await p.mouse.move(...cv(points[0]));await p.mouse.down();for(const pt of sample(points,15).slice(1))await p.mouse.move(...cv(pt));await p.mouse.up();}
 async function write(ch){assert.equal(await f.locator('#character').innerText(),ch);const spans=[...chars[ch].strokes].slice(0,Math.ceil(chars[ch].strokes.length*.6)).reverse();await draw(spans.flatMap(stroke=>[...stroke].reverse()).map(([x,y])=>[x*.89+5,y*.90+6]));assert.equal(await f.locator('#roughConfirm').isEnabled(),true);await f.locator('#roughConfirm').click();}
 const cdp=await p.context().newCDPSession(p),bb=await paper.boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bb.x+bb.width/2,y:bb.y+bb.height/2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await f.locator('#roughConfirm').isDisabled(),true);const bad=sample([...chars['水'].strokes[0]].reverse(),8).map(([x,y])=>({x:bb.x+x*bb.width/100,y:bb.y+y*bb.height/100}));await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[bad[0]]});for(const pt of bad.slice(1))await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.doesNotMatch(await f.locator('#status').innerText(),/差一點/);await f.locator('#reset').click();
 await write('水');await p.screenshot({path:'/tmp/rex-v39-glowing-glyph.png'});await f.locator('#next').click(); // normal elemental summon
 for(let hit=0;hit<2;hit++){
  for(const ch of ['水','火','守']){if(hit===0&&ch==='守'){await f.locator('#battle').evaluate(canvas=>{let stream=canvas.captureStream(24),parts=[],recorder=new MediaRecorder(stream,{mimeType:'video/webm'});window.__recording=new Promise(resolve=>{recorder.ondataavailable=e=>parts.push(e.data);recorder.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(parts,{type:'video/webm'}).arrayBuffer())));});window.__stop=()=>{recorder.stop();stream.getTracks().forEach(t=>t.stop());};recorder.start();});}await write(ch);if(ch!=='守')await f.locator('#next').click();}
  if(hit===0){await p.waitForTimeout(580);assert.match(await f.locator('#battleFeedback').innerText(),/水龍衝擊 \/ Water Dragon Blast/);await p.screenshot({path:'/tmp/rex-v39-battle.png'});}
  await f.locator('#next').waitFor({state:'visible',timeout:5000});if(hit===0){const bytes=await f.locator('#battle').evaluate(async()=>{window.__stop();return await window.__recording;});require('node:fs').writeFileSync('/tmp/rex-v39-gameplay.webm',Buffer.from(bytes));await p.screenshot({path:'/tmp/rex-v39-impact.png'});}await f.locator('#next').click();
 }
 const battleTexts=await p.frames().find(fr=>fr.url().includes('summon-v37.html')).evaluate(()=>window.__texts);assert.ok(battleTexts.includes('水火守'));
 const result=await readSave();assert.deepEqual(result.summon.done,['water']);assert.deepEqual(result.summon.spells,named.summon.spells);assert.equal(result.pearls,old.pearls+4);assert.deepEqual(result.dragons.map(d=>[d.id,d.k,d.stage]),old.dragons.map(d=>[d.id,d.k,d.stage]));
 await f.locator('#exit').click();await p.locator('#raceov').waitFor({state:'hidden'});await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1300);f=await launch();await f.locator('#workshopOpen').click();assert.match(await f.locator('#savedSpells').innerText(),/Water Dragon Blast/);assert.equal(await f.getByRole('button',{name:'加入 月'}).isEnabled(),true);
 await f.getByRole('button',{name:'編輯',exact:true}).click();assert.equal(await f.locator('#spellEn').inputValue(),'Water Dragon Blast');await f.locator('#spellEn').fill('Water Dragon Storm');await f.locator('#spellSave').click();await f.getByText('招式已儲存！可以帶入戰鬥。').waitFor();assert.match(await f.locator('#savedSpells').innerText(),/Water Dragon Storm/);await f.getByRole('button',{name:'帶入戰鬥'}).click();await f.locator('#workshopOpen').click();await f.locator('#spellUnequip').click();assert.match(await f.locator('#equippedLabel').innerText(),/未裝備/);await f.locator('#workshopOpen').click();await f.getByRole('button',{name:'刪除',exact:true}).click();await f.getByText('已刪除招式。').waitFor();assert.equal((await readSave()).summon.spells.length,0);
 await f.locator('#workshopBack').click();await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/rex-v39-landscape.png'});assert.equal(await f.locator('#paper').isVisible(),true);assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: rough partial combined glyph and explicit cast, taps blocked, first-person joystick and look controls, workshop bilingual validation, exact glyph cast, no preview reward, persistence, equip and 3-glyph battle, old dragon save, edit/delete, unlocked glyphs');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
