(function(){
'use strict';
const {chars,rounds,loot,check,path}=SUMMON,$=x=>document.getElementById(x),NS='http://www.w3.org/2000/svg';
const framed=parent!==window,target=location.origin==='null'?'*':location.origin,base=['水','火','木','打','守'];
let index=0,phase=0,stroke=0,accepted=[],active=null,guide=true,locked=false,demonstrating=false,done=[],earned=0,initialized=!framed,waiting=null,token=0,free=false,selected='水';
const post=msg=>{if(framed)parent.postMessage({src:'rexsummon',...msg},target);};
const rpg=SUMMON_RPG.make($('battle'),state=>{$('hearts').textContent='♥ '.repeat(state.hp)+'♡ '.repeat(3-state.hp);$('mobcount').textContent='暗晶 '+state.left;});
const unlocked=()=>[...base,...loot.flatMap((list,i)=>done.includes(rounds[i].id)?list:[])];
const current=()=>free?selected:phase?rounds[index].action:rounds[index].element;
function setStatus(t){$('status').textContent=t;}
function el(tag,attrs,g){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);g.append(e);return e;}
function scrolls(){
 const g=$('scrolls');g.replaceChildren();const u=unlocked();
 for(const ch of Object.keys(chars)){const b=document.createElement('button');b.type='button';b.textContent=ch;b.setAttribute('aria-label',ch+' '+chars[ch].zh+(u.includes(ch)?' 已解鎖':' 未解鎖'));b.disabled=!u.includes(ch);b.classList.toggle('open',u.includes(ch));if(u.includes(ch))b.addEventListener('click',()=>{if(free&&!locked){selected=ch;present();}else if(!free)setStatus('「'+ch+'」'+chars[ch].zh+'，通過三門可自由施法。');});g.append(b);}
 $('collection').textContent='卷軸 '+u.length+'／20';
}
function present(){
 const r=rounds[index],ch=current(),c=chars[ch];document.documentElement.style.setProperty('--spell',r.color);
 $('title').textContent=free?'自由施法・訓練遺跡':r.title;$('story').textContent=free?'選擇已解鎖的卷軸，用漢字打開暗晶。':r.obstacle;
 $('character').textContent=ch;$('bpm').textContent=c.zh;
 $('rune1').textContent=free?selected:r.element;$('rune2').textContent=free?'字':r.action;$('rune1').classList.toggle('on',phase>0||free);$('rune2').classList.remove('on');$('magic').textContent=free?'✦':r.icon;
 $('steps').querySelectorAll('li').forEach((n,i)=>{n.classList.toggle('current',!free&&i===index);n.classList.toggle('done',done.includes(rounds[i].id));});
 scrolls();stroke=0;accepted=[];active=null;locked=false;demonstrating=false;token++;$('next').hidden=true;$('reset').disabled=false;$('demo').disabled=false;rpg.setWriting(true);render();
 setStatus(free?'寫「'+ch+'」，將字化成技能。':phase?'寫「'+ch+'」，攻擊最近的暗晶。':'先寫「'+ch+'」，召喚元素力量！');
}
function render(){
 const c=chars[current()],g=$('ghost'),ink=$('ink'),h=$('hint');
 g.replaceChildren();ink.replaceChildren();h.replaceChildren();$('drawing').setAttribute('d','');
 c.strokes.forEach((p,i)=>el('path',{d:path(p),stroke:'#c1b69c','stroke-width':3.3,opacity:i<stroke?'.1':'.6'},g));
 accepted.forEach(p=>el('path',{d:path(p),stroke:'#153d51','stroke-width':3.4},ink));
 if(guide&&!locked&&stroke<c.strokes.length){
  const p=c.strokes[stroke],a=p[0],b=p.at(-1);el('path',{d:path(p),stroke:'#16819d','stroke-width':4,opacity:.6},h);
  el('circle',{cx:a[0],cy:a[1],r:3.1,fill:'#f1ad29',stroke:'#433415','stroke-width':.6},h);
  const q=p[p.length-2],ang=Math.atan2(b[1]-q[1],b[0]-q[0]);const back=[b[0]-5*Math.cos(ang),b[1]-5*Math.sin(ang)];
  const left=[back[0]+3*Math.sin(ang),back[1]-3*Math.cos(ang)],right=[back[0]-3*Math.sin(ang),back[1]+3*Math.cos(ang)];
  el('path',{d:path([left,b,right]),stroke:'#16819d','stroke-width':2.1},h);
 }
 $('stepno').textContent=stroke===c.strokes.length?'完成！':'第 '+(stroke+1)+'／'+c.strokes.length+' 筆';
}
function point(e){const r=$('paper').getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];}
$('paper').addEventListener('pointerdown',e=>{if(locked||demonstrating||active||!initialized||e.button!==0)return;e.preventDefault();active={id:e.pointerId,pts:[point(e)]};$('paper').setPointerCapture(e.pointerId);});
$('paper').addEventListener('pointermove',e=>{if(!active||active.id!==e.pointerId)return;e.preventDefault();for(const item of (e.getCoalescedEvents?.()||[e])){const p=point(item);if(active.pts.length<600)active.pts.push(p);} $('drawing').setAttribute('d',path(active.pts));});
function cancel(){active=null;$('drawing').setAttribute('d','');}
$('paper').addEventListener('pointercancel',cancel);$('paper').addEventListener('lostpointercapture',()=>{if(active)cancel();});
$('paper').addEventListener('pointerup',e=>{
 if(!active||active.id!==e.pointerId)return;const pts=active.pts.concat([point(e)]);cancel();const ch=current(),c=chars[ch],r=rounds[index];
 if(!check(c.strokes[stroke],pts)){setStatus('差一點！從圓點出發，順著筆畫再試。');return;}
 accepted.push(c.strokes[stroke]);stroke++;render();
 if(stroke<c.strokes.length){setStatus('答對了！繼續下一筆。');return;}
 locked=true;render();$('reset').disabled=true;$('demo').disabled=true;
 if(!phase&&!free){rpg.summon(ch);$('rune1').classList.add('on');setStatus('召喚成功！再寫動作字。');$('next').textContent='寫動作字 →';$('next').hidden=false;return;}
 $('rune2').classList.add('on');setStatus('施法！「'+(free?ch:r.element+ch)+'」攻向暗晶！');
 if(free)rpg.summon(ch);
 if(!rpg.cast(ch,cleared=>{
   if(!cleared){setStatus('擊中！還有暗晶，再寫一次。');$('next').textContent='繼續攻擊 →';$('next').hidden=false;return;}
   if(free){setStatus('訓練成功！換個字試試。');$('next').textContent='下一場訓練 →';$('next').hidden=false;return;}
   setStatus(r.success);waiting=r.id;if(framed)post({type:'done',id:r.id});else{if(!done.includes(r.id))done.push(r.id);waiting=null;completeRound();}
 })){locked=false;present();setStatus('沒有暗晶目標，請重試。');}
});
function completeRound(){scrolls();$('steps').children[index].classList.add('done');$('next').textContent=index===2?'完成任務 →':'前往下一道門 →';$('next').hidden=false;setStatus(rounds[index].success+' 掉落新卷軸：'+loot[index].join('、'));}
$('next').addEventListener('click',()=>{
 if(!locked||waiting)return;
 const cleared=rpg.state().done;if(free){if(cleared)rpg.start(index);present();return;}
 if(phase===0){phase=1;present();return;}
 if(!cleared){present();return;}
 if(index<2){index++;phase=0;rpg.start(index);present();return;}
 $('practice').hidden=true;$('finish').hidden=false;$('story').textContent='圖書館重現光芒，三道門全部打開！';$('finalReward').textContent=framed?'本次新獲得 '+earned+' 顆珍珠。':'單機試玩：沒有孵龍站獎勵。';$('home').focus();
});
$('reset').addEventListener('click',()=>{if(!locked)present();});
$('hintbtn').addEventListener('click',()=>{guide=!guide;$('hintbtn').setAttribute('aria-pressed',String(guide));render();});
$('demo').addEventListener('click',async()=>{if(locked||demonstrating)return;cancel();demonstrating=true;const t=++token,c=chars[current()],g=$('hint');
 for(let i=stroke;i<c.strokes.length;i++){if(t!==token)return;g.replaceChildren();const p=c.strokes[i];el('path',{d:path(p),stroke:'#218ca3','stroke-width':4},g);el('circle',{cx:p[0][0],cy:p[0][1],r:3,fill:'#f1ad29'},g);setStatus('示範：第 '+(i+1)+' 筆');await new Promise(r=>setTimeout(r,650));}
 if(t===token){demonstrating=false;render();setStatus('換你寫！');}
});
function exit(){if(framed)post({type:'exit'});else location.href='./';}
$('exit').addEventListener('click',exit);$('home').addEventListener('click',exit);
function restart(isFree){index=phase=0;free=isFree;selected='水';waiting=null;$('practice').hidden=false;$('finish').hidden=true;rpg.start(0);present();}
$('again').addEventListener('click',()=>restart(false));$('free').addEventListener('click',()=>restart(true));
window.addEventListener('message',e=>{if(e.source!==parent||(location.origin!=='null'&&e.origin!==location.origin)||e.data?.src!=='rexhatch')return;const d=e.data;
 if(d.type==='init'&&!initialized){initialized=true;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));rpg.assets(d.art);present();}
 else if(d.type==='ack'&&d.id===waiting){waiting=null;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));earned+=d.reward===4?4:0;completeRound();}
 else if(d.type==='quit')exit();
});
present();if(framed){setStatus('正在準備卷軸…');post({type:'ready'});}
})();
