// Guarda o app no aparelho para abrir na hora, mesmo sem internet (a bordo).
// Abre sempre pelo que está guardado e atualiza em segundo plano.
const C='ponto-v28';
const LIB='leitorponto-1';
const FILES=['./','index.html','manifest.json','icon.png?v=3','icon-192.png','icon-512.png','jspdf.umd.min.js','leitor/leitor.js',
  'fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('ponto-')===0&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  // leitor do demonstrativo: arquivos grandes que não mudam, baixados só no primeiro uso
  if(q.url.includes('/leitor/lib/')){e.respondWith(caches.open(LIB).then(c=>c.match(q).then(r=>r||fetch(q).then(n=>{if(n.ok)c.put(q,n.clone()).catch(()=>{});return n}))));return}
  const rede=fetch(q).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{})}return r});
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||rede.catch(()=>q.mode==='navigate'?caches.match('index.html'):Response.error())))});
