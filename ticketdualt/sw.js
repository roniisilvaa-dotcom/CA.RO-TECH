// Ticket sem internet: entrega o que está salvo e atualiza por trás quando houver sinal.
const C='ticketdualt-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),nossa=u.origin===location.origin;
  if(!nossa&&u.hostname!=='fonts.googleapis.com'&&u.hostname!=='fonts.gstatic.com')return;
  e.respondWith(caches.open(C).then(async c=>{
    const salvo=await c.match(r,{ignoreSearch:nossa,ignoreVary:true});
    const rede=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
    if(!salvo)return rede;
    e.waitUntil(rede.catch(()=>{}));
    if(!nossa)return salvo;
    return Promise.race([rede.then(res=>res.ok?res:salvo).catch(()=>salvo),new Promise(ok=>setTimeout(()=>ok(salvo),3000))]);
  }));
});
