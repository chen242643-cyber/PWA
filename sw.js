"use strict";

/*
 * DreamLite Service Worker
 * V4.0.0
 *
 * Fix:
 * 1. 删除旧缓存
 * 2. HTML 使用网络优先
 * 3. JS 使用网络优先
 * 4. Engine 脚本不使用旧缓存
 * 5. 自动激活新版 Worker
 */

const CACHE_NAME = "dreamlite-pwa-v4";

const CORE_FILES = [
  "./",
  "./manifest.webmanifest"
];

/*
 * 安装
 */
self.addEventListener("install", event => {

  event.waitUntil(
    (async () => {

      const cache = await caches.open(CACHE_NAME);

      await cache.addAll(CORE_FILES);

      await self.skipWaiting();

    })()
  );

});

/*
 * 激活
 */
self.addEventListener("activate", event => {

  event.waitUntil(
    (async () => {

      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );

      await self.clients.claim();

    })()
  );

});

/*
 * 请求处理
 */
self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  /*
   * JS、HTML、Engine 文件：
   * 强制网络优先，避免旧版本继续运行。
   */
  const isScript =
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".mjs");

  const isHTML =
    request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/");

  if (isScript || isHTML) {

    event.respondWith(
      (async () => {

        try {

          const response = await fetch(
            new Request(request, {
              cache: "no-store"
            })
          );

          return response;

        } catch (error) {

          const cached = await caches.match(request);

          if (cached) {
            return cached;
          }

          return new Response(
            "DreamLite 网络资源暂时无法加载",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain;charset=utf-8"
              }
            }
          );

        }

      })()
    );

    return;
  }

  /*
   * 图片、字体等静态资源：
   * 缓存优先。
   */
  event.respondWith(
    (async () => {

      const cached = await caches.match(request);

      if (cached) {
        return cached;
      }

      const response = await fetch(request);

      if (response.ok) {

        const cache = await caches.open(CACHE_NAME);

        cache.put(request, response.clone());

      }

      return response;

    })()
  );

});
