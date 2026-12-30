// Guarda o app no aparelho para abrir na hora, mesmo sem internet (na marina).
// Abre sempre pelo que está guardado e atualiza em segundo plano.
const C='casco-v4';
const FILES=['./','index.html','manifest.json','config.js','firebase.js','icon.png','logo.png','icon-192.png','icon-512.png','../jspdf.umd.min.js',
  '../fonts/barlow-latin-400-normal.woff2','../fonts/barlow-latin-500-normal.woff2','../fonts/barlow-latin-600-normal.woff2','../fonts/barlow-latin-700-normal.woff2',
  '../fonts/barlow-condensed-latin-600-normal.woff2','../fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('casco-')===0&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const rede=fetch(q).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return r});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith(caches.match(q,{ignoreSearch:true,cacheName:C}).then(r=>r||rede.catch(()=>q.mode==='navigate'?caches.match('index.html',{cacheName:C}):Response.error())))});
// toque no aviso abre o app
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')))});
