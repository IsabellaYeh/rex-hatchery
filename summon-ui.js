(function(){
'use strict';
const {chars,rounds,loot,check,roughGlyph,path,unlockedFor,spellsClean,spellClean,changeSpells,SPELL_MAX}=SUMMON,$=x=>document.getElementById(x),NS='http://www.w3.org/2000/svg';
const relaxed=document.documentElement.dataset.handwriting==="relaxed";
const framed=parent!==window,target=location.origin==='null'?'*':location.origin;
let index=0,phase=0,stroke=0,accepted=[],matched=[],active=null,guide=true,locked=false,demonstrating=false,done=[],earned=0,initialized=!framed,waiting=null,token=0,free=false,selected='水';
let spells=[],equipped=null,comboStep=0,draft=[],editing=null,spellReq=0,spellPending=null,previewBusy=false,workshopOpened=false;
const post=msg=>{if(framed)parent.postMessage({src:'rexsummon',...msg},target);};
const rpg=SUMMON_RPG.make($('battle'),state=>{$('hearts').textContent='♥ '.repeat(state.hp)+'♡ '.repeat(3-state.hp);$('mobcount').textContent='暗晶 '+state.left;$('weakness').textContent='弱點：'+state.weak;$('battleFeedback').textContent=state.result||'書寫元素召喚夥伴';});
const unlocked=()=>unlockedFor(done);
const equippedSpell=()=>spells.find(s=>s.id===equipped)||null;
const custom=()=>((free||phase===1)&&equippedSpell())||null;
const current=()=>custom()?.glyphs[comboStep]||(free?selected:phase?rounds[index].action:rounds[index].element);
const preview=SUMMON_RPG.make($('previewbattle'),state=>{$('previewCount').textContent='暗晶 '+state.left+'・弱 '+state.weak;});
preview.setPaused(true);
function equippedText(){const spell=equippedSpell();$('equippedLabel').textContent=spell?'已裝備：'+spell.name+' / '+spell.en+' ・ '+spell.glyphs.join('＋'):'未裝備自創招式';}
function workshopStatus(t){$('workshopStatus').textContent=t;}
function setStatus(t){$('status').textContent=t;}
function el(tag,attrs,g){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);g.append(e);return e;}
function scrolls(){
 const g=$('scrolls');g.replaceChildren();const u=unlocked();
 for(const ch of Object.keys(chars)){const b=document.createElement('button');b.type='button';b.textContent=ch;b.setAttribute('aria-label',ch+' '+chars[ch].zh+(u.includes(ch)?' 已解鎖':' 未解鎖'));b.disabled=!u.includes(ch);b.classList.toggle('open',u.includes(ch));if(u.includes(ch))b.addEventListener('click',()=>{if(free&&!locked){equipped=null;comboStep=0;selected=ch;present();}else if(!free)setStatus('「'+ch+'」'+chars[ch].zh+'，通過三門可自由施法。');});g.append(b);}
 $('collection').textContent='卷軸 '+u.length+'／20';
}
function present(){
 const r=rounds[index],ch=current(),c=chars[ch],spell=custom();document.documentElement.style.setProperty('--spell',r.color);
 $('title').textContent=free?'自由施法・訓練遺跡':r.title;$('story').textContent=free?'選擇已解鎖的卷軸，用漢字打開暗晶。':r.obstacle;
 $('character').textContent=ch;$('bpm').textContent=c.zh;
 $('rune1').textContent=spell?spell.glyphs[0]:free?selected:r.element;$('rune2').textContent=spell?spell.glyphs.slice(1).join(''):free?'字':r.action;$('rune2').classList.toggle('multi',!!spell&&spell.glyphs.length===3);$('rune1').classList.toggle('on',phase>0||free);$('rune2').classList.remove('on');$('magic').textContent=spell?'✦':free?'✦':r.icon;equippedText();
 $('steps').querySelectorAll('li').forEach((n,i)=>{n.classList.toggle('current',!free&&i===index);n.classList.toggle('done',done.includes(rounds[i].id));});
 scrolls();stroke=0;accepted=[];matched=[];active=null;locked=false;demonstrating=false;token++;$('next').hidden=true;$('reset').disabled=false;$('demo').disabled=false;rpg.setWriting(true);render();
 setStatus(spell?'【'+spell.name+' / '+spell.en+'】第 '+(comboStep+1)+'／'+spell.glyphs.length+' 字：'+ch:free?'寫「'+ch+'」，將字化成技能。':phase?'寫「'+ch+'」，攻擊最近的暗晶。':'先寫「'+ch+'」，召喚元素力量！');
}
function render(){
 const c=chars[current()],g=$('ghost'),ink=$('ink'),h=$('hint');
 g.replaceChildren();ink.replaceChildren();h.replaceChildren();$('drawing').setAttribute('d','');
 c.strokes.forEach((p,i)=>el('path',{d:path(p),stroke:'#c1b69c','stroke-width':3.3,opacity:(relaxed?(!guide||locked):i<stroke)?'.1':'.6'},g));
 accepted.forEach(p=>el('path',{d:path(p),stroke:'#153d51','stroke-width':3.4},ink));
 if(guide&&!locked&&(relaxed||stroke<c.strokes.length)){
  if(relaxed){for(let i=0;i<c.strokes.length;i++)el('path',{d:path(c.strokes[i]),stroke:'#16819d','stroke-width':3,opacity:.25},h);}
  else{const p=c.strokes[stroke],a=p[0],b=p.at(-1);el('path',{d:path(p),stroke:'#16819d','stroke-width':4,opacity:.6},h);
  el('circle',{cx:a[0],cy:a[1],r:3.1,fill:'#f1ad29',stroke:'#433415','stroke-width':.6},h);
  const q=p[p.length-2],ang=Math.atan2(b[1]-q[1],b[0]-q[0]);const back=[b[0]-5*Math.cos(ang),b[1]-5*Math.sin(ang)];
  const left=[back[0]+3*Math.sin(ang),back[1]-3*Math.cos(ang)],right=[back[0]-3*Math.sin(ang),back[1]+3*Math.cos(ang)];
  el('path',{d:path([left,b,right]),stroke:'#16819d','stroke-width':2.1},h);}
 }
 if(relaxed){const quality=roughGlyph(c.strokes,accepted),button=$('roughConfirm');$('stepno').textContent=locked?'完成！':quality.ok?'魔力就緒':'自由描畫';button.hidden=locked;button.disabled=!quality.ok;button.textContent=!phase&&!free?'✨ 召喚':custom()&&comboStep<custom().glyphs.length-1?'✓ 完成這個字':'✨ 施法';}
 else $('stepno').textContent=stroke===c.strokes.length?'完成！':'第 '+(stroke+1)+'／'+c.strokes.length+' 筆';
}
function point(e){const r=$('paper').getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];}
$('paper').addEventListener('pointerdown',e=>{if(locked||demonstrating||active||!initialized||e.button!==0)return;e.preventDefault();active={id:e.pointerId,pts:[point(e)]};$('paper').setPointerCapture(e.pointerId);});
$('paper').addEventListener('pointermove',e=>{if(!active||active.id!==e.pointerId)return;e.preventDefault();for(const item of (e.getCoalescedEvents?.()||[e])){const p=point(item);if(active.pts.length<600)active.pts.push(p);} $('drawing').setAttribute('d',path(active.pts));});
function cancel(){active=null;$('drawing').setAttribute('d','');}
$('paper').addEventListener('pointercancel',cancel);$('paper').addEventListener('lostpointercapture',()=>{if(active)cancel();});
$('paper').addEventListener('pointerup',e=>{
 if(!active||active.id!==e.pointerId)return;const pts=active.pts.concat([point(e)]);cancel();const ch=current(),c=chars[ch],r=rounds[index];
 if(relaxed){const len=pts.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);if(len<3){setStatus('畫出一點字形，魔力才會出現。');return;}if(accepted.length<80)accepted.push(pts);render();setStatus(roughGlyph(c.strokes,accepted).ok?'魔力已就緒！按下按鈕施法。':'繼續自由描畫字形，不用筆順。');return;}
 const match=check(c.strokes[stroke],pts)?stroke:-1;
 if(match<0){setStatus('差一點！從圓點出發，順著筆畫再試。');return;}
 matched.push(match);accepted.push(c.strokes[stroke]);stroke++;render();
 if(stroke<c.strokes.length){setStatus('答對了！繼續下一筆。');return;}completeGlyph();
});
if(relaxed)$('roughConfirm').addEventListener('click',()=>{if(!locked&&!active&&!demonstrating&&roughGlyph(chars[current()].strokes,accepted).ok)completeGlyph();});
function completeGlyph(){const ch=current(),r=rounds[index];locked=true;render();$('reset').disabled=true;$('demo').disabled=true;
 if(!phase&&!free){rpg.summon(ch);$('rune1').classList.add('on');setStatus('召喚成功！再寫動作字。');$('next').textContent='寫動作字 →';$('next').hidden=false;return;}
 const spell=custom();
 if(spell&&comboStep<spell.glyphs.length-1){setStatus('「'+ch+'」完成！準備下一個漢字。');$('next').textContent='寫下一字 →';$('next').hidden=false;return;}
 $('rune2').classList.add('on');setStatus(spell?'施法！「'+spell.name+' / '+spell.en+'」'+spell.glyphs.join('')+' 攻向暗晶！':'施法！「'+(free?ch:r.element+ch)+'」攻向暗晶！');
 if(free&&!spell)rpg.summon(ch);
 const hit=cleared=>{
   if(!cleared){setStatus('擊中！還有暗晶，再施法一次。');$('next').textContent='繼續攻擊 →';$('next').hidden=false;return;}
   if(free){setStatus('訓練成功！換個字試試。');$('next').textContent='下一場訓練 →';$('next').hidden=false;return;}
   setStatus(r.success);waiting=r.id;if(framed)post({type:'done',id:r.id});else{if(!done.includes(r.id))done.push(r.id);saveStandalone();waiting=null;completeRound();}
 };
 if(!(spell?rpg.castCombo(spell.glyphs,hit,{name:spell.name,en:spell.en}):rpg.cast(ch,hit))){locked=false;comboStep=0;present();setStatus('沒有暗晶目標，請重試。');}
}
function completeRound(){scrolls();$('steps').children[index].classList.add('done');$('next').textContent=index===2?'完成任務 →':'前往下一道門 →';$('next').hidden=false;setStatus(rounds[index].success+' 掉落新卷軸：'+loot[index].join('、'));}
$('next').addEventListener('click',()=>{
 if(!locked||waiting)return;
 const spell=custom();if(spell&&comboStep<spell.glyphs.length-1){comboStep++;present();return;}comboStep=0;
 const cleared=rpg.state().done;if(free){if(cleared)rpg.start(index);present();return;}
 if(phase===0){phase=1;present();return;}
 if(!cleared){present();return;}
 if(index<2){index++;phase=0;rpg.start(index);present();return;}
 $('practice').hidden=true;$('finish').hidden=false;$('story').textContent='圖書館重現光芒，三道門全部打開！';$('finalReward').textContent=framed?'本次新獲得 '+earned+' 顆珍珠。':'單機試玩：沒有孵龍站獎勵。';$('home').focus();
});
$('reset').addEventListener('click',()=>{if(!locked)present();});
$('hintbtn').addEventListener('click',()=>{guide=!guide;$('hintbtn').setAttribute('aria-pressed',String(guide));render();});
$('demo').addEventListener('click',async()=>{if(locked||demonstrating)return;cancel();demonstrating=true;const t=++token,c=chars[current()],g=$('hint');
 for(let i=relaxed?0:stroke;i<c.strokes.length;i++){if(t!==token)return;g.replaceChildren();const p=c.strokes[i];el('path',{d:path(p),stroke:'#218ca3','stroke-width':4},g);el('circle',{cx:p[0][0],cy:p[0][1],r:3,fill:'#f1ad29'},g);setStatus(relaxed?'字形示範，不必照順序':'示範：第 '+(i+1)+' 筆');await new Promise(r=>setTimeout(r,650));}
 if(t===token){demonstrating=false;render();setStatus('換你寫！');}
});
function exit(){if(framed)post({type:'exit'});else location.href='./';}
$('exit').addEventListener('click',exit);$('home').addEventListener('click',exit);
function restart(isFree){index=phase=comboStep=0;free=isFree;selected='水';waiting=null;$('practice').hidden=false;$('finish').hidden=true;rpg.start(0);present();}
$('again').addEventListener('click',()=>restart(false));$('free').addEventListener('click',()=>restart(true));
window.addEventListener('message',e=>{if(e.source!==parent||(location.origin!=='null'&&e.origin!==location.origin)||e.data?.src!=='rexhatch')return;const d=e.data;
 if(d.type==='init'&&!initialized){initialized=true;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));spells=spellsClean(d.spells,done);rpg.assets(d.art);preview.assets(d.art);present();}
 else if(d.type==='ack'&&d.id===waiting){waiting=null;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));earned+=d.reward===4?4:0;completeRound();}
 else if(d.type==='spell-ack'&&spellPending&&d.requestId===spellPending.id){finishSpell(d);}
 else if(d.type==='quit')exit();
});

function saveStandalone(){if(!framed)try{localStorage.setItem('rex_hanzi_standalone_v35',JSON.stringify({done,spells}));}catch(_){}}
if(!framed)try{const stored=JSON.parse(localStorage.getItem('rex_hanzi_standalone_v35')||'null');if(stored){done=rounds.map(r=>r.id).filter(id=>stored.done?.includes(id));spells=spellsClean(stored.spells,done);}}catch(_){}
function workshopRender(){
 const slots=$('spellSlots');slots.replaceChildren();
 for(let i=0;i<3;i++){const b=document.createElement('button');b.type='button';b.className='socket';b.dataset.full=String(i<draft.length);b.textContent=draft[i]||'＋';b.setAttribute('aria-label',draft[i]?'移除第 '+(i+1)+' 字 '+draft[i]:'第 '+(i+1)+' 字空位');b.disabled=i>=draft.length;const sub=document.createElement('small');sub.textContent='第 '+(i+1)+' 字';b.append(sub);b.addEventListener('click',()=>{draft.splice(i,1);workshopStatus('');workshopRender();});slots.append(b);}
 const palette=$('spellGlyphs'),u=unlocked();palette.replaceChildren();
 for(const ch of Object.keys(chars)){const b=document.createElement('button');b.type='button';b.textContent=ch;const open=u.includes(ch);b.disabled=!open;b.setAttribute('aria-label',open?'加入 '+ch:'未解鎖 '+ch);const sub=document.createElement('small');sub.textContent=open?chars[ch].zh:'🔒';b.append(sub);b.addEventListener('click',()=>{if(draft.length===3){workshopStatus('已放滿 3 張卷軸，請先移除一張。');return;}draft.push(ch);workshopStatus('');workshopRender();});palette.append(b);}
 $('spellEffect').textContent=draft.length?draft.map(ch=>ch+'・'+chars[ch].meaning).join(' ＋ ')+'｜弱點命中 2 HP，普通命中 1 HP'+(draft.includes('守')?' ＋ 暫時護盾':''):'選擇漢字來查看效果。';
 $('spellCount').textContent=spells.length+'／'+SPELL_MAX;
 $('spellSave').textContent=editing?'📜 更新招式':'📜 儲存招式';
 const saved=$('savedSpells');saved.replaceChildren();
 if(!spells.length){const p=document.createElement('p');p.className='muted';p.textContent='還沒有自創招式。先設計一個吧！';saved.append(p);}
 for(const spell of spells){const card=document.createElement('article');card.className='saved-spell';const info=document.createElement('div');info.className='spell-info';const title=document.createElement('strong');title.textContent=spell.name;const enTitle=document.createElement('span');enTitle.className='english-title';enTitle.textContent=spell.en;const tags=document.createElement('span');tags.className='glyph-tag';tags.textContent=spell.glyphs.join('＋');info.append(title,enTitle,tags);const actions=document.createElement('div');actions.className='actions';
  for(const [label,fn] of [['帶入戰鬥',()=>{if(spellPending)return;equipped=spell.id;comboStep=0;const finished=!$('finish').hidden;closeWorkshop(false);if(finished)restart(true);else present();setStatus('已裝備「'+spell.name+' / '+spell.en+'」'+(!free&&phase===0?'，先完成元素召喚後即可使用。':'，依序寫完組合漢字施法。'));}],['編輯',()=>{editing=spell.id;draft=[...spell.glyphs];$('spellName').value=spell.name;$('spellEn').value=spell.en;workshopStatus('編輯中');workshopRender();$('spellName').focus();}],['刪除',()=>{if(editing===spell.id)clearDraft();submitSpell({op:'delete',id:spell.id});}]]){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);actions.append(b);
  }card.append(info,actions);saved.append(card);
 }
 if(equipped&&!equippedSpell())equipped=null;equippedText();$('spellUnequip').hidden=!equippedSpell();
}
function clearDraft(){draft=[];editing=null;$('spellName').value='';$('spellName').setCustomValidity('');$('spellName').removeAttribute('aria-invalid');$('spellEn').value='';$('spellEn').setCustomValidity('');$('spellEn').removeAttribute('aria-invalid');workshopStatus('');workshopRender();}
function openWorkshop(){
 if(!initialized||active||waiting||spellPending)return;
 if(locked&&$('finish').hidden){setStatus($('next').hidden?'等待此次施法完成再前往工房。':'先按下下一步，再前往招式工房。');return;}
 workshopOpened=true;cancel();token++;demonstrating=false;rpg.setPaused(true);preview.setPaused(false);$('main').hidden=true;$('workshop').hidden=false;$('workshopOpen').setAttribute('aria-expanded','true');$('previewArea').hidden=true;preview.start(0);previewBusy=false;workshopRender();$('workshopTitle').focus();
}
function closeWorkshop(refresh=true){
 if(spellPending)return;workshopOpened=false;preview.setPaused(true);rpg.setPaused(false);$('workshop').hidden=true;$('main').hidden=false;$('workshopOpen').setAttribute('aria-expanded','false');equippedText();
 if(refresh)$('workshopOpen').focus();
}
function finishSpell(result){
 if(!spellPending)return;const op=spellPending.request.op;spellPending=null;$('spellSave').disabled=false;
 spells=spellsClean(result.spells,done);if(result.error){workshopStatus(result.error);workshopRender();return;}
 if(op==='save'){clearDraft();workshopStatus('招式已儲存！可以帶入戰鬥。');}else{workshopStatus('已刪除招式。');workshopRender();}
}
function submitSpell(request){
 if(spellPending)return;const id=++spellReq;spellPending={id,request};$('spellSave').disabled=true;
 if(framed)post({type:'spell-change',requestId:id,request});else{const result=changeSpells(spells,done,request);if(!result.error){spells=result.spells;saveStandalone();}finishSpell(result);}
}
$('workshopOpen').addEventListener('click',openWorkshop);$('finishWorkshop').addEventListener('click',openWorkshop);$('workshopBack').addEventListener('click',()=>closeWorkshop());
$('spellClear').addEventListener('click',clearDraft);
$('spellUnequip').addEventListener('click',()=>{equipped=null;comboStep=0;workshopRender();workshopStatus('已卸下自創招式。');closeWorkshop(false);if($('finish').hidden)present();});
for(const id of ['spellName','spellEn'])$(id).addEventListener('input',()=>{$(id).setCustomValidity('');$(id).removeAttribute('aria-invalid');});
$('spellForm').addEventListener('submit',e=>{
 e.preventDefault();const name=$('spellName'),en=$('spellEn');const clean=spellClean({name:name.value,en:en.value,glyphs:draft},done);
 if(!clean){if(!spellClean({name:name.value,en:'Test Spell',glyphs:['水','火']},done)){name.setCustomValidity('請輸入 1～12 字的中文招式名稱。');name.setAttribute('aria-invalid','true');name.reportValidity();name.focus();}else if(!spellClean({name:'試招',en:en.value,glyphs:['水','火']},done)){en.setCustomValidity('請輸入 1～32 個英文字母或數字。');en.setAttribute('aria-invalid','true');en.reportValidity();en.focus();}else workshopStatus('請選擇 2～3 張已解鎖卷軸。');return;}
 name.setCustomValidity('');en.setCustomValidity('');submitSpell({op:'save',id:editing,spell:clean});
});
$('spellPreview').addEventListener('click',()=>{
 if(previewBusy)return;const clean=spellClean({name:'試招',en:'Test Spell',glyphs:draft},done);if(!clean){workshopStatus('請先選擇 2～3 張已解鎖卷軸。');return;}
 $('previewArea').hidden=false;preview.start(0);previewBusy=true;workshopStatus('試招中：'+clean.glyphs.join('＋'));$('previewResult').textContent='暗晶正在接近，招式出擊！';$('previewArea').scrollIntoView({block:'nearest'});
 const named=spellClean({name:$('spellName').value,en:$('spellEn').value,glyphs:draft},done)||clean;
 if(!preview.castCombo(clean.glyphs,()=>{previewBusy=false;$('previewResult').textContent='擊中暗晶！'+(clean.glyphs.includes('守')?'護盾啟動。':'')+'這是試招，不會發放獎勵。';},{name:named.name,en:named.en}))previewBusy=false;
});

present();if(framed){setStatus('正在準備卷軸…');post({type:'ready'});}
})();
