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
    {"id":"sat","name":"PSAT and SAT practice","description":"Reading and Writing, and Math practice for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests.","status":"live","practice":"ready","script":"packs/sat/pack.js?v=5f14b3ca"},
    {"id":"jee-main","name":"JEE Main","description":"Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1 (B.E./B.Tech.).","status":"soon","practice":"ready","script":"packs/jee-main/pack.js?v=ef43ae17"},
    {"id":"jee-adv","name":"JEE Advanced","description":"Physics, Chemistry and Mathematics practice for JEE (Advanced) Papers 1 and 2.","status":"soon","practice":"ready","script":"packs/jee-adv/pack.js?v=0b460b9e"},
    {"id":"neet","name":"NEET-UG","description":"Physics, Chemistry and Biology practice for NEET (UG).","status":"soon","practice":"ready","script":"packs/neet/pack.js?v=177a9296"},
    {"id":"upsc-pre","name":"UPSC Civil Services (Preliminary) Examination","description":"General Studies and CSAT practice for the UPSC Civil Services Preliminary Examination.","status":"soon","practice":"ready","script":"packs/upsc-pre/pack.js?v=4b7c51af"},
    {"id":"mpsc-pre","name":"MPSC Gazetted Civil Services Combined Preliminary Examination","description":"General Studies and CSAT practice for the MPSC Gazetted Civil Services Combined Preliminary Examination (the common prelims before the State Services Main and the other Mains).","status":"soon","practice":"ready","script":"packs/mpsc-pre/pack.js?v=601d59fc"},
    {"id":"gre","name":"GRE® General Test","description":"Verbal Reasoning and Quantitative Reasoning practice for the GRE® General Test.","status":"soon","practice":"ready","script":"packs/gre/pack.js?v=8397c54e"}
  ];
})(typeof self !== "undefined" ? self : globalThis);
