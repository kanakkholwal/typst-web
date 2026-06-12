/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/// <reference types="@sveltejs/kit" />

import { build, files, version } from '$service-worker';

const self = globalThis as ServiceWorkerGlobalScope;
const APP_CACHE = `app-${version}`;
const WASM_CACHE = 'typst-wasm-v1';
const APP_ASSETS = [...build, ...files];
const TYPST_ASSETS = new Set([
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst.ts@0.5.0/dist/esm/contrib/all-in-one-lite.bundle.js',
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-web-compiler@0.5.0/pkg/typst_ts_web_compiler_bg.wasm',
  'https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-renderer@0.5.0/pkg/typst_ts_renderer_bg.wasm'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await cache.addAll(APP_ASSETS);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== APP_CACHE && cacheName !== WASM_CACHE)
          .map((cacheName) => caches.delete(cacheName))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  if (TYPST_ASSETS.has(request.url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(WASM_CACHE);
        const cached = await cache.match(request);
        if (cached) {
          return cached;
        }

        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  if (APP_ASSETS.includes(new URL(request.url).pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        const cached = await cache.match(request);
        return cached ?? fetch(request);
      })()
    );
  }
});
