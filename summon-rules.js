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
const path=p=>'M'+p.map(q=>q.join(',')).join(' L');
const api={chars,rounds,check,sample,path};
G.SUMMON=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
