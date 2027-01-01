// 와이파이 없이 보기: 페이지는 인터넷을 먼저 보고, 안 되면 저장해 둔 것을 연다
const CACHE='saju-cheonmyeong-v1',BASE='/book/',PAGES=["/book","/book/","/book/index.html"],CDN=['cdn.jsdelivr.net','cdnjs.cloudflare.com'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('saju-cheonmyeong-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const saved=k=>caches.open(CACHE).then(c=>c.match(k,{ignoreVary:true,ignoreSearch:false}));
const keep=(k,r)=>caches.open(CACHE).then(c=>c.put(k,r)).catch(()=>{});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(q.mode==='navigate'){if(u.origin!==location.origin||!PAGES.includes(u.pathname))return;
  e.respondWith((async()=>{const old=await saved(BASE);
   const net=fetch(q).then(r=>{if(r.ok&&!r.redirected)e.waitUntil(keep(BASE,r.clone()));return r;});
   if(!old)return net;
   // 신호가 약하면 4초만 기다리고 저장본을 연다
   return Promise.race([net.then(r=>r.ok?r:old),new Promise(z=>setTimeout(()=>z(old),4000))]).catch(()=>old);})());return;}
 if(CDN.includes(u.hostname)){e.respondWith(saved(q.url).then(c=>c||fetch(q).then(r=>{if(r.ok)e.waitUntil(keep(q.url,r.clone()));return r;})));return;}
 if(u.origin===location.origin&&(u.pathname.startsWith(BASE+'icons/')||u.pathname===BASE+'manifest.webmanifest'))e.respondWith(fetch(q).catch(()=>saved(q.url)));
});
