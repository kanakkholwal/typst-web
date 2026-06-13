/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/// <reference types="@sveltejs/kit" />

import { build, files, version } from '$service-worker';

const self = globalThis as unknown as ServiceWorkerGlobalScope;
const APP_CACHE = `app-${version}`;
const WASM_CACHE = 'typst-wasm-v2';

// Precache the app shell — but NOT the Typst .wasm binaries. The compiler is an
// explicit, user-confirmed download, so it must not be fetched silently on the
// first visit. It is cached at runtime (below) only once the user installs it.
const PRECACHE = [...build, ...files].filter((asset) => !asset.endsWith('.wasm'));

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await cache.addAll(PRECACHE);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => name !== APP_CACHE && name !== WASM_CACHE).map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Typst wasm: cache-first. Downloaded once when the user installs the
  // compiler, then served from cache forever (offline-capable).
  if (url.origin === self.location.origin && url.pathname.endsWith('.wasm')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(WASM_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      })()
    );
    return;
  }

  // App shell: cache-first, fall back to network.
  if (url.origin === self.location.origin && PRECACHE.includes(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        const cached = await cache.match(request);
        return cached ?? fetch(request);
      })()
    );
  }
});
