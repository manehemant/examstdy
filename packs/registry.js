/*
 * The exam picker's list of every exam pack (platform E1.8), written by
 * `node tools/build-packs.js` from packs/<id>/pack.json: never edit by hand.
 * practice "ready": the pack has reviewed, runnable content (pack.js embeds
 * its content manifest); "soon": its workspace shows the pattern and syllabus.
 * core/exam-router.js reads it; a pack's own pack.js is loaded only when its
 * workspace opens.
 */
(function (root) {
  "use strict";
  root.EXAM_CATALOG = [
    {"id":"sat","name":"SAT Suite","description":"Reading and Writing, and Math practice for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests.","status":"live","practice":"ready","script":"packs/sat/pack.js?v=660d8e0c"},
    {"id":"jee-main","name":"JEE Main","description":"Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1 (B.E./B.Tech.).","status":"hidden","practice":"ready","script":"packs/jee-main/pack.js?v=6e6d74eb"},
    {"id":"jee-adv","name":"JEE Advanced","description":"Physics, Chemistry and Mathematics practice for JEE (Advanced) Papers 1 and 2.","status":"hidden","practice":"ready","script":"packs/jee-adv/pack.js?v=3362de4a"},
    {"id":"neet","name":"NEET-UG","description":"Physics, Chemistry and Biology practice for NEET (UG).","status":"hidden","practice":"ready","script":"packs/neet/pack.js?v=f0c8802a"},
    {"id":"upsc-pre","name":"UPSC Civil Services (Preliminary) Examination","description":"General Studies and CSAT practice for the UPSC Civil Services Preliminary Examination.","status":"hidden","practice":"ready","script":"packs/upsc-pre/pack.js?v=d8e21f97"},
    {"id":"mpsc-pre","name":"MPSC State Services Preliminary Examination","description":"General Studies and CSAT practice for the MPSC State Services Preliminary Examination.","status":"hidden","practice":"ready","script":"packs/mpsc-pre/pack.js?v=e550baa0"},
    {"id":"gre","name":"GRE® General Test","description":"Verbal Reasoning and Quantitative Reasoning practice for the GRE® General Test.","status":"hidden","practice":"ready","script":"packs/gre/pack.js?v=32c21337"}
  ];
})(typeof self !== "undefined" ? self : globalThis);
