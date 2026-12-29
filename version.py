# À lancer après toute modification : met à jour la liste des fichiers et la version, sinon les téléphones gardent l'ancienne appli.
import hashlib,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F=sorted(os.path.relpath(os.path.join(d,f),'.') for d,_,fs in os.walk('.') if '.git' not in d for f in fs if f not in('sw.js','version.py','README.md','.nojekyll','index.html'))
v=hashlib.sha256(b''.join(open(f,'rb').read() for f in F+['index.html'])).hexdigest()[:12]
open('sw.js','w').write('''// Garde l'appli sur le téléphone pour l'ouvrir sans connexion. Fabriqué par version.py.
const P='nuitdouce-',V=P+'%s',F=%s;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
'''%(v,json.dumps(['./']+F)));print(len(F),'fichiers, version',v)
