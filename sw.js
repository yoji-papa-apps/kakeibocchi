// 家計ぼっち：オフラインでも開けるようにする係。
// 自分のサイトのファイルを、スマホの中にしまっておくだけです。記録（家計のデータ）は扱いません。
const CACHE = "kakeibocchi-2026.12.01-9f92792c";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "privacy.html", "apple-touch-icon.png", "favicon-64.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("kakeibocchi-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // ページ本体：しまってある版をすぐ出す（電波がなくても開ける）
    e.respondWith(caches.match("index.html").then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
