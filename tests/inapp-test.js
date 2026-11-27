#!/usr/bin/env node
/*
 * core/inapp.js (in-app browsers, release 2026-11-27) in Node: which user
 * agents are in-app browsers (Facebook, Instagram, Messenger, Line, WeChat,
 * Snapchat, LinkedIn, TikTok, an Android WebView), which are ordinary browsers
 * (Chrome, Safari, Firefox, Edge, Samsung Internet, Chrome Custom Tabs), the
 * OS, and the Android "Open in Chrome" intent:// link (path, ?q= and utm_
 * tags kept, hash dropped, the page itself as the fallback).
 * The page side (no Google button and no Google script in an in-app browser,
 * the helper) is in tests/signup-fast-test.js.
 *   node tests/inapp-test.js
 */
const L = require("./lib");
const { check } = L;
const I = require("../core/inapp.js");

const UA = {
  fbAndroid: "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.39 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.48.81;]",
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.35.109;FBBV/663283962;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBID/phone;FBLC/en_GB;FBOP/5;FBRV/0]",
  igAndroid: "Mozilla/5.0 (Linux; Android 13; Redmi Note 12 Build/TKQ1.221114.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36 Instagram 356.0.0.41.101 Android (33/13; 440dpi; 1080x2400; Xiaomi; Redmi Note 12; tapas; qcom; en_IN; 654321)",
  igIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 356.0.2.25.104 (iPhone14,5; iOS 17_6; en_IN; en; scale=3.00; 1170x2532; 654321)",
  messenger: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/480.0.0.40.109;FBBV/1;FBDV/iPhone13,2;FBMD/iPhone;FBSN/iOS;FBSV/17.5;FBSS/3;FBCR/;FBID/phone;FBLC/en_US;FBOP/5]",
  line: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.1.0",
  wechat: "Mozilla/5.0 (Linux; Android 12; V2111 Build/SP1A.210812.003; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/107.0.5304.141 Mobile Safari/537.36 XWEB/5023 MMWEBSDK/20230202 MicroMessenger/8.0.33.2320(0x28002151) WeChat/arm64",
  snapchat: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Snapchat/12.60.0.43 (like Safari/8617.2.4.10.8, panda)",
  linkedin: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.29.6",
  tiktok: "Mozilla/5.0 (Linux; Android 13; SM-S911B Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.193 Mobile Safari/537.36 trill_330003 BytedanceWebview/d8a21c6",
  webview: "Mozilla/5.0 (Linux; Android 11; RMX2185 Build/RP1A.200720.011; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.6045.163 Mobile Safari/537.36",
};
const PLAIN = {
  chromeAndroid: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  safariIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  chromeIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
  samsung: "Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
  firefoxAndroid: "Mozilla/5.0 (Android 14; Mobile; rv:132.0) Gecko/132.0 Firefox/132.0",
  chromeMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  edgeWin: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  safariMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  empty: "",
};
const WANT = { fbAndroid: ["facebook", "android"], fbIos: ["facebook", "ios"], igAndroid: ["instagram", "android"], igIos: ["instagram", "ios"],
  messenger: ["facebook", "ios"], line: ["line", "ios"], wechat: ["wechat", "android"], snapchat: ["snapchat", "ios"], linkedin: ["linkedin", "ios"],
  tiktok: ["tiktok", "android"], webview: ["webview", "android"] };

for (const [k, ua] of Object.entries(UA)) {
  const d = I.detect(ua);
  check(d.inApp && d.app === WANT[k][0] && d.os === WANT[k][1], `in-app: ${k} is ${WANT[k].join(" on ")}`, d);
}
for (const [k, ua] of Object.entries(PLAIN)) {
  const d = I.detect(ua);
  check(!d.inApp && d.app === null, `ordinary browser: ${k}`, d);
}
check(I.detect(PLAIN.chromeAndroid).os === "android" && I.detect(PLAIN.safariIos).os === "ios" && I.detect(PLAIN.chromeMac).os === "other", "the OS of ordinary browsers");
check(I.detect(undefined).inApp === false && I.detect(null).inApp === false, "no user agent: not in-app");

// The Android link to Chrome.
const href = "https://examstdy.com/upsc-pre/?q=hs8k43xuyy&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties#x";
const c = I.chromeUrl(href);
check(c === "intent://examstdy.com/upsc-pre/?q=hs8k43xuyy&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" +
  encodeURIComponent("https://examstdy.com/upsc-pre/?q=hs8k43xuyy&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties") + ";end",
  "Open in Chrome: intent:// to the same path and query in com.android.chrome, the page as fallback, no hash", c);
check(/^intent:\/\/127\.0\.0\.1:5641\/mpsc-pre\/\?q=fnetfx8kfr#Intent;scheme=http;/.test(I.chromeUrl("http://127.0.0.1:5641/mpsc-pre/?q=fnetfx8kfr")), "a port and http are kept");
check([I.chromeUrl("javascript:alert(1)"), I.chromeUrl("file:///etc/passwd"), I.chromeUrl("not a url"), I.chromeUrl("")].every(x => x === null), "no link for a non-web address");
check(typeof I.here === "function" && I.here().inApp === false, "here(): Node has no in-app user agent");

process.exit(L.summary() ? 1 : 0);
