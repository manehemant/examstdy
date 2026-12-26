// Prints the shape of a data file: top-level keys and the first item (truncated).
const fs = require("fs");
const f = process.argv[2];
const j = JSON.parse(fs.readFileSync(f, "utf8"));
if (Array.isArray(j)) { console.log("array", j.length); console.log(JSON.stringify(j[0]).slice(0, 800)); }
else if (j.questions) { console.log("questions", j.questions.length, JSON.stringify(j.questions[0]).slice(0, 800)); console.log("codes", JSON.stringify(j.codes).slice(0, 400)); }
else { console.log("keys", Object.keys(j).slice(0, 10), Object.keys(j).length); for (const k of Object.keys(j).slice(0, 3)) console.log(k, JSON.stringify(j[k]).slice(0, 600)); }
