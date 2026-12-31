// Opens from the saved copy at once, then refreshes that copy for next time
const CACHE = "my2027-v1";
const HOSTS = [location.host, "www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(["./", "manifest.json", "icon.png",
    ...["app", "auth", "firestore"].map(n => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${n}.js`)].map(u => c.add(u)))));
});

self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !HOSTS.includes(url.host)) return;
  const fresh = fetch(e.request.url, {cache: "no-cache"}).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.respondWith(caches.match(e.request, {ignoreSearch: url.host === location.host}).then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
