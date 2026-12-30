(function(G){
'use strict';
const W=560,H=260,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function make(canvas,onState){
 const ctx=canvas.getContext('2d'),keys=new Set(),img={},p={x:100,y:158,tx:100,ty:158,hp:3,shield:0};
 let room=0,enemy=[],particles=[],shots=[],float=[],element='',color='#68dcff',summoned=false,writing=true,done=false,clock=0,prev=0,lastHit=-10,finish=null,queued=false,paused=false;
 const decor=Array.from({length:36},(_,i)=>({x:((i*163)%490)+30,y:((i*87)%230)+42,h:4+(i*13)%13}));
 function send(){onState?.({hp:p.hp,left:enemy.filter(e=>e.hp>0).length,done});}
 function start(i){
  room=i;Object.assign(p,{x:100,y:158,tx:100,ty:158,hp:3,shield:0});enemy=Array.from({length:2+(i===2?1:0)},(_,j)=>({x:385+j*55,y:90+j*58,hp:1,max:1,phase:j*1.7}));particles=[];shots=[];float=[];element='';summoned=false;writing=true;done=false;finish=null;queued=false;lastHit=-10;send();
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
 function shoot(text,guard,cb,label){if(queued||done)return false;let e=nearest();if(!e)return false;queued=true;finish=cb;writing=false;if(guard){p.shield=3;star(p.x,p.y,color,16);}
 shots.push({x:p.x+16,y:p.y-10,e,t:0,c:color,text,label});return true;}
 function cast(action,cb){const ch=element||action;return shoot(ch===action?ch:ch+action,action==='守',cb);}
 function castCombo(glyphs,cb,label){if(!Array.isArray(glyphs)||glyphs.length<2||queued||done)return false;summon(glyphs[0]);return shoot(glyphs.join(''),glyphs.includes('守'),cb,label);}
 function drawSprite(key,x,y,w,h,fallback){const a=img[key];if(a&&a.complete&&a.naturalWidth){ctx.imageSmoothingEnabled=false;const r=Math.min(w/a.naturalWidth,h/a.naturalHeight);ctx.drawImage(a,x-a.naturalWidth*r/2,y-a.naturalHeight*r/2,a.naturalWidth*r,a.naturalHeight*r);}else{ctx.font='28px system-ui';ctx.textAlign='center';ctx.fillText(fallback,x,y+8);}}
 function text(t,x,y,size,c){ctx.font='900 '+size+'px system-ui,"PingFang TC"';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#071528';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y);}
 function loop(ts){
  const dt=Math.min(.05,(ts-prev)/1000||0);prev=ts;if(paused){requestAnimationFrame(loop);return;}clock+=dt;
  const mx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),my=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);
  if(mx||my){p.tx=clamp(p.x+mx*35,24,W-24);p.ty=clamp(p.y+my*35,45,H-24);}
  let d=Math.hypot(p.tx-p.x,p.ty-p.y);if(d>1){let m=Math.min(d,135*dt);p.x+=(p.tx-p.x)/d*m;p.y+=(p.ty-p.y)/d*m;}
  p.shield=Math.max(0,p.shield-dt);
  for(const e of enemy){if(e.hp<=0||done)continue;const d=dist(p,e);if(d>32){const speed=(writing?12:33)*dt;e.x+=(p.x-e.x)/d*speed;e.y+=(p.y-e.y)/d*speed;}else if(!writing&&p.shield<=0&&clock-lastHit>1.5){p.hp--;lastHit=clock;star(p.x,p.y,'#ff8a9e',7);if(p.hp<=0){p.hp=3;p.x=p.tx=80;p.y=p.ty=160;}send();}}
  for(const s of shots){s.t+=dt;const d=dist(s,s.e);if(d<12||s.t>1.4){s.e.hp=0;star(s.e.x,s.e.y,s.c,32);float.push({x:s.e.x,y:s.e.y,t:1.1,text:s.text,c:s.c,label:s.label});s.dead=true;}else{let m=Math.min(d,245*dt);s.x+=(s.e.x-s.x)/d*m;s.y+=(s.e.y-s.y)/d*m;}}
  if(queued&&shots.every(x=>x.dead)){queued=false;done=!nearest();writing=true;send();const cb=finish;finish=null;cb?.(done);}
  shots=shots.filter(s=>!s.dead);for(const q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;}particles=particles.filter(q=>q.l>0);for(const f of float){f.y-=18*dt;f.t-=dt;}float=float.filter(f=>f.t>0);
  const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#104b67');bg.addColorStop(1,'#081e3f');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  for(let y=35;y<H;y+=38)for(let x=0;x<W;x+=54){ctx.fillStyle=((x/54+y/38)|0)%2?'#10405a':'#123b56';ctx.fillRect(x+1,y+1,52,36);ctx.strokeStyle='#1b5270';ctx.strokeRect(x+1,y+1,52,36);}
  // Ruined shelves and pillars built from native shapes; no obstacles in the travel plane.
  ctx.fillStyle='#224a5d';ctx.fillRect(18,26,W-36,15);for(let j=0;j<7;j++){let x=20+j*85;ctx.fillStyle='#405c6f';ctx.fillRect(x,20,12,42);ctx.fillStyle='#76a0ad';ctx.fillRect(x-3,20,18,5);}
  for(const o of decor){ctx.fillStyle='#29647b';ctx.beginPath();ctx.ellipse(o.x,o.y,o.h*2,o.h*.4,0,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#8eb7c755';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W-40,150,30,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#7de5ed44';ctx.fillRect(W-50,124,20,50);
  if(Math.hypot(p.tx-p.x,p.ty-p.y)>5){ctx.beginPath();ctx.arc(p.tx,p.ty,7,0,2*Math.PI);ctx.strokeStyle='#b3dffc';ctx.stroke();}
  for(const e of enemy){if(e.hp<=0)continue;ctx.save();ctx.translate(e.x,e.y+Math.sin(clock*4+e.phase)*3);ctx.shadowColor='#a69aff';ctx.shadowBlur=12;ctx.fillStyle=room===1?'#91dfff':room===2?'#9ad8a7':'#a899e7';ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(17,-1);ctx.lineTo(8,17);ctx.lineTo(-15,13);ctx.lineTo(-20,-3);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#35466d';ctx.fillRect(-7,-4,5,3);ctx.fillRect(3,-4,5,3);ctx.restore();text('晶',e.x,e.y+32,12,'#e0dfff');}
  if(p.shield>0){ctx.strokeStyle='#94ffc4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,30,0,Math.PI*2);ctx.stroke();}
  drawSprite('rex',p.x,p.y,62,78,'🧑‍🚀');drawSprite('lambo',p.x-28,p.y-22+Math.sin(clock*5)*3,37,37,'🦜');
  if(summoned){const k=element==='火'?'dragonFire':element==='木'?'dragonWood':'dragon';drawSprite(k,p.x+31,p.y-34+Math.sin(clock*5)*3,146,65,'🐉');text(element,p.x+33,p.y-62,20,color);}
  for(const s of shots){ctx.shadowColor=s.c;ctx.shadowBlur=20;text(s.text,s.x,s.y,34,s.c);ctx.shadowBlur=0;if(s.label){text(s.label.name,clamp(s.x,85,W-85),s.y-34,15,'#fff0a4');text(s.label.en,clamp(s.x,95,W-95),s.y+20,12,'#d8f5ff');}ctx.strokeStyle=s.c;ctx.globalAlpha=.4;ctx.beginPath();ctx.arc(s.x,s.y-11,26,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  for(const q of particles){ctx.globalAlpha=Math.min(1,q.l*2);ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,3,3);}ctx.globalAlpha=1;
  for(const f of float){ctx.globalAlpha=Math.min(1,f.t*2);text(f.text,f.x,f.y,26,f.c);if(f.label){text(f.label.name,clamp(f.x,85,W-85),f.y-27,14,'#fff0a4');text(f.label.en,clamp(f.x,95,W-95),f.y+17,12,'#d8f5ff');}}ctx.globalAlpha=1;
  requestAnimationFrame(loop);
 }
 start(0);requestAnimationFrame(loop);return {start,assets,summon,cast,castCombo,setPaused:v=>{paused=!!v;keys.clear();},setWriting:v=>{writing=v;},state:()=>({hp:p.hp,left:enemy.filter(x=>x.hp>0).length,done,position:[p.x,p.y]})};
}
G.SUMMON_RPG={make};
})(window);
