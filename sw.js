// mạng trước, mất mạng thì dùng bản đã lưu. Đổi số phiên bản khi phát hành bản mới.
const C='kmdm-v22';
const F=['./','index.html','sync.js','manifest.json','icons/icon-32.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kmdm-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.hostname==='www.gstatic.com'){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(s=>{const x=s.clone();caches.open(C).then(c=>c.put(r,x));return s})));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(s=>{if(s.ok){const x=s.clone();caches.open(C).then(c=>c.put(r,x))}return s}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
