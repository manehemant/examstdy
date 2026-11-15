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
    {"id":"jee-main","name":"JEE Main","description":"Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1 (B.E./B.Tech.).","status":"soon","practice":"soon","script":"packs/jee-main/pack.js?v=cf20b2ca"},
    {"id":"jee-adv","name":"JEE Advanced","description":"Physics, Chemistry and Mathematics practice for JEE (Advanced) Papers 1 and 2.","status":"soon","practice":"soon","script":"packs/jee-adv/pack.js?v=fb0cca9f"},
    {"id":"neet","name":"NEET-UG","description":"Physics, Chemistry and Biology practice for NEET (UG).","status":"soon","practice":"soon","script":"packs/neet/pack.js?v=f45bb8ca"},
    {"id":"upsc-pre","name":"UPSC Civil Services (Preliminary) Examination","description":"General Studies and CSAT practice for the UPSC Civil Services Preliminary Examination.","status":"soon","practice":"soon","script":"packs/upsc-pre/pack.js?v=13f7a1c2"},
    {"id":"mpsc-pre","name":"MPSC Gazetted Civil Services Combined Preliminary Examination","description":"General Studies and CSAT practice for the MPSC Gazetted Civil Services Combined Preliminary Examination (the common prelims before the State Services Main and the other Mains).","status":"soon","practice":"soon","script":"packs/mpsc-pre/pack.js?v=7cb81e76"},
    {"id":"gre","name":"GRE® General Test","description":"Verbal Reasoning and Quantitative Reasoning practice for the GRE® General Test.","status":"soon","practice":"soon","script":"packs/gre/pack.js?v=cd7dbd41"}
  ];
})(typeof self !== "undefined" ? self : globalThis);
