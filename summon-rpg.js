(function(G){
'use strict';
const W=560,H=260,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const types={
 '水':{name:'水龍衝擊',en:'Water Dragon Blast',color:'#5ce8ff',asset:'dragon',style:'wave'},
 '火':{name:'火龍爆焰',en:'Fire Dragon Burst',color:'#ffaf4c',asset:'dragonFire',style:'flame'},
 '木':{name:'森龍守護',en:'Forest Dragon Shield',color:'#80efb0',asset:'dragonWood',style:'leaf'}
};
const rooms=[{name:'炎晶',weak:'水',color:'#f78b5e'},{name:'冰晶',weak:'火',color:'#8bd8ff'},{name:'流晶',weak:'木',color:'#b8a4fb'}];
function affinity(ch){return types[ch]||{name:ch+'字能量',en:'Glyph Energy',color:'#f9db83',asset:'dragon',style:'rune'};}
function damage(glyphs,weak){return glyphs.includes(weak)?2:1;}
function make(canvas,onState){
 const ctx=canvas.getContext('2d'),keys=new Set(),img={},p={x:100,y:158,tx:100,ty:158,hp:3,shield:0};
 const reduced=G.matchMedia('(prefers-reduced-motion: reduce)');
 let lastResult='',casting=null;
 let room=0,enemy=[],particles=[],shots=[],float=[],element='',color='#68dcff',summoned=false,writing=true,done=false,clock=0,prev=0,lastHit=-10,finish=null,queued=false,paused=false;
 const decor=Array.from({length:36},(_,i)=>({x:((i*163)%490)+30,y:((i*87)%230)+42,h:4+(i*13)%13}));
 function send(){onState?.({hp:p.hp,left:enemy.filter(e=>e.hp>0).length,done,weak:rooms[room].weak,result:lastResult});}
 function start(i){
  room=i;Object.assign(p,{x:100,y:158,tx:100,ty:158,hp:3,shield:0});enemy=Array.from({length:2+(i===2?1:0)},(_,j)=>({x:385+j*55,y:90+j*58,hp:2,max:2,hit:0,phase:j*1.7}));particles=[];shots=[];float=[];element='';summoned=false;writing=true;done=false;finish=null;queued=false;lastHit=-10;casting=null;lastResult='';send();
 }
 function assets(a){for(const [k,url] of Object.entries(a||{}))if(typeof url==='string'&&url.startsWith('blob:')){const i=new Image();i.src=url;img[k]=i;}}
 function move(e){const r=canvas.getBoundingClientRect();p.tx=clamp((e.clientX-r.left)/r.width*W,27,W-27);p.ty=clamp((e.clientY-r.top)/r.height*H,50,H-24);}
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);move(e);});
 canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'&&canvas.hasPointerCapture(e.pointerId))move(e);});
 G.addEventListener('keydown',e=>{if(paused||e.target?.closest?.('input,textarea,select,button,[contenteditable]'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();keys.add(e.key);}});
 G.addEventListener('keyup',e=>keys.delete(e.key));G.addEventListener('blur',()=>keys.clear());
 function rune(x){return ({'火':'#ff9248','日':'#ffdc62','金':'#ffdf80','土':'#e8ba77','石':'#d3cae0','山':'#a5b6d8','木':'#80efb0','月':'#bca9ff'})[x]||'#69dfff';}
 function star(x,y,c,n=20){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=30+Math.random()*110;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,l:.35+Math.random()*.65});}}
 function summon(ch){element=ch;color=rune(ch);summoned=true;star(p.x,p.y,color,24);float.push({x:p.x,y:p.y-26,t:1.3,text:ch,c:color});}
 function nearest(){return enemy.filter(e=>e.hp>0).sort((a,b)=>dist(p,a)-dist(p,b))[0];}
 function shoot(text,guard,cb,label,glyphs){if(queued||done)return false;let e=nearest();if(!e)return false;queued=true;finish=cb;writing=false;if(guard){p.shield=3;star(p.x,p.y,color,16);}
 const type=affinity(element);casting={t:0,e,text,label:label||type,type,glyphs,guard,launched:false,impact:false};lastResult='蓄力・'+casting.label.name+' / '+casting.label.en;send();return true;}
 function cast(action,cb){const ch=element||action;return shoot(ch===action?ch:ch+action,action==='守',cb,null,[ch,action]);}
 function castCombo(glyphs,cb,label){if(!Array.isArray(glyphs)||glyphs.length<2||queued||done)return false;summon(glyphs[0]);return shoot(glyphs.join(''),glyphs.includes('守'),cb,label,glyphs);}
 function dragonPosition(){const a=casting&&!casting.impact?Math.min(1,Math.max(0,(casting.t-.32)/.22)):0;const anticipation=casting&&casting.t<.32?-Math.sin(casting.t/.32*Math.PI)*13:0;return {x:p.x+40+(reduced.matches?0:anticipation+a*25),y:p.y-38+(reduced.matches?0:Math.sin(clock*4)*3-a*7)};}
 function projectile(s){const t=s.t,style=s.type.style;ctx.save();ctx.translate(s.x,s.y);ctx.globalAlpha=.8;ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineWidth=3;
 if(style==='wave'){for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(-i*19,0,13,24-i*4,t*2,0,Math.PI*2);ctx.stroke();}}
 else if(style==='flame'){for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(18,0);ctx.quadraticCurveTo(-10,-22+i*8,-50-i*4,Math.sin(t*13+i)*13);ctx.quadraticCurveTo(-10,16-i*5,18,0);ctx.fill();}}
 else if(style==='leaf'){for(let i=0;i<5;i++){ctx.save();ctx.translate(-i*12,Math.sin(t*12+i)*17);ctx.rotate(t*3+i);ctx.beginPath();ctx.ellipse(0,0,12,5,0,0,7);ctx.fill();ctx.restore();}}
 else{ctx.beginPath();ctx.arc(0,0,25,0,7);ctx.stroke();}
 ctx.restore();ctx.shadowColor=s.c;ctx.shadowBlur=10;text(s.text,s.x,s.y+7,31,'#fff7bf');ctx.shadowBlur=0;}
 function banner(label){ctx.save();ctx.fillStyle='#07192eea';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(90,7,W-180,54,10);else ctx.rect(90,7,W-180,54);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();text(label.name,W/2,28,24,'#fff0a4');const sz=Math.min(15,Math.floor(380/Math.max(1,label.en.length)*1.7));text(label.en,W/2,49,sz,'#d8f5ff');ctx.restore();}
 function drawSprite(key,x,y,w,h,fallback){const a=img[key];if(a&&a.complete&&a.naturalWidth){ctx.imageSmoothingEnabled=false;const r=Math.min(w/a.naturalWidth,h/a.naturalHeight);ctx.drawImage(a,x-a.naturalWidth*r/2,y-a.naturalHeight*r/2,a.naturalWidth*r,a.naturalHeight*r);}else{ctx.font='28px system-ui';ctx.textAlign='center';ctx.fillText(fallback,x,y+8);}}
 function text(t,x,y,size,c){ctx.font='900 '+size+'px system-ui,"PingFang TC"';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#071528';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y);}
 function loop(ts){
  const dt=Math.min(.05,(ts-prev)/1000||0);prev=ts;if(paused){requestAnimationFrame(loop);return;}clock+=dt;
  const mx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),my=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);
  if(mx||my){p.tx=clamp(p.x+mx*35,24,W-24);p.ty=clamp(p.y+my*35,45,H-24);}
  let d=Math.hypot(p.tx-p.x,p.ty-p.y);if(d>1){let m=Math.min(d,135*dt);p.x+=(p.tx-p.x)/d*m;p.y+=(p.ty-p.y)/d*m;}
  p.shield=Math.max(0,p.shield-dt);
  for(const e of enemy){e.hit=Math.max(0,e.hit-dt);if(e.hp<=0||done)continue;const d=dist(p,e);if(d>32){const speed=(writing?12:33)*dt;e.x+=(p.x-e.x)/d*speed;e.y+=(p.y-e.y)/d*speed;}else if(!writing&&p.shield<=0&&clock-lastHit>1.5){p.hp--;lastHit=clock;star(p.x,p.y,'#ff8a9e',7);if(p.hp<=0){p.hp=3;p.x=p.tx=80;p.y=p.ty=160;}send();}}
  if(casting){casting.t+=dt;if(!casting.launched&&casting.t>=.5){const q=dragonPosition();const d=dist(q,casting.e);shots.push({x:q.x+35,y:q.y,e:casting.e,t:0,c:color,text:casting.text,label:casting.label,type:casting.type,dx:(casting.e.x-q.x)/(d||1)});casting.launched=true;star(q.x+20,q.y,color,10);}}
  for(const s of shots){s.t+=dt;const d=dist(s,s.e);if(d<12||s.t>1.05){const n=damage(casting.glyphs,rooms[room].weak),effective=n===2;s.e.hp=Math.max(0,s.e.hp-n);s.e.hit=.65;star(s.e.x,s.e.y,s.c,32);float.push({x:s.e.x,y:s.e.y,t:1.05,text:'−'+n,c:effective?'#fff1a0':'#d3f8ff',effective});lastResult=(effective?'弱點命中！':'命中！')+' −'+n+' HP';casting.impact=true;casting.impactAt=casting.t;s.dead=true;send();}else{let m=Math.min(d,430*dt);s.x+=(s.e.x-s.x)/d*m;s.y+=(s.e.y-s.y)/d*m;}}
  if(queued&&casting?.impact&&casting.t-casting.impactAt>.44){queued=false;done=!nearest();writing=true;send();const cb=finish;finish=null;casting=null;cb?.(done);}
  shots=shots.filter(s=>!s.dead);for(const q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;}particles=particles.filter(q=>q.l>0);for(const f of float){f.y-=18*dt;f.t-=dt;}float=float.filter(f=>f.t>0);
  const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#104b67');bg.addColorStop(1,'#081e3f');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  for(let y=35;y<H;y+=38)for(let x=0;x<W;x+=54){ctx.fillStyle=((x/54+y/38)|0)%2?'#10405a':'#123b56';ctx.fillRect(x+1,y+1,52,36);ctx.strokeStyle='#1b5270';ctx.strokeRect(x+1,y+1,52,36);}
  // Ruined shelves and pillars built from native shapes; no obstacles in the travel plane.
  ctx.fillStyle='#224a5d';ctx.fillRect(18,26,W-36,15);for(let j=0;j<7;j++){let x=20+j*85;ctx.fillStyle='#405c6f';ctx.fillRect(x,20,12,42);ctx.fillStyle='#76a0ad';ctx.fillRect(x-3,20,18,5);}
  for(const o of decor){ctx.fillStyle='#29647b';ctx.beginPath();ctx.ellipse(o.x,o.y,o.h*2,o.h*.4,0,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#8eb7c755';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W-40,150,30,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#7de5ed44';ctx.fillRect(W-50,124,20,50);
  if(Math.hypot(p.tx-p.x,p.ty-p.y)>5){ctx.beginPath();ctx.arc(p.tx,p.ty,7,0,2*Math.PI);ctx.strokeStyle='#b3dffc';ctx.stroke();}
  for(const e of enemy){if(e.hp<=0&&e.hit<=0)continue;ctx.save();ctx.translate(e.x+(e.hit&&!reduced.matches?Math.sin(e.hit*30)*4:0),e.y+(reduced.matches?0:Math.sin(clock*4+e.phase)*3));ctx.globalAlpha=e.hp?1:e.hit/.65;ctx.shadowColor=rooms[room].color;ctx.shadowBlur=12;ctx.fillStyle=e.hit?'#fff2c9':rooms[room].color;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(19,-5);ctx.lineTo(9,20);ctx.lineTo(-14,15);ctx.lineTo(-20,-4);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#35466d';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(3,5);ctx.lineTo(9,20);ctx.lineTo(19,-5);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.restore();if(e.hit){ctx.save();ctx.globalAlpha=e.hit/.65;ctx.strokeStyle='#ffe7a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,20+(1-e.hit/.65)*28,0,7);ctx.stroke();ctx.restore();}if(e.hp){text(rooms[room].name,e.x,e.y+29,14,'#e0dfff');ctx.fillStyle='#0b1830';ctx.fillRect(e.x-21,e.y-34,42,7);ctx.fillStyle='#73efac';ctx.fillRect(e.x-20,e.y-33,40*e.hp/e.max,5);text('弱 '+rooms[room].weak,e.x,e.y+43,11,'#ffe49d');}}
  if(p.shield>0){ctx.strokeStyle='#94ffc4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,30,0,Math.PI*2);ctx.stroke();}
  drawSprite('rex',p.x,p.y,62,78,'🧑‍🚀');drawSprite('lambo',p.x-28,p.y-22+Math.sin(clock*5)*3,37,37,'🦜');
  if(summoned){const q=dragonPosition(),type=affinity(element);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=casting?18:5;drawSprite(type.asset,q.x,q.y,192,100,'🐉');ctx.restore();text(element,q.x,q.y-44,20,color);
   if(casting&&!casting.launched){const rad=15+casting.t*42;ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x+39,q.y,rad,0,7);ctx.stroke();text(casting.text,q.x+39,q.y+6,22,'#fff6be');}}
  for(const s of shots)projectile(s);
  for(const q of particles){ctx.globalAlpha=Math.min(1,q.l*2);ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,3,3);}ctx.globalAlpha=1;
  for(const f of float){ctx.globalAlpha=Math.min(1,f.t*2);text(f.text,f.x,f.y,26,f.c);if(f.effective)text('弱點命中',f.x,f.y-23,14,'#fff0a4');}ctx.globalAlpha=1;
  if(casting)banner(casting.label);
  requestAnimationFrame(loop);
 }
 start(0);requestAnimationFrame(loop);return {start,assets,summon,cast,castCombo,setPaused:v=>{paused=!!v;keys.clear();},setWriting:v=>{writing=v;},state:()=>({hp:p.hp,left:enemy.filter(x=>x.hp>0).length,done,position:[p.x,p.y]})};
}
G.SUMMON_RPG={make,damage,types,rooms};
})(window);
