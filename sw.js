// 離線快取：網頁先上網拿最新版，連不上才用快取，所以推新版後重新整理就會載入
const CACHE='rex-hatchery-1230-v39-freehand-glyph';
const PRE=["./", "boss.html", "brawl-v2.html", "bubble-v5.html", "city25.html", "disc.html", "eggs-v2.html", "explore.html", "index.html", "lab.html", "race.html", "rts-v11.html", "ship.html", "summon.html", "summon-v37.html", "summon-firstperson.js", "summon-rules.js", "summon-ui.js", "summon-rpg.js", "shoot.html", "snake-v2.html", "spit.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
});
