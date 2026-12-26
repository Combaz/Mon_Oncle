// Service worker de « Mon Oncle » : l'app marche hors connexion.
// Pour publier une mise à jour : changer VERSION, puis envoyer les fichiers sur GitHub.
const VERSION = "mon-oncle-v2.0.0";
const FILES = [
  "./", "./index.html", "./manifest.webmanifest", "./css/style.css",
  "./js/app.js", "./js/store.js", "./js/ui.js", "./js/sound.js", "./js/frebugue.js", "./js/partie.js", "./js/art.js", "./js/pdf.js",
  "./js/screens/home.js", "./js/screens/quiz.js", "./js/screens/jeux.js", "./js/screens/devinettes.js",
  "./js/screens/dico.js", "./js/screens/defis.js", "./js/screens/divers.js", "./js/screens/tournage.js", "./js/screens/observation.js",
  "./js/data/quiz.js", "./js/data/jeux.js", "./js/data/devinettes.js", "./js/data/defis.js", "./js/data/dico.js", "./js/data/tournage.js", "./js/data/nouveaux.js", "./js/data/polices.js",
  "./fonts/pdf/texte.ttf", "./fonts/pdf/gras.ttf", "./fonts/pdf/ital.ttf", "./fonts/pdf/titre.ttf",
  "./fonts/limelight-latin-400-normal.woff2", "./fonts/rye-latin-400-normal.woff2", "./fonts/special-elite-latin-400-normal.woff2",
  "./fonts/lora-latin-400-normal.woff2", "./fonts/lora-latin-700-normal.woff2", "./fonts/lora-latin-400-italic.woff2",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
