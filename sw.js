const CACHE='avenir-voyages-pwa-v106';
const APP_SHELL=['./','./index.html','./logo.webp','./manifest.webmanifest','./manifest-fr.webmanifest','./manifest-en.webmanifest','./manifest-es.webmanifest','./manifest-pt.webmanifest','./manifest-de.webmanifest','./manifest-it.webmanifest','./manifest-ar.webmanifest','./manifest-nl.webmanifest','./manifest-tr.webmanifest','./manifest-ru.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(APP_SHELL);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(e.request.headers.has('range')||/\.mp4$/i.test(url.pathname))return; /* hero video: network only */
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put('./index.html',copy);});
      return res;
    }).catch(function(){return caches.match('./index.html');}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(cached){
    var network=fetch(e.request).then(function(res){
      if(res&&res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy);});}
      return res;
    }).catch(function(){return cached;});
    return cached||network;
  }));
});
