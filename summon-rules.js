/* Original approximate writing guide centerlines; not a handwriting OCR model.
   Traditional Chinese elementary writing practice, no external assets/dependencies. */
(function(G){
'use strict';
const chars={
 水:{zh:'ㄕㄨㄟˇ',meaning:'水流',strokes:[
 [[51,13],[51,78],[46,85],[39,79]], [[16,39],[38,39],[31,54],[21,66],[10,73]],
 [[80,30],[70,42],[58,48]], [[53,40],[62,56],[75,69],[90,78]]]},
 火:{zh:'ㄏㄨㄛˇ',meaning:'火焰',strokes:[
 [[20,29],[25,42]],[[78,27],[66,42]],[[51,12],[48,44],[42,63],[27,78],[12,86]],[[52,48],[63,64],[78,78],[89,85]]]},
 木:{zh:'ㄇㄨˋ',meaning:'樹木',strokes:[
 [[16,37],[84,37]],[[50,13],[50,88]],[[47,40],[35,59],[20,71],[10,77]],[[54,41],[66,57],[79,70],[91,76]]]},
 打:{zh:'ㄉㄚˇ',meaning:'打開阻礙',strokes:[
 [[9,34],[40,34]],[[26,12],[26,77],[21,85],[15,79]],[[9,58],[39,48]],[[48,24],[92,24]],[[73,25],[73,77],[66,85],[59,79]]]},
 守:{zh:'ㄕㄡˇ',meaning:'守護',strokes:[
 [[46,10],[51,20]],[[20,25],[16,38]],[[21,27],[82,27],[77,39]],[[25,48],[78,48]],[[60,38],[60,81],[53,87],[46,81]],[[34,59],[44,68]]]}
};
Object.assign(chars,{
 土:{zh:'ㄊㄨˇ',meaning:'大地',strokes:[[[21,39],[79,39]],[[50,14],[50,79]],[[12,79],[88,79]]]},
 山:{zh:'ㄕㄢ',meaning:'山岩',strokes:[[[50,12],[50,77]],[[18,35],[18,78],[83,78]],[[83,31],[83,78]]]},
 石:{zh:'ㄕˊ',meaning:'岩石',strokes:[[[16,20],[85,20]],[[46,21],[37,42],[23,58],[12,66]],[[41,46],[41,86]],[[41,46],[82,46],[82,86]],[[41,83],[82,83]]]},
 日:{zh:'ㄖˋ',meaning:'日光',strokes:[[[26,16],[26,87]],[[26,16],[76,16],[76,87]],[[26,48],[76,48]],[[26,82],[76,82]]]},
 月:{zh:'ㄩㄝˋ',meaning:'月光',strokes:[[[32,15],[32,57],[26,76],[17,88]],[[32,15],[76,15],[76,79],[70,87],[62,81]],[[34,39],[74,39]],[[33,60],[74,60]]]},
 金:{zh:'ㄐㄧㄣ',meaning:'金光',strokes:[[[50,10],[36,27],[13,44]],[[50,10],[66,28],[89,44]],[[35,35],[65,35]],[[20,50],[80,50]],[[50,37],[50,82]],[[29,60],[37,72]],[[72,59],[62,72]],[[13,82],[87,82]]]},
 大:{zh:'ㄉㄚˋ',meaning:'放大',strokes:[[[14,40],[86,40]],[[50,12],[48,42],[39,62],[22,78],[11,85]],[[51,45],[63,65],[79,79],[90,85]]]},
 小:{zh:'ㄒㄧㄠˇ',meaning:'縮小',strokes:[[[50,15],[50,78],[44,86],[36,80]],[[32,38],[24,57],[13,70]],[[69,39],[79,55],[88,70]]]},
 上:{zh:'ㄕㄤˋ',meaning:'升起',strokes:[[[49,13],[49,79]],[[49,36],[79,36]],[[12,82],[88,82]]]},
 下:{zh:'ㄒㄧㄚˋ',meaning:'落下',strokes:[[[12,20],[88,20]],[[49,20],[49,87]],[[53,44],[72,57]]]},
 中:{zh:'ㄓㄨㄥ',meaning:'中心',strokes:[[[21,30],[21,65]],[[21,30],[79,30],[79,65]],[[21,63],[79,63]],[[50,11],[50,89]]]},
 口:{zh:'ㄎㄡˇ',meaning:'呼喊',strokes:[[[22,23],[22,79]],[[22,23],[78,23],[78,79]],[[22,77],[78,77]]]},
 人:{zh:'ㄖㄣˊ',meaning:'夥伴',strokes:[[[53,15],[46,43],[32,64],[11,84]],[[48,38],[60,60],[76,78],[89,84]]]},
 力:{zh:'ㄌㄧˋ',meaning:'力量',strokes:[[[17,35],[79,35],[74,72],[68,84],[58,79]],[[50,12],[47,43],[35,67],[14,85]]]},
 刀:{zh:'ㄉㄠ',meaning:'光刃',strokes:[[[18,25],[80,25],[76,72],[68,85],[58,80]],[[46,26],[42,55],[30,74],[15,86]]]}
});
const loot=[['土','山','石','日','月'],['金','大','小','上','下'],['中','口','人','力','刀']];
const rounds=[
 {id:'water',element:'水',action:'打',color:'#68dcff',icon:'💧',title:'水流之門',obstacle:'暗晶擋住了水道。',success:'水流衝開暗晶，第一道門打開了！'},
 {id:'fire',element:'火',action:'打',color:'#ffb45e',icon:'🔥',title:'暖光熔窟',obstacle:'冰晶封住了圖書館入口。',success:'暖光融化冰晶，入口恢復了！'},
 {id:'wood',element:'木',action:'守',color:'#83efbe',icon:'🌿',title:'珊瑚守護陣',obstacle:'洋流太強，書卷快被沖走了。',success:'綠色護盾穩住書卷，圖書館得救了！'}
];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const length=p=>p.slice(1).reduce((n,v,i)=>n+dist(v,p[i]),0);
function sample(p,n=24){
 const l=length(p);if(!l)return Array(n).fill(p[0]||[0,0]);const out=[p[0]];let j=1,total=0;
 for(let i=1;i<n-1;i++){const t=l*i/(n-1);while(j<p.length-1&&total+dist(p[j-1],p[j])<t){total+=dist(p[j-1],p[j]);j++;}
 const d=dist(p[j-1],p[j]),a=d?Math.max(0,Math.min(1,(t-total)/d)):0;out.push([p[j-1][0]+a*(p[j][0]-p[j-1][0]),p[j-1][1]+a*(p[j][1]-p[j-1][1])]);}
 out.push(p[p.length-1]);return out;
}
function check(expected,input){
 if(!Array.isArray(input)||input.length<2||!input.every(p=>p.length===2&&p.every(Number.isFinite)))return false;
 const e=length(expected),v=length(input);if(v<e*.45||v>e*1.85)return false;
 const tol=e<20?8:12;
 if(dist(input[0],expected[0])>tol||dist(input.at(-1),expected.at(-1))>tol)return false;
 const a=sample(expected),b=sample(input),errors=a.map((p,i)=>dist(p,b[i]));
 return errors.reduce((x,y)=>x+y,0)/errors.length<(e<20?6.5:10)&&Math.max(...errors)<20;
}
// First-person adventure: match the intended rough stroke shape, independent of
// pen direction/order. Match each template once; no taps or wildly scribbled paths.
function roughScore(expected,input){
 if(!Array.isArray(input)||input.length<2||!input.every(p=>p.length===2&&p.every(Number.isFinite)))return Infinity;
 const e=length(expected),smooth=input.map((p,i)=>i===0||i===input.length-1?p:[(input[i-1][0]+p[0]*2+input[i+1][0])/4,(input[i-1][1]+p[1]*2+input[i+1][1])/4]),v=length(smooth),ratio=v/e;if(v<3||ratio<.27||ratio>(e<20?3.4:2.35))return Infinity;
 const a=sample(expected,20),raw=sample(smooth,20),center=p=>p.reduce((n,q)=>[n[0]+q[0]/p.length,n[1]+q[1]/p.length],[0,0]);
 const ca=center(a),cb=center(raw),offset=dist(ca,cb),limit=e<19?20:26;if(offset>limit)return Infinity;
 const centered=(p,c,len)=>p.map(q=>[(q[0]-c[0])/len,(q[1]-c[1])/len]);
 const aa=centered(a,ca,e),bb=centered(raw,cb,v);
 function score(b,rawB){const shape=aa.map((p,i)=>dist(p,b[i])),abs=a.map((p,i)=>dist(p,rawB[i]));const mean=q=>q.reduce((n,x)=>n+x,0)/q.length;
 const avg=mean(shape),worst=Math.max(...shape),absolute=mean(abs);
 if(avg>(e<20?.25:.19)||worst>(e<20?.48:.39)||absolute>(e<19?24:32))return Infinity;
 return avg*65+absolute*.52+offset*.30+Math.abs(Math.log(ratio))*5;}
 return Math.min(score(bb,raw),score([...bb].reverse(),[...raw].reverse()));
}
function roughMatch(strokes,input,used=[]){if(!Array.isArray(strokes))return -1;let index=-1,best=Infinity;for(let i=0;i<strokes.length;i++){if(used.includes(i))continue;const score=roughScore(strokes[i],input);if(score<best){best=score;index=i;}}return index;}
// Adventure mode uses whole-glyph coverage, not individual stroke matching.
function roughGlyph(strokes,ink){
 const valid=p=>Array.isArray(p)&&p.length>1&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite));
 if(!Array.isArray(strokes)||!Array.isArray(ink))return {ok:false,coverage:0};
 const ref=strokes.filter(valid),drawn=ink.filter(valid),total=ref.reduce((n,p)=>n+length(p),0),drawLen=drawn.reduce((n,p)=>n+length(p),0);
 if(!total||drawLen<Math.min(12,total*.28))return {ok:false,coverage:0};
 const points=paths=>paths.flatMap(p=>sample(p,Math.max(3,Math.min(160,Math.ceil(length(p)/4)))));
 const target=points(ref),actual=points(drawn);
 if(!target.length||!actual.length)return {ok:false,coverage:0};
 const bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 const a=bounds(actual),b=bounds(target),spread=Math.hypot(a[2]-a[0],a[3]-a[1]);
 if(spread<8)return {ok:false,coverage:0};
 const near=(p,list,r)=>list.some(q=>(p[0]-q[0])**2+(p[1]-q[1])**2<=r*r);
 const assess=draw=>{const coverage=target.filter(p=>near(p,draw,18)).length/target.length,fit=draw.filter(p=>near(p,target,22)).length/draw.length;return {coverage,fit,ok:coverage>=.40&&fit>=.40};};
 const plain=assess(actual),dx=(b[0]+b[2]-a[0]-a[2])/2,dy=(b[1]+b[3]-a[1]-a[3])/2;
 // Center correction capped; partial and joined strokes may extend beyond the guide.
 const shifted=assess(actual.map(([x,y])=>[x+Math.max(-15,Math.min(15,dx)),y+Math.max(-15,Math.min(15,dy))]));
 return (shifted.ok&&!plain.ok)||(shifted.ok===plain.ok&&shifted.coverage>plain.coverage)?shifted:plain;
}
const path=p=>'M'+p.map(q=>q.join(',')).join(' L');
const SPELL_MAX=8,baseGlyphs=['水','火','木','打','守'];
function unlockedFor(done){return [...baseGlyphs,...loot.flatMap((list,i)=>Array.isArray(done)&&done.includes(rounds[i].id)?list:[])];}
function spellClean(value,done){
 if(!value||typeof value!=='object'||typeof value.name!=='string'||typeof value.en!=='string'||!Array.isArray(value.glyphs))return null;
 const name=value.name.trim(),en=value.en.trim(),glyphs=value.glyphs;
 if([...name].length<1||[...name].length>12||!/\p{Script=Han}/u.test(name)||!/^[\p{Script=Han}0-9 ・·！!_-]+$/u.test(name)||en.length<1||en.length>32||!/[A-Za-z]/.test(en)||!/^[A-Za-z0-9 .!'-]+$/.test(en)||glyphs.length<2||glyphs.length>3||!glyphs.every(ch=>typeof ch==='string'&&unlockedFor(done).includes(ch)))return null;
 return {name,en,glyphs:[...glyphs]};
}
function spellsClean(list,done){
 const result=[];if(!Array.isArray(list))return result;
 for(const row of list.slice(0,64)){const clean=spellClean(row,done),id=row?.id;
  if(clean&&typeof id==='string'&&/^s[1-8]$/.test(id)&&!result.some(s=>s.id===id||(s.name===clean.name||s.en.toLowerCase()===clean.en.toLowerCase())))result.push({id,...clean});
  if(result.length>=SPELL_MAX)break;
 }return result;
}
function changeSpells(list,done,req){
 const spells=spellsClean(list,done);
 if(!req||typeof req!=='object')return {spells,error:'沒有招式資料'};
 if(req.op==='delete'){if(!spells.some(s=>s.id===req.id))return {spells,error:'找不到招式'};return {spells:spells.filter(s=>s.id!==req.id),error:''};}
 if(req.op!=='save')return {spells,error:'無法辨識指令'};
 const clean=spellClean(req.spell,done);if(!clean)return {spells,error:'請填入中英文招式名稱，並選擇 2～3 張已解鎖卷軸。'};
 const edit=req.id?spells.find(s=>s.id===req.id):null;if(req.id&&!edit)return {spells,error:'找不到要編輯的招式'};
 if(spells.some(s=>(s.name===clean.name||s.en.toLowerCase()===clean.en.toLowerCase())&&s.id!==req.id))return {spells,error:'招式名稱已使用，請換一個名字。'};
 if(!edit&&spells.length>=SPELL_MAX)return {spells,error:'招式簿已滿（最多 8 招），可先刪除一招。'};
 const id=edit?edit.id:Array.from({length:SPELL_MAX},(_,i)=>'s'+(i+1)).find(k=>!spells.some(s=>s.id===k));
 const spell={id,...clean};return {spells:edit?spells.map(s=>s.id===id?spell:s):[...spells,spell],error:'',id};
}
const api={chars,rounds,loot,check,roughMatch,roughScore,roughGlyph,sample,path,SPELL_MAX,unlockedFor,spellClean,spellsClean,changeSpells};
G.SUMMON=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
