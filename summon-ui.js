(function(){
'use strict';
const {chars,rounds,check,path}=SUMMON,$=x=>document.getElementById(x),NS='http://www.w3.org/2000/svg';
const framed=parent!==window,target=location.origin==='null'?'*':location.origin;
let index=0,phase=0,stroke=0,accepted=[],active=null,guide=true,finished=false,locked=false,demonstrating=false,done=[],earned=0,initialized=!framed,waiting=null,token=0;
const post=msg=>{if(framed)parent.postMessage({src:'rexsummon',...msg},target);};
function setStatus(t){$('status').textContent=t;}
function el(tag,attrs,g){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);g.append(e);return e;}
function present(){
 const r=rounds[index],ch=phase?r.action:r.element,c=chars[ch];document.documentElement.style.setProperty('--spell',r.color);
 $('title').textContent=r.title;$('story').textContent=r.obstacle;$('character').textContent=ch;$('bpm').textContent=c.zh;
 $('rune1').textContent=r.element;$('rune2').textContent=r.action;$('rune1').classList.toggle('on',phase>0);$('rune2').classList.remove('on');$('magic').textContent=r.icon;
 $('dragon').classList.toggle('live',phase>0);$('crystal').classList.remove('saved');$('arena').classList.remove('casting');
 $('barrier').textContent=index===1?'冰晶':index===2?'洋流':'暗晶';$('steps').querySelectorAll('li').forEach((n,i)=>{n.classList.toggle('current',i===index);n.classList.toggle('done',done.includes(rounds[i].id));});
 $('collection').textContent='卷軸 '+done.length+'／3';
 stroke=0;accepted=[];active=null;locked=false;demonstrating=false;token++;$('next').hidden=true;$('reset').disabled=false;$('demo').disabled=false;render();
 setStatus(phase?'寫「'+ch+'」，啟動'+c.meaning+'。':'先寫「'+ch+'」，召喚元素力量！');
}
function render(){
 const r=rounds[index],c=chars[phase?r.action:r.element],g=$('ghost'),ink=$('ink'),h=$('hint');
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
$('paper').addEventListener('pointercancel',cancel);
$('paper').addEventListener('lostpointercapture',()=>{if(active)cancel();});
$('paper').addEventListener('pointerup',e=>{
 if(!active||active.id!==e.pointerId)return;
 const pts=active.pts.concat([point(e)]);cancel();
 const r=rounds[index],c=chars[phase?r.action:r.element];
 if(!check(c.strokes[stroke],pts)){setStatus('差一點！從圓點出發，順著筆畫再試。');return;}
 accepted.push(c.strokes[stroke]);stroke++;render();
 if(stroke<c.strokes.length){setStatus('答對了！繼續下一筆。');return;}
 locked=true;render();$('reset').disabled=true;$('demo').disabled=true;
 if(!phase){$('dragon').classList.add('live');$('rune1').classList.add('on');setStatus('召喚成功！再寫動作字。');$('next').textContent='寫下一個字 →';$('next').hidden=false;}
 else{ $('rune2').classList.add('on');$('arena').classList.add('casting');$('crystal').classList.add('saved');setStatus(r.success);waiting=r.id;
  if(framed)post({type:'done',id:r.id});else{if(!done.includes(r.id))done.push(r.id);waiting=null;completeRound();}
 }
});
function completeRound(){ $('collection').textContent='卷軸 '+done.length+'／3';$('steps').children[index].classList.add('done');$('next').textContent=index===2?'完成任務 →':'前往下一道門 →';$('next').hidden=false;}
$('next').addEventListener('click',()=>{if(!locked||waiting)return;if(phase===0){phase=1;present();return;}if(index<2){index++;phase=0;present();return;}finished=true;$('practice').hidden=true;$('finish').hidden=false;$('story').textContent='圖書館重現光芒，三道門全部打開！';$('finalReward').textContent=framed?'本次新獲得 '+earned+' 顆珍珠。':'單機試玩：沒有孵龍站獎勵。';$('home').focus();});
$('reset').addEventListener('click',()=>{if(!locked)present();});
$('hintbtn').addEventListener('click',()=>{guide=!guide;$('hintbtn').setAttribute('aria-pressed',String(guide));render();});
$('demo').addEventListener('click',async()=>{if(locked||demonstrating)return;cancel();demonstrating=true;const t=++token,c=chars[phase?rounds[index].action:rounds[index].element],g=$('hint');
 for(let i=stroke;i<c.strokes.length;i++){if(t!==token)return;g.replaceChildren();const p=c.strokes[i];el('path',{d:path(p),stroke:'#218ca3','stroke-width':4},g);el('circle',{cx:p[0][0],cy:p[0][1],r:3,fill:'#f1ad29'},g);setStatus('示範：第 '+(i+1)+' 筆');await new Promise(r=>setTimeout(r,650));}
 if(t===token){demonstrating=false;render();setStatus('換你寫！');}
});
function exit(){if(framed)post({type:'exit'});else location.href='./';}
$('exit').addEventListener('click',exit);$('home').addEventListener('click',exit);
$('again').addEventListener('click',()=>{index=phase=0;finished=false;waiting=null;$('practice').hidden=false;$('finish').hidden=true;present();});
function art(id,url){if(typeof url!=='string'||!url.startsWith('blob:'))return;const img=$(id);img.src=url;img.hidden=false;img.previousElementSibling.hidden=true;}
window.addEventListener('message',e=>{if(e.source!==parent||(location.origin!=='null'&&e.origin!==location.origin)||e.data?.src!=='rexhatch')return;const d=e.data;
 if(d.type==='init'&&!initialized){initialized=true;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));art('rex',d.art?.rex);art('lambo',d.art?.lambo);art('dragonImg',d.art?.dragon);present();}
 else if(d.type==='ack'&&d.id===waiting){waiting=null;done=rounds.map(r=>r.id).filter(id=>Array.isArray(d.done)&&d.done.includes(id));earned+=d.reward===4?4:0;completeRound();}
 else if(d.type==='quit')exit();
});
present();if(framed){setStatus('正在準備卷軸…');post({type:'ready'});}
})();
