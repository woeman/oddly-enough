const CACHE_PREFIX = "oddly-enough-";
// Written by tools/stamp.mjs after each merge to main. Never edit stamps by hand.
const CACHE_NAME = `${CACHE_PREFIX}71f3e4e15b`; // stamp:cache
const APP_URL = new URL(self.registration.scope);
const INDEX_URL = new URL("index.html", APP_URL).href;
const ART_PATHS = ["assets/comics/", "art/", "yohaku/art/"].map(path => new URL(path, APP_URL).pathname);
const MOVING_PLATES = ["dusk","ripple","magma","aurora","tram","organ","moth","lunar"];
const SHELL_URLS = [
  "./",
  "./index.html",
  "./style.css?v=18b75adb2b",
  "./observatory.css?v=ae9e14a9fc",
  "./themes.css?v=16640e1606",
  "./js/themes.js?v=099a6e659a",
  "./mastheads.css?v=138c4529a5",
  "./js/theme-motion.js?v=2eb4b06067",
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
  "./js/posters.js?v=59cbcab94c",
  "./js/posters-tomorrows-australia.js?v=f54216b5f6",
  "./app.js?v=b6ec0e2de9",
  "./modes.js?v=75b1b222d5",
  "./news.css?v=f3068c6e3f",
  "./js/news.js?v=c7d1e109c7",
  "./js/news-instruments.js?v=ab80b2a358",
  "./js/cedent-pictures.js?v=b8268fa5bd",
  "./js/framework-objects.js?v=250f546ecd",
  "./data/news/frameworks.json?v=0b3695104b",
  "./data/news/concepts.json?v=0b3695104b",
  "./data/news/desk.json?v=0b3695104b",
  "./data/news/interim.json?v=0b3695104b",
  "./data/news/glossary.json?v=0b3695104b",
  "./prototypes.css?v=26b0b93359",
  "./doomer.css?v=b0595ac5ee",
  "./js/doomer.js?v=f0f899463f",
  "./shell.css?v=d8020505a9",
  "./mobile.css?v=065298ed1b",
  "./frameworks-phone.css?v=8e17f834a5",
  "./desktop.css?v=f309442513",
  "./js/phone-frameworks.js?v=456003d70c",
  "./js/phone.js?v=8a6de76487",
  "./js/disclaimer.js?v=a3ec55c209",
  "./js/feed-columns.js?v=93e90b50bc",
  "./proprietors-note.html",
  "./art/pressman/pressman-180.png",
  "./art/pressman/pressman-192.png",
  "./art/pressman/pressman-48.png",
  "./js/cedent-folio.js?v=ff49b9dd20",
  "./js/cedent-charts.js?v=6d86241ce4",
  "./cedent-folio.css?v=ab625d2cd5",
  "./data/cedent/press/no-3.css?v=0b3695104b",
  "./cedent-blocks.css?v=1365e14add",
  "./data/cedent/press/no-4.css?v=0b3695104b",
  "./data/cedent/press/no-3.json?v=0b3695104b",
  "./data/cedent/press/no-4.json?v=0b3695104b",
  "./manifest.webmanifest?v=e008f5d2d0",
  // Small reading data for PROTOTYPES and NEWS. Uplink's larger data is cached only once opened.
  "./yohaku/reader.js?v=4d20c39901",
  "./yohaku/reader.css?v=3b1f622f3f",
  "./yohaku/ja.txt",
  "./yohaku/en.txt",
  "./js/novel-vault.js?v=6b32eb9282",
  "./data/doomer/anthology.json?v=365e868866",
  "./data/news/satire-2026-12-09.json?v=0b3695104b",
  "./data/news.json?v=0b3695104b",
  "./data/cedent/index.json?v=0b3695104b",
  "./data/cedent/no-1.json?v=0b3695104b",
  "./data/cedent/no-2.json?v=0b3695104b",
  "./data/cedent/no-3.json?v=0b3695104b",
  "./data/cedent/no-4.json?v=0b3695104b",
  "./data/cedent/no-5.json?v=0b3695104b",
  "./data/cedent/letters.json?v=0b3695104b",
  "./data/cedent/extras.json?v=0b3695104b",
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
    // Cache each file on its own: one missing or failed file must not keep every visitor on the
    // previous edition. Anything not cached now is fetched and cached when it is first used.
    const results = await Promise.allSettled(SHELL_URLS.map(async url => {
      const response = await fetch(url, {cache: "reload"});
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      await cache.put(url, response);
    }));
    const failed = results.filter(result => result.status === "rejected");
    if (failed.length) console.warn("[sw] not cached at install:", failed.map(result => result.reason?.message));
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
