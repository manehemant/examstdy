/*
 * Service worker: offline support for SATPrep.
 *
 * - The app shell (page, styles, scripts, manifest, icons) is precached on install.
 * - Question data (data/v<release>/*.json, see DATA_DIR) is cached the first
 *   time a section is opened, so any section opened once keeps working offline.
 *   The page finds those files through the content manifest (core/loader.js,
 *   packs/sat/manifest.json); `node build-bank.js` stamps the manifest's path
 *   and version into DATA_DIR and DATA_VERSION below.
 * - Both caches are versioned. Bump SHELL_VERSION whenever a shell file changes;
 *   `node build-bank.js` rewrites DATA_VERSION automatically. A changed sw.js is
 *   what makes browsers pick up a new deploy; the page then offers a reload.
 * - All paths are relative to this file, which sits at the site root (the page
 *   has <base href="/">: every exam path, /neet/, /jee-main/, ..., serves index.html,
 *   platform E1.8). Navigations to an exam path get the cached index.html, as
 *   the root does, so the page and its scripts always come from one version.
 * - A pack's pack.js other than SAT's (packs/<id>/pack.js) is cached the first
 *   time its exam's workspace opens, not precached for everyone. KaTeX (the
 *   maths for those packs) is precached; its fonts are cached when first used,
 *   and so is the Marathi screens' Devanagari font (vendor/noto-sans-devanagari/).
 * - Platform packs' questions (content-dist/, written by tools/build-content.js)
 *   are cached the first time a practice set needs them (CONTENT_CACHE). Their
 *   file names carry a hash of their bytes, so a cached file never goes stale:
 *   a new build has new names (old ones stay in the cache; the chunks are small).
 *   Question links (content-dist/q/<id>.json, core/qlink.js) keep one name per
 *   question, so they go to the network first, the cache only offline.
 * - Phase 4c: supabase-js (a pinned copy in vendor/, see backend.js) is cached
 *   the first time it loads, so a signed-in student can start the app offline.
 *   Cross-origin requests (the Supabase API, Desmos) always go to the network.
 */

const SHELL_VERSION = "179";
// Where the current question files live and their version: the content
// manifest's dir and version, stamped by build-bank.js (platform E1.3).
const DATA_DIR = "data/v4/";
const DATA_VERSION = "fb6a01019947";

// Must match SUPABASE_JS.url in backend.js. Versioned and immutable, so its cache
// outlives shell updates and is only replaced when the version changes.
const SUPABASE_JS_URL = new URL("vendor/supabase-js-2.117.2.js", self.location.href).href;

const CACHE_PREFIX = "satprep-";
const SHELL_CACHE = CACHE_PREFIX + "shell-" + SHELL_VERSION;
const DATA_CACHE = CACHE_PREFIX + "data-" + DATA_VERSION;
const CONTENT_CACHE = CACHE_PREFIX + "content";
const LIB_CACHE = CACHE_PREFIX + "lib-" + /-(\d+\.\d+\.\d+)\.js$/.exec(SUPABASE_JS_URL)[1];

const SHELL_FILES = [
  "./",
  "index.html",
  "styles.css",
  "config.js",
  "core/preview.js",
  "core/intent.js",
  "core/inapp.js",
  "core/precard.js",
  "core/qlink.js",
  "core/landing.js",
  "core/strings.js",
  "core/i18n.js",
  "supabase/functions/_shared/brand.js",
  "consent.js",
  "core/storage-keys.js",
  "backend.js",
  "sync.js",
  "account.js",
  "track.js",
  "supabase/functions/_shared/family-core.js",
  "supabase/functions/_shared/plans-core.js",
  // The consent notices' text (account.js, backend.js); bump its ?v= with the notice version.
  "supabase/functions/_shared/templates.js",
  "supabase/functions/_shared/plans.json",
  "core/plans.js",
  "parent.js",
  "confirm.html",
  "privacy.html",
  "terms.html",
  "spr.js",
  "coach.js",
  "core/scoring.js",
  "packs/sat/scoring.js",
  "irt.js",
  "figures.js",
  "core/qtypes.js",
  "core/math-render.js",
  "vendor/katex-0.19.1/katex.min.css",
  "vendor/katex-0.19.1/katex.min.js",
  "vendor/katex-0.19.1/contrib/mhchem.min.js",
  "core/tour.js",
  "packs/registry.js",
  "core/exam-router.js",
  "core/exam-search.js",
  "core/workspace.js",
  "core/variety.js",
  "core/runner.js",
  "core/mock.js",
  "core/pyq.js",
  "core/exam-packs.js",
  "core/loader.js",
  "core/report.js",
  "packs/sat/pack.js",
  "script.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
];

const scopeUrl = new URL("./", self.location.href);
const dataUrl = new URL("data/", scopeUrl).href;
const packsUrl = new URL("packs/", scopeUrl).href;
const katexFontsUrl = new URL("vendor/katex-0.19.1/fonts/", scopeUrl).href;
// The Marathi screens' font (styles.css): cached the first time a Marathi page needs it.
const devaFontsUrl = new URL("vendor/noto-sans-devanagari/", scopeUrl).href;
const contentUrl = new URL("content-dist/", scopeUrl).href;
const linkUrl = new URL("content-dist/q/", scopeUrl).href;
// The exam paths (core/exam-router.js: pack ids, their aliases, and the
// language prefixes reserved for later). On the server each exam path is a
// copy of index.html and each alias a meta-refresh page (render.yaml); here
// they all get the cached index.html, which canonicalises an alias itself.
// tests/exam-routing-test.js checks this list against packs/registry.js.
const EXAM_PATH = /^\/(?:(?:hi|mr)\/)?(?:msse-4|msse-7|jee-main|jee-adv|neet|upsc-pre|mpsc-pre|jee|upsc|mpsc)(?:\/|$)/;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    // cache: "reload" skips the HTTP cache so a new deploy never precaches stale files.
    await shell.addAll(SHELL_FILES.map(u => new Request(u, { cache: "reload" })));
    await refreshPreviouslyCachedData();
  })());
});

// Sections cached by an older version are re-downloaded now (best effort), so a
// data update doesn't silently take away offline access to them. A section file
// cached under an older data path is fetched from the current one.
const SECTION_FILE = /\/data\/(?:v\d+\/)?(reading|writing|math)\.json$/;
async function refreshPreviouslyCachedData() {
  const names = (await caches.keys()).filter(n => n.startsWith(CACHE_PREFIX + "data-") && n !== DATA_CACHE);
  const urls = new Set();
  for (const name of names) {
    const old = await caches.open(name);
    for (const req of await old.keys()) {
      const m = SECTION_FILE.exec(new URL(req.url).pathname);
      urls.add(m ? new URL(DATA_DIR + m[1] + ".json", scopeUrl).href : req.url);
    }
  }
  if (urls.size === 0) return;
  const fresh = await caches.open(DATA_CACHE);
  await Promise.all([...urls].map(async (url) => {
    try {
      const res = await fetch(url, { cache: "reload" });
      if (res.ok) await fresh.put(url, res);
    } catch (_) {}
  }));
}

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, DATA_CACHE, LIB_CACHE, CONTENT_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(CACHE_PREFIX) && !keep.has(n)).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// The page posts this when the user accepts the "new version" prompt.
self.addEventListener("message", (event) => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.url.split("?")[0] === SUPABASE_JS_URL) { event.respondWith(libCacheFirst(req)); return; }
  // Other cross-origin requests (the Supabase API, the Desmos calculator) go
  // straight to the network: never cached, so the calculator simply reports
  // itself unavailable offline, and the account layer knows it is offline.
  if (url.origin !== scopeUrl.origin || !req.url.startsWith(scopeUrl.href)) return;

  if (req.url.startsWith(dataUrl)) {
    event.respondWith(dataCacheFirst(req));
  } else if (req.url.startsWith(linkUrl)) {
    event.respondWith(linkNetworkFirst(req));
  } else if (req.url.startsWith(contentUrl)) {
    event.respondWith(contentCacheFirst(req));
  } else if (req.mode === "navigate") {
    event.respondWith(navigationResponse(req));
  } else {
    event.respondWith(shellCacheFirst(req));
  }
});

// Content-addressed chunks: the cached copy is always right for its name.
async function contentCacheFirst(req) {
  const cache = await caches.open(CONTENT_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req.url.split("?")[0], res.clone());
  return res;
}

// A question link's payload: always the deployed one when online (its name
// doesn't change with its content); the copy cached last time when offline.
async function linkNetworkFirst(req) {
  const cache = await caches.open(CONTENT_CACHE);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (res.ok) await cache.put(req.url.split("?")[0], res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

async function dataCacheFirst(req) {
  const cache = await caches.open(DATA_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req, { cache: "no-cache" });
  if (res.ok) await cache.put(req.url.split("?")[0], res.clone());
  return res;
}

// The app's pages (index, confirm, privacy) come from the cache, and so do
// exam paths (index.html); any other address in scope gets the network, and
// the app page when that fails.
async function navigationResponse(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  // (Only addresses that don't name a file: /neet/confirm.html goes to the network,
  // which in production answers with index.html anyway.)
  const where = new URL(req.url).pathname;
  if (EXAM_PATH.test(where) && !/\.[a-z0-9]+$/i.test(where)) {
    const app = await cache.match("index.html");
    if (app) return app;
  }
  try {
    return await fetch(req);
  } catch (err) {
    const app = await cache.match("index.html");
    if (app) return app;
    throw err;
  }
}

// supabase-js: from the cache once loaded (the integrity attribute on the
// script tag still checks every copy).
async function libCacheFirst(req) {
  const cache = await caches.open(LIB_CACHE);
  const hit = await cache.match(SUPABASE_JS_URL);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && (res.type === "basic" || res.type === "cors")) await cache.put(SUPABASE_JS_URL, res.clone());
  return res;
}

async function shellCacheFirst(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  // A pack opened for the first time stays available offline (same version as the shell).
  if (res.ok && req.url.startsWith(packsUrl) && /\/pack\.js(\?|$)/.test(req.url)) await cache.put(req.url.split("?")[0], res.clone());
  // KaTeX's fonts: cached as the maths first needs each one.
  else if (res.ok && req.url.startsWith(katexFontsUrl)) await cache.put(req.url.split("?")[0], res.clone());
  else if (res.ok && req.url.startsWith(devaFontsUrl)) await cache.put(req.url.split("?")[0], res.clone());
  return res;
}
