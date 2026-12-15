/*
 * The exam picker's list of every exam pack (platform E1.8), written by
 * `node tools/build-packs.js` from packs/<id>/pack.json: never edit by hand.
 * practice "ready": the pack has reviewed, runnable content (pack.js embeds
 * its content manifest); "soon": its workspace shows the pattern and syllabus.
 * paused: true (pack.json "paused"): offered nowhere; its address shows the
 * paused message. core/exam-router.js reads it; a pack's own pack.js is
 * loaded only when its workspace opens.
 */
(function (root) {
  "use strict";
  root.EXAM_CATALOG = [
    {"id":"msse-4","name":"Primary Scholarship Examination (Class 4)","description":"Marathi, English, Mathematics and Intelligence Test practice for the Maharashtra Primary Scholarship Examination (Class 4), in Marathi and English medium.","lang":"mr","parents":true,"status":"beta","practice":"ready","coverage":{"chapters":42,"of":42},"featured":true,"title":{"mr":"प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४)","en":"Primary Scholarship Examination (Class 4)"},"category":"scholarship","grade":{"mr":"इयत्ता ४","en":"Class 4"},"tryFive":{"n":5,"year":2026},"minorsExpected":true,"script":"packs/msse-4/pack.js?v=f21d4568"},
    {"id":"msse-7","name":"Upper Primary Scholarship Examination (Class 7)","description":"Marathi, English, Mathematics and Intelligence Test practice for the Maharashtra Upper Primary Scholarship Examination (Class 7), in Marathi and English medium.","lang":"mr","parents":true,"status":"beta","practice":"ready","coverage":{"chapters":42,"of":42},"featured":true,"title":{"mr":"उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७)","en":"Upper Primary Scholarship Examination (Class 7)"},"category":"scholarship","grade":{"mr":"इयत्ता ७","en":"Class 7"},"tryFive":{"n":5,"year":2026},"minorsExpected":true,"script":"packs/msse-7/pack.js?v=906b0d75"},
    {"id":"sat","name":"PSAT and SAT practice","description":"Reading and Writing, and Math practice for the PSAT/NMSQT®, PSAT™ 10 and SAT® tests.","tagline":"Sharper every set, stronger on test day.","status":"live","practice":"ready","minorsExpected":true,"paused":true,"script":"packs/sat/pack.js?v=740ba5a4"},
    {"id":"jee-main","name":"JEE Main","description":"Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1 (B.E./B.Tech.).","tagline":"Crack JEE Main with practice that pushes your limits.","status":"beta","practice":"ready","coverage":{"chapters":7,"of":65},"minorsExpected":true,"paused":true,"script":"packs/jee-main/pack.js?v=38cce350"},
    {"id":"jee-adv","name":"JEE Advanced","description":"Physics, Chemistry and Mathematics practice for JEE (Advanced) Papers 1 and 2.","tagline":"Train for India's toughest engineering paper.","status":"beta","practice":"ready","coverage":{"chapters":6,"of":74},"minorsExpected":true,"paused":true,"script":"packs/jee-adv/pack.js?v=7ae2c7a1"},
    {"id":"neet","name":"NEET-UG","description":"Physics, Chemistry and Biology practice for NEET (UG).","tagline":"Your white coat starts with today's set.","status":"beta","practice":"ready","coverage":{"chapters":7,"of":75},"minorsExpected":true,"paused":true,"script":"packs/neet/pack.js?v=7a27233d"},
    {"id":"upsc-pre","name":"UPSC Civil Services (Preliminary) Examination","description":"General Studies and CSAT practice for the UPSC Civil Services Preliminary Examination.","tagline":"Think like an officer. Practise like a topper.","status":"beta","practice":"ready","coverage":{"chapters":12,"of":17},"minorsExpected":false,"paused":true,"script":"packs/upsc-pre/pack.js?v=4cbabd51"},
    {"id":"mpsc-pre","name":"MPSC Gazetted Civil Services Combined Preliminary Examination","description":"General Studies and CSAT practice for the MPSC Gazetted Civil Services Combined Preliminary Examination (the common prelims before the State Services Main and the other Mains).","tagline":"Your road to Maharashtra's top services starts here.","status":"beta","practice":"ready","coverage":{"chapters":22,"of":22},"minorsExpected":false,"paused":true,"script":"packs/mpsc-pre/pack.js?v=54f1caa6"},
    {"id":"gre","name":"GRE® General Test","description":"Verbal Reasoning and Quantitative Reasoning practice for the GRE® General Test.","status":"soon","practice":"soon","minorsExpected":false,"contentHold":true,"paused":true,"script":"packs/gre/pack.js?v=09ce3865"}
  ];
})(typeof self !== "undefined" ? self : globalThis);
