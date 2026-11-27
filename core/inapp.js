/*
 * In-app browsers (owner-approved release, 2026-11-27): almost every ad visit
 * opens in the Facebook or Instagram app's own browser, and Google refuses its
 * sign-in there (Error 403: disallowed_useragent). So in those browsers the
 * sign-in and sign-up panels (account.js) show no Google button at all (ours
 * and Google's own, whose script isn't loaded) and offer instead a small
 * "Use Google? Open in Chrome" helper; email sign-up stays the primary path.
 *
 *   INAPP.detect(ua)       { inApp, app, os } for a user-agent string:
 *                          app "facebook" (FBAN, FBAV, FB_IAB, FBIOS, FB4A: the
 *                          Facebook app, Messenger and Facebook's in-app browser
 *                          in Instagram's own UA too), "instagram", "line",
 *                          "wechat", "snapchat", "linkedin", "tiktok", or
 *                          "webview" (an Android WebView: "; wv)"); null when it
 *                          is an ordinary browser. os "android", "ios" or "other".
 *   INAPP.here()           detect(navigator.userAgent), once per page
 *   INAPP.chromeUrl(href)  Android: an intent:// link that opens href in Chrome
 *                          (package com.android.chrome), its path and query
 *                          (?q=, the utm_ tags) kept, the hash dropped, and
 *                          href itself as the fallback if Chrome isn't there.
 *                          null for a non-http(s) address.
 *
 * Nothing is stored or sent: the user agent is read on this page only.
 */
(function (root) {
  "use strict";

  // Order matters: Instagram's UA also carries FBAN/FBAV on some versions; it is named for Instagram.
  const APPS = [
    ["instagram", /\bInstagram\b/],
    ["facebook", /\bFBAN\/|\bFBAV\/|\bFB_IAB\/|\bFBIOS\b|\bFB4A\b|\[FB/],
    ["line", /\bLine\//],
    ["wechat", /\bMicroMessenger\//],
    ["snapchat", /\bSnapchat\//],
    ["linkedin", /\bLinkedInApp\b/],
    ["tiktok", /\bmusical_ly\b|\bBytedanceWebview\b|\bTikTok\b/],
  ];
  const ANDROID_WV = /;\s*wv\)/;

  function detect(ua) {
    const s = String(ua || "");
    const os = /Android/i.test(s) ? "android" : /iPhone|iPad|iPod/i.test(s) ? "ios" : "other";
    let app = null;
    for (const [name, re] of APPS) if (re.test(s)) { app = name; break; }
    if (!app && os === "android" && ANDROID_WV.test(s)) app = "webview";
    return { inApp: !!app, app, os };
  }

  let mine = null;
  function here() {
    if (!mine) { let ua = ""; try { ua = (root.navigator && root.navigator.userAgent) || ""; } catch (_) {} mine = detect(ua); }
    return mine;
  }

  function chromeUrl(href) {
    let u;
    try { u = new URL(String(href || "")); } catch (_) { return null; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const fallback = u.origin + u.pathname + u.search;
    return "intent://" + u.host + u.pathname + u.search + "#Intent;scheme=" + u.protocol.slice(0, -1) +
      ";package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(fallback) + ";end";
  }

  root.INAPP = { detect, here, chromeUrl };
  if (typeof module !== "undefined" && module.exports) module.exports = root.INAPP;
})(typeof self !== "undefined" ? self : globalThis);
