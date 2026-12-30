/* Rex original first-person software 3D renderer. World-space polygons, perspective camera,
   depth sorting and near clipping; no external rendering dependencies or game assets. */
(function(G){
'use strict';
const base=G.SUMMON_RPG, clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), mix=(a,b,t)=>a+(b-a)*t;
const palettes=[['#0c3746','#15566a','#225969'],['#113b59','#205e7a','#367b9c'],['#16463d','#226b61','#44847b']];
const rune={水:'#63e9ff',火:'#ffab5e',木:'#80ffba'};
function make(canvas,onState){
 if(canvas.id!=='battle')return base.make(canvas,onState);
 const ctx=canvas.getContext('2d'),images={},keys=new Set(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let room=0,cam={x:0,z:0,y:1.65,yaw:0,pitch:0},move={x:0,z:0},enemy=[],element='',color='#6deaff',hp=3,shield=0,paused=false,writing=true,done=false,cast=null,clock=0,prev=0,result='',lastHit=-8,look=null,selected=null,particles=[];
 let width=800,height=600,faces=[], focal=500,drawables=[], staticFaces=[];
 const target=()=>enemy.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-cam.x,a.z-cam.z)-Math.hypot(b.x-cam.x,b.z-cam.z))[0];
 const update=()=>onState?.({hp,left:enemy.filter(e=>e.hp>0).length,done,weak:base.rooms[room].weak,result});
 const vec=(x,y,z)=>({x,y,z});
 const rgb=(hex)=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
 function fog(hex,d){let a=rgb(hex),b=[8,45,61],t=clamp((d-7)/30,0,.88);return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')';}
 function camera(p){const dx=p.x-cam.x,dz=p.z-cam.z,x=dx*Math.cos(cam.yaw)-dz*Math.sin(cam.yaw),z=dx*Math.sin(cam.yaw)+dz*Math.cos(cam.yaw),y=p.y-cam.y;return{x,y:y*Math.cos(cam.pitch)-z*Math.sin(cam.pitch),z:y*Math.sin(cam.pitch)+z*Math.cos(cam.pitch)};}
 function screen(p){return {x:width/2+p.x*focal/p.z,y:height*.48-p.y*focal/p.z,z:p.z};}
 function project(p){const q=camera(p);return q.z>.23?screen(q):null;}
 function clip(vertices){let out=[];for(let i=0;i<vertices.length;i++){let a=vertices[i],b=vertices[(i+1)%vertices.length],A=a.z>.24,B=b.z>.24;if(A)out.push(a);if(A!==B){let t=(.24-a.z)/(b.z-a.z);out.push(vec(mix(a.x,b.x,t),mix(a.y,b.y,t),.24));}}return out;}
 function face(v,c){staticFaces.push({v,c});}
 function box(x,y,z,w,h,d,c){let [a,b,c2]=c;const l=x-w/2,r=x+w/2,f=z-d/2,k=z+d/2,t=y+h;face([vec(l,y,f),vec(r,y,f),vec(r,t,f),vec(l,t,f)],a);face([vec(r,y,k),vec(l,y,k),vec(l,t,k),vec(r,t,k)],a);face([vec(l,y,k),vec(l,y,f),vec(l,t,f),vec(l,t,k)],b);face([vec(r,y,f),vec(r,y,k),vec(r,t,k),vec(r,t,f)],b);face([vec(l,t,f),vec(r,t,f),vec(r,t,k),vec(l,t,k)],c2);}
 function crystal(x,y,z,s,colors){const a=vec(x,y+s*1.5,z),b=vec(x,y-s*.55,z),p=[vec(x-s,y,z),vec(x,y,z-s*.65),vec(x+s,y,z),vec(x,y,z+s*.65)];for(let i=0;i<4;i++){add([a,p[i],p[(i+1)%4]],colors[i%colors.length]);add([b,p[(i+1)%4],p[i]],colors[(i+1)%colors.length]);}}
 function add(v,c){let points=clip(v.map(camera));if(points.length<3)return;let depth=points.reduce((n,q)=>n+q.z,0)/points.length;faces.push({pts:points.map(screen),depth,c:fog(c,depth)});}
 function rock(x,z,w,h,c){const b=[vec(x-w,0,z-w*.6),vec(x+w*.7,0,z-w),vec(x+w,0,z+w*.5),vec(x-w*.6,0,z+w)],m=vec(x-w*.15,h*.8,z-w*.1),t=vec(x+w*.3,h,z+w*.2);for(let i=0;i<4;i++){face([b[i],b[(i+1)%4],i%2?m:t],c[i%3]);}face([b[0],m,t],c[1]);face([b[2],t,m],c[2]);}
 function coral(x,z,h,seed){let shades=seed%2?['#31a98b','#278776','#70dfbb']:['#8e668e','#c68dba','#e3b7ce'];let trunk=vec(x,.04,z),top=vec(x+.14,h,z);face([vec(x-.09,0,z),vec(x+.09,0,z),top],shades[0]);for(let j=0;j<5;j++){let y=h*(.22+j*.11),side=j%2?-1:1,tip=vec(x+side*(.32+j*.055),y+h*.46,z+side*.18);face([vec(x,y,z),vec(x+.14,y+.16,z),tip],shades[j%3]);face([vec(x+.04,y,z+.12),vec(x+.14,y+.16,z+.15),tip],shades[(j+1)%3]);}}
 function build(){staticFaces=[];let pal=palettes[room];for(let z=-10;z<40;z+=3)for(let x=-15;x<15;x+=3){let t=(Math.round(x/3)+Math.round(z/3))%2;face([vec(x,0,z),vec(x+3,0,z),vec(x+3,0,z+3),vec(x,0,z+3)],t?pal[0]:pal[1]);}
 for(let i=0;i<8;i++){let z=3+i*4.7;for(const x of [-5.5,5.5]){box(x,0,z,1.6,.42,1.6,pal);box(x,.42,z,.8,3+(i%3)*.45,.85,pal);box(x,3.4,z,1.4,.35,1.35,pal);for(let j=0;j<4;j++){let X=x+(j%2?-.6:.6),Z=z+(j-1.5)*.32;face([vec(X,0,Z),vec(X+.32,0,Z+.2),vec(X+.35,1.4+((i+j)%4)*.3,Z+.05)],['#207d73','#2da68c','#1a5f62'][j%3]);}}}
 for(let i=0;i<24;i++){const side=i%2?-1:1,z=2+i*1.55,x=side*(3.8+(i%4)*.42);rock(x,z,.33+(i%3)*.18,.25+(i%4)*.13,['#285d68','#41767a','#194a56']);coral(x+side*.4,z+.35,.55+(i%4)*.22,i);}
 for(let i=0;i<5;i++){let z=8+i*6;box(-9,0,z,5,2.4+(i%3),2,pal);box(9,0,z,5,2.1+(i%3),2,pal);}
 // Monument with a luminous opening in the distance.
 box(-2.6,0,29,1.3,5,1.1,pal);box(2.6,0,29,1.3,5,1.1,pal);box(0,5,29,6.4,.75,1.3,pal);box(0,0,29,6,.45,2,pal);
 for(let i=0;i<4;i++)box(0,.02+i*.09,23+i*1.25,6, .11,1.1,pal);
 }
 function start(i){canvas.dataset.casting='false';room=i;cam={x:0,z:0,y:1.65,yaw:0,pitch:0};move={x:0,z:0};enemy=Array.from({length:2+(i===2?1:0)},(_,j)=>({x:j===0?-.75:j===1?2.4:-2.4,z:7+j*1.5,hp:2,hit:0,phase:j*2}));element='';hp=3;shield=0;writing=true;done=false;cast=null;result='';particles=[];lastHit=-8;build();update();}
 function assets(a){for(const [k,url] of Object.entries(a||{}))if(typeof url==='string'&&url.startsWith('blob:')){let im=new Image();im.src=url;images[k]=im;}}
 function burst(x,y,z,c){for(let i=0;i<24;i++)particles.push({x,y,z,vx:(Math.random()-.5)*4,vy:(Math.random()-.3)*3,vz:(Math.random()-.5)*4,t:.7+Math.random()*.35,c});}
 function summon(ch){element=ch;color=rune[ch]||'#fadd91';result='夥伴召喚成功・'+ch;update();}
 function attack(glyphs,cb,label){if(cast||done)return false;let e=target();if(!e)return false;let typ=base.types[element]||{name:element+'字能量',en:'Glyph Energy',color,style:'rune',asset:'dragon'};if(glyphs.includes('守'))shield=3;cast={e,glyphs,cb,label:label||typ,typ,t:0,hit:false,startYaw:cam.yaw};writing=false;canvas.dataset.casting='true';document.documentElement.dataset.fpsCasting='true';result='蓄力・'+cast.label.name+' / '+cast.label.en;update();return true;}
 function castDefault(action,cb){return attack(element===action?[element]:[element||action,action],cb);}
 function castCombo(glyphs,cb,label){if(cast)return false;summon(glyphs[0]);return attack(glyphs,cb,label);}
 function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();}}
 function sprite(key,x,y,w,h){let im=images[key];if(im?.complete&&im.naturalWidth){const s=Math.min(w/im.naturalWidth,h/im.naturalHeight);ctx.drawImage(im,x-im.naturalWidth*s/2,y-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s);}else{ctx.font='32px system-ui';ctx.textAlign='center';ctx.fillText(key==='lambo'?'🦜':'🐉',x,y);}}
 function title(t,x,y,size,c){ctx.font='900 '+size+'px system-ui,"PingFang TC"';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#051d2c';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y);}
 function resize(){let r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;let scale=Math.min(1.5,devicePixelRatio||1);let w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}width=w;height=h;focal=Math.min(width*.9,height*.77);}
 function render(dt){resize();const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#082a43');bg.addColorStop(.43,'#1b7385');bg.addColorStop(.6,'#176276');bg.addColorStop(1,'#092c42');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 // Broad light shafts, no flash.
 for(let i=0;i<4;i++)poly([[width*.13+i*width*.24,0],[width*.18+i*width*.24,0],[width*.05+i*width*.23,height*.64],[-width*.1+i*width*.23,height*.64]],'#99ffff0b');
 faces=[];for(const f of staticFaces)add(f.v,f.c);
 let palette=room===0?['#ff865d','#f4ad72','#8f4269']:room===1?['#79dcff','#d4faff','#487bba']:['#bca3ff','#dfb9ff','#6956b0'];
 for(const e of enemy){if(!e.hp&&e.hit<=0)continue;crystal(e.x,.9+(reduce.matches?0:Math.sin(clock*2+e.phase)*.12),e.z,.48,e.hit>0?['#ffedc1','#e3ffff','#fff5a4']:palette);}
 faces.sort((a,b)=>b.depth-a.depth);for(const f of faces)poly(f.pts.map(p=>[p.x,p.y]),f.c);
 for(let i=0;i<45;i++){const x=(i*119)%width,y=((i*61)+(reduce.matches?0:-clock*(2+i%5)))%height;ctx.fillStyle='#a8ffed35';ctx.beginPath();ctx.arc(x,y<0?y+height:y,1.2+i%2,0,7);ctx.fill();}
 for(const e of enemy){const q=project(vec(e.x,2,e.z));if(!q||!e.hp||q.x<0||q.x>width)continue;const w=clamp(focal/q.z*1.05,36,92);ctx.fillStyle='#091b2c';ctx.fillRect(q.x-w/2,q.y-8,w,8);ctx.fillStyle='#6df3af';ctx.fillRect(q.x-w/2+1,q.y-7,(w-2)*e.hp/2,6);title(base.rooms[room].name+' '+e.hp+'/2',q.x,q.y-13,Math.max(11,width*.025),'#d8f8ff');title('弱 '+base.rooms[room].weak,q.x,q.y+12,Math.max(10,width*.023),'#ffe9a2');}
 // Original approved dragon as floating companion billboard, scaled during charge/release.
 if(element){let typ=base.types[element]||{asset:'dragon'},attack=cast&&!cast.hit?clamp((cast.t-.25)/.4,0,1):0;let x=width*(.19+attack*.13),y=height*.54-(reduce.matches?0:Math.sin(clock*3)*5)-attack*height*.1;ctx.shadowColor=color;ctx.shadowBlur=12;sprite(typ.asset,x,y,width*.42,height*.23);ctx.shadowBlur=0;title(element,x,y-height*.08,Math.max(17,width*.045),color);}
 sprite('lambo',width*.12,height*.6,width*.10,height*.12);
 // Weapon is a fictional original prism staff held in the first-person view.
 let sx=width*.81+(reduce.matches?0:Math.sin(clock*3)*2),sy=height*.74;poly([[width*.91,height],[width*.99,height],[sx+10,sy+8],[sx-8,sy+8]],'#153c54','#658ea0');poly([[sx-12,sy-10],[sx+10,sy-10],[sx+17,sy+18],[sx-18,sy+18]],'#ab8a53','#efd389');
 ctx.shadowColor=color;ctx.shadowBlur=14;poly([[sx,sy-45],[sx+20,sy-15],[sx+9,sy+9],[sx-12,sy+9],[sx-20,sy-15]],element?color:'#68c9d4');ctx.shadowBlur=0;poly([[sx,sy-45],[sx+20,sy-15],[sx+9,sy+9]],'#ffffff35');
 if(cast){let c=cast,s=c.t<.4?0:clamp((c.t-.4)/.58,0,1),q=project(vec(c.e.x,1,c.e.z));if(q){let x=mix(sx,q.x,s),y=mix(sy-20,q.y,s);if(!c.hit){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=21;ctx.strokeStyle=color;ctx.lineWidth=3;for(let i=0;i<4;i++){let u=clamp(s-i*.08,0,1);ctx.beginPath();ctx.ellipse(mix(sx,q.x,u),mix(sy-20,q.y,u),12+i*2,19+i*4,clock*2+i,0,7);ctx.stroke();}if(c.typ.style==='flame'){for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(j-2)*12,y+25+j*3);ctx.stroke();}}else if(c.typ.style==='leaf'){for(let j=0;j<5;j++){ctx.save();ctx.translate(x+(j-2)*10,y+Math.sin(j+s*6)*18);ctx.rotate(j+s*4);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,9,4,0,0,7);ctx.fill();ctx.restore();}}title(c.glyphs.join(''),x,y,Math.min(44,width*.10),'#d9ffff');ctx.restore();}
 else{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.globalAlpha=clamp(1-(c.t-.98)/.55,0,1);ctx.beginPath();ctx.arc(q.x,q.y,16+(c.t-.98)*70,0,7);ctx.stroke();ctx.globalAlpha=1;title('−'+c.damage+' HP',q.x,q.y-40,Math.max(17,width*.05),'#fff5a8');}}
 }
 for(let p of particles){let q=project(p);if(!q)continue;ctx.globalAlpha=clamp(p.t,0,1);ctx.fillStyle=p.c;ctx.fillRect(q.x,q.y,3,3);}ctx.globalAlpha=1;
 if(shield>0){ctx.strokeStyle='#9cffba';ctx.lineWidth=4;ctx.beginPath();ctx.arc(width*.5,height*.75,width*.36,Math.PI*1.13,Math.PI*1.87);ctx.stroke();}
 }
 function tick(ts){let dt=Math.min(.05,(ts-prev)/1000||0);prev=ts;if(!paused){clock+=dt;let x=move.x+(keys.has('a')||keys.has('ArrowLeft')?-1:0)+(keys.has('d')||keys.has('ArrowRight')?1:0),z=move.z+(keys.has('w')||keys.has('ArrowUp')?1:0)+(keys.has('s')||keys.has('ArrowDown')?-1:0);
 if(!cast){cam.x=clamp(cam.x+(x*Math.cos(cam.yaw)+z*Math.sin(cam.yaw))*dt*3.2,-4.5,4.5);cam.z=clamp(cam.z+(z*Math.cos(cam.yaw)-x*Math.sin(cam.yaw))*dt*3.2,-2,22);}
 canvas.dataset.cameraX=cam.x.toFixed(2);canvas.dataset.cameraZ=cam.z.toFixed(2);canvas.dataset.cameraYaw=cam.yaw.toFixed(2);shield=Math.max(0,shield-dt);
 for(let e of enemy){e.hit=Math.max(0,e.hit-dt);if(e.hp<=0)continue;let d=Math.hypot(e.x-cam.x,e.z-cam.z);if(d>2.7){let k=(writing?.075:.3)*dt/d;e.x+=(cam.x-e.x)*k;e.z+=(cam.z-e.z)*k;}else if(!writing&&shield<=0&&clock-lastHit>2){hp--;lastHit=clock;if(!hp){hp=3;cam.x=0;cam.z=0;}update();}}
 if(cast){let c=cast;c.t+=dt;let yaw=Math.atan2(c.e.x-cam.x,c.e.z-cam.z);let delta=Math.atan2(Math.sin(yaw-cam.yaw),Math.cos(yaw-cam.yaw));cam.yaw+=delta*Math.min(1,dt*10);if(c.t>=.4&&!c.released){c.released=true;result='出招・'+c.label.name+' / '+c.label.en;update();}
 if(c.t>=.98&&!c.hit){c.hit=true;c.damage=base.damage(c.glyphs,base.rooms[room].weak);c.e.hp=Math.max(0,c.e.hp-c.damage);c.e.hit=.5;result=(c.damage===2?'弱點命中！':'命中！')+' −'+c.damage+' HP';burst(c.e.x,1,c.e.z,color);update();}
 if(c.t>=1.48){done=!target();cast=null;writing=true;update();c.cb?.(done);}}
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.t-=dt;}particles=particles.filter(p=>p.t>0);render(dt);}
 requestAnimationFrame(tick);}
 G.addEventListener('keydown',e=>{if(paused||e.target?.matches?.('input,textarea,button'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();keys.add(e.key);}if(e.key==='q')cam.yaw-=.16;if(e.key==='e')cam.yaw+=.16;});
 G.addEventListener('keyup',e=>keys.delete(e.key));G.addEventListener('blur',()=>{keys.clear();move={x:0,z:0};});
 function joystick(node){let held=null;function position(e){let r=node.getBoundingClientRect(),x=clamp((e.clientX-r.left-r.width/2)/(r.width*.38),-1,1),y=clamp((e.clientY-r.top-r.height/2)/(r.height*.38),-1,1);move={x,z:-y};node.querySelector('i').style.transform='translate('+x*23+'px,'+y*23+'px)';}
 node.addEventListener('pointerdown',e=>{e.preventDefault();held=e.pointerId;node.setPointerCapture(e.pointerId);position(e);});node.addEventListener('pointermove',e=>{if(e.pointerId===held)position(e);});for(let type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,()=>{held=null;move={x:0,z:0};node.querySelector('i').style.transform='';});}
 let pad=document.getElementById('joystick');if(pad)joystick(pad);
 let lookpad=document.getElementById('lookpad');if(lookpad){lookpad.addEventListener('pointerdown',e=>{e.preventDefault();look={id:e.pointerId,x:e.clientX,y:e.clientY};lookpad.setPointerCapture(e.pointerId);});lookpad.addEventListener('pointermove',e=>{if(look?.id!==e.pointerId||cast)return;cam.yaw+=(e.clientX-look.x)*.012;cam.pitch=clamp(cam.pitch+(e.clientY-look.y)*.004,-.4,.4);look.x=e.clientX;look.y=e.clientY;});for(let type of ['pointerup','pointercancel','lostpointercapture'])lookpad.addEventListener(type,()=>look=null);}
 start(0);requestAnimationFrame(tick);return{start,assets,summon,cast:castDefault,castCombo,setWriting:v=>{writing=v;if(v){canvas.dataset.casting='false';document.documentElement.dataset.fpsCasting='false';}},setPaused:v=>{paused=!!v;keys.clear();move={x:0,z:0};},state:()=>({hp,left:enemy.filter(e=>e.hp>0).length,done,position:[cam.x,cam.z],yaw:cam.yaw})};
}
G.SUMMON_RPG={...base,make};
})(window);
