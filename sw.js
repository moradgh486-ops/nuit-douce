// Garde l'appli sur le téléphone pour l'ouvrir sans connexion. Fabriqué par version.py.
const P='nuitdouce-',V=P+'2aa786998e34',F=["./", "app.js", "fonts/baloo-bhaijaan-2-latin-500-normal.woff2", "fonts/baloo-bhaijaan-2-latin-700-normal.woff2", "icones/180.png", "icones/192.png", "icones/512.png", "manifest.webmanifest", "son.js", "style.css"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
