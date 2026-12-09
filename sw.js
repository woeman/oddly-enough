const CACHE_PREFIX = "oddly-enough-";
const CACHE_NAME = `${CACHE_PREFIX}v13`;
const APP_URL = new URL(self.registration.scope);
const INDEX_URL = new URL("index.html", APP_URL).href;
const ART_PATHS = ["assets/comics/", "art/"].map(path => new URL(path, APP_URL).pathname);
const SHELL_URLS = [
  "./",
  "./index.html",
  "./style.css?v=13",
  "./app.js?v=13",
  "./modes.js?v=13",
  "./js/disclaimer.js?v=13",
  "./proprietors-note.html",
  "./icon.svg?v=13",
  "./manifest.webmanifest?v=13",
  // Small reading data for PROTOTYPES and NEWS. Uplink's larger data is cached only once opened.
  "./data/editions/2026-12-09/edition.json",
  "./data/editions/2026-12-09/original.html",
  "./data/prototypes/index.json",
  "./data/prototypes/thicker-papers-vol-1.json",
  "./data/news/satire-2026-12-09.json",
  "./data/news.json",
  "./data/cedent/index.json",
  "./data/cedent/no-1.json",
  "./data/cedent/no-2.json",
  "./data/cedent/no-3.json",
].map(path => new URL(path, APP_URL).href);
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

  // Artwork is immutable within an edition and is cached only when viewed.
  // Other apps on the same GitHub Pages origin remain outside this handler.
  event.respondWith(ART_PATHS.some(path => url.pathname.startsWith(path))
    ? comicFirst(request)
    : networkFirst(request));
});
