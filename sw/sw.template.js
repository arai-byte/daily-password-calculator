/*
 * Service Worker for 日替わりパスワード計算機 (daily-password-calculator)
 *
 * This file is generated at build time from sw/sw.template.js.
 *
 * Policy
 * - Caches only this app's own files, in caches named "daily-password-calculator-<version>".
 * - Never touches caches of other apps on the same origin (e.g. other GitHub Pages sites).
 * - A new version is downloaded completely before it replaces the old one.
 *   If the download fails, the current version keeps working unchanged.
 * - Pages are served from the cache of a single version, so HTML and JS never mix versions.
 */
const APP_VERSION = __APP_VERSION__;
const CACHE_PREFIX = 'daily-password-calculator-';
const CACHE_NAME = CACHE_PREFIX + APP_VERSION;
const PRECACHE_FILES = __PRECACHE_FILES__;

const SCOPE_URL = new URL(self.registration.scope);
const INDEX_URL = new URL('index.html', SCOPE_URL).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        // All-or-nothing: bypass the HTTP cache so the files really belong to this version
        await cache.addAll(
          PRECACHE_FILES.map((file) => new Request(new URL(file, SCOPE_URL).href, { cache: 'reload' })),
        );
      } catch (err) {
        // Incomplete download: discard it. Installation fails and the old version stays active.
        await caches.delete(CACHE_NAME);
        throw err;
      }
      // The new version is complete, so it can take over. Pages that are already open keep
      // running the code they loaded; the new version is used from the next launch / reload.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: APP_VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only handle this app's own files
  if (url.origin !== SCOPE_URL.origin || !url.pathname.startsWith(SCOPE_URL.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(INDEX_URL);
        if (cached) return cached;
        return fetch(request);
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      return fetch(request);
    })(),
  );
});
