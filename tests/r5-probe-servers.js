// Prints the status of the local test servers (5500 repo, 5510 fake-Supabase copy).
const http = require("http");
const get = (u) => new Promise((res) => {
  http.get(u, (r) => { let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => res([r.statusCode, b])); }).on("error", (e) => res([e.code, ""]));
});
(async () => {
  for (const port of (process.argv[2] || "5500,5510").split(",")) {
    const [s] = await get(`http://127.0.0.1:${port}/index.html`);
    const [cs, cb] = await get(`http://127.0.0.1:${port}/config.js`);
    const [bs, bb] = await get(`http://127.0.0.1:${port}/backend.js`);
    console.log(port, "index", s, "config", cs, JSON.stringify(cb.replace(/\s+/g, " ").slice(0, 160)), "backend sends purpose:", bs, /purpose: o\.purpose/.test(bb));
  }
})();
