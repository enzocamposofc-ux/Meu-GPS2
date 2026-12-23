const V='gpsnight-v2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIBS=['https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js','https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css','https://cdn.jsdelivr.net/npm/osmtogeojson@3.0.0-beta.5/osmtogeojson.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled([...SHELL,...LIBS].map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='gpsnight-voz').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),same=u.origin===location.origin,lib=LIBS.includes(r.url);
 if(!same&&!lib)return; // mapas, rotas e APIs vão direto pela rede
 if(same&&/\.mp3$/i.test(u.pathname)){e.respondWith(caches.match(u.href).then(m=>m||fetch(r)));return} // vozes: cache primeiro (funciona offline)
 if(lib){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const c=x.clone();caches.open(V).then(ch=>ch.put(r,c));return x})));return}
 // arquivos do app: rede primeiro (atualizações chegam logo), cache como reserva offline
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(ch=>ch.put(r,c))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
