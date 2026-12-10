const CACHE_PREFIX = "oddly-enough-";
const CACHE_NAME = `${CACHE_PREFIX}v40-fw7-cols1-note1-doomer5-night3`;
const APP_URL = new URL(self.registration.scope);
const INDEX_URL = new URL("index.html", APP_URL).href;
const ART_PATHS = ["assets/comics/", "art/", "yohaku/art/"].map(path => new URL(path, APP_URL).pathname);
const MOVING_PLATES = ["dusk","ripple","swirl","wave","fire","spiral","magma","aurora","foil","tram","organ","moth","lunar"];
const SHELL_URLS = [
  "./",
  "./index.html",
  "./style.css?v=21",
  "./observatory.css?v=21",
  "./themes.css?v=32",
  "./js/themes.js?v=33",
  "./js/theme-motion.js?v=33",
  "./art/theme-backdrops/newsprint.webp",
  "./art/theme-headers/magma.webp",
  "./art/theme-headers/magma-small.webp",
  "./art/theme-headers/aurora.webp",
  "./art/theme-headers/aurora-small.webp",
  "./art/theme-headers/foil.webp",
  "./art/theme-headers/foil-small.webp",
  "./art/theme-headers/spiral.webp",
  "./art/theme-headers/spiral-small.webp",
  ...MOVING_PLATES.map(name => "./art/theme-backdrops/" + name + "-preview.webp"),
  "./art/theme-headers/paper.webp",
  "./art/theme-headers/paper-small.webp",
  "./art/theme-headers/slate.webp",
  "./art/theme-headers/slate-small.webp",
  "./art/theme-headers/dusk.webp",
  "./art/theme-headers/dusk-small.webp",
  "./art/theme-headers/ripple.webp",
  "./art/theme-headers/ripple-small.webp",
  "./art/theme-headers/swirl.webp",
  "./art/theme-headers/swirl-small.webp",
  "./art/theme-headers/wave.webp",
  "./art/theme-headers/wave-small.webp",
  "./art/theme-headers/fire.webp",
  "./art/theme-headers/fire-small.webp",
  "./art/observatory/oddly-enough.webp",
  "./art/observatory/ring-sea-small.webp",
  "./art/observatory/star-atlas-small.webp",
  "./app.js?v=32-ads30",
  "./modes.js?v=fw6-doomer5",
  "./news.css?v=fw5",
  "./js/news.js?v=fw5",
  "./js/news-instruments.js?v=fw5",
  "./js/framework-objects.js?v=fw4",
  "./data/news/frameworks.json?v=29",
  "./data/news/concepts.json?v=29",
  "./data/news/desk.json?v=29",
  "./data/news/interim.json?v=29",
  "./prototypes.css?v=doomer1",
  "./doomer.css?v=night3",
  "./js/doomer.js?v=doomer5",
  "./js/disclaimer.js?v=19",
  "./js/feed-columns.js?v=cols1",
  "./proprietors-note.html",
  "./art/pressman/pressman-180.png",
  "./art/pressman/pressman-192.png",
  "./art/pressman/pressman-48.png",
  "./js/cedent-folio.js?v=29",
  "./cedent-folio.css?v=29",
  "./data/cedent/press/no-3.css?v=29",
  "./data/cedent/press/no-4.css?v=29",
  "./data/cedent/press/no-3.json?v=29",
  "./data/cedent/press/no-4.json?v=29",
  "./manifest.webmanifest?v=30",
  // Small reading data for PROTOTYPES and NEWS. Uplink's larger data is cached only once opened.
  "./yohaku/reader.js?v=21",
  "./yohaku/reader.css?v=21",
  "./yohaku/ja.txt",
  "./yohaku/en.txt",
  "./js/novel-vault.js?v=20",
  "./data/doomer/anthology.json?v=20261211-friday",
  "./data/news/satire-2026-12-09.json?v=29",
  "./data/news.json?v=29",
  "./data/cedent/index.json?v=29",
  "./data/cedent/no-1.json?v=29",
  "./data/cedent/no-2.json?v=29",
  "./data/cedent/no-3.json?v=29",
  "./data/cedent/no-4.json?v=29",
].map(path => new URL(path, APP_URL).href);
const OFFLINE_ART = new Map(["ring-sea", "star-atlas"].map(name => [
  new URL("art/observatory/" + name + ".webp", APP_URL).href,
  new URL("art/observatory/" + name + "-small.webp", APP_URL).href,
]));
for (const name of MOVING_PLATES) {
  for (const suffix of ["", "-mobile"]) {
    OFFLINE_ART.set(new URL("art/theme-backdrops/" + name + suffix + ".webp", APP_URL).href,
      new URL("art/theme-backdrops/" + name + "-preview.webp", APP_URL).href);
  }
}
const SHELL_PATHS = new Set(SHELL_URLS.map(url => new URL(url).pathname));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_URLS);
    // Activate only after the complete new shell has been cached.
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function remember(cache, request, response) {
  if (!response.ok) return;
  try {
    // Await this write so the worker stays alive until it finishes.
    await cache.put(request, response.clone());
  } catch {
    // A storage limit should not hide an image that loaded successfully.
  }
}

async function comicFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    await remember(cache, request, response);
    return response;
  } catch {
    const alternative = OFFLINE_ART.get(request.url);
    if (alternative) return (await cache.match(alternative)) || Response.error();
    return Response.error();
  }
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    await remember(cache, request, response);
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;

    // Installed and shared URLs may have edition or other query parameters.
    if (request.mode === "navigate" && new URL(request.url).pathname.startsWith(APP_URL.pathname + "editions/doomer/")) {
      return (await cache.match(request, { ignoreSearch: true })) || Response.error();
    }
    if (request.mode === "navigate") {
      return (await cache.match(INDEX_URL)) || Response.error();
    }

    // A previously open page can still request an older shell query string.
    if (SHELL_PATHS.has(new URL(request.url).pathname)) {
      return (await cache.match(request, { ignoreSearch: true })) || Response.error();
    }

    return Response.error();
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== APP_URL.origin || !url.pathname.startsWith(APP_URL.pathname)) return;

  const relativePath = url.pathname.slice(APP_URL.pathname.length);
  if (relativePath === "data/thicker-papers/v6.md" || relativePath.startsWith("art/thicker-papers/")) {
    event.respondWith(new Response("This edition is locked.", {status:410, headers:{"Cache-Control":"no-store"}}));
    return;
  }
  // Artwork is immutable within an edition and is cached only when viewed.
  // Other apps on the same GitHub Pages origin remain outside this handler.
  event.respondWith(ART_PATHS.some(path => url.pathname.startsWith(path))
    ? comicFirst(request)
    : networkFirst(request));
});
