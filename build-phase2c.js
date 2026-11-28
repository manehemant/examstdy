/*
 * Phase 2C question generators, used by build-bank.js (never by the browser).
 *
 *   Reading and Writing (reading.json):
 *     cross-text      Cross-text connections (Craft and Structure)
 *     evidence-text   Command of evidence, textual (Information and Ideas)
 *     evidence-data   Command of evidence, quantitative (Information and Ideas)
 *   Math (math.json), each question with a figure or data display (fig, see figures.js):
 *     geo-figures     Geometry figures (Geometry and Trigonometry)
 *     line-graphs     Graphs of lines (Algebra)
 *     parabola-graphs Graphs of parabolas (Advanced Math)
 *     scatterplots    Scatterplots with a line of best fit (Problem-Solving and Data Analysis)
 *     data-displays   Bar graphs and histograms (Problem-Solving and Data Analysis)
 *     two-way-tables  Two-way tables and probability (Problem-Solving and Data Analysis)
 *
 * Every person, place, organism, work and data set is fictional, so no question
 * can be factually wrong. Every answer is computed from the generated data;
 * quantitative-evidence choices carry a structured statement (_claims) that the
 * build checks against the data: exactly one choice must be both accurate and
 * relevant to the claim, and it must be the keyed one.
 *
 * build-bank.js passes its seeded helpers (h), so the questions are as
 * deterministic as the rest of the bank.
 */
"use strict";

module.exports = function phase2c(h) {
  const { ri, choose, shuf, nonzero, makeQ, makeSpr, why, frac, gcdInt, dec, legacyOnly } = h;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1).replace(/\.$/, "");
  const pickN = (arr, n) => shuf(arr).slice(0, n);
  const weighted = (pairs) => { let r = ri(1, pairs.reduce((s, p) => s + p[1], 0)); for (const [v, w] of pairs) if ((r -= w) <= 0) return v; return pairs[0][0]; };
  const tag = (q, difficulty, hint) => { if (q) { q._difficulty = difficulty; if (hint) q._hint = hint; } return q; };
  const minus = (n) => (n < 0 ? "−" + Math.abs(n) : String(n));
  // A fraction (or whole number) as text, with a real minus sign: "−2/3".
  const ft = (n, d) => frac(n, d).replace(/^-/, "−");
  const an = (n) => ([8, 11, 18].includes(n) || String(n).startsWith("8") ? "an " : "a ") + n;

  // ── Fictional people ──────────────────────────────────────
  const FIRST = ["Mara", "Tobias", "Ines", "Rafael", "Odile", "Kwame", "Liesel", "Arjun", "Noemi", "Corin", "Yara", "Teodor", "Saskia", "Emeka",
    "Fenna", "Matteo", "Aiyana", "Bram", "Selin", "Joaquin", "Hedda", "Ravi", "Ilka", "Desmond", "Priya", "Anouk", "Kenji", "Lucia", "Oren", "Talia"];
  const LAST = ["Ilves", "Okonjo", "Varga", "Lindqvist", "Marchetti", "Adeyemi", "Halvorsen", "Quintero", "Brandt", "Nakashima", "Oyelaran", "Castellan",
    "Rourke", "Szabo", "Delacroix", "Mbeki", "Fairweather", "Takeda", "Van Aalst", "Petrakis", "Haddad", "Kowalczyk", "Soriano", "Achterberg",
    "Ferreira", "Novak", "Ashworth", "Kamau", "Lindgren", "Belloc", "Otieno", "Rasmussen", "Tamura", "Whitcombe", "Zeller", "Mendoza"];
  function person() { return { first: choose(FIRST), last: choose(LAST) }; }
  function twoPeople() { const a = person(); let b; do { b = person(); } while (b.last === a.last || b.first === a.first); return [a, b]; }
  const full = (p) => p.first + " " + p.last;

  // ══════════════════════════════════════════════════════════
  // READING: cross-text connections
  // ══════════════════════════════════════════════════════════
  // Text 1: researcher A explains a phenomenon by cause c1. Text 2: researcher B
  // either rejects it (the phenomenon also happened where c1 was absent, and B
  // points to c2), accepts it only in part (c1 mattered only under a
  // condition), or supports it (where c1 was absent, the phenomenon didn't
  // happen). Each relation has its own evidence sentence, so the choices for
  // the other two relations, and one naming a cause nobody proposed, are wrong.
  // Frame fields: also = the phenomenon happening anyway; noPhen = it not
  // happening; where = "in places where"; fact = what both accept.
  const XT_FRAMES = [
    { field: "ecologist", place: "the Halvern Valley", topic: "the warblers' decline", short: "the decline",
      phen: "the number of copper-crested warblers nesting in the Halvern Valley has fallen by nearly half since 2004",
      also: "warbler numbers fell just as sharply", noPhen: "warbler numbers held steady", where: "in parts of the valley where",
      fact: "fewer copper-crested warblers nest in the Halvern Valley than in 2004",
      causes: [
        { np: "the loss of the old oak trees the warblers nest in", present: "logging removed many of the valley's old oaks", absent: "the old oaks were left standing" },
        { np: "a drop in the caterpillars the warblers feed their chicks", present: "caterpillar counts dropped", absent: "caterpillars stayed plentiful" },
        { np: "competition from a larger songbird that moved into the valley", present: "the larger songbird arrived", absent: "the larger songbird never settled" },
        { np: "a run of cold, wet springs", present: "springs turned colder and wetter", absent: "springs stayed mild and dry" },
      ],
      conds: ["on the valley's steep northern slopes", "at elevations above 800 meters", "near the valley's largest town"] },
    { field: "limnologist", place: "Lake Orrin", topic: "the algae blooms in Lake Orrin", short: "the blooms",
      phen: "the fictional Lake Orrin has turned green with algae nearly every summer since 2015",
      also: "algae bloomed just as heavily", noPhen: "the water stayed clear", where: "in bays of the lake where",
      fact: "algae blooms have become common in Lake Orrin since 2015",
      causes: [
        { np: "fertilizer washing in from nearby farms", present: "farms along the shore began using more fertilizer", absent: "little fertilizer reached the water" },
        { np: "warmer summer water temperatures", present: "summer water temperatures rose", absent: "the water stayed cool all summer" },
        { np: "the disappearance of the snails that graze on algae", present: "the algae-eating snails disappeared", absent: "the algae-eating snails were still common" },
        { np: "slower water flow after a dam was built upstream", present: "the dam slowed the lake's inflow", absent: "the water still flowed freely" },
      ],
      conds: ["in the lake's shallow eastern bays", "during the hottest weeks of summer", "near the mouth of the main stream"] },
    { field: "economist", place: "Port Elsby", topic: "the loss of small shops in Port Elsby", short: "the drop",
      phen: "the number of small shops in the fictional town of Port Elsby has dropped by a third over the past ten years",
      also: "shops closed at the same rate", noPhen: "shop numbers held steady", where: "in neighborhoods where",
      fact: "Port Elsby has fewer small shops than it did ten years ago",
      causes: [
        { np: "rising rents in the town center", present: "rents in the town center began to climb", absent: "rents stayed flat" },
        { np: "a large new shopping center outside town", present: "the shopping center opened", absent: "shoppers had no easy drive to the new shopping center" },
        { np: "the end of the ferry service that brought visitors", present: "the ferry service was cut", absent: "visitors still arrived in large numbers" },
        { np: "the growth of online ordering", present: "online ordering became common in the town", absent: "few residents ordered goods online" },
      ],
      conds: ["on the town's waterfront streets", "among shops that sell clothing", "in the oldest part of town"] },
    { field: "linguist", place: "Tarne", topic: "the fading of the Tarne dialect", short: "the shift",
      phen: "young people on the fictional island of Tarne use far fewer words from the island's traditional dialect than their grandparents do",
      also: "young people had dropped the old words just as much", noPhen: "young people still used the old words", where: "in villages where",
      fact: "young people on Tarne use fewer dialect words than older islanders",
      causes: [
        { np: "schooling given only in the national language", present: "the island's schools began teaching only in the national language", absent: "lessons were still given partly in the dialect" },
        { np: "radio and television programs in the national language", present: "national radio and television reached the island", absent: "broadcasts could not be received" },
        { np: "the decline of fishing, the work in which many dialect words are used", present: "most fishing boats were sold", absent: "fishing remained the main work" },
        { np: "families moving to the mainland for jobs", present: "families started leaving for the mainland", absent: "few families moved away" },
      ],
      conds: ["in the island's two largest villages", "among families who no longer fish", "on the island's eastern shore"] },
    { field: "archaeologist", place: "the Corran Ridge region", topic: "the abandonment of the settlement at Corran Ridge", short: "the abandonment",
      phen: "the fictional settlement at Corran Ridge was abandoned about 900 years ago",
      also: "settlements were abandoned at the same time", noPhen: "settlements remained occupied", where: "at nearby sites where",
      fact: "the settlement at Corran Ridge was abandoned about 900 years ago",
      causes: [
        { np: "a long drought", present: "a long drought set in", absent: "rainfall stayed steady" },
        { np: "the wearing out of the nearby farmland", present: "the nearby fields stopped producing good harvests", absent: "the fields still produced good harvests" },
        { np: "the silting up of the harbor that brought trade", present: "the harbor silted up", absent: "harbors stayed open to trade" },
        { np: "conflict with a neighboring group", present: "conflict with a neighboring group broke out", absent: "there are no signs of conflict" },
      ],
      conds: ["in the lowland part of the region", "at sites far from the coast", "at the smallest settlements"] },
    { field: "materials engineer", place: "Rennick County", topic: "the cracking of Velcrete bridges", short: "the cracking",
      phen: "bridges in the fictional Rennick County built with a concrete mix called Velcrete have cracked far sooner than expected",
      also: "the concrete cracked just as quickly", noPhen: "the concrete stayed largely free of cracks", where: "on bridges where",
      fact: "Velcrete bridges in Rennick County have cracked sooner than expected",
      causes: [
        { np: "the road salt spread on the bridges in winter", present: "the county began salting the bridges", absent: "no road salt was used" },
        { np: "repeated freezing and thawing", present: "winters with many freeze-thaw cycles began", absent: "the concrete rarely froze" },
        { np: "heavy truck traffic", present: "a new quarry sent heavy trucks over the bridges", absent: "heavy trucks were banned" },
        { np: "a flaw in how the concrete was cured", present: "a faster curing method was adopted", absent: "the concrete was cured the slower, traditional way" },
      ],
      conds: ["on bridges over salt marshes", "on the county's longest spans", "in the county's colder northern half"] },
    { field: "astronomer", place: "the Kessel-9 system", topic: "the dimming of the star Kessel-9", short: "the dimming",
      phen: "the fictional star Kessel-9 has dimmed irregularly over the past decade",
      also: "the star dimmed just as often", noPhen: "the star's brightness stayed steady", where: "during periods when",
      fact: "Kessel-9 has dimmed irregularly over the past decade",
      causes: [
        { np: "a cloud of dust orbiting the star", present: "the dust cloud was first detected", absent: "the dust cloud was on the far side of the star" },
        { np: "large dark spots on the star's surface", present: "large dark spots appeared", absent: "no dark spots were visible" },
        { np: "a large companion planet passing in front of the star", present: "the companion planet began to pass in front of the star", absent: "the companion planet was not in front of the star" },
        { np: "changes deep inside the star itself", present: "the star's pulsations changed", absent: "the star's pulsations were regular" },
      ],
      conds: ["when the star is viewed in red light", "during the first half of each year", "when the dimming is strongest"] },
    { field: "agronomist", place: "the Asker Plains", topic: "the falling yields of redstem barley", short: "the drop in yields",
      phen: "harvests of a fictional grain called redstem barley have shrunk on farms across the Asker Plains",
      also: "harvests shrank just as much", noPhen: "harvests held steady", where: "on farms where",
      fact: "redstem barley harvests on the Asker Plains have shrunk",
      causes: [
        { np: "soil that has run low on nitrogen", present: "farmers stopped rotating their crops", absent: "the soil's nitrogen stayed high" },
        { np: "a fungal disease that attacks the roots", present: "the root fungus spread", absent: "the root fungus was never found" },
        { np: "hotter summers", present: "summers grew hotter", absent: "summers stayed cool" },
        { np: "a switch to cheaper seed", present: "farmers switched to cheaper seed", absent: "farmers kept the original seed" },
      ],
      conds: ["on farms with sandy soil", "in the plains' driest districts", "on the largest farms"] },
    { field: "marine biologist", place: "the Corvel coast", topic: "the disappearance of the banded cushion star", short: "the disappearance",
      phen: "a fictional sea star, the banded cushion star, has nearly vanished from tide pools along the Corvel coast",
      also: "the sea stars disappeared just as fast", noPhen: "the sea stars remained common", where: "in tide pools where",
      fact: "banded cushion stars have become rare along the Corvel coast",
      causes: [
        { np: "a wasting disease", present: "the wasting disease was first reported", absent: "no sign of the disease was found" },
        { np: "warmer water", present: "the water began to warm", absent: "the water stayed cold" },
        { np: "visitors collecting the sea stars", present: "visitor numbers jumped", absent: "visitors were kept out" },
        { np: "a shortage of the mussels the sea stars eat", present: "the mussel beds shrank", absent: "mussels were still plentiful" },
      ],
      conds: ["in the shallowest pools", "along the southern half of the coast", "near the coast's busiest beaches"] },
    { field: "geologist", place: "the Teller Basin", topic: "the weakening of Teller Spring", short: "the decline in flow",
      phen: "the fictional Teller Spring has produced less water every year since 2010",
      also: "springs weakened just as much", noPhen: "springs flowed as strongly as before", where: "at other springs in the basin where",
      fact: "Teller Spring produces less water than it did in 2010",
      causes: [
        { np: "new wells drilled by nearby farms", present: "nearby farms drilled new wells", absent: "no new wells were drilled" },
        { np: "lighter winter snowfall in the hills above the spring", present: "winter snowfall began to decrease", absent: "winter snowfall stayed heavy" },
        { np: "a shift in the underground rock after a small earthquake", present: "a small earthquake shook the basin", absent: "the earthquake caused no shifting of the rock" },
        { np: "trees planted on the slopes above the spring", present: "trees were planted on the slopes", absent: "the slopes were left bare" },
      ],
      conds: ["at springs low in the basin", "in years with little rain", "at the basin's smallest springs"] },
    { field: "botanist", place: "the Ostrow Wetlands", topic: "the blue marsh lily's falling seed production", short: "the drop in seed production",
      phen: "a fictional plant, the blue marsh lily, has produced fewer and fewer seeds in the Ostrow Wetlands",
      also: "the lilies produced just as few seeds", noPhen: "the lilies produced as many seeds as ever", where: "in parts of the wetlands where",
      fact: "blue marsh lilies in the Ostrow Wetlands produce fewer seeds than they used to",
      causes: [
        { np: "fewer bumblebees visiting the flowers", present: "bumblebee numbers fell", absent: "bumblebees still visited in large numbers" },
        { np: "drier soil", present: "the soil began drying out", absent: "the soil stayed wet" },
        { np: "deer eating the flower buds", present: "deer moved into the wetlands", absent: "fences kept deer out" },
        { np: "an invasive grass that shades the lilies", present: "the invasive grass spread", absent: "the invasive grass was removed" },
      ],
      conds: ["in the wetlands' open meadows", "along the wetlands' southern edge", "in the wettest years"] },
    { field: "historian", place: "Harrowgate", topic: "the fall in visits to the Harrowgate Museum", short: "the fall in visits",
      phen: "visits to the fictional Harrowgate Museum have fallen by a quarter in five years",
      also: "visits fell just as much", noPhen: "visits held steady", where: "at museums where",
      fact: "fewer people visit the Harrowgate Museum than five years ago",
      causes: [
        { np: "higher ticket prices", present: "ticket prices went up", absent: "ticket prices stayed the same" },
        { np: "the closing of the nearby train station", present: "the nearby train station closed", absent: "the nearby station stayed open" },
        { np: "the loss of a popular exhibit", present: "the museum's most popular exhibit was moved away", absent: "the popular exhibits stayed" },
        { np: "a new museum in a neighboring town", present: "a new museum opened in a neighboring town", absent: "no new museum opened nearby" },
      ],
      conds: ["among visitors from out of town", "on weekdays", "among school groups"] },
    { field: "forester", place: "the Faldren Forest", topic: "the slow growth of young pines in the Faldren Forest", short: "the slowdown",
      phen: "young pines in the fictional Faldren Forest grow more slowly than young pines there did thirty years ago",
      also: "young pines grew just as slowly", noPhen: "young pines grew as fast as they used to", where: "in parts of the forest where",
      fact: "young pines in the Faldren Forest grow more slowly than they did thirty years ago",
      causes: [
        { np: "thicker shade from older trees", present: "the older trees' canopy closed over", absent: "the canopy stayed open" },
        { np: "drier summers", present: "summers became drier", absent: "summer rain stayed steady" },
        { np: "a fungus that attacks pine roots", present: "the root fungus appeared", absent: "the root fungus was absent" },
        { np: "deer browsing on the young trees", present: "deer numbers rose", absent: "deer were fenced out" },
      ],
      conds: ["on the forest's southern slopes", "in its oldest stands", "near its streams"] },
    { field: "energy analyst", place: "Wexley", topic: "the rise in electricity use in Wexley", short: "the increase",
      phen: "electricity use in the fictional town of Wexley has risen sharply over the past six years",
      also: "electricity use rose just as sharply", noPhen: "electricity use stayed flat", where: "in neighborhoods where",
      fact: "Wexley uses more electricity than it did six years ago",
      causes: [
        { np: "a new data center on the edge of town", present: "the data center opened", absent: "the data center's lines didn't reach" },
        { np: "hotter summers that increase air conditioning use", present: "summers grew hotter", absent: "few homes have air conditioning" },
        { np: "the spread of electric cars", present: "electric cars became popular", absent: "few residents own electric cars" },
        { np: "the town's growing population", present: "the population began to grow", absent: "the population stayed the same" },
      ],
      conds: ["in the town's newer neighborhoods", "during the summer months", "on weekday evenings"] },
    { field: "urban planner", place: "Daventon", topic: "the heavier traffic on Millbrook Avenue", short: "the increase in traffic",
      phen: "traffic on Millbrook Avenue in the fictional city of Daventon has grown much heavier since 2018",
      also: "traffic grew just as heavy", noPhen: "traffic stayed light", where: "on streets where",
      fact: "Millbrook Avenue carries more traffic than it did in 2018",
      causes: [
        { np: "a large new housing development", present: "the housing development was finished", absent: "no new housing was built nearby" },
        { np: "the closing of a parallel road for repairs", present: "the parallel road closed", absent: "every parallel road stayed open" },
        { np: "the end of a popular bus route", present: "the bus route was cut", absent: "bus service continued" },
        { np: "a new stadium nearby", present: "the stadium opened", absent: "no stadium or arena is nearby" },
      ],
      conds: ["during the evening rush hour", "on weekends", "on the avenue's northern stretch"] },
    { field: "entomologist", place: "the Mirren Hills", topic: "the spread of the amber moth", short: "the spread",
      phen: "a fictional insect, the amber moth, has spread to most of the Mirren Hills in just eight years",
      also: "the moth spread just as quickly", noPhen: "the moth never became established", where: "in areas where",
      fact: "the amber moth is now found across most of the Mirren Hills",
      causes: [
        { np: "milder winters that let more caterpillars survive", present: "winters became milder", absent: "winters stayed harsh" },
        { np: "the planting of the shrub the caterpillars feed on", present: "the shrub was planted along roads", absent: "the shrub was never planted" },
        { np: "the decline of a wasp that preys on the moth", present: "the wasp grew scarce", absent: "the wasp remained common" },
        { np: "firewood carried in by campers", present: "campers began bringing in firewood", absent: "firewood was not brought in" },
      ],
      conds: ["in the hills' lower valleys", "along the main roads", "near the hills' campgrounds"] },
  ];
  const XT_SHAPES = ["agree", "disagree", "disagree", "qualify", "qualify"];

  // 2026-10 content audit fixes, applied without changing any random draw:
  //  - a condition that is a time ("during the first half of each year") or a
  //    group ("among school groups") is contrasted with "at other times" or
  //    "among other visitors", not "elsewhere" / "anywhere else";
  //  - a plural cause takes a plural verb ("drier summers are the real cause");
  //  - the "would most likely agree" choices are all full sentences with the
  //    same capitalization (the key used to be the only lowercase one).
  // The text as it was is kept in _before, so saved progress follows the fix.
  const XT_OTHER = {
    "during the hottest weeks of summer": ["at other times of year", "at any other time of year", "At other times of year"],
    "when the star is viewed in red light": ["in other kinds of light", "in any other kind of light", "In other kinds of light"],
    "during the first half of each year": ["during the rest of the year", "during the rest of the year", "During the rest of the year"],
    "when the dimming is strongest": ["at other times", "at any other time", "At other times"],
    "in years with little rain": ["in other years", "in any other year", "In other years"],
    "in the wettest years": ["in other years", "in any other year", "In other years"],
    "on weekdays": ["on weekends", "on weekends", "On weekends"],
    "during the summer months": ["during the rest of the year", "during the rest of the year", "During the rest of the year"],
    "on weekday evenings": ["at other times", "at any other time", "At other times"],
    "during the evening rush hour": ["at other times of day", "at any other time of day", "At other times of day"],
    "on weekends": ["on weekdays", "on weekdays", "On weekdays"],
    "among visitors from out of town": ["among other visitors", "among any other visitors", "Among other visitors"],
    "among school groups": ["among other visitors", "among any other visitors", "Among other visitors"],
    "among shops that sell clothing": ["among other shops", "among any other shops", "Among other shops"],
    "among families who no longer fish": ["among other families", "among any other families", "Among other families"],
  };
  const XT_PLACE_OTHER = ["elsewhere", "anywhere else", "Everywhere else"];
  // 2026-10 re-audit 3: "deer browsing on the young trees" and "deer eating the
  // flower buds" are activities, so they take a singular verb (no longer in
  // XT_PLURAL). A condition with no antecedent ("near its streams"), one that
  // restates the effect ("when the dimming is strongest") and one that clashes
  // with its cause ("drier soil" in the wettest years) are replaced; the key is
  // the condition as drawn, or "cause|condition".
  const XT_COND_FIX = {
    "in its oldest stands": "in the forest's oldest stands", "near its streams": "near the forest's streams",
    "when the dimming is strongest": "when the star is viewed in blue light",
    "drier soil|in the wettest years": "in the driest years",
    "the town's growing population|on weekday evenings": "in the town's newer neighborhoods",
    "during the summer months": "in the town's older neighborhoods",
  };
  XT_OTHER["when the star is viewed in blue light"] = ["in other kinds of light", "in any other kind of light", "In other kinds of light"];
  XT_OTHER["in the driest years"] = ["in other years", "in any other year", "In other years"];
  const XT_PLURAL = new Set(["rising rents in the town center", "radio and television programs in the national language", "families moving to the mainland for jobs",
    "warmer summer water temperatures", "large dark spots on the star's surface", "changes deep inside the star itself", "hotter summers", "new wells drilled by nearby farms",
    "trees planted on the slopes above the spring", "fewer bumblebees visiting the flowers", "higher ticket prices", "drier summers",
    "hotter summers that increase air conditioning use", "milder winters that let more caterpillars survive", "visitors collecting the sea stars"]);
  for (const f of XT_FRAMES) for (const c of f.conds) if (!XT_OTHER[c] && !/^(on|in|at|near|along)\b/.test(c)) throw new Error("XT condition without a contrast phrase: " + c);

  function genCrossText() {
    const f = choose(XT_FRAMES);
    const [A, B] = twoPeople();
    const [c1, c2, c3] = pickN(f.causes, 3);
    const cond = choose(f.conds);
    const rel = weighted([["agree", 25], ["disagree", 40], ["qualify", 35]]);
    // Same draws, in the same order, as before the fix: t1, then one draw for
    // each kind of Text 2 (all three were drawn), then the question kind.
    const t1i = ri(0, 2);
    const t2d = ri(0, 1), t2q = ri(0, 1), t2a = ri(0, 1);
    // fix = false gives the text as it was before the 2026-10 fix.
    const texts = (fix) => {
      const cnd = fix ? XT_COND_FIX[c1.np + "|" + cond] || XT_COND_FIX[cond] || cond : cond;
      const other = fix ? XT_OTHER[cnd] || XT_PLACE_OTHER : XT_PLACE_OTHER;
      const vb = (np, one, many) => (fix && XT_PLURAL.has(np) ? many : one);
      // A cause with an appositive ("the decline of fishing, the work in which …")
      // needs its closing comma before the verb (2026-10 re-audit 3).
      // "the blooms have", not "has" (2026-10 re-audit 3).
      const fv = (one, many) => f.short + " " + (fix && f.short === "the blooms" ? many : one);
      const nv = (np, one, many) => np + (fix && /, the work /.test(np) ? "," : "") + " " + vb(np, one, many);
      // "the blooms … they began", not "it began" (2026-10 re-audit 4).
      const pl = fix && f.short === "the blooms";
      const t1 = [
        () => `${cap(f.phen)}. ${cap(f.field)} ${full(A)} attributes ${f.short} mainly to ${c1.np}, noting that ${pl ? "they" : "it"} began soon after ${c1.present}.`,
        () => `${cap(f.field)} ${full(A)} has an explanation for why ${f.phen}: ${c1.np}. As ${A.last} points out, ${f.short} began soon after ${c1.present}.`,
        () => `Why ${f.phen} has puzzled researchers. According to ${f.field} ${full(A)}, the main cause is ${c1.np}, since ${f.short} began soon after ${c1.present}.`,
      ][t1i]();
      const t2 = {
        disagree: [
          () => `${full(B)} is not convinced. ${B.last} found that ${f.where} ${c1.absent}, ${f.also}. ${B.last} suspects that ${nv(c2.np, "is", "are")} the real cause.`,
          () => `${full(B)} doubts this account. ${cap(f.where)} ${c1.absent}, ${B.last} observes, ${f.also}. ${B.last} instead links ${f.short} to ${c2.np}.`,
        ][t2d],
        qualify: [
          () => `${full(B)}'s fieldwork suggests that ${A.last} is only partly right: ${nv(c1.np, "explains", "explain")} ${f.short} ${cnd}, but ${other[0]} ${vb(c1.np, "it seems", "they seem")} to have made little difference.`,
          () => `${full(B)} accepts that ${nv(c1.np, "mattered", "mattered")} ${cnd}. ${other[2]}, however, ${B.last} found little sign that ${vb(c1.np, "it", "they")} played any role in ${f.short}.`,
        ][t2q],
        agree: [
          () => `${full(B)}'s surveys back this explanation. ${cap(f.where)} ${c1.absent}, ${f.noPhen}, just as ${A.last}'s account would predict.`,
          () => `${full(B)} compared conditions across ${f.place} and found that ${f.where} ${c1.absent}, ${f.noPhen}. ${B.last} regards this as strong support for ${A.last}'s view.`,
        ][t2a],
      }[rel]();
      const reason = {
        disagree: `Text 2 says that ${f.where} ${c1.absent}, ${f.also}, so ${c1.np} can't be the explanation; ${B.last} points to ${c2.np} instead.`,
        qualify: `Text 2 accepts ${A.last}'s explanation only ${cnd} and says that ${c1.np} made little difference ${other[0]}, so ${B.last} would accept it only in part.`,
        agree: `Text 2 reports that ${f.where} ${c1.absent}, ${f.noPhen}, which is what ${A.last}'s explanation predicts, so ${B.last} would support it.`,
      }[rel];
      return { passage: "Text 1\n" + t1 + "\n\nText 2\n" + t2, reason, other, vb, nv, fv, pl, cond: cnd };
    };
    const T = texts(true), O = texts(false);
    const passage = T.passage, reason = T.reason;
    const kind = rel === "agree" || rel === "qualify" ? choose(["respond", "relate"]) : choose(["respond", "respond", "relate", "differ", "common"]);
    let q;
    const before = {};
    if (kind === "respond") {
      const v = ri(0, 1);
      const opts = (X) => ({
        disagree: [`By arguing that it is mistaken, since ${f.also} ${f.where} ${c1.absent}`, `By rejecting it, because ${f.short} also happened ${f.where} ${c1.absent}`][v],
        qualify: [`By accepting it only in part, since ${X.nv(c1.np, "seems", "seem")} to have mattered only ${X.cond}`, `By agreeing that it holds ${X.cond} but doubting that it holds ${X.other[1]}`][v],
        agree: [`By endorsing it, since ${f.noPhen} ${f.where} ${c1.absent}`, `By supporting it with evidence that ${f.noPhen} ${f.where} ${c1.absent}`][v],
      });
      const oi = ri(0, 1);
      const others = (X) => [`By arguing that ${c3.np}, not ${c1.np}, ${X.vb(c3.np, "explains", "explain")} ${f.short}`, `By claiming that ${X.fv("is", "are")} smaller than ${A.last} suggests and ${X.pl ? "need" : "needs"} no explanation`][oi];
      const opt = opts(T), opt0 = opts(O), other = others(T);
      q = makeQ(`Based on the texts, how would ${full(B)} (Text 2) most likely respond to ${A.last}'s explanation in Text 1?`,
        opt[rel], ["disagree", "qualify", "agree"].filter(r => r !== rel).map(r => opt[r]).concat([other]),
        reason + ` The other choices describe a response Text 2 doesn't give${other.includes(c3.np) ? `; neither researcher mentions ${c3.np}` : ""}.`, "cross-text",
        { correct: opt0[rel], wrongs: ["disagree", "qualify", "agree"].filter(r => r !== rel).map(r => opt0[r]).concat([others(O)]) });
      tag(q, rel === "agree" ? "easy" : rel === "disagree" ? "medium" : "hard", "xt-respond");
    } else if (kind === "relate") {
      const opt = {
        disagree: "It presents evidence that challenges the explanation offered in Text 1.",
        qualify: "It accepts the explanation in Text 1 but limits where it applies.",
        agree: "It offers evidence that supports the explanation in Text 1.",
      };
      const other = choose(["It describes how the problem discussed in Text 1 was first noticed.", "It explains the method used to collect the data mentioned in Text 1.", "It proposes a way to reverse the change described in Text 1."]);
      q = makeQ("Which choice best describes how Text 2 relates to Text 1?",
        opt[rel], ["disagree", "qualify", "agree"].filter(r => r !== rel).map(r => opt[r]).concat([other]), reason, "cross-text");
      tag(q, rel === "agree" ? "easy" : rel === "disagree" ? "medium" : "hard", "xt-relate");
    } else if (kind === "differ") {
      const key = (X) => `${A.last} attributes ${X.pl ? "them" : "it"} mainly to ${c1.np}, while ${B.last} points to ${c2.np}.`;
      const wrongs = (X) => [`${A.last} attributes ${X.pl ? "them" : "it"} mainly to ${c2.np}, while ${B.last} points to ${c1.np}.`,
        `${A.last} and ${B.last} both blame ${c1.np} but disagree about where it mattered most.`,
        `${A.last} treats ${f.short} as real, while ${B.last} doubts that ${X.pl ? "they" : "it"} happened at all.`];
      q = makeQ(`Which choice best describes a difference between how ${A.last} and ${B.last} explain ${f.topic}?`,
        key(T), wrongs(T),
        `${A.last} (Text 1) blames ${c1.np}; ${B.last} (Text 2) rejects that and suspects ${c2.np}. Both accept that ${f.fact}.`, "cross-text",
        { correct: key(O), wrongs: wrongs(O) });
      tag(q, "easy", "xt-differ");
    } else {
      const wrongs = (X) => [`${X.nv(c1.np, "is", "are")} the main cause of ${f.short}.`, `${X.nv(c2.np, "is", "are")} the main cause of ${f.short}.`, `${X.fv("has", "have")} affected every part of ${f.place} equally.`].map(cap);
      q = makeQ(`Based on the texts, ${A.last} (Text 1) and ${B.last} (Text 2) would most likely agree with which statement?`,
        `${cap(f.fact)}.`, wrongs(T),
        `Both texts accept that ${f.fact}; they disagree about why. ${A.last} blames ${c1.np}, ${B.last} suspects ${c2.np}, and neither says ${f.short} was the same everywhere.`, "cross-text",
        { correct: `${f.fact}.`, wrongs: wrongs(O) });
      before.question = `${A.last} (Text 1) and ${B.last} (Text 2) would most likely agree that`;
      tag(q, "medium", "xt-common");
    }
    if (!q) return null;
    q.passage = passage;
    if (O.passage !== passage) before.passage = O.passage;
    if (Object.keys(before).length) q._before = Object.assign({}, q._before, before);
    return q;
  }

  // ══════════════════════════════════════════════════════════
  // READING: command of evidence, textual
  // ══════════════════════════════════════════════════════════
  // (a) A hypothesis "subjects that do more X do more (or less) Y". The
  // supporting finding links X and Y in that direction, the weakening one in
  // the other; the other two link an unrelated trait Z to X or to Y, so they
  // say nothing about the hypothesis.
  const EV_FRAMES = [
    { who: "marine biologist", subj: "reef fish", place: "off the fictional island of Merrow",
      X: { hyp: "spend more time in shaded parts of the reef", hypLess: "spend less time there", more: "spent more time in shaded parts of the reef", less: "spent less time there" },
      Y: { hypMore: "grow faster", hypLess: "grow more slowly", more: "grew faster", less: "grew more slowly" },
      Z: [{ more: "were tagged earlier in the season", less: "were tagged later" }, { more: "lived near the reef's outer edge", less: "lived near its center" }] },
    { who: "ornithologist", subj: "finches", place: "on the fictional Kestrel Islands",
      X: { hyp: "have thicker beaks", hypLess: "have thinner beaks", more: "had thicker beaks", less: "had thinner beaks" },
      Y: { hypMore: "eat more of the islands' hard seeds", hypLess: "eat fewer of the islands' hard seeds", more: "ate more of the islands' hard seeds", less: "ate fewer of the islands' hard seeds" },
      Z: [{ more: "nested in taller trees", less: "nested in shorter trees" }, { more: "were banded in the first year of the study", less: "were banded later" }] },
    { who: "psychologist", subj: "students", place: "at the fictional Linden Academy",
      X: { hyp: "take short breaks while studying", hypLess: "study without breaks", more: "took short breaks while studying", less: "studied without breaks" },
      Y: { hypMore: "remember more of what they study", hypLess: "remember less of what they study", more: "remembered more of what they studied", less: "remembered less of what they studied" },
      Z: [{ more: "studied in the library", less: "studied at home" }, { more: "were in the older class", less: "were in the younger class" }] },
    { who: "botanist", subj: "tomato plants", place: "in a fictional research greenhouse",
      X: { hyp: "receive more hours of light", hypLess: "receive fewer hours of light", more: "received more hours of light", less: "received fewer hours of light" },
      Y: { hypMore: "produce more fruit", hypLess: "produce less fruit", more: "produced more fruit", less: "produced less fruit" },
      Z: [{ more: "were planted in clay pots", less: "were planted in plastic pots" }, { more: "were placed near the greenhouse door", less: "were placed farther from it" }] },
    { who: "zoologist", subj: "squirrels", place: "in the fictional Brannock Woods",
      X: { hyp: "bury more acorns in autumn", hypLess: "bury fewer acorns", more: "buried more acorns in autumn", less: "buried fewer acorns" },
      Y: { hypMore: "survive the winter more often", hypLess: "survive the winter less often", more: "survived the winter more often", less: "survived the winter less often" },
      Z: [{ more: "lived near streams", less: "lived farther from streams" }, { more: "were born in spring", less: "were born in summer" }] },
    { who: "economist", subj: "small bakeries", place: "in the fictional city of Daventon",
      X: { hyp: "open earlier in the morning", hypLess: "open later", more: "opened earlier in the morning", less: "opened later" },
      Y: { hypMore: "earn more per day", hypLess: "earn less per day", more: "earned more per day", less: "earned less per day" },
      Z: [{ more: "had been in business for over ten years", less: "were newer" }, { more: "were located on corners", less: "were in the middle of a block" }] },
    { who: "entomologist", subj: "honeybee colonies", place: "in the fictional Vale of Ashby",
      X: { hyp: "forage among a greater variety of flowers", hypLess: "forage among fewer kinds of flowers", more: "foraged among a greater variety of flowers", less: "foraged among fewer kinds of flowers" },
      Y: { hypMore: "store more honey", hypLess: "store less honey", more: "stored more honey", less: "stored less honey" },
      Z: [{ more: "were kept in wooden hives", less: "were kept in plastic hives" }, { more: "were on hillsides", less: "were in valleys" }] },
    { who: "sociologist", subj: "neighborhoods", place: "in the fictional town of Wexley",
      X: { hyp: "have more public benches", hypLess: "have fewer public benches", more: "had more public benches", less: "had fewer public benches" },
      Y: { hypMore: "report stronger ties between neighbors", hypLess: "report weaker ties between neighbors", more: "reported stronger ties between neighbors", less: "reported weaker ties between neighbors" },
      Z: [{ more: "were older", less: "were newer" }, { more: "had more households with children", less: "had fewer such households" }] },
    { who: "ecologist", subj: "frogs", place: "in the fictional Sedge Valley",
      X: { hyp: "live in ponds with more plant cover", hypLess: "live in ponds with less plant cover", more: "lived in ponds with more plant cover", less: "lived in ponds with less plant cover" },
      Y: { hypMore: "lay more eggs", hypLess: "lay fewer eggs", more: "laid more eggs", less: "laid fewer eggs" },
      Z: [{ more: "were larger", less: "were smaller" }, { more: "were caught at night", less: "were caught during the day" }] },
    { who: "nutrition scientist", subj: "athletes", place: "on the fictional Corvel rowing team",
      X: { hyp: "drink more water during training", hypLess: "drink less water during training", more: "drank more water during training", less: "drank less water during training" },
      Y: { hypMore: "recover faster after races", hypLess: "recover more slowly after races", more: "recovered faster after races", less: "recovered more slowly after races" },
      Z: [{ more: "trained in the morning", less: "trained in the evening" }, { more: "had rowed for more years", less: "had rowed for fewer years" }] },
    { who: "music teacher", subj: "piano students", place: "at the fictional Halvern Music School",
      X: { hyp: "practice in several short sessions", hypLess: "practice in one long session", more: "practiced in several short sessions", less: "practiced in one long session" },
      Y: { hypMore: "learn new pieces faster", hypLess: "learn new pieces more slowly", more: "learned new pieces faster", less: "learned new pieces more slowly" },
      Z: [{ more: "began lessons as young children", less: "began lessons later" }, { more: "owned their own pianos", less: "practiced at school" }] },
    { who: "plant pathologist", subj: "apple trees", place: "in orchards in the fictional Asker Plains",
      X: { hyp: "are pruned more often", hypLess: "are pruned less often", more: "were pruned more often", less: "were pruned less often" },
      Y: { hypMore: "develop leaf disease more often", hypLess: "develop leaf disease less often", more: "developed leaf disease more often", less: "developed leaf disease less often" },
      Z: [{ more: "were older", less: "were younger" }, { more: "grew on slopes", less: "grew on flat ground" }] },
    { who: "urban ecologist", subj: "city parks", place: "in the fictional city of Port Elsby",
      X: { hyp: "have more native plants", hypLess: "have fewer native plants", more: "had more native plants", less: "had fewer native plants" },
      Y: { hypMore: "attract more species of birds", hypLess: "attract fewer species of birds", more: "attracted more species of birds", less: "attracted fewer species of birds" },
      Z: [{ more: "were larger", less: "were smaller" }, { more: "had a playground", less: "had no playground" }] },
    { who: "anthropologist", subj: "farming households", place: "in the fictional Tarne Highlands",
      X: { hyp: "grow more kinds of crops", hypLess: "grow fewer kinds of crops", more: "grew more kinds of crops", less: "grew fewer kinds of crops" },
      Y: { hypMore: "go hungry less often in dry years", hypLess: "go hungry more often in dry years", more: "went hungry less often in dry years", less: "went hungry more often in dry years" },
      Z: [{ more: "lived closer to the market town", less: "lived farther from it" }, { more: "had larger families", less: "had smaller families" }] },
    { who: "veterinarian", subj: "dairy cows", place: "on farms in the fictional Rennick County",
      X: { hyp: "spend more hours outdoors", hypLess: "spend fewer hours outdoors", more: "spent more hours outdoors", less: "spent fewer hours outdoors" },
      Y: { hypMore: "have fewer hoof problems", hypLess: "have more hoof problems", more: "had fewer hoof problems", less: "had more hoof problems" },
      Z: [{ more: "were milked by machine", less: "were milked by hand" }, { more: "were older", less: "were younger" }] },
    { who: "education researcher", subj: "second-grade classes", place: "in the fictional Mirren school district",
      X: { hyp: "read aloud together every day", hypLess: "read aloud together less often", more: "read aloud together every day", less: "read aloud together less often" },
      Y: { hypMore: "gain more vocabulary over the year", hypLess: "gain less vocabulary over the year", more: "gained more vocabulary over the year", less: "gained less vocabulary over the year" },
      Z: [{ more: "had more students", less: "had fewer students" }, { more: "met in newer buildings", less: "met in older buildings" }] },
    { who: "glaciologist", subj: "glaciers", place: "in the fictional Velden Range",
      X: { hyp: "are covered by more rock debris", hypLess: "are covered by less debris", more: "were covered by more rock debris", less: "were covered by less debris" },
      Y: { hypMore: "melt more slowly", hypLess: "melt faster", more: "melted more slowly", less: "melted faster" },
      Z: [{ more: "faced north", less: "faced south" }, { more: "were longer", less: "were shorter" }] },
    { who: "marketing researcher", subj: "online shoppers", place: "on the fictional Corran Market website",
      X: { hyp: "read more product reviews", hypLess: "read fewer reviews", more: "read more product reviews", less: "read fewer reviews" },
      Y: { hypMore: "return fewer of their purchases", hypLess: "return more of their purchases", more: "returned fewer of their purchases", less: "returned more of their purchases" },
      Z: [{ more: "shopped on their phones", less: "shopped on computers" }, { more: "had accounts older than five years", less: "had newer accounts" }] },
    { who: "soil scientist", subj: "garden plots", place: "at the fictional Ostrow community garden",
      X: { hyp: "have more earthworms", hypLess: "have fewer earthworms", more: "had more earthworms", less: "had fewer earthworms" },
      Y: { hypMore: "drain faster after rain", hypLess: "drain more slowly after rain", more: "drained faster after rain", less: "drained more slowly after rain" },
      Z: [{ more: "were planted with beans", less: "were planted with squash" }, { more: "were near the garden's gate", less: "were far from it" }] },
    { who: "sleep researcher", subj: "teenagers", place: "in the fictional town of Harrowgate",
      X: { hyp: "use screens less in the hour before bed", hypLess: "use screens more in that hour", more: "used screens less in the hour before bed", less: "used screens more in that hour" },
      Y: { hypMore: "fall asleep faster", hypLess: "fall asleep more slowly", more: "fell asleep faster", less: "fell asleep more slowly" },
      Z: [{ more: "shared a bedroom", less: "had their own bedroom" }, { more: "played a team sport", less: "did not play one" }] },
    { who: "wildlife biologist", subj: "foxes", place: "in the fictional Faldren Forest",
      X: { hyp: "have larger territories", hypLess: "have smaller territories", more: "had larger territories", less: "had smaller territories" },
      Y: { hypMore: "raise more kits each spring", hypLess: "raise fewer kits each spring", more: "raised more kits each spring", less: "raised fewer kits each spring" },
      Z: [{ more: "were collared in the first year", less: "were collared later" }, { more: "denned near roads", less: "denned far from roads" }] },
    { who: "chemist", subj: "paint batches", place: "at a fictional factory that makes a paint called Lustrel",
      X: { hyp: "are mixed for longer", hypLess: "are mixed for less time", more: "were mixed for longer", less: "were mixed for less time" },
      Y: { hypMore: "dry more evenly", hypLess: "dry less evenly", more: "dried more evenly", less: "dried less evenly" },
      Z: [{ more: "were made on the night shift", less: "were made during the day" }, { more: "were stored in larger cans", less: "were stored in smaller cans" }] },
    { who: "linguist", subj: "children", place: "in the fictional village of Tarne",
      X: { hyp: "hear more stories told aloud", hypLess: "hear fewer stories told aloud", more: "heard more stories told aloud", less: "heard fewer stories told aloud" },
      Y: { hypMore: "use longer sentences", hypLess: "use shorter sentences", more: "used longer sentences", less: "used shorter sentences" },
      Z: [{ more: "had older siblings", less: "had no older siblings" }, { more: "lived near the harbor", less: "lived inland" }] },
    { who: "coastal engineer", subj: "beaches", place: "along the fictional Corvel coast",
      X: { hyp: "are backed by taller dunes", hypLess: "are backed by lower dunes", more: "were backed by taller dunes", less: "were backed by lower dunes" },
      Y: { hypMore: "lose less sand in storms", hypLess: "lose more sand in storms", more: "lost less sand in storms", less: "lost more sand in storms" },
      Z: [{ more: "were visited by more people", less: "were visited by fewer people" }, { more: "faced west", less: "faced south" }] },
  ];

  function genHypothesis() {
    const f = choose(EV_FRAMES);
    const p = person();
    const sign = ri(0, 1) ? 1 : -1;            // +1: more X, more Y; −1: more X, less Y
    const support = choose([true, true, false]);
    const [z1, z2] = shuf(f.Z);
    const yh = sign > 0 ? f.Y.hypMore : f.Y.hypLess;
    const Subj = cap(f.subj);
    const hyp = `${f.subj} that ${f.X.hyp} ${yh} than ${f.subj} that ${f.X.hypLess}`;
    const passage = choose([
      () => `${cap(f.who)} ${full(p)} has been studying ${f.subj} ${f.place}. ${p.last} hypothesizes that ${hyp}.`,
      () => `While observing ${f.subj} ${f.place}, ${f.who} ${full(p)} noticed a possible pattern. ${p.last} now hypothesizes that ${hyp}.`,
      () => `In a study of ${f.subj} ${f.place}, ${f.who} ${full(p)} is testing the hypothesis that ${hyp}.`,
    ])();
    const finding = (xMore, yMore) => `${Subj} that ${xMore ? f.X.more : f.X.less} ${yMore ? f.Y.more : f.Y.less} than ${f.subj} that ${xMore ? f.X.less : f.X.more}.`;
    const fits = finding(true, sign > 0), against = finding(true, sign < 0);
    const irrX = `${Subj} that ${z1.more} ${f.X.more} than ${f.subj} that ${z1.less}.`;
    const irrY = `${Subj} that ${z2.more} ${f.Y.more} than ${f.subj} that ${z2.less}.`;
    const verb = choose(["most directly", "most strongly"]);
    const q = makeQ(`Which finding, if true, would ${verb} ${support ? "support" : "weaken"} ${p.last}'s hypothesis?`,
      support ? fits : against, [support ? against : fits, irrX, irrY],
      (support ? `This finding links the same two things as the hypothesis, in the same direction, so it supports it.` : `This finding links the same two things as the hypothesis, but in the opposite direction, so it weakens it.`) +
      ` The ${support ? "opposite finding would weaken it" : "opposite finding would support it"}, and the findings about other differences between the groups don't test it.`, "evidence-text");
    if (!q) return null;
    q.passage = passage;
    // 2026-10 content audit: retired. The keyed finding restated the hypothesis
    // (or its mirror) word for word, so the item was matching, not reasoning,
    // and some wrong findings had no comparative ("practiced in several short
    // sessions than"). genHypothesisData replaces it.
    q._retire = legacyOnly("hypothesis-restated");
    return tag(q, support ? (sign > 0 ? "easy" : "medium") : (sign > 0 ? "medium" : "hard"), support ? "ev-support" : "ev-weaken");
  }

  // (a2) 2026-10 replacement for genHypothesis. The findings no longer restate
  // the hypothesis: they compare two concrete groups (fish living under the
  // reef's overhangs and on its sunny flats, not "fish that spend more time in
  // shade") on a measured outcome, so the student has to see which group is
  // which and whether the numbers go the hypothesized way. The supporting (or
  // weakening) finding is the only one that splits the groups by the
  // hypothesis's own trait; the two others split them by an unrelated trait.
  // hi: true when a higher number means more of Y as the hypothesis states it
  // (Y.more); false when a lower number does ("took fewer minutes to fall asleep").
  // vals: [lowest, highest, step] for the outcome.
  const EV_DATA = {
    "reef fish": { gMore: "lived under the reef's rocky overhangs", gLess: "lived on the reef's sunny open flats", pred: (v) => `grew an average of ${v} centimeters over the summer`, hi: true, vals: [1.5, 6.5, 0.1] },
    "finches": { gMore: "had beaks more than 12 millimeters deep", gLess: "had beaks less than 9 millimeters deep", pred: (v) => `got ${v} percent of their food from the islands' hard seeds`, hi: true, vals: [15, 80, 1] },
    "students": { gMore: "stopped for five minutes after every twenty minutes of studying", gLess: "studied for an hour without stopping", pred: (v) => `answered ${v} percent of the next day's review questions correctly`, hi: true, vals: [40, 92, 1] },
    "tomato plants": { gMore: "were kept under grow lights for 16 hours a day", gLess: "were kept under grow lights for 10 hours a day", pred: (v) => `produced an average of ${v} tomatoes per plant`, hi: true, vals: [8, 34, 1] },
    "squirrels": { gMore: "were seen burying more than 50 acorns in October", gLess: "were seen burying fewer than 20 acorns in October", pred: (v) => `had a winter survival rate of ${v} percent`, hi: true, vals: [30, 90, 1] },
    "small bakeries": { gMore: "opened their doors at 5:30 a.m.", gLess: "opened their doors at 8:00 a.m.", pred: (v) => `took in an average of $${v} per day`, hi: true, vals: [400, 1200, 10] },
    "honeybee colonies": { gMore: "foraged in meadows with more than 30 kinds of wildflowers", gLess: "foraged in fields planted with a single crop", pred: (v) => `stored an average of ${v} kilograms of honey by autumn`, hi: true, vals: [10, 40, 1] },
    "neighborhoods": { gMore: "had a public bench on nearly every block", gLess: "had public benches on only a few blocks", pred: (v) => `had ${v} percent of residents report knowing most of their neighbors by name`, hi: true, vals: [20, 80, 1] },
    "frogs": { gMore: "lived in ponds mostly covered by water lilies and reeds", gLess: "lived in ponds of open water with few plants", pred: (v) => `laid an average of ${v} eggs per clutch`, hi: true, vals: [300, 1500, 10] },
    "athletes": { gMore: "drank at least three liters of water on each training day", gLess: "drank less than one liter of water on each training day", pred: (v) => `took an average of ${v} minutes to return to their resting heart rate after a race`, hi: false, vals: [20, 90, 1] },
    "piano students": { gMore: "practiced for 15 minutes four times a day", gLess: "practiced for one hour once a day", pred: (v) => `needed an average of ${v} days to learn a new piece`, hi: false, vals: [5, 30, 1] },
    "apple trees": { gMore: "were pruned every spring and every fall", gLess: "were pruned once every three years", pred: (v) => `showed leaf disease on ${v} percent of their branches`, hi: true, vals: [5, 60, 1] },
    "city parks": { gMore: "were planted mostly with plants that grow wild in the region", gLess: "were planted mostly with imported ornamental plants", pred: (v) => `were visited by an average of ${v} bird species during the spring survey`, hi: true, vals: [8, 40, 1] },
    "farming households": { gMore: "planted at least eight different crops each season", gLess: "planted only one or two crops each season", pred: (v) => `ran short of food in ${v} percent of dry years`, hi: false, vals: [10, 70, 1] },
    "dairy cows": { gMore: "grazed in open pastures for most of the day", gLess: "stayed in barns except for short walks", pred: (v) => `had ${v} cases of hoof problems per 100 cows each year`, hi: false, vals: [5, 40, 1] },
    "second-grade classes": { gMore: "spent twenty minutes reading a book aloud together every school day", gLess: "read a book aloud together about once a week", pred: (v) => `learned an average of ${v} new words per student over the year`, hi: true, vals: [200, 900, 10] },
    "glaciers": { gMore: "were buried under a thick layer of rock and gravel", gLess: "had almost bare ice at the surface", pred: (v) => `thinned by an average of ${v} ${v === 1 ? "meter" : "meters"} per year`, hi: false, vals: [0.5, 4.5, 0.1] },
    "online shoppers": { gMore: "opened at least five reviews before buying a product", gLess: "bought products without opening any reviews", pred: (v) => `returned ${v} percent of the items they bought`, hi: false, vals: [3, 30, 1] },
    "garden plots": { gMore: "held more than 40 earthworms per square meter", gLess: "held fewer than 10 earthworms per square meter", pred: (v) => `took an average of ${v} minutes to drain after a heavy rain`, hi: false, vals: [10, 120, 1] },
    "teenagers": { gMore: "put their phones and tablets away an hour before bedtime", gLess: "used their phones or tablets right up until bedtime", pred: (v) => `took an average of ${v} minutes to fall asleep`, hi: false, vals: [8, 45, 1] },
    "foxes": { gMore: "patrolled territories larger than 5 square kilometers", gLess: "patrolled territories smaller than 2 square kilometers", pred: (v) => `raised an average of ${v} kits each spring`, hi: true, vals: [1.5, 6.5, 0.1] },
    "paint batches": { gMore: "were mixed for 40 minutes", gLess: "were mixed for 10 minutes", pred: (v) => `dried with streaks or blotches on ${v} percent of test panels`, hi: false, vals: [2, 40, 1] },
    "children": { gMore: "were told a story aloud by a family member most evenings", gLess: "were rarely told stories aloud", pred: (v) => `used an average of ${v} words per sentence when describing a picture`, hi: true, vals: [4, 12, 0.1] },
    "beaches": { gMore: "were backed by dunes more than 6 meters tall", gLess: "were backed by dunes less than 2 meters tall", pred: (v) => `lost an average of ${v} cubic meters of sand per meter of shoreline in winter storms`, hi: false, vals: [2, 30, 1] },
  };
  const EV_PEOPLE = new Set(["students", "athletes", "piano students", "online shoppers", "teenagers", "children"]);
  for (const f of EV_FRAMES) if (!EV_DATA[f.subj]) throw new Error("EV_DATA has no entry for " + f.subj);

  function genHypothesisData() {
    const f = choose(EV_FRAMES), D = EV_DATA[f.subj];
    const p = person();
    const sign = ri(0, 1) ? 1 : -1;            // +1: more X, more Y; −1: more X, less Y
    const support = choose([true, true, false]);
    const [z1, z2] = shuf(f.Z);
    const yh = sign > 0 ? f.Y.hypMore : f.Y.hypLess;
    const that = EV_PEOPLE.has(f.subj) ? "who" : "that";
    const Subj = cap(f.subj);
    const hyp = `${f.subj} ${that} ${f.X.hyp} ${yh} than ${f.subj} ${that} ${f.X.hypLess}`;
    const passage = choose([
      () => `${cap(f.who)} ${full(p)} has been studying ${f.subj} ${f.place}. ${p.last} hypothesizes that ${hyp}.`,
      () => `While observing ${f.subj} ${f.place}, ${f.who} ${full(p)} noticed a possible pattern. ${p.last} now hypothesizes that ${hyp}.`,
      () => `In a study of ${f.subj} ${f.place}, ${f.who} ${full(p)} is testing the hypothesis that ${hyp}.`,
    ])();
    // Outcome values on the step of the scale, clearly apart, without float noise.
    const [lo0, hi0, st] = D.vals, n = Math.round((hi0 - lo0) / st);
    const val = (k) => dec(lo0 + k * st);
    const pair = () => { const a = ri(0, n - Math.ceil(n / 4)), b = a + ri(Math.ceil(n / 5), Math.max(Math.ceil(n / 5), n - a)); return [val(a), val(Math.min(n, b))]; };
    const [low, high] = pair();
    // The value that means "more Y" (as Y.more states it) and the one that means less.
    const yMore = D.hi ? high : low, yLess = D.hi ? low : high;
    const finding = (gA, vA, gB, vB) => `${Subj} ${that} ${gA} ${D.pred(vA)}, while those ${that} ${gB} ${D.pred(vB)}.`;
    // sign > 0: the X.more group should show more Y.
    const fits = sign > 0 ? finding(D.gMore, yMore, D.gLess, yLess) : finding(D.gMore, yLess, D.gLess, yMore);
    const against = sign > 0 ? finding(D.gMore, yLess, D.gLess, yMore) : finding(D.gMore, yMore, D.gLess, yLess);
    const [za, zb] = pair(), [zc, zd] = pair();
    const irr1 = finding(z1.more, za, z1.less, zb), irr2 = finding(z2.more, zd, z2.less, zc);
    const verb = choose(["most directly", "most strongly"]);
    const q = makeQ(`Which finding, if true, would ${verb} ${support ? "support" : "weaken"} ${p.last}'s hypothesis?`,
      support ? fits : against, [support ? against : fits, irr1, irr2],
      `The ${f.subj} ${that} ${D.gMore} are the ones ${that} ${f.X.hyp}, and those ${that} ${D.gLess} are the ones ${that} ${f.X.hypLess}. ` +
      `In this finding, the first group ${sign > 0 === support ? f.Y.more : f.Y.less} ` +
      `${support ? "— exactly the pattern the hypothesis predicts, so it supports it." : "— the opposite of what the hypothesis predicts, so it weakens it."} ` +
      `The finding with the groups reversed would ${support ? "weaken" : "support"} it, and the findings that compare ${f.subj} by other traits don't test it.`, "evidence-text");
    if (!q) return null;
    q.passage = passage;
    // 2026-10 re-audit: reading the groups against the hypothesis is two steps
    // in every direction, so the weakening ones are medium, not hard.
    return tag(q, support && sign > 0 ? "easy" : "medium", support ? "ev-support" : "ev-weaken");
  }

  // (b) "Which quotation most effectively illustrates the claim?" A character
  // trait and four quotations, each written to show one trait only; the
  // distractors come from traits that can't be confused with the claimed one.
  const QUOTE_TRAITS = {
    impatient: { noun: "impatience", group: "drive", claims: ["{C} is portrayed as an impatient person", "{C} is shown to be someone who can't stand waiting"], quotes: [
      "\"Is the train still not here?\" {C} asked for the third time, pacing the length of the platform.",
      "{C} drummed on the counter while the clerk counted the change, then swept up the coins before the last one was set down.",
      "Before the kettle had even begun to hum, {C} lifted it from the stove and poured the lukewarm water anyway.",
      "{C} skipped to the last page of the letter, unwilling to wait through the polite greetings to learn the news.",
      "\"We can finish the map tomorrow,\" said the guide. \"Tomorrow!\" {C} groaned. \"I want to set out now.\"" ] },
    generous: { noun: "generosity", group: "warm", claims: ["{C} is portrayed as remarkably generous", "{C} is depicted as someone who gives freely to others"], quotes: [
      "{C} pressed the last of the bread into the boy's hands and said there was plenty more at home, though there was none.",
      "When the neighbors' roof caved in, {C} took them in for the whole winter and would not hear of payment.",
      "{C} spent the prize money on new boots for every child in the lane before buying anything for the house.",
      "\"Take the coat,\" {C} insisted, already unbuttoning it. \"You have farther to walk than I do.\"",
      "Each market day, {C} set aside the best apples for the widow at the end of the row and charged her nothing." ] },
    anxious: { noun: "fearfulness", group: "fear", claims: ["{C} is portrayed as a fearful, anxious person", "{C} is depicted as someone easily gripped by worry"], quotes: [
      "{C} checked the lock on the door four times before bed and still lay awake listening for footsteps.",
      "At every creak of the old ship, {C} gripped the rail, certain that the hull was about to give way.",
      "\"What if the bridge washes out while we're crossing?\" {C} whispered, refusing to step onto the first plank.",
      "The letter sat unopened for a week; {C} was too afraid of what it might say to break the seal.",
      "{C}'s hands shook as the examiner entered, and the questions blurred into nonsense on the page." ] },
    curious: { noun: "curiosity", group: "mind", claims: ["{C} is portrayed as endlessly curious", "{C} is depicted as someone who always wants to know how things work"], quotes: [
      "{C} took the clock apart on the kitchen table, laying out every gear in rows to see how the pieces fit together.",
      "\"But why does the river run backward at high tide?\" {C} asked, and then asked the ferryman three more questions.",
      "{C} filled a notebook with sketches of every beetle in the garden, each one labeled with where it had been found.",
      "Whenever a stranger arrived in the village, {C} was the first to ask where they had come from and what they had seen.",
      "{C} read the encyclopedia one volume at a time, starting again at A as soon as the last book was finished." ] },
    boastful: { noun: "boastfulness", group: "pride", claims: ["{C} is portrayed as boastful", "{C} is depicted as someone who constantly brags"], quotes: [
      "\"No one in this county can shoe a horse as fast as I can,\" {C} announced to the crowd, though no one had asked.",
      "{C} mentioned the medal at every dinner, often more than once, and kept it pinned where guests could not miss it.",
      "\"I could have won the race with one boot untied,\" {C} declared, loud enough for the losing runners to hear.",
      "{C} told the story of the rescue so often that, by the tenth telling, {C} had pulled three men from the river instead of one.",
      "\"Of course they chose my design,\" {C} said, smoothing the plans. \"Nobody else's was worth a second look.\"" ] },
    homesick: { noun: "homesickness", group: "longing", claims: ["{C} is portrayed as deeply homesick", "{C} is depicted as someone who longs for the home left behind"], quotes: [
      "In the crowded city, {C} kept a jar of soil from the family farm on the windowsill and sometimes opened it just to smell it.",
      "Every evening {C} walked to the harbor to watch the boats head east, toward the island {C} had left as a child.",
      "{C} reread the old letters from home until the paper wore thin, picturing the kitchen as each one described it.",
      "\"The bread here is fine,\" {C} admitted, \"but it isn't my grandmother's bread, and this isn't my grandmother's town.\"",
      "When a traveler mentioned the valley where {C} grew up, {C} asked about every road and orchard and could not sleep that night." ] },
    distrustful: { noun: "distrust", group: "fear", claims: ["{C} is portrayed as deeply distrustful of others", "{C} is depicted as someone who suspects everyone's motives"], quotes: [
      "{C} counted the coins twice after the merchant handed them over, sure that one had been slipped away.",
      "\"Why would a stranger offer us a ride for free?\" {C} asked, eyeing the driver. \"Nobody does that without a reason.\"",
      "{C} kept the family's papers locked in a box and hid the key from everyone, even from {C}'s own brother.",
      "When the new neighbor brought a cake, {C} thanked her politely and then wondered aloud what she was really after.",
      "{C} never signed anything without reading every line twice and asking a second clerk to confirm the first one's answers." ] },
    hopeful: { noun: "hopefulness", group: "warm", claims: ["{C} is portrayed as unfailingly hopeful", "{C} is depicted as someone who always expects things to turn out well"], quotes: [
      "Even after the hail flattened the wheat, {C} was in the field the next morning, saying the late crop might be the best one yet.",
      "\"The ship is only a week late,\" {C} said brightly. \"Next week, I'm sure, we'll see its sails.\"",
      "{C} planted the roses again after the frost killed them, certain that this spring would be a gentle one.",
      "When the shop failed, {C} simply painted a new sign. \"Every closed door,\" {C} said, \"is a door you can open again.\"",
      "Though the rain had not stopped for days, {C} packed a picnic and announced that the sun would surely come out by noon." ] },
    stubborn: { noun: "stubbornness", group: "drive", claims: ["{C} is portrayed as stubborn", "{C} is depicted as someone who refuses to change course once decided"], quotes: [
      "Everyone told {C} that the old road was flooded, but {C} took it anyway and waded the last mile rather than turn back.",
      "\"I said I would finish the wall myself,\" {C} replied, waving away the masons, \"and I will, if it takes me all summer.\"",
      "{C} had worn the same gray hat for twenty years and would not hear of a new one, however many holes appeared in it.",
      "Though the doctor forbade it, {C} climbed to the attic every morning to wind the clock, as {C} always had.",
      "When the council voted against the plan, {C} simply brought it back the next month, unchanged, and the month after that." ] },
    forgetful: { noun: "forgetfulness", group: "mind2", claims: ["{C} is portrayed as absent-minded", "{C} is depicted as someone who constantly forgets things"], quotes: [
      "{C} searched the whole house for the spectacles that were, as usual, perched on {C}'s own head.",
      "Halfway to the market, {C} realized that the basket, the list and the money had all been left on the kitchen table.",
      "{C} put the kettle on, wandered off to read in the garden, and only remembered it when the smell of scorched metal drifted out.",
      "\"Was it today we were meant to meet?\" {C} asked, an hour after the meeting had ended.",
      "Three letters to {C}'s sister sat sealed and stamped on the desk for a month, never quite making it to the post office." ] },
    grateful: { noun: "gratitude", group: "warm", claims: ["{C} is portrayed as deeply grateful", "{C} is depicted as someone who never forgets a kindness"], quotes: [
      "Years later, {C} still sent the old schoolteacher a card every spring, thanking her for the lessons that had changed {C}'s life.",
      "\"You fed us when we had nothing,\" {C} told the innkeeper, pressing his hand. \"I will never forget it.\"",
      "{C} named the new boat after the stranger who had pulled {C} from the river all those summers ago.",
      "When the harvest came in, {C}'s first act was to carry a full sack of grain to the neighbors who had lent the seed.",
      "{C} kept the borrowed umbrella only long enough to have it mended, then returned it with a note of thanks and a jar of honey." ] },
    meticulous: { noun: "carefulness", group: "mind2", claims: ["{C} is portrayed as extremely careful and precise", "{C} is depicted as someone who attends to every small detail"], quotes: [
      "{C} measured each board three times before cutting it, marking the line with a pencil sharpened to a fine point.",
      "Every jar in {C}'s pantry was labeled with its contents and the exact date it had been filled.",
      "{C} rewrote the report twice to correct a single misplaced comma before allowing it to leave the office.",
      "Before each voyage, {C} checked every rope and knot against a written list, initialing each line as it was done.",
      "{C} lined the pencils up by length and arranged the books by the color of their spines, then by height." ] },
  };
  const WORK_TITLES = ["The Salt Orchard", "Lanterns on Ferris Street", "A Winter at Halvern", "The Clockmaker's Daughter", "Rain over Tarne", "The Long Road to Ostrow",
    "Seven Bridges", "The Ferryman's Song", "Brannock House", "The Glass Meadow", "Morning in Port Elsby", "The Cartographer", "Under the Kessel Hills",
    "The Last Lighthouse", "Paper Boats", "The Orchard Keeper", "Northbound", "The Weaver of Daventon", "Copper and Ash", "The Quiet Harbor"];
  const CHAR_NAMES = ["Wren", "Tomas", "Elsie", "Marek", "Odette", "Jonah", "Ada", "Felix", "Ruth", "Anselm", "Greta", "Silas", "Nell", "Caspar", "Hester", "Ivo",
    "Lotte", "Barnaby", "Mira", "Edmund"];

  function genQuotation() {
    const traits = Object.keys(QUOTE_TRAITS);
    const t = choose(traits);
    const T = QUOTE_TRAITS[t];
    // Distractor traits: from other groups only, and one trait per group.
    const groups = new Set([T.group]);
    const others = [];
    for (const k of shuf(traits)) {
      if (others.length === 3) break;
      if (groups.has(QUOTE_TRAITS[k].group)) continue;
      groups.add(QUOTE_TRAITS[k].group);
      others.push(k);
    }
    if (others.length < 3) return null;
    const C = choose(CHAR_NAMES), title = choose(WORK_TITLES), author = full(person()), year = ri(1871, 2014);
    const genre = choose(["novel", "novel", "short story"]);
    const fill = (s) => s.replace(/\{C\}/g, C);
    const claim = fill(choose(T.claims));
    // "an 1888 novel" (2026-10: was "a 1888"): years read "eighteen …" or "eleven …".
    const aYear = /^1[18]\d\d$/.test(String(year)) ? "an" : "a";
    const pi = ri(0, 2);
    const passages = (art) => [
      () => `${title} is ${art} ${year} ${genre} by ${author}. In the ${genre}, ${claim}.`,
      () => `In ${author}'s ${year} ${genre} ${title}, ${claim}.`,
      () => `${author}'s ${genre} ${title} (${year}) follows a character named ${C}. Throughout the ${genre}, ${claim.replace(new RegExp("^" + C + " "), "the character ")}.`,
    ][pi]();
    const passage = passages(aYear), passageBefore = passages("a");
    const key = fill(choose(T.quotes));
    const q = makeQ(`Which quotation from ${title} most effectively illustrates the claim?`, key, others.map(k => fill(choose(QUOTE_TRAITS[k].quotes))),
      `The claim is that ${claim}. Only this quotation shows ${T.noun}; the others show ${others.map(k => QUOTE_TRAITS[k].noun).join(", ")}.`, "evidence-text");
    if (!q) return null;
    q.passage = passage;
    if (passageBefore !== passage) q._before = Object.assign({}, q._before, { passage: passageBefore });
    return tag(q, "medium", "ev-quote");
  }

  // ══════════════════════════════════════════════════════════
  // READING: command of evidence, quantitative
  // ══════════════════════════════════════════════════════════
  // A table or graph of fictional data and a claim; the text ends with a blank
  // that a statement about the data must complete. Each choice is built from a
  // structured statement (_claims[i]); accurate() checks it against the data
  // and relevant() against what the claim needs. The build requires exactly
  // one choice that is both, the keyed one (see checkQuantEvidence).
  const QE = [
    { who: "ecologist", what: "dragonfly larvae", kind: "pond", kinds: "ponds", setting: "four ponds in the fictional Sedge Valley",
      names: ["Alder Pond", "Brook Pond", "Crane Pond", "Dunlin Pond", "Elm Pond", "Fern Pond"], stat: "the larval count", statNoun: "larval count",
      unit: "larvae per square meter", treat: "cleared of an invasive weed", dir: "rose", better: "higher", benefit: "clearing the weed helped the larvae", scale: [10, 100] },
    { who: "librarian", what: "daily visitors", kind: "branch", kinds: "branches", setting: "four branches of the fictional Daventon Public Library",
      names: ["the Ashby branch", "the Belmont branch", "the Corwen branch", "the Dorrit branch", "the Eastgate branch", "the Fallow branch"], stat: "average daily attendance", statNoun: "average daily attendance",
      unit: "average visitors per day", treat: "given longer evening hours", dir: "rose", better: "higher", benefit: "the longer hours drew more visitors", scale: [20, 200] },
    { who: "agricultural scientist", what: "apple harvests", kind: "orchard", kinds: "orchards", setting: "four orchards in the fictional Asker Plains",
      names: ["Hollin Orchard", "Ridley Orchard", "Thorne Orchard", "Wick Orchard", "Larch Orchard", "Moss Orchard"], stat: "the harvest", statNoun: "harvest",
      unit: "kilograms of apples per tree", treat: "planted with strips of wildflowers to attract bees", dir: "rose", better: "higher", benefit: "the wildflower strips improved the harvests", scale: [10, 80] },
    { who: "seabird biologist", what: "nesting terns", kind: "island", kinds: "islands", setting: "four islands off the fictional Corvel coast",
      names: ["Gull Island", "Heron Island", "Skerry Island", "Tern Rock", "Puffin Island", "Low Island"], stat: "the number of nesting pairs", statNoun: "number of nesting pairs",
      unit: "nesting pairs", treat: "cleared of invasive rats", dir: "rose", better: "higher", benefit: "removing the rats helped the terns", scale: [50, 400] },
    { who: "transit planner", what: "bus ridership", kind: "route", kinds: "routes", setting: "four bus routes in the fictional city of Port Elsby",
      names: ["Route 2", "Route 5", "Route 9", "Route 12", "Route 14", "Route 21"], stat: "average weekday ridership", statNoun: "average weekday ridership",
      unit: "average riders per weekday", treat: "given buses every ten minutes instead of every twenty", dir: "rose", better: "higher", benefit: "more frequent buses attracted more riders", scale: [100, 900] },
    { who: "city engineer", what: "noise complaints", kind: "neighborhood", kinds: "neighborhoods", setting: "four neighborhoods of the fictional town of Wexley",
      names: ["Ashgrove", "Brightwater", "Cobble Hill", "Dunmore", "Elmstead", "Fairmead"], stat: "the number of noise complaints", statNoun: "number of noise complaints",
      unit: "noise complaints per month", treat: "given new quieter road surfaces", dir: "fell", better: "lower", benefit: "the quieter road surfaces reduced complaints", scale: [10, 90] },
    { who: "plant pathologist", what: "leaf disease", kind: "vineyard", kinds: "vineyards", setting: "four vineyards in the fictional Velden Hills",
      names: ["Calder Vineyard", "Dawlish Vineyard", "Esker Vineyard", "Fenwick Vineyard", "Grange Vineyard", "Holt Vineyard"], stat: "the share of vines with leaf spot", statNoun: "share of vines with leaf spot",
      unit: "percent of vines with leaf spot", treat: "sprayed with a new copper solution", dir: "fell", better: "lower", benefit: "the copper spray reduced the disease", scale: [10, 80] },
    { who: "rail engineer", what: "train delays", kind: "line", kinds: "lines", setting: "four rail lines in the fictional Rennick region",
      names: ["the Coastal Line", "the Valley Line", "the Hill Line", "the Harbor Line", "the River Line", "the Forest Line"], stat: "the average delay", statNoun: "average delay",
      unit: "average delay in minutes", treat: "fitted with new signals", dir: "fell", better: "lower", benefit: "the new signals cut delays", scale: [2, 20] },
    { who: "water engineer", what: "household water use", kind: "district", kinds: "districts", setting: "four districts of the fictional city of Daventon",
      names: ["Northfield", "Southwick", "Eastmere", "Westholm", "Millbank", "Kingsford"], stat: "average household water use", statNoun: "average household water use",
      unit: "liters per household per day", treat: "given smart water meters", dir: "fell", better: "lower", benefit: "the smart meters reduced water use", scale: [50, 400] },
    { who: "education researcher", what: "reading scores", kind: "school", kinds: "schools", setting: "four schools in the fictional Mirren district",
      names: ["Ashby School", "Birchwood School", "Clayton School", "Dale School", "Eastbrook School", "Fernley School"], stat: "the average reading score", statNoun: "average reading score",
      unit: "average reading score (out of 100)", unitAtTop: "average reading score", treat: "given a daily reading-aloud program", dir: "rose", better: "higher", benefit: "the reading-aloud program raised scores", scale: [10, 100] },
    { who: "forester", what: "seedling survival", kind: "plot", kinds: "plots", setting: "four replanted plots in the fictional Faldren Forest",
      names: ["Plot A", "Plot B", "Plot C", "Plot D", "Plot E", "Plot F"], stat: "the number of surviving seedlings", statNoun: "number of surviving seedlings",
      unit: "surviving seedlings", treat: "protected with deer fencing", dir: "rose", better: "higher", benefit: "the fencing helped seedlings survive", scale: [20, 160] },
    { who: "public health researcher", what: "playground injuries", kind: "park", kinds: "parks", setting: "four parks in the fictional city of Harrowgate",
      names: ["Linden Park", "Maple Park", "Oak Hollow", "Pine Green", "Quarry Park", "Rowan Park"], stat: "the number of reported injuries", statNoun: "number of reported injuries",
      unit: "reported injuries per year", treat: "given rubber safety surfacing", dir: "fell", better: "lower", benefit: "the safety surfacing reduced injuries", scale: [5, 50] },
  ];
  const QE_YEARS = [[2016, 2021], [2017, 2022], [2018, 2023], [2015, 2020], [2019, 2024]];

  // Accuracy and relevance of a structured statement against data[entity][period].
  // Every metric has a direction (better: "higher" or "lower"). "Outperformed",
  // "stood out" and "catching up" mean better in that direction, so the
  // statements that support them name the direction explicitly ("lower than",
  // "the lowest"), and the build checks that the keyed statement agrees with it
  // (see checkQuantEvidence).
  function qeAccurate(st, data) {
    const v = (e, p) => data[e][p];
    switch (st.k) {
      case "change": return v(st.e, st.p1) === st.v1 && v(st.e, st.p2) === st.v2 && (st.dir === "rose" ? st.v2 > st.v1 : st.v2 < st.v1);
      case "level": return v(st.e, st.p) === st.v;
      case "max": return v(st.e, st.p) === st.v && Object.keys(data).every(e => e === st.e || v(e, st.p) < st.v);
      case "min": return v(st.e, st.p) === st.v && Object.keys(data).every(e => e === st.e || v(e, st.p) > st.v);
      case "above": return st.ps.every(p => (st.rel === "lower" ? v(st.e1, p) < v(st.e2, p) : v(st.e1, p) > v(st.e2, p)));
      case "gap": return v(st.hi, st.p1) - v(st.lo, st.p1) === st.d1 && v(st.hi, st.p2) - v(st.lo, st.p2) === st.d2;
      case "every": { const ps = st.ps; return ps.every((p, i) => i === 0 || (st.dir === "rose" ? v(st.e, p) > v(st.e, ps[i - 1]) : v(st.e, p) < v(st.e, ps[i - 1]))); }
      default: return false;
    }
  }
  function qeRelevant(st, need) {
    switch (need.k) {
      case "treated": return st.k === "change" && need.treated.includes(st.e) && st.dir === need.dir && st.p1 === need.p1 && st.p2 === need.p2;
      case "max": return st.k === need.k && st.e === need.e && st.p === need.p;
      case "min": return st.k === need.k && st.e === need.e && st.p === need.p;
      case "above": return st.k === "above" && st.e1 === need.e1 && st.e2 === need.e2 && st.rel === need.rel && need.ps.every(p => st.ps.includes(p));
      case "narrowed": return st.k === "gap" && st.hi === need.hi && st.lo === need.lo && st.p1 === need.p1 && st.p2 === need.p2 && st.d2 < st.d1;
      case "every": return st.k === "every" && st.e === need.e && st.dir === need.dir && st.ps.length === need.ps.length;
      default: return false;
    }
  }
  function qeText(st, c) {
    switch (st.k) {
      case "change": return `${c.stat} at ${st.e} ${st.dir} from ${st.v1} in ${st.p1} to ${st.v2} in ${st.p2}`;
      case "level": return `${c.stat} at ${st.e} was ${st.v} in ${st.p}`;
      case "max": return `in ${st.p}, ${st.e} had the highest ${c.statNoun} of the four ${c.kinds}, ${st.v}`;
      case "min": return `in ${st.p}, ${st.e} had the lowest ${c.statNoun} of the four ${c.kinds}, ${st.v}`;
      case "above": return `${c.stat} at ${st.e1} was ${st.rel} than at ${st.e2} in ${st.ps.length === 2 ? "both " + st.ps.join(" and ") : "every year shown"}`;
      case "gap": return `${st.hi}'s ${c.statNoun} was ${st.d1} higher than ${st.lo}'s in ${st.p1} but only ${st.d2} higher in ${st.p2}`;
      case "every": return `${c.stat} at ${st.e} ${st.dir} every year from ${st.ps[0]} to ${st.ps[st.ps.length - 1]}`;
      default: return "";
    }
  }

  function genQuantEvidence() {
    const c = choose(QE);
    const p = person();
    const [step, top] = c.scale;
    const lv = (lo, hi) => step * ri(Math.ceil(lo / step), Math.floor(hi / step));
    const ents = pickN(c.names, 4);
    const shape = weighted([["treated", 40], ["max", 20], ["above", 15], ["narrowed", 15], ["every", 10]]);
    const isLine = shape === "every";
    const years = choose(QE_YEARS);
    const periods = isLine ? [0, 1, 2, 3, 4].map(k => String(years[0] + k)) : years.map(String);
    const data = {};
    const set = (e, vals) => { data[e] = {}; periods.forEach((pp, i) => { data[e][pp] = vals[i]; }); };
    const [P1, P2] = [periods[0], periods[periods.length - 1]];
    let need, text, stmts = [];
    const hiBetter = c.better === "higher";
    if ((c.dir === "rose") !== hiBetter) throw new Error("QE context " + c.what + ": dir and better disagree");
    // Values on whole steps of the scale, so a graph reads exactly.
    if (shape === "treated") {
      const treated = ents.slice(0, 2), untreated = ents.slice(2);
      const up = c.dir === "rose";
      for (const e of treated) { const a = lv(step * 2, top - step * 3); const d = step * ri(2, 3); set(e, up ? [a, a + d] : [a + d, a]); }
      // Untreated ones stay level or drift a step in the same direction, so they can't support the claim.
      for (const e of untreated) { const a = lv(step * 2, top - step * 2); set(e, [a, a + (up ? 1 : -1) * step * ri(0, 1)]); }
      need = { k: "treated", treated, dir: c.dir, p1: P1, p2: P2 };
      const mid = String(+P1 + ri(1, +P2 - +P1 - 1));
      text = `${cap(c.who)} ${full(p)} recorded ${c.stat} at ${c.setting} in ${P1} and ${P2} (see ${"{SRC}"}). In ${mid}, ${treated[0]} and ${treated[1]} were ${c.treat}. ${p.last} claims that ${c.benefit}, pointing out that ${"______"}.`;
      const te = choose(treated), other = treated[0] === te ? treated[1] : treated[0], ue = choose(untreated);
      const T = (e) => ({ k: "change", e, p1: P1, p2: P2, v1: data[e][P1], v2: data[e][P2], dir: c.dir });
      stmts.push(T(te));
      // Same claim for the other treated one, with numbers that are off by a step.
      const wrong = T(other); if (up) wrong.v2 += step; else wrong.v1 += step; stmts.push(wrong);
      // True statements that don't bear on the claim: an untreated one's level, and its change.
      stmts.push({ k: "level", e: ue, p: P1, v: data[ue][P1] });
      const ue2 = untreated.find(e => e !== ue);
      const ch = data[ue2][P2] === data[ue2][P1] ? { k: "level", e: ue2, p: P2, v: data[ue2][P2] } : { k: "change", e: ue2, p1: P1, p2: P2, v1: data[ue2][P1], v2: data[ue2][P2], dir: data[ue2][P2] > data[ue2][P1] ? "rose" : "fell" };
      stmts.push(ch);
    } else if (shape === "max") {
      // "Stood out" = best in the metric's direction: the highest, or the lowest when lower is better.
      const target = ents[0], best = hiBetter ? "max" : "min", worst = hiBetter ? "min" : "max";
      const pk = choose(periods), op = periods.find(x => x !== pk);
      // Four different values in the chosen year, the best one at the target.
      const vals = pickN(Array.from({ length: Math.floor(top / step) }, (_, k) => step * (k + 1)), 4).sort((x, y) => (hiBetter ? y - x : x - y));
      ents.forEach((e, i) => { set(e, [0, 0]); data[e][pk] = vals[i]; data[e][op] = lv(step, top); });
      const order = ents.slice().sort((x, y) => (hiBetter ? data[y][pk] - data[x][pk] : data[x][pk] - data[y][pk]));
      need = { k: best, e: target, p: pk };
      text = `${cap(c.who)} ${full(p)} compared ${c.stat} at ${c.setting} in ${periods.join(" and ")} (see {SRC}). ${p.last} reports that in ${pk}, ${target} stood out from the others for its ${hiBetter ? "high" : "low"} ${c.statNoun}: ______.`;
      stmts.push({ k: best, e: target, p: pk, v: data[target][pk] });
      stmts.push({ k: best, e: order[1], p: pk, v: data[order[1]][pk] });                      // not the best
      stmts.push({ k: "level", e: target, p: op, v: data[target][op] });                         // true, other year
      stmts.push({ k: worst, e: order[3], p: pk, v: data[order[3]][pk] });                       // true, the worst one
    } else if (shape === "above") {
      // "Outperformed" = better in both years: higher, or lower when lower is better.
      const [e1, e2, e3, e4] = ents, rel = hiBetter ? "higher" : "lower", sg = hiBetter ? 1 : -1;
      const a1 = hiBetter ? lv(step * 4, top) : lv(step, top - step * 3), a2 = hiBetter ? lv(step * 4, top) : lv(step, top - step * 3);
      set(e1, [a1, a2]);
      set(e2, [a1 - sg * step * ri(1, 3), a2 - sg * step * ri(1, 3)]);
      set(e3, [lv(step, top), lv(step, top)]);
      set(e4, [lv(step, top), lv(step, top)]);
      if ([e2, e3, e4].some(e => periods.some(pp => data[e][pp] < step || data[e][pp] > top))) return null;
      // e3 is better than e1 in one year and worse in the other (so "e3 outperformed e1" is false).
      data[e3][P1] = Math.min(top, Math.max(step, data[e1][P1] + sg * step)); data[e3][P2] = Math.min(top, Math.max(step, data[e1][P2] - sg * step));
      need = { k: "above", e1, e2, rel, ps: [P1, P2] };
      text = `${cap(c.who)} ${full(p)} measured ${c.stat} at ${c.setting} in ${P1} and ${P2} (see {SRC}). ${p.last} concludes that ${e1} consistently outperformed ${e2}, with a ${rel} ${c.statNoun} each year: ______.`;
      stmts.push({ k: "above", e1, e2, rel, ps: [P1, P2] });
      stmts.push({ k: "above", e1: e2, e2: e1, rel, ps: [P1, P2] });          // reversed: false
      stmts.push({ k: "above", e1: e3, e2: e1, rel, ps: [P1, P2] });          // false (only one year)
      stmts.push({ k: "level", e: e2, p: P2, v: data[e2][P2] });              // true but says nothing about the comparison
    } else if (shape === "narrowed") {
      // e1 leads (is better: higher, or lower when lower is better); e2 is catching up, so the gap narrows.
      const [e1, e2, e3, e4] = ents;
      const d1 = step * ri(3, 5), d2 = step * ri(1, 2);
      const b1 = lv(step, top - d1), b2 = lv(step, top - d2);
      const hi = hiBetter ? e1 : e2, lo = hiBetter ? e2 : e1;
      set(hi, [b1 + d1, b2 + d2]); set(lo, [b1, b2]);
      set(e3, [lv(step, top), lv(step, top)]); set(e4, [lv(step, top), lv(step, top)]);
      need = { k: "narrowed", hi, lo, leader: e1, p1: P1, p2: P2 };
      text = `${cap(c.who)} ${full(p)} tracked ${c.stat} at ${c.setting} in ${P1} and ${P2} (see {SRC}). ${p.last} argues that ${e2} was catching up to ${e1}, which had the ${hiBetter ? "higher" : "lower"} ${c.statNoun}: ______.`;
      stmts.push({ k: "gap", hi, lo, p1: P1, p2: P2, d1, d2 });
      stmts.push({ k: "gap", hi, lo, p1: P1, p2: P2, d1: d1 + step, d2 });                    // misread: false
      stmts.push({ k: "change", e: e1, p1: P1, p2: P2, v1: data[e1][P1], v2: data[e1][P2], dir: data[e1][P2] > data[e1][P1] ? "rose" : "fell" });
      stmts.push({ k: "level", e: e3, p: P1, v: data[e3][P1] });
      if (data[e1][P2] === data[e1][P1]) stmts[2] = { k: "level", e: e1, p: P2, v: data[e1][P2] };
    } else {
      // Line graph: two entities over five years; the claim is a steady change in one of them.
      const [e1, e2] = ents;
      const up = c.dir === "rose";
      let v = lv(step, top / 2);
      const s1 = [];
      for (let i = 0; i < 5; i++) { s1.push(v); v += step * ri(1, 2); }
      if (Math.max(...s1) > top) return null;
      set(e1, up ? s1 : s1.slice().reverse());
      const s2 = [];
      let w = lv(step * 2, top - step * 2);
      for (let i = 0; i < 5; i++) { s2.push(w); w = Math.min(top, Math.max(step, w + step * choose([-2, -1, 1, 2]))); }
      set(e2, s2);
      const e2Monotone = s2.every((x, i) => i === 0 || (up ? x > s2[i - 1] : x < s2[i - 1]));
      if (e2Monotone) return null;
      ents.length = 2;
      need = { k: "every", e: e1, dir: c.dir, ps: periods };
      text = `${cap(c.who)} ${full(p)} tracked ${c.stat} at ${e1} and ${e2} from ${P1} to ${P2} (see {SRC}). ${cap(e1)} was ${c.treat} in ${+P1 - 1}. ${p.last} claims that the effect was not a one-time change but a steady trend: ______.`;
      stmts.push({ k: "every", e: e1, dir: c.dir, ps: periods });
      stmts.push({ k: "every", e: e2, dir: c.dir, ps: periods });                          // false
      const pk = choose(periods);
      stmts.push({ k: "level", e: e1, p: pk, v: data[e1][pk] });                            // true, one year only
      stmts.push({ k: "change", e: e2, p1: P1, p2: P2, v1: data[e2][P1], v2: data[e2][P2], dir: data[e2][P2] > data[e2][P1] ? "rose" : "fell" });
      if (data[e2][P2] === data[e2][P1]) stmts[3] = { k: "level", e: e2, p: P2, v: data[e2][P2] };
    }
    // Every value must sit on the scale.
    for (const e of Object.keys(data)) for (const pp of periods) if (!(data[e][pp] >= 0 && data[e][pp] <= top)) return null;
    const figKind = isLine ? "line" : weighted([["table", 55], ["bar", 45]]);
    const src = figKind === "table" ? "table" : "graph";
    // 2026-10 re-audit 5: an average score of 100 out of 100 isn't believable, so
    // a figure with a value at the top of a capped scale doesn't name the cap
    // (unitAtTop). The values, and so every statement and key, are unchanged;
    // the old figure goes into _before (no random draw changes).
    const atTop = c.unitAtTop && Object.values(data).some(row => Object.values(row).includes(top));
    const makeFig = (unit) => {
      const title = cap(unit) + (isLine ? ", by year" : ", by " + c.kind);
      if (figKind === "table") return { type: "table", title: cap(unit) + ", by " + c.kind, cols: [cap(c.kind)].concat(periods), rows: Object.keys(data).map(e => [cap(e)].concat(periods.map(pp => String(data[e][pp])))), rowHeads: true };
      if (figKind === "bar") return { type: "bar", title, xLabel: cap(c.kind), yLabel: cap(unit), cats: Object.keys(data).map(cap), series: periods.map(pp => ({ name: pp, vals: Object.keys(data).map(e => data[e][pp]) })), y: [0, top, step] };
      return { type: "line", title, xLabel: "Year", yLabel: cap(unit), xs: periods, series: Object.keys(data).map(e => ({ name: cap(e), vals: periods.map(pp => data[e][pp]) })), y: [0, top, step] };
    };
    const fig = makeFig(atTop ? c.unitAtTop : c.unit);
    const options = stmts.map(st => qeText(st, c));
    if (new Set(options).size !== 4) return null;
    const flags = stmts.map(st => ({ accurate: qeAccurate(st, data), relevant: qeRelevant(st, need) }));
    if (flags.filter(f => f.accurate && f.relevant).length !== 1 || !(flags[0].accurate && flags[0].relevant)) return null;
    const passage = text.replace("{SRC}", src);
    const nTrue = flags.slice(1).filter(f => f.accurate).length;
    // 2026-10: "catching up" means the trailing one improved. When the gap closed
    // only because the leader got worse, the claim is unsupported (qe-direction-check).
    // The item is still built (same draws) and left out of the data.
    let retired = null;
    if (shape === "narrowed") {
      const t = need.leader === need.hi ? need.lo : need.hi;
      if (!(hiBetter ? data[t][P2] > data[t][P1] : data[t][P2] < data[t][P1])) retired = legacyOnly("catching-up-not-improving");
    }
    const q = makeQ(`Which choice most effectively uses data from the ${src} to complete the statement?`, options[0], options.slice(1),
      `The ${src} shows that ${options[0]}, which is exactly what ${p.last}'s claim needs. ` +
      (nTrue === 3 ? `The other choices are true but don't show what the claim needs.` : nTrue === 0 ? `The other choices don't match the ${src}.`
        : `Of the other choices, ${nTrue === 1 ? "one is true but doesn't" : "two are true but don't"} show what the claim needs, and ${3 - nTrue === 1 ? "one doesn't" : "two don't"} match the ${src}.`), "evidence-data");
    if (!q) return null;
    q.passage = passage;
    q.fig = fig;
    if (atTop) q._before = Object.assign({}, q._before, { fig: makeFig(c.unit) });
    // Keep each choice's structured statement, in the final choice order, for the build's check.
    q._claims = { data, need, better: c.better, stmts: q.options.map(o => stmts[options.indexOf(o)]) };
    if (retired) q._retire = retired;
    return tag(q, shape === "max" ? "easy" : shape === "treated" ? (figKind === "table" ? "medium" : "easy") : shape === "above" ? "medium" : "hard", "ev-data");
  }

  // Independent re-check used by the build on every quantitative-evidence question.
  function checkQuantEvidence(q) {
    const c = q._claims;
    if (!c) return "no structured statements";
    const flags = c.stmts.map(st => qeAccurate(st, c.data) && qeRelevant(st, c.need));
    if (flags.filter(Boolean).length !== 1) return "not exactly one accurate and relevant choice";
    if (!flags[q.correct]) return "the keyed choice is not the accurate, relevant one";
    // Direction: the keyed statement must say "better" in the metric's own direction.
    const key = c.stmts[q.correct], hb = c.better === "higher";
    if (c.better !== "higher" && c.better !== "lower") return "metric has no direction";
    const ok = { change: () => key.dir === (hb ? "rose" : "fell"), every: () => key.dir === (hb ? "rose" : "fell"),
      max: () => hb, min: () => !hb, above: () => key.rel === (hb ? "higher" : "lower"),
      gap: () => c.need.leader === (hb ? key.hi : key.lo) && key.d2 < key.d1 }[key.k];
    if (!ok || !ok()) return "the keyed choice contradicts the claim's direction (" + key.k + ", " + c.better + " is better)";
    // The figure shows the same numbers the statements were checked against.
    const f = q.fig;
    const ents = Object.keys(c.data);
    const get = (e, p) => {
      if (f.type === "table") { const r = f.rows.find(row => row[0] === cap(e)); return r ? Number(r[f.cols.indexOf(p)]) : NaN; }
      if (f.type === "bar") { const s = f.series.find(x => x.name === p); return s ? s.vals[f.cats.indexOf(cap(e))] : NaN; }
      const s = f.series.find(x => x.name === cap(e)); return s ? s.vals[f.xs.indexOf(p)] : NaN;
    };
    for (const e of ents) for (const p of Object.keys(c.data[e])) if (get(e, p) !== c.data[e][p]) return "figure and data disagree at " + e + " " + p;
    return null;
  }


  // ══════════════════════════════════════════════════════════
  // MATH: shared helpers
  // ══════════════════════════════════════════════════════════
  const r1 = (x) => Math.round(x * 10) / 10;
  const deg = (d) => d * Math.PI / 180;
  // Maps math coordinates (y up) into a w × h SVG box (y down), keeping proportions.
  function fitter(pts, w, h, pad) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const sc = Math.min((w - 2 * pad) / ((maxX - minX) || 1), (h - 2 * pad) / ((maxY - minY) || 1));
    const ox = (w - sc * (maxX - minX)) / 2, oy = (h - sc * (maxY - minY)) / 2;
    return (p) => [r1(ox + sc * (p[0] - minX)), r1(h - oy - sc * (p[1] - minY))];
  }
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const add = (a, b, k) => [a[0] + b[0] * (k === undefined ? 1 : k), a[1] + b[1] * (k === undefined ? 1 : k)];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const T = (pt, text, anchor) => ["text", r1(pt[0]), r1(pt[1] + 4.5), text].concat(anchor ? [anchor] : []);
  // Label inside the angle at V between rays to A and B (SVG points).
  function angleLabel(V, A, B, d) { const bis = unit(add(unit(sub(A, V)), unit(sub(B, V)))); return add(V, bis, d); }
  // Label just outside a vertex, away from the centroid.
  function vertexLabel(V, cen, d) { return add(V, unit(sub(V, cen)), d); }
  // Label beside a side's midpoint, away from the centroid.
  function sideLabel(P, Q, cen, d) {
    const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
    const n = unit([-(Q[1] - P[1]), Q[0] - P[0]]);
    const out = (n[0] * (m[0] - cen[0]) + n[1] * (m[1] - cen[1])) >= 0 ? n : [-n[0], -n[1]];
    return add(m, out, d);
  }
  const centroid = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const flat = (pts) => pts.flatMap(p => p);
  const MQ = (q, fig, difficulty, hint) => { if (!q) return null; q.fig = fig; return tag(q, difficulty, hint); };
  // Typed answers must fit the answer box as written (5 characters, 6 with a minus sign).
  const MS = (question, answers, explanation, topic, difficulty, fig, hint) => { if (answers.some(a => String(a).length > (String(a).startsWith("-") ? 6 : 5))) return null; const q = makeSpr(question, answers, explanation, topic, difficulty); q.fig = fig; if (hint) q._hint = hint; return q; };
  const typed = (pct) => ri(1, 100) <= pct;

  // ══════════════════════════════════════════════════════════
  // MATH: geometry figures (Geometry and Trigonometry)
  // ══════════════════════════════════════════════════════════
  const GT = "geo-figures";
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]];

  // Triangle with angles a at the left vertex and b at the right one, drawn to scale.
  function triangleFig(a, b, labels, vnames) {
    const t = Math.sin(deg(b)) / Math.sin(deg(a + b));
    const P = [[0, 0], [1, 0], [t * Math.cos(deg(a)), t * Math.sin(deg(a))]];
    const f = fitter(P, 300, 190, 30);
    const S = P.map(f), cen = centroid(S);
    const items = [["poly", flat(S)]];
    labels.forEach((lab, i) => { if (lab) items.push(T(angleLabel(S[i], S[(i + 1) % 3], S[(i + 2) % 3], lab.length > 3 ? 30 : 24), lab)); });
    if (vnames) vnames.forEach((n, i) => items.push(T(vertexLabel(S[i], cen, 12), n)));
    return { S, items, cen };
  }

  const GEO = [
    // Third angle of a triangle (easy).
    () => {
      const a = ri(30, 95), b = ri(30, 95), c = 180 - a - b;
      if (c < 25) return null;
      const order = shuf([0, 1, 2]);
      const ang = [a, b, c];
      const labels = ang.map((v, i) => (i === order[2] ? "x°" : v + "°"));
      const { items } = triangleFig(a, b, labels);
      const given = ang.filter((_, i) => i !== order[2]);
      const fig = { type: "geo", w: 300, h: 190, items, alt: `A triangle with interior angles labeled ${given[0]}°, ${given[1]}° and x°.` };
      const ex = `The angles of a triangle add up to 180°: x = 180 − ${given[0]} − ${given[1]} = ${ang[order[2]]}.`;
      const ans = ang[order[2]];
      if (typed(30)) return MS("In the triangle shown, what is the value of x?", [String(ans)], ex, GT, "easy", fig, "tri-angles");
      return MQ(makeQ("In the triangle shown, what is the value of x?", ans,
        [why(given[0] + given[1], "angle-sum"), why(180 - given[0], "angle-one"), why(180 - given[1], "angle-one"), 90 - Math.min(...given)].filter(v => wv(v) > 0),
        ex, GT), fig, "easy", "tri-angles");
    },
    // Exterior angle (medium; schematic, so not drawn to scale).
    () => {
      const a = ri(30, 80), b = ri(30, 80);
      if (a + b >= 165 || a === b) return null;
      const askB = ri(0, 1) === 1;
      // Fixed shape: A top, B left, C right, BC extended to D.
      const A = [120, 30], B = [30, 160], C = [200, 160], D = [285, 160];
      const items = [["poly", flat([A, B, C])], ["seg", C[0], C[1], D[0], D[1]],
        T(add(A, [0, -14]), "A"), T(add(B, [-12, 6]), "B"), T(add(C, [0, 18]), "C"), T(add(D, [0, 18]), "D"),
        T(angleLabel(A, B, C, 26), askB ? a + "°" : a + "°"), T(angleLabel(B, A, C, 30), askB ? "y°" : b + "°"), T(angleLabel(C, A, D, 26), askB ? (a + b) + "°" : "x°")];
      const fig = { type: "geo", w: 300, h: 190, items, ns: 1,
        alt: `Triangle ABC with side BC extended past C to point D. Angle A is labeled ${a}°, angle B is labeled ${askB ? "y°" : b + "°"}, and angle ACD, outside the triangle, is labeled ${askB ? (a + b) + "°" : "x°"}. The figure is not drawn to scale.` };
      if (askB) {
        const ex = `An exterior angle equals the sum of the two interior angles that aren't next to it: ${a + b} = ${a} + y, so y = ${b}.`;
        if (typed(30)) return MS("In the figure, point D lies on the line through B and C. What is the value of y?", [String(b)], ex, GT, "medium", fig, "ext-angle");
        return MQ(makeQ("In the figure, point D lies on the line through B and C. What is the value of y?", b,
          [why(180 - (a + b), "ext-interior"), a, 180 - a, (a + b) % 2 === 0 ? (a + b) / 2 : a + b - 10].filter(v => wv(v) > 0 && wv(v) !== b), ex, GT), fig, "medium", "ext-angle");
      }
      const ex = `An exterior angle equals the sum of the two interior angles that aren't next to it: x = ${a} + ${b} = ${a + b}. (Or: angle ACB = 180 − ${a} − ${b} = ${180 - a - b}, and x = 180 − ${180 - a - b} = ${a + b}.)`;
      if (typed(30)) return MS("In the figure, point D lies on the line through B and C. What is the value of x?", [String(a + b)], ex, GT, "medium", fig, "ext-angle");
      return MQ(makeQ("In the figure, point D lies on the line through B and C. What is the value of x?", a + b,
        [why(180 - a - b, "ext-interior"), why(180 - a, "angle-one"), Math.abs(a - b) || a + b + 10], ex, GT), fig, "medium", "ext-angle");
    },
    // Isosceles triangle (medium).
    () => {
      const apexGiven = ri(0, 1) === 1;
      const base = ri(25, 80), apex = 180 - 2 * base;
      if (apex < 20) return null;
      const { S, items } = triangleFig(base, base, apexGiven ? ["x°", "", apex + "°"] : [base + "°", "", "x°"], ["B", "C", "A"]);
      items.push(["tick", S[0][0], S[0][1], S[2][0], S[2][1], 1], ["tick", S[1][0], S[1][1], S[2][0], S[2][1], 1]);
      const fig = { type: "geo", w: 300, h: 190, items,
        alt: `Triangle ABC with tick marks showing that sides AB and AC are equal. ${apexGiven ? `Angle A is labeled ${apex}° and angle B is labeled x°.` : `Angle B is labeled ${base}° and angle A is labeled x°.`}` };
      if (apexGiven) {
        const ex = `AB = AC, so the base angles B and C are equal. They add up to 180 − ${apex} = ${180 - apex}, so x = ${180 - apex} ÷ 2 = ${base}.`;
        if (typed(30)) return MS("In triangle ABC, what is the value of x?", [String(base)], ex, GT, "medium", fig, "iso");
        return MQ(makeQ("In triangle ABC, what is the value of x?", base, [why(180 - apex, "iso-nohalf"), apex, 90 - apex / 2 === base ? base + 10 : 90 - apex / 2, 180 - base], ex, GT), fig, "medium", "iso");
      }
      const ex = `AB = AC, so angle C equals angle B, ${base}°. Then x = 180 − ${base} − ${base} = ${apex}.`;
      if (typed(30)) return MS("In triangle ABC, what is the value of x?", [String(apex)], ex, GT, "medium", fig, "iso");
      return MQ(makeQ("In triangle ABC, what is the value of x?", apex, [why(180 - base, "angle-one"), base, 90 - base > 0 ? 90 - base : apex + 20], ex, GT), fig, "medium", "iso");
    },
    // Right triangle: missing hypotenuse or leg (easy / medium).
    () => {
      const [p0, q0, h0] = choose(TRIPLES), k = choose([1, 1, 2, 3]);
      const [a, b, c] = [p0 * k, q0 * k, h0 * k];
      if (c > 60) return null;
      const findLeg = ri(0, 2) === 0;
      const P = [[0, 0], [b, 0], [0, a]];
      const f = fitter(P, 300, 190, 32), S = P.map(f), cen = centroid(S);
      const items = [["poly", flat(S)], ["right", S[0][0], S[0][1], 1, 0, 0, -1],
        T(sideLabel(S[0], S[2], cen, 14), findLeg ? "x" : String(a)), T(sideLabel(S[0], S[1], cen, 14), String(b)), T(sideLabel(S[1], S[2], cen, 14), findLeg ? String(c) : "x")];
      const fig = { type: "geo", w: 300, h: 190, items,
        alt: findLeg ? `A right triangle with one leg labeled ${b}, the other leg labeled x, and the hypotenuse labeled ${c}.` : `A right triangle with legs labeled ${a} and ${b} and the hypotenuse labeled x.` };
      if (findLeg) {
        const ex = `By the Pythagorean theorem, x² + ${b}² = ${c}², so x² = ${c * c} − ${b * b} = ${a * a} and x = ${a}.`;
        if (typed(35)) return MS("In the right triangle shown, what is the value of x?", [String(a)], ex, GT, "medium", fig, "pyth");
        return MQ(makeQ("In the right triangle shown, what is the value of x?", a, [c - b, c + b, a * a], ex, GT), fig, "medium", "pyth");
      }
      const ex = `By the Pythagorean theorem, x² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so x = ${c}.`;
      if (typed(35)) return MS("In the right triangle shown, what is the value of x?", [String(c)], ex, GT, "easy", fig, "pyth");
      return MQ(makeQ("In the right triangle shown, what is the value of x?", c, [why(a + b, "pyth-add"), why(c * c, "pyth-nosqrt"), Math.abs(b - a) || c + 1], ex, GT), fig, "easy", "pyth");
    },
    // Trigonometric ratios in a right triangle (hard).
    () => {
      const [p0, q0, h0] = choose(TRIPLES.filter(t => t[0] !== t[1])), k = choose([1, 1, 2]);
      const [ac, bc, ab] = [p0 * k, q0 * k, h0 * k];     // legs AC and BC, hypotenuse AB; right angle at C
      const C = [0, 0], A = [bc, 0], B = [0, ac];         // AC is horizontal (length bc), BC vertical (length ac)
      const f = fitter([C, A, B], 300, 190, 32), S = [C, A, B].map(f), cen = centroid(S);
      const items = [["poly", flat(S)], ["right", S[0][0], S[0][1], 1, 0, 0, -1],
        T(vertexLabel(S[0], cen, 12), "C"), T(vertexLabel(S[1], cen, 12), "A"), T(vertexLabel(S[2], cen, 12), "B"),
        T(sideLabel(S[0], S[1], cen, 14), String(bc)), T(sideLabel(S[0], S[2], cen, 14), String(ac)), T(sideLabel(S[1], S[2], cen, 14), String(ab))];
      const fig = { type: "geo", w: 300, h: 190, items,
        alt: `Right triangle ABC with the right angle at C. Side AC is ${bc}, side BC is ${ac}, and the hypotenuse AB is ${ab}.` };
      const at = choose(["A", "B"]);
      const opp = at === "A" ? ac : bc, adj = at === "A" ? bc : ac;
      const fn = choose(["sin", "cos", "tan"]);
      const ratio = { "o-h": [opp, ab], "a-h": [adj, ab], "o-a": [opp, adj], "a-o": [adj, opp], "h-o": [ab, opp], "h-a": [ab, adj] };
      const keyCode = fn === "sin" ? "o-h" : fn === "cos" ? "a-h" : "o-a";
      const [n, d] = ratio[keyCode];
      const name = { sin: "sine", cos: "cosine", tan: "tangent" }[fn];
      const ex = `The ${name} of angle ${at} is ${fn === "sin" ? "opposite ÷ hypotenuse" : fn === "cos" ? "adjacent ÷ hypotenuse" : "opposite ÷ adjacent"}. ` +
        `From angle ${at}, the opposite side is ${at === "A" ? "BC" : "AC"} = ${opp}, the adjacent side is ${at === "A" ? "AC" : "BC"} = ${adj} and the hypotenuse is ${ab}, so ${fn} ${at} = ${n}/${d}${ft(n, d) !== n + "/" + d ? " = " + frac(n, d) : ""}.`;
      // 2026-10 re-audit: one ratio read off a labeled triangle (medium, was hard).
      if (typed(30)) return MS(`In right triangle ABC, what is the value of ${fn} ${at}?`, [frac(n, d)], ex, GT, "medium", fig, "trig");
      const wrongs = shuf(Object.keys(ratio).filter(c => c !== keyCode)).map(c => why(frac(...ratio[c]), "trig-" + c));
      return MQ(makeQ(`In right triangle ABC, what is the value of ${fn} ${at}?`, frac(n, d), wrongs, ex, GT), fig, "medium", "trig");
    },
    // Parallel lines cut by a transversal (easy / medium).
    () => {
      let phi = ri(35, 145);
      if (Math.abs(phi - 90) < 12) return null;
      const P1 = [150 + 45 / Math.tan(deg(phi)), 60], P2 = [150 - 45 / Math.tan(deg(phi)), 150];
      const dir = [Math.cos(deg(phi)), -Math.sin(deg(phi))];
      const top = add(P1, dir, 45), bot = add(P2, dir, -45);
      // Quadrant (0 UR, 1 UL, 2 LL, 3 LR) bisector directions and measures.
      const meas = [phi, 180 - phi, phi, 180 - phi];
      const bis = [phi / 2, (phi + 180) / 2, 180 + phi / 2, (phi + 180) / 2 + 180];
      const at = (P, qd) => add(P, [Math.cos(deg(bis[qd])), -Math.sin(deg(bis[qd]))], 21);
      const qa = ri(0, 3), qx = ri(0, 3);
      const items = [["seg", 15, 60, 285, 60, 1], ["seg", 15, 150, 285, 150, 1], ["seg", r1(bot[0]), r1(bot[1]), r1(top[0]), r1(top[1]), 1],
        T([293, 60], "ℓ", "start"), T([293, 150], "m", "start"), T(add(top, dir, 10), "t"),
        T(at(P1, qa), meas[qa] + "°"), T(at(P2, qx), "x°")];
      const fig = { type: "geo", w: 310, h: 210, items,
        alt: `Parallel lines ℓ and m are crossed by line t. Where t crosses ℓ, the angle ${["above ℓ to the right of t", "above ℓ to the left of t", "below ℓ to the left of t", "below ℓ to the right of t"][qa]} is labeled ${meas[qa]}°. Where t crosses m, the angle ${["above m to the right of t", "above m to the left of t", "below m to the left of t", "below m to the right of t"][qx]} is labeled x°.` };
      const ans = meas[qx], given = meas[qa], same = ans === given;
      const ex = same
        ? `Where a line crosses two parallel lines, the acute angles are all equal and the obtuse angles are all equal. Both marked angles are ${given < 90 ? "acute" : "obtuse"}, so x = ${given}.`
        : `Where a line crosses two parallel lines, every acute angle formed is equal, every obtuse angle is equal, and an acute and an obtuse angle add up to 180°. One marked angle is acute and the other obtuse, so x = 180 − ${given} = ${ans}.`;
      const diff = same && (qa === qx || qa === (qx + 2) % 4) ? "easy" : "medium";
      const Q = "In the figure, line ℓ is parallel to line m. What is the value of x?";
      if (typed(25)) return MS(Q, [String(ans)], ex, GT, diff, fig, "parallel");
      return MQ(makeQ(Q, ans, [why(same ? 180 - given : given, same ? "par-supp" : "par-equal"), 90 - Math.min(ans, 180 - ans), 2 * Math.min(ans, 180 - ans) !== ans ? 2 * Math.min(ans, 180 - ans) : ans + 10], ex, GT), fig, diff, "parallel");
    },
    // Angle between parallel lines at a point between them (hard; schematic).
    () => {
      const a = ri(25, 70), b = ri(25, 70);
      const P = [205, 105], A = [80, 40], B = [60, 170];
      const items = [["seg", 15, 40, 285, 40, 1], ["seg", 15, 170, 285, 170, 1], ["seg", A[0], A[1], P[0], P[1]], ["seg", B[0], B[1], P[0], P[1]],
        T([293, 40], "ℓ", "start"), T([293, 170], "m", "start"),
        T(angleLabel(A, [A[0] + 60, A[1]], P, 56), a + "°"), T(angleLabel(B, [B[0] + 60, B[1]], P, 58), b + "°"), T(angleLabel(P, A, B, 30), "x°")];
      const fig = { type: "geo", w: 310, h: 200, items, ns: 1,
        alt: `Parallel lines ℓ and m. A segment goes from a point on ℓ down to a point P between the lines, and another goes from P down to a point on m; both points on the lines are to the left of P. At ℓ, the angle between ℓ (to the right) and the segment is ${a}°. At m, the angle between m (to the right) and the segment is ${b}°. The angle at P between the two segments is x°. The figure is not drawn to scale.` };
      const ex = `Draw a line through P parallel to ℓ and m. It splits the angle at P into two parts, each an alternate interior angle with one of the marked angles: ${a}° and ${b}°. So x = ${a} + ${b} = ${a + b}.`;
      const Q = "In the figure, line ℓ is parallel to line m. What is the value of x?";
      if (typed(30)) return MS(Q, [String(a + b)], ex, GT, "hard", fig, "zigzag");
      return MQ(makeQ(Q, a + b, [180 - a - b, 360 - a - b, Math.abs(a - b) || a + b + 20], ex, GT), fig, "hard", "zigzag");
    },
    // Arc length from a central angle (medium).
    () => {
      const r = ri(2, 12), th = choose([30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 150]);
      if ((th * r) % 180 !== 0 || th * r / 180 < 2) return null;
      const arc = th * r / 180;
      const cx = 150, cy = 105, R = 78;
      const a0 = ri(0, 60), a1 = a0 + th;
      const A = [cx + R * Math.cos(deg(a0)), cy - R * Math.sin(deg(a0))], B = [cx + R * Math.cos(deg(a1)), cy - R * Math.sin(deg(a1))];
      const items = [["circle", cx, cy, R], ["seg", cx, cy, r1(A[0]), r1(A[1])], ["seg", cx, cy, r1(B[0]), r1(B[1])], ["dot", cx, cy],
        T([cx - 4, cy + 16], "O"), T(add(A, unit(sub(A, [cx, cy])), 12), "A"), T(add(B, unit(sub(B, [cx, cy])), 12), "B"),
        T(angleLabel([cx, cy], A, B, th < 60 ? 34 : 24), th + "°"), T(sideLabel([cx, cy], A, B, 10), String(r))];
      const fig = { type: "geo", w: 300, h: 210, items, alt: `A circle with center O. Radii OA and OB form a central angle of ${th}°. Radius OA is labeled ${r}.` };
      const ex = `The arc is ${th}/360 of the circumference. The circumference is 2π(${r}) = ${piStr(2 * r)}, so arc AB = ${th}/360 × ${piStr(2 * r)} = ${piStr(arc)}.`;
      if (typed(35)) return MS(`In the circle shown, O is the center. The length of minor arc AB is kπ. What is the value of k?`, [String(arc)], ex, GT, "medium", fig, "geo-arc");
      const sector = (th * r * r) % 360 === 0 ? th * r * r / 360 : null;
      return MQ(makeQ("In the circle shown, O is the center. What is the length of minor arc AB?", piStr(arc),
        [sector !== null && sector !== arc ? why(piStr(sector), "arc-sector") : null, why(piStr(2 * r), "arc-whole"), (th * r) % 360 === 0 && th * r / 360 !== arc ? why(piStr(th * r / 360), "arc-pi-r") : null, piStr(arc * 2), piStr(arc + 1)].filter(Boolean),
        ex, GT), fig, "medium", "geo-arc");
    },
    // Inscribed angle (medium).
    () => {
      const th = 2 * ri(20, 80);
      const cx = 150, cy = 105, R = 78;
      const a0 = 200 + ri(0, 40), a1 = a0 + th;
      const pt = (ang) => [cx + R * Math.cos(deg(ang)), cy - R * Math.sin(deg(ang))];
      const A = pt(a0), B = pt(a1), C = pt(a0 + th + (360 - th) / 2 + ri(-20, 20));
      const items = [["circle", cx, cy, R], ["seg", cx, cy, r1(A[0]), r1(A[1])], ["seg", cx, cy, r1(B[0]), r1(B[1])], ["seg", r1(C[0]), r1(C[1]), r1(A[0]), r1(A[1])], ["seg", r1(C[0]), r1(C[1]), r1(B[0]), r1(B[1])], ["dot", cx, cy],
        T(add([cx, cy], unit(sub([cx, cy], centroid([A, B]))), 14), "O"), T(add(A, unit(sub(A, [cx, cy])), 12), "A"), T(add(B, unit(sub(B, [cx, cy])), 12), "B"), T(add(C, unit(sub(C, [cx, cy])), 12), "C"),
        T(angleLabel([cx, cy], A, B, 24), th + "°"), T(angleLabel(C, A, B, 30), "x°")];
      const fig = { type: "geo", w: 300, h: 210, items, alt: `A circle with center O and points A, B and C on the circle. Central angle AOB is ${th}°. Angle ACB, with its vertex C on the circle, is x°.` };
      const ex = `Angle ACB is an inscribed angle that cuts off the same arc AB as central angle AOB, so it is half as large: x = ${th} ÷ 2 = ${th / 2}.`;
      const Q = "In the figure, O is the center of the circle. What is the value of x?";
      if (typed(30)) return MS(Q, [String(th / 2)], ex, GT, "medium", fig, "inscribed");
      return MQ(makeQ(Q, th / 2, [why(th, "insc-central"), 180 - th / 2, 180 - th > 0 && 180 - th !== th / 2 ? 180 - th : th / 2 + 15, 2 * th < 180 ? 2 * th : th / 2 + 10], ex, GT), fig, "medium", "inscribed");
    },
    // Chord length from the distance to the center (hard).
    () => {
      const [p0, q0, h0] = choose(TRIPLES), k = choose([1, 1, 2]);
      let [d, half, r] = [p0 * k, q0 * k, h0 * k];
      if (ri(0, 1)) [d, half] = [half, d];
      const cx = 150, cy = 100, R = 82;
      const dd = R * d / r, hh = R * half / r;
      const M = [cx, cy + dd], A = [cx - hh, cy + dd], B = [cx + hh, cy + dd];
      const items = [["circle", cx, cy, R], ["seg", r1(A[0]), r1(A[1]), r1(B[0]), r1(B[1])], ["seg", cx, cy, cx, r1(M[1])], ["seg", cx, cy, r1(B[0]), r1(B[1])], ["dot", cx, cy],
        ["right", cx, r1(M[1]), 1, 0, 0, -1], T([cx - 12, cy - 6], "O"), T(add(A, [-10, 6]), "A"), T(add(B, [10, 6]), "B"),
        T([cx - 9, r1((cy + M[1]) / 2)], String(d), "end"), T(sideLabel([cx, cy], B, M, 11), String(r))];
      const fig = { type: "geo", w: 300, h: 200, items, alt: `A circle with center O and a chord AB. A segment from O meets AB at a right angle and has length ${d}. Radius OB has length ${r}.` };
      const ex = `The perpendicular from the center bisects the chord. In the right triangle with hypotenuse OB = ${r} and leg ${d}, the other leg is √(${r}² − ${d}²) = √${r * r - d * d} = ${half}. So AB = 2 × ${half} = ${2 * half}.`;
      const Q = "In the figure, O is the center of the circle. What is the length of chord AB?";
      if (typed(35)) return MS(Q, [String(2 * half)], ex, GT, "hard", fig, "chord");
      return MQ(makeQ(Q, 2 * half, [why(half, "chord-half"), r + d, 2 * r], ex, GT), fig, "hard", "chord");
    },
    // Shaded sector (hard).
    () => {
      const r = ri(2, 12), th = choose([30, 36, 40, 45, 60, 72, 90, 120, 135, 150, 240, 270]);
      if ((th * r * r) % 360 !== 0 || th * r * r / 360 < 2) return null;
      const area = th * r * r / 360;
      const cx = 150, cy = 105, R = 78, a0 = ri(0, 40);
      const arcPts = []; for (let i = 0; i <= 24; i++) { const g = a0 + th * i / 24; arcPts.push([r1(cx + R * Math.cos(deg(g))), r1(cy - R * Math.sin(deg(g)))]); }
      const A = arcPts[0], B = arcPts[24];
      const items = [["shade", flat([[cx, cy]].concat(arcPts))], ["circle", cx, cy, R], ["seg", cx, cy, A[0], A[1]], ["seg", cx, cy, B[0], B[1]], ["dot", cx, cy],
        T(add([cx, cy], unit(sub([cx, cy], arcPts[12])), 14), "O"), T(angleLabel([cx, cy], A, B, th > 180 ? -22 : 26), th + "°"), T(sideLabel([cx, cy], A, B, th > 180 ? -10 : 10), String(r))];
      const fig = { type: "geo", w: 300, h: 210, items, alt: `A circle with center O and radius ${r}. A sector with a central angle of ${th}° is shaded.` };
      const ex = `The shaded sector is ${th}/360 of the circle. The circle's area is π(${r})² = ${piStr(r * r)}, so the sector's area is ${th}/360 × ${piStr(r * r)} = ${piStr(area)}.`;
      if (typed(30)) return MS("In the figure, O is the center of the circle. The area of the shaded sector is kπ. What is the value of k?", [String(area)], ex, GT, "hard", fig, "sector");
      const arcLen = (th * r) % 180 === 0 ? th * r / 180 : null;
      return MQ(makeQ("In the figure, O is the center of the circle. What is the area of the shaded sector?", piStr(area),
        [arcLen !== null && arcLen !== area ? why(piStr(arcLen), "sector-arc") : null, why(piStr(r * r), "sector-whole"), piStr(area * 2), piStr(area + r)].filter(Boolean), ex, GT), fig, "hard", "sector");
    },
    // L-shaped figure: area (medium) or perimeter (hard).
    () => {
      const W = ri(8, 20), H = ri(7, 18), w = ri(2, W - 4), hh = ri(2, H - 3);
      const P = [[0, 0], [W, 0], [W, H - hh], [W - w, H - hh], [W - w, H], [0, H]];
      const f = fitter(P, 300, 200, 34), S = P.map(f), cen = [f([W / 2, H / 2])[0], f([W / 2, H / 2])[1]];
      const perim = ri(0, 1) === 1;
      const items = [["poly", flat(S)], T(sideLabel(S[0], S[1], cen, 14), String(W)), T(sideLabel(S[5], S[0], cen, 16), String(H))];
      const rights = [[0, 1, 0, 0, -1], [1, -1, 0, 0, -1], [5, 1, 0, 0, 1]];
      for (const [i, ux, uy, vx, vy] of rights) items.push(["right", S[i][0], S[i][1], ux, uy, vx, vy]);
      let alt, Q, ans, ex, wrongs, diff, hint;
      if (perim) {
        items.push(T(sideLabel(S[2], S[3], [S[2][0] - 10, S[2][1] + 30], 12), String(w)), T(sideLabel(S[3], S[4], [S[3][0] + 30, S[3][1] + 10], 12), String(hh)));
        alt = `An L-shaped figure made by removing ${an(w)} by ${hh} rectangle from the top right corner of ${an(W)} by ${H} rectangle. The bottom side is ${W}, the left side is ${H}, and the two sides of the cut-out corner are ${w} and ${hh}. All angles are right angles.`;
        Q = "In the figure, all angles are right angles. What is the perimeter of the figure?";
        ans = 2 * (W + H);
        ex = `Slide the two inner sides of the cut-out (${w} and ${hh}) outward: they fill exactly the missing parts of the top and right sides. So the perimeter is the same as the ${W} by ${H} rectangle's: 2(${W} + ${H}) = ${ans}.`;
        wrongs = [why(2 * (W + H) - w - hh, "l-perim-sub"), W + H + w + hh, W * H - w * hh];
        diff = "hard"; hint = "l-perim";
      } else {
        items.push(T(sideLabel(S[4], S[5], cen, 14), String(W - w)), T(sideLabel(S[1], S[2], cen, 16), String(H - hh)));
        alt = `An L-shaped figure: ${an(W)} by ${H} rectangle with a rectangle removed from its top right corner. The bottom side is ${W}, the left side is ${H}, the top side is ${W - w}, and the right side is ${H - hh}. All angles are right angles.`;
        Q = "In the figure, all angles are right angles. What is the area of the figure?";
        ans = W * H - w * hh;
        ex = `The full rectangle is ${W} × ${H} = ${W * H}. The missing corner is (${W} − ${W - w}) by (${H} − ${H - hh}), that is ${w} × ${hh} = ${w * hh}. So the area is ${W * H} − ${w * hh} = ${ans}.`;
        wrongs = [why(W * H, "l-noremove"), why(2 * (W + H), "perim-not-area"), W * H - (W - w) * (H - hh)];
        diff = "medium"; hint = "l-shape";
      }
      const fig = { type: "geo", w: 300, h: 200, items, alt };
      if (typed(30)) return MS(Q, [String(ans)], ex, GT, diff, fig, hint);
      return MQ(makeQ(Q, ans, wrongs, ex, GT), fig, diff, hint);
    },
    // Square with an inscribed circle; the region outside the circle is shaded (hard).
    () => {
      const s = 2 * ri(2, 9), r = s / 2;
      const x0 = 70, y0 = 20, L = 160;
      const items = [["shade", [x0, y0, x0 + L, y0, x0 + L, y0 + L, x0, y0 + L]], ["hole", x0 + L / 2, y0 + L / 2, L / 2], ["poly", [x0, y0, x0 + L, y0, x0 + L, y0 + L, x0, y0 + L]],
        ["circle", x0 + L / 2, y0 + L / 2, L / 2], T([x0 + L / 2, y0 + L + 16], String(s))];
      const fig = { type: "geo", w: 300, h: 200, items, alt: `A square with side length ${s} and a circle inside it that touches all four sides. The region inside the square but outside the circle is shaded.` };
      const sq = s * s;
      const ex = `The circle's diameter equals the square's side, ${s}, so its radius is ${r} and its area is π(${r})² = ${piStr(r * r)}. Shaded area = square − circle = ${sq} − ${piStr(r * r)}.`;
      return MQ(makeQ("In the figure, a circle is inscribed in a square. What is the area of the shaded region?", `${sq} − ${piStr(r * r)}`,
        [why(`${sq} − ${piStr(sq)}`, "circ-r-side"), why(`${sq} − ${piStr(s)}`, "circ-diam-area"), `${4 * s} − ${piStr(r * r)}`], ex, GT), fig, "hard", "shaded");
    },
  ];
  function piStr(c) { return c === 1 ? "π" : c + "π"; }
  function wv(w) { return w && w.__why ? w.v : w; }

  // ══════════════════════════════════════════════════════════
  // MATH: graphs of lines (Algebra) and parabolas (Advanced Math)
  // ══════════════════════════════════════════════════════════
  // Equation text as the test prints it: y = 2x + 3, y = −x, y = (2/3)x − 1, y = 4.
  function coefText(p, q) {
    const n = Math.abs(p), sg = p < 0 ? "−" : "";
    if (q === 1) return n === 1 ? sg : sg + n;
    return sg + "(" + n + "/" + q + ")";
  }
  function lineText(p, q, b, lhs) {
    const g = gcdInt(p, q) || 1; p /= g; q /= g;
    if (q < 0) { p = -p; q = -q; }
    const head = (lhs || "y") + " = ";
    if (p === 0) return head + minus(b);
    return head + coefText(p, q) + "x" + (b > 0 ? " + " + b : b < 0 ? " − " + Math.abs(b) : "");
  }
  const SLOPES = [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [3, 2], [-3, 2], [4, 1], [-4, 1], [3, 4], [-3, 4]];
  const WIN6 = [-6, 6, 1], WIN8 = [-8, 8, 1];
  // Whole-number points of y = (p/q)x + b inside a window.
  function latticeOn(p, q, b, win) {
    const out = [];
    for (let x = win[0]; x <= win[1]; x++) { if ((p * x) % q !== 0) continue; const y = p * x / q + b; if (y >= win[0] && y <= win[1]) out.push([x, y]); }
    return out;
  }
  const LG = "line-graphs";
  const LINES = [
    // Which equation defines the graphed line? (easy for whole-number slopes, else medium)
    () => {
      const [p, q] = choose(SLOPES), b = ri(-4, 4);
      const win = choose([WIN6, WIN8]);
      if (latticeOn(p, q, b, win).length < 3) return null;
      const fig = { type: "xy", x: win, y: win, curves: [{ k: "line", m: p / q, b }] };
      const key = lineText(p, q, b);
      const wrongs = [why(lineText(-p, q, b), "line-slope-sign")];
      if (b !== 0) wrongs.push(why(lineText(p, q, -b), "line-int-sign"));
      if (Math.abs(p) !== Math.abs(q)) wrongs.push(why(lineText(q * Math.sign(p), Math.abs(p), b), "line-recip"));
      if (q === 1 && b !== 0 && b !== p) wrongs.push(why(lineText(b, 1, p), "line-swap"));
      wrongs.push(lineText(p, q, b + (b >= 0 ? 1 : -1)), lineText(2 * p, q, b), lineText(p, q, b - (b >= 0 ? 2 : -2)));
      const pts = latticeOn(p, q, b, win);
      const [A, B] = [pts[0], pts[pts.length - 1]];
      const ex = `The line crosses the y-axis at (0, ${minus(b)}), so the y-intercept is ${minus(b)}. It passes through (${minus(A[0])}, ${minus(A[1])}) and (${minus(B[0])}, ${minus(B[1])}), so its slope is (${minus(B[1])} − ${A[1] < 0 ? "(" + minus(A[1]) + ")" : A[1]}) ÷ (${minus(B[0])} − ${A[0] < 0 ? "(" + minus(A[0]) + ")" : A[0]}) = ${ft(B[1] - A[1], B[0] - A[0])}. So ${key}.`;
      return MQ(makeQ("Which equation could define the line shown in the xy-plane?", key, wrongs, ex, LG), fig, q === 1 ? "easy" : "medium", "line-eq");
    },
    // y-intercept (easy).
    () => {
      const [p, q] = choose(SLOPES), b = nonzero(-5, 5);
      if (latticeOn(p, q, b, WIN6).length < 3) return null;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }] };
      const ex = `The y-intercept is where the line crosses the y-axis, where x = 0. The line crosses it at (0, ${minus(b)}).`;
      if (typed(50)) return MS("The line shown in the xy-plane crosses the y-axis at the point (0, b). What is the value of b?", [String(b)], ex, LG, "easy", fig, "yint");
      return MQ(makeQ("What is the y-intercept of the line shown in the xy-plane?", `(0, ${minus(b)})`,
        [why(`(${minus(b)}, 0)`, "coords-swap"), `(0, ${minus(-b)})`, `(0, ${minus(b + (b > 0 ? 1 : -1))})`], ex, LG), fig, "easy", "yint");
    },
    // Slope (medium, typed).
    () => {
      const [p, q] = choose(SLOPES), b = ri(-4, 4);
      const pts = latticeOn(p, q, b, WIN6);
      if (pts.length < 3) return null;
      const [A, B] = [pts[0], pts[pts.length - 1]];
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }] };
      const ex = `Two points on the line are (${minus(A[0])}, ${minus(A[1])}) and (${minus(B[0])}, ${minus(B[1])}). Slope = change in y ÷ change in x = ${B[1] - A[1]} ÷ ${B[0] - A[0]} = ${ft(B[1] - A[1], B[0] - A[0])}.`.replace(/(\d)−/g, "$1 −");
      if (typed(65)) return MS("What is the slope of the line shown in the xy-plane?", [frac(p, q)], ex, LG, "medium", fig, "slope");
      return MQ(makeQ("What is the slope of the line shown in the xy-plane?", frac(p, q), [why(frac(-p, q), "slope-sign"), why(frac(q, p), "line-recip"), frac(p * 2, q)], ex, LG), fig, "medium", "slope");
    },
    // x-intercept (medium, typed).
    () => {
      const [p, q] = choose(SLOPES);
      const x0 = q * ri(-2, 2);
      if (x0 === 0) return null;
      const b = -p * x0 / q;
      if (!Number.isInteger(b) || Math.abs(b) > 5 || latticeOn(p, q, b, WIN6).length < 3) return null;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }] };
      const ex = `The x-intercept is where the line crosses the x-axis, where y = 0. The line crosses it at (${minus(x0)}, 0), so c = ${minus(x0)}.`;
      return MS("The line shown in the xy-plane crosses the x-axis at the point (c, 0). What is the value of c?", [String(x0)], ex, LG, "medium", fig, "xint");
    },
    // Solution of a system from two graphed lines (medium).
    () => {
      const h0 = ri(-4, 4), k0 = ri(-4, 4);
      const [p1, q1] = choose(SLOPES), [p2, q2] = choose(SLOPES);
      if (p1 * q2 === p2 * q1) return null;
      const b1 = k0 - p1 * h0 / q1, b2 = k0 - p2 * h0 / q2;
      if (!Number.isInteger(b1) || !Number.isInteger(b2) || Math.abs(b1) > 6 || Math.abs(b2) > 6 || b1 === b2) return null;
      if (latticeOn(p1, q1, b1, WIN6).length < 3 || latticeOn(p2, q2, b2, WIN6).length < 3) return null;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p1 / q1, b: b1 }, { k: "line", m: p2 / q2, b: b2 }] };
      const ex = `The solution of a system is the point where the two graphs meet. The lines intersect at (${minus(h0)}, ${minus(k0)}).`;
      if (typed(30)) return MS("The graphs of two linear equations are shown in the xy-plane. If (x, y) is the solution of the system of the two equations, what is the value of x + y?", [String(h0 + k0)], ex + (h0 === 0 || k0 === 0 ? ` So x + y = ${minus(h0 + k0)}.` : ` So x + y = ${minus(h0)} + ${k0 < 0 ? "(" + minus(k0) + ")" : k0} = ${minus(h0 + k0)}.`), LG, "medium", fig, "sys-graph");
      const pt = (x, y) => `(${minus(x)}, ${minus(y)})`;
      return MQ(makeQ("The graphs of two linear equations are shown in the xy-plane. What is the solution (x, y) of the system of the two equations?", pt(h0, k0),
        [h0 !== k0 ? why(pt(k0, h0), "coords-swap") : null, why(pt(0, b1), "sys-yint"), why(pt(0, b2), "sys-yint"), pt(h0, -k0), pt(-h0, k0)].filter(Boolean), ex, LG), fig, "medium", "sys-graph");
    },
    // A value far outside the window: needs the equation (hard, typed).
    () => {
      const [p, q] = choose(SLOPES), b = ri(-4, 4);
      if (latticeOn(p, q, b, WIN6).length < 3) return null;
      const X = q * ri(4, 12) * (ri(0, 1) ? 1 : -1);
      if (Math.abs(X) <= 6) return null;
      const Y = p * X / q + b;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }] };
      const ex = `From the graph, the slope is ${ft(p, q)} and the y-intercept is ${minus(b)}, so f(x) = ${lineText(p, q, b).slice(4)}. Then f(${minus(X)}) = ${ft(p, q)} × ${X < 0 ? "(" + minus(X) + ")" : X}${b > 0 ? " + " + b : b < 0 ? " − " + Math.abs(b) : ""} = ${minus(Y)}.`;
      if (String(Y).length > 5) return null;
      return MS(`The graph of the linear function f is shown in the xy-plane. What is the value of f(${minus(X)})?`, [String(Y)], ex, LG, "hard", fig, "line-eq");
    },
    // Perpendicular line through a marked point (hard, typed).
    () => {
      const [p, q] = choose(SLOPES.filter(s => Math.abs(s[0]) <= 3)), b = ri(-3, 3);
      if (latticeOn(p, q, b, WIN6).length < 3) return null;
      const px = ri(-5, 5), py = ri(-5, 5);
      if (py * q === p * px + b * q) return null;
      // Perpendicular slope −q/p through (px, py): intercept py + (q/p)px.
      const num = py * p + q * px, den = p;
      const yi = frac(num, den);
      if (yi.length > 5) return null;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }], pts: [[px, py, "P"]] };
      const ex = `The line shown has slope ${ft(p, q)}, so a perpendicular line has slope ${ft(-q, p)} (the negative reciprocal). Through P(${minus(px)}, ${minus(py)}): ${minus(py)} = ${ft(-q, p)} × ${px < 0 ? "(" + minus(px) + ")" : px} + c, so c = ${yi}.`;
      return MS("In the xy-plane, line k (not shown) is perpendicular to the line shown and passes through point P. What is the y-coordinate of the y-intercept of line k?", [yi], ex, LG, "hard", fig, "perp");
    },
    // Vertical shift of the graphed line (hard).
    () => {
      const [p, q] = choose(SLOPES), b = ri(-3, 3), c = nonzero(-5, 5);
      if (latticeOn(p, q, b, WIN6).length < 3) return null;
      const fig = { type: "xy", x: WIN6, y: WIN6, curves: [{ k: "line", m: p / q, b }], name: "y = f(x)" };
      const g = (pp, qq, bb) => lineText(pp, qq, bb, "g(x)");
      const ex = `The graph shows f(x) = ${lineText(p, q, b).slice(4)}. ${c > 0 ? "Adding " + c + " to" : "Subtracting " + Math.abs(c) + " from"} every output moves the graph ${Math.abs(c)} unit${Math.abs(c) === 1 ? "" : "s"} ${c > 0 ? "up" : "down"} but keeps its slope: g(x) = ${g(p, q, b + c).slice(7)}.`;
      return MQ(makeQ(`The graph of y = f(x) is shown in the xy-plane. The function g is defined by g(x) = f(x) ${c > 0 ? "+ " + c : "− " + Math.abs(c)}. Which equation defines g?`, g(p, q, b + c),
        [why(g(p, q, b - c), "shift-sign"), why(g(p * 1 + c * q, q, b), "shift-slope"), g(-p, q, b + c)], ex, LG), fig, "hard", "shift");
    },
  ];

  // Parabolas y = a(x − h)² + k with a in {±1, ±2, ±1/2}, drawn in a 16 × 16 window.
  function quadText(an, ad, h, k, lhs) {
    const head = (lhs || "y") + " = ";
    const co = coefText(an, ad);
    const sq = h === 0 ? "x²" : "(x " + (h > 0 ? "− " + h : "+ " + Math.abs(h)) + ")²";
    return head + (co === "" ? "" : co === "−" ? "−" : co) + sq + (k > 0 ? " + " + k : k < 0 ? " − " + Math.abs(k) : "");
  }
  function factText(an, ad, r1x, r2x) {
    const fac = (r) => (r === 0 ? "x" : "(x " + (r > 0 ? "− " + r : "+ " + Math.abs(r)) + ")");
    const g = gcdInt(an, ad) || 1;
    const co = coefText(an / g, ad / g);
    const [u, v] = r1x === 0 ? [fac(r1x), fac(r2x)] : r2x === 0 ? [fac(r2x), fac(r1x)] : [fac(r1x), fac(r2x)];
    return "y = " + (co === "−" ? "−" : co) + u + v;
  }
  const AS = [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]];
  function parabola() {
    const [an, ad] = choose(AS), h = ri(-3, 3);
    const k = an > 0 ? ri(-7, 1) : ri(-1, 7);
    const pts = [];
    for (let x = -8; x <= 8; x++) { const y = an * (x - h) * (x - h) / ad + k; if (Number.isInteger(y) && Math.abs(y) <= 8) pts.push([x, y]); }
    if (pts.length < 5) return null;
    return { an, ad, h, k, a: an / ad, pts };
  }
  const PG = "parabola-graphs";
  const PARAB = [
    // Vertex form (medium).
    () => {
      const P = parabola(); if (!P) return null;
      const { an, ad, h, k } = P;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }] };
      const key = quadText(an, ad, h, k);
      const wrongs = [why(quadText(-an, ad, h, k), "par-open")];
      if (h !== 0) wrongs.push(why(quadText(an, ad, -h, k), "vx-sign"));
      if (k !== 0) wrongs.push(why(quadText(an, ad, h, -k), "vy-sign"));
      wrongs.push(quadText(an * (ad === 2 ? 1 : 2), 1, h, k), quadText(an, ad, h, k + 2));
      const pt = P.pts.find(p => p[0] !== h);
      const ex = `The vertex is (${minus(h)}, ${minus(k)}) and the parabola opens ${an > 0 ? "up" : "down"}, so y = a${h === 0 ? "x²" : "(x " + (h > 0 ? "− " + h : "+ " + Math.abs(h)) + ")²"}${k > 0 ? " + " + k : k < 0 ? " − " + Math.abs(k) : ""} with a ${an > 0 ? "> 0" : "< 0"}. The graph passes through (${minus(pt[0])}, ${minus(pt[1])}), which gives a = ${ft(an, ad)}. So ${key}.`;
      return MQ(makeQ("Which equation could define the parabola shown in the xy-plane?", key, wrongs, ex, PG), fig, "medium", "par-vertex");
    },
    // Factored form (hard).
    () => {
      const [an, ad] = choose(AS), r1x = ri(-6, 4), gap = choose([2, 4, 6]), r2x = r1x + gap;
      if (r2x > 6) return null;
      const h = (r1x + r2x) / 2, k = -an * (gap / 2) * (gap / 2) / ad;
      if (Math.abs(k) > 7 || !Number.isInteger(k)) return null;
      // "−(1/2)x(x − 4)" is avoided: a fraction in front of a bare x reads poorly.
      if (ad !== 1 && (r1x === 0 || r2x === 0)) return null;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: an / ad, h, v: k }] };
      const key = factText(an, ad, r1x, r2x);
      // Explicit alternatives (so no fallback ever nudges a number in the key's text).
      const wrongs = [why(factText(an, ad, -r1x, -r2x), "roots-sign"), why(factText(-an, ad, r1x, r2x), "par-open"), factText(an, ad, r1x, -r2x), factText(an, ad, -r1x, r2x),
        factText(2 * an, ad, r1x, r2x), factText(an, ad, r1x + 1, r2x + 1), factText(an, ad, r1x - 1, r2x - 1)].filter(w => wv(w) !== key);
      const ex = `The parabola crosses the x-axis at x = ${minus(r1x)} and x = ${minus(r2x)}, so (x ${r1x >= 0 ? "− " + r1x : "+ " + Math.abs(r1x)}) and (x ${r2x >= 0 ? "− " + r2x : "+ " + Math.abs(r2x)}) are factors. It opens ${an > 0 ? "up" : "down"}, and its vertex (${minus(h)}, ${minus(k)}) fixes the number in front: ${ft(an, ad)}. So ${key}.`.replace("(x − 0)", "x").replace("(x + 0)", "x");
      return MQ(makeQ("Which equation could define the parabola shown in the xy-plane?", key, wrongs, ex, PG), fig, "hard", "par-roots");
    },
    // Vertex coordinates (easy).
    () => {
      const P = parabola(); if (!P) return null;
      const { h, k } = P;
      if (h === k || h === 0) return null;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }] };
      const pt = (x, y) => `(${minus(x)}, ${minus(y)})`;
      const ex = `The vertex is the parabola's ${P.a > 0 ? "lowest" : "highest"} point: (${minus(h)}, ${minus(k)}).`;
      return MQ(makeQ("What are the coordinates of the vertex of the parabola shown in the xy-plane?", pt(h, k), [why(pt(k, h), "coords-swap"), pt(-h, k), pt(h, -k).replace("(−0", "(0")].filter(o => wv(o) !== pt(h, k)), ex, PG), fig, "easy", "par-vertex");
    },
    // Minimum or maximum value (easy, typed).
    () => {
      const P = parabola(); if (!P) return null;
      const { h, k } = P;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }], name: "y = f(x)" };
      const word = P.a > 0 ? "minimum" : "maximum";
      const ex = `The ${word} value of f is the y-coordinate of the vertex, the parabola's ${P.a > 0 ? "lowest" : "highest"} point (${minus(h)}, ${minus(k)}). So the ${word} value is ${minus(k)}.`;
      return MS(`The graph of y = f(x) is shown in the xy-plane. What is the ${word} value of f?`, [String(k)], ex, PG, "easy", fig, "par-minmax");
    },
    // Number of solutions of f(x) = c (hard).
    () => {
      const P = parabola(); if (!P) return null;
      const { h, k } = P;
      const c = ri(-7, 7);
      const n = c === k ? 1 : (P.a > 0 ? (c > k ? 2 : 0) : (c < k ? 2 : 0));
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }], name: "y = f(x)" };
      const ex = `The solutions of f(x) = ${minus(c)} are where the graph meets the horizontal line y = ${minus(c)}. The vertex is at y = ${minus(k)} and the parabola opens ${P.a > 0 ? "up" : "down"}, so the line ${n === 2 ? "crosses it twice" : n === 1 ? "touches it only at the vertex" : "never meets it"}: ${n} solution${n === 1 ? "" : "s"}.`;
      return MQ(makeQ(`The graph of y = f(x) is shown in the xy-plane. How many solutions does the equation f(x) = ${minus(c)} have?`, String(n),
        ["0", "1", "2", "Infinitely many"].filter(o => o !== String(n)), ex, PG), fig, "hard", "par-count");
    },
    // f(0) or another value that needs the equation (hard, typed).
    () => {
      const P = parabola(); if (!P) return null;
      const { an, ad, h, k } = P;
      const X = choose([0, h + 5, h - 5, 10]);
      const Y = an * (X - h) * (X - h) / ad + k;
      if (!Number.isInteger(Y) || Math.abs(Y) <= 8 && X >= -8 && X <= 8 || String(Y).length > 5) return null;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }], name: "y = f(x)" };
      const pt = P.pts.find(p => p[0] !== h);
      const ex = `The vertex is (${minus(h)}, ${minus(k)}), so f(x) = a${h === 0 ? "x²" : "(x " + (h > 0 ? "− " + h : "+ " + Math.abs(h)) + ")²"}${k > 0 ? " + " + k : k < 0 ? " − " + Math.abs(k) : ""}. The point (${minus(pt[0])}, ${minus(pt[1])}) gives a = ${ft(an, ad)}. Then f(${minus(X)}) = ${ft(an, ad)} × (${minus(X)} − ${h < 0 ? "(" + minus(h) + ")" : h})²${k > 0 ? " + " + k : k < 0 ? " − " + Math.abs(k) : ""} = ${minus(Y)}.`;
      return MS(`The graph of the quadratic function f is shown in the xy-plane. What is the value of f(${minus(X)})?`, [String(Y)], ex, PG, "hard", fig, "par-vertex");
    },
    // Shifted parabola: the vertex of g(x) = f(x − c) + d (hard, typed).
    () => {
      const P = parabola(); if (!P) return null;
      const { h, k } = P;
      const c = nonzero(-4, 4), d = nonzero(-5, 5);
      const askX = ri(0, 1) === 1;
      const fig = { type: "xy", x: WIN8, y: WIN8, curves: [{ k: "quad", a: P.a, h, v: k }], name: "y = f(x)" };
      const shiftTxt = `f(x ${c > 0 ? "− " + c : "+ " + Math.abs(c)}) ${d > 0 ? "+ " + d : "− " + Math.abs(d)}`;
      const ex = `The vertex of f is (${minus(h)}, ${minus(k)}). Replacing x with x ${c > 0 ? "− " + c : "+ " + Math.abs(c)} moves the graph ${Math.abs(c)} unit${Math.abs(c) === 1 ? "" : "s"} ${c > 0 ? "right" : "left"}, and ${d > 0 ? "adding " + d : "subtracting " + Math.abs(d)} moves it ${Math.abs(d)} unit${Math.abs(d) === 1 ? "" : "s"} ${d > 0 ? "up" : "down"}, so the vertex of g is (${minus(h + c)}, ${minus(k + d)}).`;
      return MS(`The graph of y = f(x) is shown in the xy-plane. The function g is defined by g(x) = ${shiftTxt}. The vertex of the graph of y = g(x) is (r, s). What is the value of ${askX ? "r" : "s"}?`,
        [String(askX ? h + c : k + d)], ex, PG, "hard", fig, "par-shift");
    },
  ];
  // ══════════════════════════════════════════════════════════
  // MATH: scatterplots with a line of best fit (Problem-Solving and Data Analysis)
  // ══════════════════════════════════════════════════════════
  const SCAT = [
    { title: "Hours studied and test score", xLabel: "Hours studied", yLabel: "Test score", x: [0, 10, 1], y: [40, 100, 10], sign: 1, xOne: "additional hour studied", yName: "test score", yUnit: "points", xName: "hours studied", subj: "student" },
    { title: "Temperature and lemonade sales", xLabel: "High temperature (°C)", yLabel: "Cups of lemonade sold", x: [10, 35, 5], y: [0, 120, 20], sign: 1, xOne: "additional degree Celsius", yName: "number of cups sold", yUnit: "cups", xName: "high temperature", subj: "day" },
    { title: "Age and height of young trees", xLabel: "Age (years)", yLabel: "Height (meters)", x: [0, 12, 2], y: [0, 12, 2], sign: 1, xOne: "additional year of age", yName: "height", yUnit: "meters", xName: "age", subj: "tree" },
    { title: "Price and weekly sales", xLabel: "Price (dollars)", yLabel: "Units sold per week", x: [0, 10, 1], y: [0, 100, 10], sign: -1, xOne: "additional dollar of price", yName: "number of units sold", yUnit: "units", xName: "price", subj: "product" },
    { title: "Distance from the city center and home price", xLabel: "Distance from city center (km)", yLabel: "Home price (thousands of dollars)", x: [0, 20, 2], y: [100, 500, 50], sign: -1, xOne: "additional kilometer from the city center", yName: "home price", yUnit: "thousand dollars", xName: "distance from the city center", subj: "home" },
    { title: "Elevation and average temperature", xLabel: "Elevation (hundreds of meters)", yLabel: "Average temperature (°C)", x: [0, 10, 1], y: [0, 30, 5], sign: -1, xOne: "additional hundred meters of elevation", yName: "average temperature", yUnit: "degrees Celsius", xName: "elevation", subj: "town" },
    { title: "Practice time and typing speed", xLabel: "Practice time (minutes per day)", yLabel: "Typing speed (words per minute)", x: [0, 60, 10], y: [20, 80, 10], sign: 1, xOne: "additional minute of daily practice", yName: "typing speed", yUnit: "words per minute", xName: "practice time", subj: "student" },
    { title: "Days after planting and plant height", xLabel: "Days after planting", yLabel: "Height (centimeters)", x: [0, 30, 5], y: [0, 60, 10], sign: 1, xOne: "additional day", yName: "height", yUnit: "centimeters", xName: "days after planting", subj: "plant" },
    { title: "Package weight and shipping cost", xLabel: "Weight (kilograms)", yLabel: "Shipping cost (dollars)", x: [0, 10, 1], y: [0, 40, 5], sign: 1, xOne: "additional kilogram", yName: "shipping cost", yUnit: "dollars", xName: "weight", subj: "package" },
    { title: "Screen time and sleep", xLabel: "Screen time (hours per day)", yLabel: "Sleep (hours per night)", x: [0, 8, 1], y: [4, 10, 1], sign: -1, xOne: "additional hour of screen time", yName: "hours of sleep", yUnit: "hours", xName: "screen time", subj: "student" },
    { title: "Car age and resale value", xLabel: "Age of car (years)", yLabel: "Resale value (thousands of dollars)", x: [0, 10, 1], y: [0, 30, 5], sign: -1, xOne: "additional year of age", yName: "resale value", yUnit: "thousand dollars", xName: "age", subj: "car" },
    { title: "Rainfall and corn yield", xLabel: "Rainfall (centimeters)", yLabel: "Yield (bushels per acre)", x: [20, 60, 5], y: [80, 200, 20], sign: 1, xOne: "additional centimeter of rainfall", yName: "yield", yUnit: "bushels per acre", xName: "rainfall", subj: "field" },
  ];
  // A line through grid points, then n points scattered around it whose
  // least-squares line is close to it (so it really is a line of best fit).
  const SCAT_ONE_UNIT = { points: "point", cups: "cup", meters: "meter", units: "unit", "degrees Celsius": "degree Celsius", "words per minute": "word per minute",
    centimeters: "centimeter", dollars: "dollar", hours: "hour", "bushels per acre": "bushel per acre" };
  function scatterData(c) {
    const [x0, x1, xs] = c.x, [y0, y1, ys] = c.y;
    const nX = (x1 - x0) / xs, nY = (y1 - y0) / ys;
    // Rise of k y-steps over the whole x-range, from a starting grid value.
    const k = ri(Math.ceil(nY * 0.35), Math.floor(nY * 0.8)) * (c.sign > 0 ? 1 : -1);
    const start = c.sign > 0 ? y0 + ys * ri(0, Math.max(0, nY - Math.abs(k) - 1)) : y1 - ys * ri(0, Math.max(0, nY - Math.abs(k) - 1));
    if (!Number.isInteger(k * ys * 100 / (x1 - x0))) return null;          // slopes with at most 2 decimals, so the line is exact
    const m = dec(k * ys / (x1 - x0)), b0 = start;                       // y = b0 + m(x − x0)
    const line = (x) => b0 + m * (x - x0);
    const n = ri(9, 13);
    const xsPts = [];
    for (let i = 0; i < n; i++) xsPts.push(dec(x0 + (x1 - x0) * (0.04 + 0.92 * i / (n - 1)) + ri(-1, 1) * xs * 0.1));
    const noise = xsPts.map((_, i) => ys * choose([-0.8, -0.6, -0.4, 0.4, 0.6, 0.8]) * (i % 2 ? 1 : -1));
    const pts = xsPts.map((x, i) => [dec(Math.round(x * 10) / 10), dec(Math.round((line(x) + noise[i]) * 10) / 10)]);
    if (pts.some(p => p[1] < y0 || p[1] > y1)) return null;
    if (fitProblem(pts, m, dec(b0 - m * x0), c.x, c.y)) return null;
    return { m, b0, x0, line, pts, intercept: dec(b0 - m * x0) };
  }
  // The drawn line of best fit must be a close rounding of the points' real
  // least-squares line: slope within 10% (or 2% of the axes' rise over run, for
  // shallow lines), and the two lines within 3% of the y-axis at both ends and
  // in the middle of the x-axis. Returns a description of the problem, or null.
  // Used by the generators and again by the build on every scatterplot.
  function fitProblem(pts, m, b, xr, yr) {
    const n = pts.length;
    const mx = pts.reduce((s2, p) => s2 + p[0], 0) / n, my = pts.reduce((s2, p) => s2 + p[1], 0) / n;
    const sxx = pts.reduce((s2, p) => s2 + (p[0] - mx) ** 2, 0), sxy = pts.reduce((s2, p) => s2 + (p[0] - mx) * (p[1] - my), 0);
    const ls = sxy / sxx, li = my - ls * mx;
    const ySpan = yr[1] - yr[0], xSpan = xr[1] - xr[0];
    if (Math.abs(ls - m) > Math.max(0.1 * Math.abs(m), 0.02 * ySpan / xSpan)) return `slope ${m} vs least squares ${ls.toFixed(3)}`;
    for (const x of [xr[0], (xr[0] + xr[1]) / 2, xr[1]]) if (Math.abs((m * x + b) - (ls * x + li)) > 0.03 * ySpan) return `line off the least-squares line at x = ${x}`;
    return null;
  }
  // How much better a parabola fits the points than a line: the share of the
  // points' variance that a least-squares quadratic explains beyond the
  // least-squares line (0 to 1). 2026-10 re-audit 3: an association keyed
  // "linear" whose points visibly bend (gain 0.11 to 0.17) had a second
  // defensible answer, "curved"; at 0.05 or more the points are not called linear.
  function curveGain(pts) {
    const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
    const mx = mean(xs), my = mean(ys);
    const sst = ys.reduce((t, y) => t + (y - my) ** 2, 0);
    if (!(sst > 0)) return 0;
    const sxx = xs.reduce((t, x) => t + (x - mx) ** 2, 0), sxy = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0);
    const b1 = sxy / sxx, b0 = my - b1 * mx;
    const sse1 = xs.reduce((t, x, i) => t + (ys[i] - b0 - b1 * x) ** 2, 0);
    // Quadratic by the normal equations (Cramer's rule), on x centered at its mean.
    const u = xs.map(x => x - mx), S = (k) => u.reduce((t, x) => t + x ** k, 0), T = (k) => u.reduce((t, x, i) => t + x ** k * ys[i], 0);
    const A = [[n, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], B = [T(0), T(1), T(2)];
    const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(A);
    if (!D) return 0;
    const c = [0, 1, 2].map(j => det(A.map((row, i) => row.map((v, k) => (k === j ? B[i] : v)))) / D);
    const sse2 = u.reduce((t, x, i) => t + (ys[i] - c[0] - c[1] * x - c[2] * x * x) ** 2, 0);
    return Math.max(0, (sse1 - sse2) / sst);
  }
  const CURVE_GAIN_MAX = 0.05;
  // The same for a cubic: points that pass the parabola test but bend in an S
  // (2026-10 re-audit 4; 21 items with gain 0.10 to 0.23). Least squares by the
  // normal equations on x centered and scaled, solved by Gaussian elimination.
  function sCurveGain(pts) {
    const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
    const mx = mean(xs), my = mean(ys);
    const sst = ys.reduce((t, y) => t + (y - my) ** 2, 0);
    const span = Math.max(...xs.map(x => Math.abs(x - mx)));
    if (!(sst > 0) || !(span > 0) || n < 5) return 0;
    const u = xs.map(x => (x - mx) / span);
    const sse = (deg) => {
      const k = deg + 1;
      const A = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => u.reduce((t, x) => t + x ** (i + j), 0)));
      const B = [...Array(k)].map((_, i) => u.reduce((t, x, m) => t + x ** i * ys[m], 0));
      for (let i = 0; i < k; i++) {
        let p = i;
        for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
        [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
        if (!A[i][i]) return null;
        for (let r = i + 1; r < k; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < k; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
      }
      const c = Array(k).fill(0);
      for (let i = k - 1; i >= 0; i--) { let s = B[i]; for (let j = i + 1; j < k; j++) s -= A[i][j] * c[j]; c[i] = s / A[i][i]; }
      return u.reduce((t, x, m) => t + (ys[m] - c.reduce((v, cc, j) => v + cc * x ** j, 0)) ** 2, 0);
    };
    const s1 = sse(1), s3 = sse(3);
    return s1 === null || s3 === null ? 0 : Math.max(0, (s1 - s3) / sst);
  }
  // Re-audit 5: 0.08, not 0.10, so no draw sits just under the cut (0.0997
  // was the highest; 4 old draws and 2 replacements were at 0.083 to 0.0997).
  const S_CURVE_GAIN_MAX = 0.08;
  const SG = "scatterplots";
  const SCATTER = [
    // Predicted value from the line (easy / medium).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const [x0, x1, xs] = c.x, ys = c.y[2];
      const cands = []; for (let x = x0 + xs; x < x1; x += xs) { const y = dec(D.line(x)); if (Number.isInteger(y / ys * 2)) cands.push([x, y]); }
      if (!cands.length) return null;
      const [X, Y] = choose(cands);
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts, fit: [D.m, D.intercept] };
      const Q = `The scatterplot shows data for ${D.pts.length} ${c.subj}s and a line of best fit. Based on the line of best fit, what is the predicted ${c.yName} when the ${c.xName} is ${X}?`;
      const ex = `Go up from ${X} on the horizontal axis to the line of best fit, then across to the vertical axis: the line is at ${Y}.`;
      if (Number.isInteger(Y / ys) && typed(30)) return MS(Q, [String(Y)], ex, SG, "easy", fig, "scat-predict");
      const near = D.pts.slice().sort((p, q) => Math.abs(p[0] - X) - Math.abs(q[0] - X))[0];
      const wrongs = [Y + ys, Y - ys, Y + 2 * ys, Y - 2 * ys].filter(v => v >= c.y[0] && v <= c.y[1]).map(String);
      if (Math.abs(near[1] - Y) >= ys) wrongs.unshift(why(String(near[1]), "scat-point"));
      return MQ(makeQ(Q, String(Y), wrongs, ex, SG), fig, Number.isInteger(Y / ys) ? "easy" : "medium", "scat-predict");
    },
    // Equation of the line of best fit (medium).
    () => {
      const c = choose(SCAT.filter(x => x.x[0] === 0)), D = scatterData(c); if (!D) return null;
      const m = D.m, b = D.intercept;
      if (!Number.isInteger(b) || String(m).length > 4) return null;
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts, fit: [m, b] };
      const t = (mm, bb) => `y = ${mm === 1 ? "" : mm === -1 ? "−" : minus(mm)}x${bb > 0 ? " + " + bb : bb < 0 ? " − " + Math.abs(bb) : ""}`;
      const ex = `The line of best fit crosses the vertical axis (x = 0) at ${b}, and it ${m > 0 ? "rises" : "falls"} ${Math.abs(m * c.x[2])} for each ${c.x[2] === 1 ? "unit" : c.x[2] + " units"} to the right, so its slope is ${minus(m)}: ${t(m, b)}.`;
      return MQ(makeQ(`The scatterplot shows data for ${D.pts.length} ${c.subj}s and a line of best fit. Which equation best models the line of best fit, where x is the ${c.xName} and y is the ${c.yName}?`, t(m, b),
        [why(t(-m, b), "line-slope-sign"), t(m, b + c.y[2] * 2), t(dec(m * 2), b), why(t(b, m), "line-swap")].filter(o => Number.isFinite(m)), ex, SG), fig, "medium", "scat-eq");
    },
    // Meaning of the slope (medium).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const m = D.m;
      if (String(Math.abs(m)).length > 4 || Math.abs(m) === Math.abs(D.intercept)) return null;
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts, fit: [m, D.intercept] };
      const up = m > 0 ? "increases" : "decreases", down = m > 0 ? "decreases" : "increases";
      // "by 1 centimeter", not "by 1 centimeters" (2026-10); legacy: the text before that fix.
      const unit = (n, legacy) => (n === 1 && !legacy ? SCAT_ONE_UNIT[c.yUnit] || c.yUnit : c.yUnit);
      const choices = (legacy) => [`For each ${c.xOne}, the predicted ${c.yName} ${up} by ${Math.abs(m)} ${unit(Math.abs(m), legacy)}.`,
        why(`For each ${c.xOne}, the predicted ${c.yName} ${down} by ${Math.abs(m)} ${unit(Math.abs(m), legacy)}.`, "slope-dir"),
        `For each ${c.xOne}, the predicted ${c.yName} ${up} by ${Math.abs(m) * 10} ${c.yUnit}.`,
        why(`When the ${c.xName} is 0, the predicted ${c.yName} is ${Math.abs(m)} ${unit(Math.abs(m), legacy)}.`, "slope-not-int")];
      const [key, ...wrongs] = choices(false), [oldKey, ...oldWrongs] = choices(true);
      const ex = `The slope of the line of best fit is about ${minus(m)} (it ${m > 0 ? "rises" : "falls"} ${Math.abs(dec(m * c.x[2]))} for every ${c.x[2]} on the horizontal axis). Slope is the change in the predicted ${c.yName} for each increase of 1 in the ${c.xName}.`;
      return MQ(makeQ(`The scatterplot shows data for ${D.pts.length} ${c.subj}s and a line of best fit. The slope of the line is ${minus(m)}. Which statement best describes the meaning of the slope in this context?`, key,
        wrongs, ex, SG, { correct: oldKey, wrongs: oldWrongs }), fig, "medium", "scat-slope");
    },
    // Residual of a marked point (hard).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const [x0, x1, xs] = c.x, ys = c.y[2];
      const cands = [];
      for (let x = x0 + xs; x < x1; x += xs) { const y = dec(D.line(x)); if (Number.isInteger(y / ys)) for (const r of [-2, -1, 1, 2]) { const yy = y + r * ys; if (yy > c.y[0] && yy < c.y[1]) cands.push([x, y, yy]); } }
      if (!cands.length) return null;
      const [X, Yp, Ya] = choose(cands);
      const pts = D.pts.filter(p => Math.abs(p[0] - X) > xs * 0.3).concat([[X, Ya]]).sort((p, q) => p[0] - q[0]);
      // Moving a point moves the least-squares line: the drawn line must still fit.
      if (fitProblem(pts, D.m, D.intercept, c.x, c.y)) return null;
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts, fit: [D.m, D.intercept], mark: [X, Ya, "P"] };
      const above = Ya > Yp;
      const ex = `Point P is at (${X}, ${Ya}). The line of best fit is at ${Yp} when x = ${X}. The actual value is ${above ? Ya + " − " + Yp : Yp + " − " + Ya} = ${Math.abs(Ya - Yp)} ${above ? "greater" : "less"} than predicted.`;
      const Q = `The scatterplot shows data for ${pts.length} ${c.subj}s and a line of best fit. For the ${c.subj} represented by point P, how much ${above ? "greater" : "less"} is the actual ${c.yName} than the ${c.yName} predicted by the line of best fit?`;
      if (typed(50)) return MS(Q, [String(dec(Math.abs(Ya - Yp)))], ex, SG, "hard", fig, "scat-resid");
      return MQ(makeQ(Q, String(dec(Math.abs(Ya - Yp))), [why(String(Ya), "resid-actual"), why(String(Yp), "resid-pred"), String(dec(Math.abs(Ya - Yp) + ys))], ex, SG), fig, "hard", "scat-resid");
    },
    // Points above the line (medium).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const n = D.pts.filter(p => p[1] > D.line(p[0])).length;
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts, fit: [D.m, D.intercept] };
      const ex = `Count the dots that lie above the line of best fit: ${n} of the ${D.pts.length}.`;
      return MQ(makeQ(`The scatterplot shows data for ${D.pts.length} ${c.subj}s and a line of best fit. How many of the data points lie above the line of best fit?`, n,
        [why(D.pts.length - n, "scat-below"), n + 1, n - 1 > 0 ? n - 1 : n + 2, D.pts.length].filter(v => wv(v) !== n), ex, SG), fig, "medium", "scat-count");
    },
    // Association (easy).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts };
      const key = c.sign > 0 ? "A positive linear association" : "A negative linear association";
      const ex = `The points lie close to a straight line that ${c.sign > 0 ? "rises" : "falls"} from left to right: as the ${c.xName} increases, the ${c.yName} tends to ${c.sign > 0 ? "increase" : "decrease"}. That is a ${c.sign > 0 ? "positive" : "negative"} linear association.`;
      const q = MQ(makeQ(`Which choice best describes the association between the ${c.xName} and the ${c.yName} shown in the scatterplot?`, key,
        [c.sign > 0 ? "A negative linear association" : "A positive linear association", "No association", "A curved, nonlinear association"], ex, SG), fig, "easy", "scat-assoc");
      // Points that a curve fits much better than a line can't be keyed "linear"
      // (2026-10 re-audit 3): an old draw is left out, a new one is skipped.
      if (q && curveGain(D.pts) >= CURVE_GAIN_MAX) q._retire = legacyOnly("scatter-curved");
      // 2026-10 re-audit 4: nor can points that bend in an S (sCurveGain).
      else if (q && sCurveGain(D.pts) >= S_CURVE_GAIN_MAX) q._retire = legacyOnly("scatter-s-curved");
      return q;
    },
    // Prediction beyond the graph: needs the equation (hard, typed).
    () => {
      const c = choose(SCAT), D = scatterData(c); if (!D) return null;
      const [x0, x1, xs] = c.x;
      const steps = ri(1, 4);
      const ok = (y) => y > 0 && Number.isInteger(y * 10) && String(y).length <= 5;
      const drawnX = x1 + xs * steps, drawnY = dec(D.line(drawnX));
      if (!ok(drawnY)) return null;
      // 2026-10 re-audit 5 (no random draw changes): a prediction off the plotted
      // vertical axis (a test score of 102 out of 100) is moved to the farthest
      // x, fewer steps past the graph, whose prediction stays on the scale.
      const onScale = (y) => y >= c.y[0] && y <= c.y[1];
      let X = drawnX, Y = drawnY;
      for (let k = steps - 1; k >= 1 && !onScale(Y); k--) { const y = dec(D.line(x1 + xs * k)); if (ok(y) && onScale(y)) { X = x1 + xs * k; Y = y; } }
      const fig = { type: "scatter", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, x: c.x, y: c.y, pts: D.pts, fit: [D.m, D.intercept] };
      const yEnd = dec(D.line(x1));
      const ex = `The line of best fit passes through (${x0}, ${D.b0}) and (${x1}, ${yEnd}), so its slope is (${yEnd} − ${D.b0}) ÷ ${x1 - x0} = ${minus(D.m)}. ` +
        `Continuing the line to ${X}: ${D.b0} ${D.m < 0 ? "−" : "+"} ${Math.abs(D.m)} × ${X - x0} = ${Y}.`;
      const Q = (x) => `The scatterplot shows data for ${D.pts.length} ${c.subj}s and a line of best fit. If the trend shown by the line of best fit continues, what is the predicted ${c.yName} when the ${c.xName} is ${x}?`;
      const q = MS(Q(X), [String(Y)], ex, SG, "hard", fig, "scat-extend");
      if (q && X !== drawnX) q._before = Object.assign({}, q._before, { question: Q(drawnX), answers: [String(drawnY)] });
      return q;
    },
  ];

  // ══════════════════════════════════════════════════════════
  // MATH: bar graphs and histograms (Problem-Solving and Data Analysis)
  // ══════════════════════════════════════════════════════════
  const BARS = [
    { title: "Books sold at a fictional bookstore", xLabel: "Day", yLabel: "Books sold", cats: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], step: 5, top: 60, what: "books were sold", one: "on", unit: "books" },
    { title: "Votes for a new class mascot", xLabel: "Mascot", yLabel: "Votes", cats: ["Owls", "Foxes", "Bears", "Hawks", "Otters", "Wolves"], step: 2, top: 30, what: "votes went to", one: "the", unit: "votes" },
    { title: "Rainfall in the fictional town of Wexley", xLabel: "Month", yLabel: "Rainfall (millimeters)", cats: ["Mar", "Apr", "May", "Jun", "Jul", "Aug"], step: 10, top: 120, what: "millimeters of rain fell", one: "in", unit: "millimeters" },
    { title: "Members of clubs at a fictional school", xLabel: "Club", yLabel: "Members", cats: ["Chess", "Robotics", "Drama", "Art", "Choir", "Debate"], step: 4, top: 48, what: "members were in", one: "the", unit: "members" },
    { title: "Trees planted by volunteers", xLabel: "Week", yLabel: "Trees planted", cats: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"], step: 10, top: 100, what: "trees were planted in", one: "", unit: "trees" },
  ];
  const catPhrase = (c, cat) => c.one === "the" ? `the ${cat}` : c.one ? `${c.one} ${cat}` : cat;
  const HISTS = [
    { title: "Pets per household", xLabel: "Number of pets", yLabel: "Number of households", who: "households", what: "pets", vals: [0, 1, 2, 3, 4, 5] },
    { title: "Books read last month", xLabel: "Number of books", yLabel: "Number of students", who: "students", what: "books read last month", vals: [0, 1, 2, 3, 4, 5, 6] },
    { title: "Goals per game", xLabel: "Goals scored", yLabel: "Number of games", who: "games", what: "goals scored", vals: [0, 1, 2, 3, 4, 5] },
    { title: "Siblings of club members", xLabel: "Number of siblings", yLabel: "Number of members", who: "club members", what: "siblings", vals: [0, 1, 2, 3, 4] },
    { title: "Days with rain per week", xLabel: "Days with rain", yLabel: "Number of weeks", who: "weeks", what: "days with rain", vals: [0, 1, 2, 3, 4, 5, 6, 7] },
  ];
  const BINS = [
    { title: "Time spent on homework", xLabel: "Minutes", yLabel: "Number of students", who: "students", what: "minutes spent on homework", lo: 0, w: 10, n: 6 },
    { title: "Ages of runners in a fictional race", xLabel: "Age (years)", yLabel: "Number of runners", who: "runners", what: "ages", lo: 10, w: 10, n: 6 },
    { title: "Daily high temperatures in June", xLabel: "Temperature (°C)", yLabel: "Number of days", who: "days", what: "daily highs", lo: 15, w: 5, n: 5 },
  ];
  function medianOf(sorted) { const n = sorted.length; return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2; }
  const DG = "data-displays";
  const DISPLAYS = [
    // Difference between two bars (easy).
    () => {
      const c = choose(BARS), cats = c.cats.slice(0, ri(4, c.cats.length));
      const vals = cats.map(() => c.step * ri(1, c.top / c.step));
      const [i, j] = pickN(cats.map((_, k) => k), 2);
      if (vals[i] <= vals[j]) return null;
      const fig = { type: "bar", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, cats, series: [{ name: c.yLabel, vals }], y: [0, c.top, c.step] };
      const ans = vals[i] - vals[j];
      const Q = `The bar graph shows ${c.title.charAt(0).toLowerCase() + c.title.slice(1)}. How many more ${c.unit} were there for ${cats[i]} than for ${cats[j]}?`;
      const ex = `${cats[i]}: ${vals[i]}. ${cats[j]}: ${vals[j]}. ${vals[i]} − ${vals[j]} = ${ans}.`;
      if (typed(40)) return MS(Q, [String(ans)], ex, DG, "easy", fig, "bar-read");
      return MQ(makeQ(Q, ans, [why(vals[i] + vals[j], "bar-sum"), vals[i], ans + c.step, ans - c.step > 0 ? ans - c.step : ans + 2 * c.step].filter(v => wv(v) !== ans), ex, DG), fig, "easy", "bar-read");
    },
    // Total (easy, typed).
    () => {
      const c = choose(BARS), cats = c.cats.slice(0, ri(4, 5));
      const vals = cats.map(() => c.step * ri(1, c.top / c.step));
      const fig = { type: "bar", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, cats, series: [{ name: c.yLabel, vals }], y: [0, c.top, c.step] };
      const tot = vals.reduce((a, b) => a + b, 0);
      if (String(tot).length > 4) return null;
      return MS(`The bar graph shows ${c.title.charAt(0).toLowerCase() + c.title.slice(1)}. What is the total number of ${c.unit} for all ${cats.length} bars shown?`, [String(tot)],
        `Add the heights of the bars: ${vals.join(" + ")} = ${tot}.`, DG, "easy", fig, "bar-read");
    },
    // Mean of the bar values (medium).
    () => {
      const c = choose(BARS), cats = c.cats.slice(0, ri(4, 5));
      const vals = cats.map(() => c.step * ri(1, c.top / c.step));
      const tot = vals.reduce((a, b) => a + b, 0);
      if (tot % cats.length) return null;
      const mean = tot / cats.length, med = medianOf(vals.slice().sort((a, b) => a - b));
      const fig = { type: "bar", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, cats, series: [{ name: c.yLabel, vals }], y: [0, c.top, c.step] };
      const Q = `The bar graph shows ${c.title.charAt(0).toLowerCase() + c.title.slice(1)}. What is the mean (average) number of ${c.unit} per bar for the ${cats.length} bars shown?`;
      const ex = `Mean = sum ÷ count = (${vals.join(" + ")}) ÷ ${cats.length} = ${tot} ÷ ${cats.length} = ${mean}.`;
      if (typed(40)) return MS(Q, [String(mean)], ex, DG, "medium", fig, "stat-mean");
      return MQ(makeQ(Q, mean, [med !== mean ? why(med, "mean-median") : null, why(tot, "stat-sum"), why(Math.max(...vals) - Math.min(...vals), "mean-range"), mean + c.step].filter(Boolean), ex, DG), fig, "medium", "stat-mean");
    },
    // Percent of the total (medium).
    () => {
      const c = choose(BARS), cats = c.cats.slice(0, 4);
      const vals = cats.map(() => c.step * ri(1, c.top / c.step));
      const tot = vals.reduce((a, b) => a + b, 0);
      const i = ri(0, 3);
      if ((vals[i] * 100) % tot) return null;
      const pct = vals[i] * 100 / tot;
      const fig = { type: "bar", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, cats, series: [{ name: c.yLabel, vals }], y: [0, c.top, c.step] };
      const ex = `The total is ${vals.join(" + ")} = ${tot}. ${cats[i]} has ${vals[i]}, and ${vals[i]} ÷ ${tot} = ${dec(vals[i] / tot)} = ${pct}%.`;
      const others = tot - vals[i];
      return MQ(makeQ(`The bar graph shows ${c.title.charAt(0).toLowerCase() + c.title.slice(1)}. What percent of the total for the 4 bars shown is the value for ${cats[i]}?`, pct + "%",
        [why(vals[i] + "%", "pct-count"), (others * 100) % tot === 0 ? why((others * 100 / tot) + "%", "pct-rest") : null, (vals[i] * 100) % others === 0 ? why(dec(vals[i] * 100 / others) + "%", "pct-part-part") : null, (pct + 10) + "%", Math.max(1, pct - 10) + "%"].filter(Boolean), ex, DG), fig, "medium", "pct-what");
    },
    // Percent change between two years for one category (hard).
    () => {
      const c = choose(BARS), cats = c.cats.slice(0, 4);
      const y1 = cats.map(() => c.step * ri(1, c.top / c.step)), y2 = cats.map(() => c.step * ri(1, c.top / c.step));
      const i = ri(0, 3);
      if (y2[i] === y1[i] || ((y2[i] - y1[i]) * 100) % y1[i]) return null;
      const pct = (y2[i] - y1[i]) * 100 / y1[i];
      if (Math.abs(pct) >= 300) return null;
      const yrs = choose([[2022, 2023], [2023, 2024], [2021, 2022]]);
      const fig = { type: "bar", title: c.title + ", " + yrs[0] + " and " + yrs[1], xLabel: c.xLabel, yLabel: c.yLabel, cats, series: [{ name: String(yrs[0]), vals: y1 }, { name: String(yrs[1]), vals: y2 }], y: [0, c.top, c.step] };
      const word = pct > 0 ? "increase" : "decrease";
      const ex = `For ${cats[i]}: ${y1[i]} in ${yrs[0]} and ${y2[i]} in ${yrs[1]}. Percent ${word} = (change ÷ original) × 100 = ${Math.abs(y2[i] - y1[i])} ÷ ${y1[i]} × 100 = ${Math.abs(pct)}%.`;
      const wrongBase = (Math.abs(y2[i] - y1[i]) * 100) % y2[i] === 0 ? Math.abs(y2[i] - y1[i]) * 100 / y2[i] : null;
      return MQ(makeQ(`The bar graph shows ${c.title.charAt(0).toLowerCase() + c.title.slice(1)} in ${yrs[0]} and ${yrs[1]}. By what percent did the value for ${cats[i]} ${word} from ${yrs[0]} to ${yrs[1]}?`, Math.abs(pct) + "%",
        [wrongBase !== null && wrongBase !== Math.abs(pct) ? why(wrongBase + "%", "pct-base") : null, why(Math.abs(y2[i] - y1[i]) + "%", "pct-amount"), pct > 0 && (y2[i] * 100) % y1[i] === 0 ? why((y2[i] * 100 / y1[i]) + "%", "pct-new-old") : null, (Math.abs(pct) + 10) + "%"].filter(Boolean), ex, DG), fig, "hard", "pct-change");
    },
    // Histogram: count at least / at most (easy).
    () => {
      const c = choose(HISTS), counts = c.vals.map(() => ri(1, 9));
      const kk = c.vals[ri(1, c.vals.length - 2)];
      const atLeast = ri(0, 1) === 1;
      const ans = c.vals.reduce((s, v, i) => s + ((atLeast ? v >= kk : v <= kk) ? counts[i] : 0), 0);
      const fig = { type: "hist", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, bins: c.vals.map(String), counts, y: [0, 10, 1] };
      const used = c.vals.map((v, i) => ((atLeast ? v >= kk : v <= kk) ? counts[i] : null)).filter(v => v !== null);
      const ex = `Add the heights of the bars for ${kk} ${atLeast ? "or more" : "or fewer"}: ${used.join(" + ")} = ${ans}.`;
      const unit = c.what.split(" ")[0] === "days" ? "days with rain" : c.what.split(" ")[0];
      // "at least 1 pet", not "1 pets" (2026-10 re-audit 3); oldQ is the stem before that fix.
      const oneUnit = kk === 1 ? unit.replace(/^(\w+?)s\b/, "$1") : unit;
      const stem = (u) => `The histogram shows the number of ${c.what} for each of ${counts.reduce((a, b) => a + b, 0)} ${c.who}. How many of the ${c.who} had ${atLeast ? "at least" : "at most"} ${kk} ${u}?`;
      const Q = stem(oneUnit), oldQ = stem(unit);
      const fixQ = (q) => { if (q && oldQ !== Q) q._before = Object.assign({}, q._before, { question: oldQ }); return q; };
      if (typed(50)) return fixQ(MS(Q, [String(ans)], ex, DG, "easy", fig, "hist-read"));
      const strict = c.vals.reduce((s, v, i) => s + ((atLeast ? v > kk : v < kk) ? counts[i] : 0), 0);
      return fixQ(MQ(makeQ(Q, ans, [strict !== ans ? why(strict, "hist-strict") : null, counts[c.vals.indexOf(kk)], ans + 1, ans + 2].filter(v => v !== null && wv(v) !== ans), ex, DG), fig, "easy", "hist-read"));
    },
    // Histogram: median (medium).
    () => {
      const c = choose(HISTS), counts = c.vals.map(() => ri(1, 9));
      const N = counts.reduce((a, b) => a + b, 0);
      const list = []; c.vals.forEach((v, i) => { for (let k = 0; k < counts[i]; k++) list.push(v); });
      const med = medianOf(list);
      const mode = c.vals[counts.indexOf(Math.max(...counts))];
      if (counts.filter(x => x === Math.max(...counts)).length > 1) return null;
      const fig = { type: "hist", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, bins: c.vals.map(String), counts, y: [0, 10, 1] };
      const mid = N % 2 ? `the ${(N + 1) / 2}th value` : `the average of the ${N / 2}th and ${N / 2 + 1}th values`;
      const ex = `There are ${N} ${c.who}. Listed in order, the median is ${mid}. Counting up the bars from the left (${counts.map((x, i) => c.vals[i] + ": " + x).join(", ")}), that is ${med}.`;
      const Q = `The histogram shows the number of ${c.what} for each of ${N} ${c.who}. What is the median number of ${c.what.split(" ")[0] === "days" ? "days with rain" : c.what.split(" ")[0]}?`;
      if (typed(40)) return MS(Q, [String(med)], ex.replace(/(\d+)th/g, (m, d) => d + (d.endsWith("1") && d !== "11" ? "st" : d.endsWith("2") && d !== "12" ? "nd" : d.endsWith("3") && d !== "13" ? "rd" : "th")), DG, "medium", fig, "stat-median");
      const midVal = (c.vals[0] + c.vals[c.vals.length - 1]) / 2;
      return MQ(makeQ(Q, med, [mode !== med ? why(mode, "hist-mode") : null, midVal !== med ? why(midVal, "hist-midaxis") : null, med + 1, med - 1 >= 0 ? med - 1 : med + 2].filter(v => v !== null), ex.replace(/(\d+)th/g, (m, d) => d + (d.endsWith("1") && d !== "11" ? "st" : d.endsWith("2") && d !== "12" ? "nd" : d.endsWith("3") && d !== "13" ? "rd" : "th")), DG), fig, "medium", "stat-median");
    },
    // Histogram: mean (hard).
    () => {
      const c = choose(HISTS), counts = c.vals.map(() => ri(1, 9));
      const N = counts.reduce((a, b) => a + b, 0), S = c.vals.reduce((s, v, i) => s + v * counts[i], 0);
      if ((S * 10) % N) return null;
      const mean = dec(S / N);
      const fig = { type: "hist", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, bins: c.vals.map(String), counts, y: [0, 10, 1] };
      const ex = `Multiply each value by how many ${c.who} have it and add: ${c.vals.map((v, i) => v + " × " + counts[i]).join(" + ")} = ${S}. Divide by the ${N} ${c.who}: ${S} ÷ ${N} = ${mean}.`;
      const Q = `The histogram shows the number of ${c.what} for each of ${N} ${c.who}. What is the mean number of ${c.what.split(" ")[0] === "days" ? "days with rain" : c.what.split(" ")[0]} per ${c.who.replace(/s$/, "").replace("householde", "household")}?`;
      if (typed(40)) return MS(Q, [String(mean)], ex, DG, "hard", fig, "hist-mean");
      const avgCounts = dec(N / c.vals.length), avgVals = dec(c.vals.reduce((a, b) => a + b, 0) / c.vals.length);
      // 2026-10 re-audit 3: a wrong choice such as "5.833333" is rounded to tenths
      // (legacy: the choices before that fix).
      const tenths = (x) => (/\.\d{3,}/.test(String(x)) ? dec(Math.round(x * 10) / 10) : x);
      const wrongs = (fix) => { const ac = fix ? tenths(avgCounts) : avgCounts, av = fix ? tenths(avgVals) : avgVals;
        return [ac !== mean ? why(String(ac), "hist-mean-counts") : null, av !== mean ? why(String(av), "hist-mean-values") : null, String(dec(mean + 1)), String(dec(mean + 0.5))].filter(Boolean); };
      return MQ(makeQ(Q, String(mean), wrongs(true), ex, DG, { wrongs: wrongs(false) }), fig, "hard", "hist-mean");
    },
    // Histogram with intervals: which interval holds the median (hard).
    () => {
      const c = choose(BINS), counts = Array.from({ length: c.n }, () => ri(1, 12));
      const N = counts.reduce((a, b) => a + b, 0);
      const labels = counts.map((_, i) => `${c.lo + i * c.w}–${c.lo + (i + 1) * c.w - 1}`);
      const binOf = (rank) => { let s = 0; for (let i = 0; i < counts.length; i++) { s += counts[i]; if (rank <= s) return i; } return -1; };
      const b1 = binOf(Math.ceil(N / 2)), b2 = binOf(Math.floor(N / 2) + 1);
      if (b1 !== b2) return null;
      const modeBin = counts.indexOf(Math.max(...counts));
      const fig = { type: "hist", title: c.title, xLabel: c.xLabel, yLabel: c.yLabel, bins: labels, counts, y: [0, 12, 2] };
      const ex = `There are ${N} ${c.who}, so the median is the ${N % 2 ? "middle value" : "average of the two middle values"} (position ${N % 2 ? (N + 1) / 2 : N / 2 + " and " + (N / 2 + 1)}). Running totals from the left: ${counts.map((_, i) => counts.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(", ")}. ${N % 2 ? "That position falls" : "Both positions fall"} in the interval ${labels[b1]}.`;
      return MQ(makeQ(`The histogram shows the ${c.what} of ${N} ${c.who}. Which interval contains the median of the ${c.what}?`, labels[b1],
        [modeBin !== b1 ? why(labels[modeBin], "hist-mode-bin") : null].concat(shuf(labels.filter((_, i) => i !== b1 && i !== modeBin))).filter(Boolean), ex, DG), fig, "hard", "stat-median");
    },
  ];

  // ══════════════════════════════════════════════════════════
  // MATH: two-way tables and probability (Problem-Solving and Data Analysis)
  // ══════════════════════════════════════════════════════════
  const TWO = [
    { who: "students", one: "student", place: "at a fictional high school", rows: ["9th grade", "10th grade"], rowWord: (r) => `was in ${r}`, rowPl: (r) => `were in ${r}`, rowNoun: (r) => `${r} students`, cols: ["Pizza", "Salad", "Sandwich"], colWord: (c) => `chose ${c.toLowerCase()}`, colTitle: "Lunch choice", rowTitle: "Grade" },
    { who: "visitors", one: "visitor", place: "at a fictional state park", rows: ["Adults", "Children"], rowWord: (r) => `was ${r === "Adults" ? "an adult" : "a child"}`, rowPl: (r) => `were ${r === "Adults" ? "adults" : "children"}`, rowNoun: (r) => r.toLowerCase(), cols: ["Walked", "Biked", "Drove"], colWord: (c) => `${c.toLowerCase()} to the park`, colTitle: "How they arrived", rowTitle: "Visitor" },
    { who: "plants", one: "plant", rel: "that", place: "in a fictional greenhouse study", rows: ["Fertilizer A", "Fertilizer B"], rowWord: (r) => `was given ${r}`, rowNoun: (r) => `plants given ${r}`, cols: ["Flowered", "Did not flower"], colWord: (c) => c === "Flowered" ? "flowered" : "did not flower", colTitle: "Result", rowTitle: "Fertilizer" },
    { who: "test takers", one: "test taker", place: "in a fictional driving school", rows: ["Used the app", "Did not use the app"], rowWord: (r) => r === "Used the app" ? "used the practice app" : "did not use the practice app", rowNoun: (r) => r === "Used the app" ? "test takers who used the practice app" : "test takers who did not use the practice app", cols: ["Passed", "Did not pass"], colWord: (c) => c === "Passed" ? "passed" : "did not pass", colTitle: "Result", rowTitle: "Practice" },
    { who: "members", one: "member", place: "of a fictional hiking club", rows: ["Joined this year", "Joined earlier"], rowWord: (r) => r === "Joined this year" ? "joined this year" : "joined before this year", rowNoun: (r) => r === "Joined this year" ? "members who joined this year" : "members who joined before this year", cols: ["Short hike", "Long hike", "No hike"], colWord: (c) => c === "No hike" ? "went on no hike" : `chose the ${c.toLowerCase()}`, colTitle: "Hike chosen", rowTitle: "Member" },
    { who: "voters", one: "voter", place: "in a fictional town", oldPlace: "in a fictional town survey", rows: ["Under 40", "40 or older"], rowWord: (r) => r === "Under 40" ? "was under 40" : "was 40 or older", rowNoun: (r) => r === "Under 40" ? "voters under 40" : "voters 40 or older", cols: ["For", "Against", "Undecided"], colWord: (c) => c === "Undecided" ? "was undecided about the new park" : `was ${c.toLowerCase()} the new park`, colTitle: "Opinion on a new park", rowTitle: "Age" },
  ];
  const rowPlural = (c, r) => (c.rowPl ? c.rowPl(r) : c.rowWord(r).replace(/^was /, "were "));
  function twoWay(c, hideCell) {
    const R = c.rows.length, Cn = c.cols.length;
    const cells = c.rows.map(() => c.cols.map(() => ri(4, 40)));
    const rowT = cells.map(r => r.reduce((a, b) => a + b, 0)), colT = c.cols.map((_, j) => cells.reduce((s, r) => s + r[j], 0));
    const N = rowT.reduce((a, b) => a + b, 0);
    const shown = cells.map((r, i) => r.map((v, j) => (hideCell && hideCell[0] === i && hideCell[1] === j ? "?" : String(v))));
    const fig = { type: "table", title: `${cap(c.who)} ${c.place}`, cols: [c.rowTitle + " / " + c.colTitle].concat(c.cols, ["Total"]),
      rows: c.rows.map((r, i) => [r].concat(shown[i], [String(rowT[i])])).concat([["Total"].concat(colT.map(String), [String(N)])]), rowHeads: true };
    return { cells, rowT, colT, N, fig, R, Cn };
  }
  const TG = "two-way-tables";
  const TWOWAY = [
    // Joint probability (easy).
    () => {
      const c = choose(TWO), D = twoWay(c);
      const i = ri(0, D.R - 1), j = ri(0, D.Cn - 1), n = D.cells[i][j];
      const Q = `The table shows the results of a survey of ${D.N} ${c.who} ${c.place}. If one of these ${c.who} is selected at random, what is the probability that the ${c.one} ${c.rowWord(c.rows[i])} and ${c.colWord(c.cols[j])}?`;
      const ex = `${n} of the ${D.N} ${c.who} ${rowPlural(c, c.rows[i])} and ${c.colWord(c.cols[j])}. Probability = ${fracStep2(n, D.N)}.`;
      if (typed(30)) return MS(Q, [frac(n, D.N)], ex, TG, "easy", D.fig, "prob");
      return MQ(makeQ(Q, frac(n, D.N), [why(frac(n, D.rowT[i]), "tw-one-group"), why(frac(n, D.colT[j]), "tw-one-group"), why(frac(D.rowT[i], D.N), "tw-group-share")], ex, TG), D.fig, "easy", "prob");
    },
    // Conditional on a row (medium).
    () => {
      const c = choose(TWO), D = twoWay(c);
      const i = ri(0, D.R - 1), j = ri(0, D.Cn - 1), n = D.cells[i][j];
      const Q = `The table shows the results of a survey of ${D.N} ${c.who} ${c.place}. If one of the ${c.rowNoun(c.rows[i])} is selected at random, what is the probability that the ${c.one} ${c.colWord(c.cols[j])}?`;
      const ex = `Only the ${D.rowT[i]} ${c.rowNoun(c.rows[i])} count. Of them, ${n} ${c.colWord(c.cols[j]).replace(/^was /, "were ")}. Probability = ${fracStep2(n, D.rowT[i])}.`;
      if (typed(30)) return MS(Q, [frac(n, D.rowT[i])], ex, TG, "medium", D.fig, "prob-cond");
      return MQ(makeQ(Q, frac(n, D.rowT[i]), [why(frac(n, D.N), "tw-whole"), why(frac(n, D.colT[j]), "tw-wrong-group"), why(frac(D.rowT[i] - n, D.rowT[i]), "tw-complement")], ex, TG), D.fig, "medium", "prob-cond");
    },
    // Conditional on a column (medium).
    () => {
      const c = choose(TWO), D = twoWay(c);
      const i = ri(0, D.R - 1), j = ri(0, D.Cn - 1), n = D.cells[i][j];
      const Q = `The table shows the results of a survey of ${D.N} ${c.who} ${c.place}. If one of the ${c.who} ${c.rel || "who"} ${c.colWord(c.cols[j]).replace(/^was /, "were ")} is selected at random, what is the probability that the ${c.one} ${c.rowWord(c.rows[i])}?`;
      const ex = `Only the ${D.colT[j]} ${c.who} in the "${c.cols[j]}" column count. Of them, ${n} ${rowPlural(c, c.rows[i])}. Probability = ${fracStep2(n, D.colT[j])}.`;
      if (typed(30)) return MS(Q, [frac(n, D.colT[j])], ex, TG, "medium", D.fig, "prob-cond");
      return MQ(makeQ(Q, frac(n, D.colT[j]), [why(frac(n, D.N), "tw-whole"), why(frac(n, D.rowT[i]), "tw-wrong-group"), why(frac(D.colT[j], D.N), "tw-group-share")], ex, TG), D.fig, "medium", "prob-cond");
    },
    // Difference between two cells (easy, typed).
    () => {
      const c = choose(TWO), D = twoWay(c);
      if (D.R < 2) return null;
      const j = ri(0, D.Cn - 1);
      const [a, b] = D.cells[0][j] >= D.cells[1][j] ? [0, 1] : [1, 0];
      const ans = D.cells[a][j] - D.cells[b][j];
      if (ans === 0) return null;
      const ex = `In the "${c.cols[j]}" column: ${D.cells[a][j]} ${c.rowNoun(c.rows[a])} and ${D.cells[b][j]} ${c.rowNoun(c.rows[b])}. ${D.cells[a][j]} − ${D.cells[b][j]} = ${ans}.`;
      return MS(`The table shows the results of a survey of ${D.N} ${c.who} ${c.place}. How many more ${c.rowNoun(c.rows[a])} than ${c.rowNoun(c.rows[b])} ${c.colWord(c.cols[j]).replace(/^was /, "were ")}?`, [String(ans)], ex, TG, "easy", D.fig, "tw-read");
    },
    // A hidden cell that must be found from the totals first (hard).
    () => {
      const c = choose(TWO);
      const hi = ri(0, c.rows.length - 1), hj = ri(0, c.cols.length - 1);
      const D = twoWay(c, [hi, hj]);
      const n = D.cells[hi][hj];
      const Q = `The table shows the results of a survey of ${D.N} ${c.who} ${c.place}; one entry is missing. If one of the ${c.rowNoun(c.rows[hi])} is selected at random, what is the probability that the ${c.one} ${c.colWord(c.cols[hj])}?`;
      const rest = D.cells[hi].filter((_, j) => j !== hj);
      const ex = `First find the missing entry from its row total: ${D.rowT[hi]} − ${rest.join(" − ")} = ${n}. Then, of the ${D.rowT[hi]} ${c.rowNoun(c.rows[hi])}, ${n} ${c.colWord(c.cols[hj]).replace(/^was /, "were ")}: probability = ${fracStep2(n, D.rowT[hi])}.`;
      if (typed(40)) return MS(Q, [frac(n, D.rowT[hi])], ex, TG, "hard", D.fig, "tw-missing");
      return MQ(makeQ(Q, frac(n, D.rowT[hi]), [why(frac(n, D.N), "tw-whole"), why(frac(n, D.colT[hj]), "tw-wrong-group"), frac(D.rowT[hi] - n, D.rowT[hi])], ex, TG), D.fig, "hard", "tw-missing");
    },
    // Percent of a column (medium).
    () => {
      const c = choose(TWO), D = twoWay(c);
      const i = ri(0, D.R - 1), j = ri(0, D.Cn - 1), n = D.cells[i][j];
      if ((n * 100) % D.colT[j]) return null;
      const pct = n * 100 / D.colT[j];
      const ex = `Of the ${D.colT[j]} ${c.who} in the "${c.cols[j]}" column, ${n} ${rowPlural(c, c.rows[i])}: ${n} ÷ ${D.colT[j]} = ${dec(n / D.colT[j])} = ${pct}%.`;
      const Q = `The table shows the results of a survey of ${D.N} ${c.who} ${c.place}. What percent of the ${c.who} ${c.rel || "who"} ${c.colWord(c.cols[j]).replace(/^was /, "were ")} ${rowPlural(c, c.rows[i])}?`;
      if (typed(40)) return MS(Q, [String(pct)], ex, TG, "medium", D.fig, "pct-what");
      return MQ(makeQ(Q, pct + "%", [(n * 100) % D.N === 0 ? why((n * 100 / D.N) + "%", "tw-whole") : null, (n * 100) % D.rowT[i] === 0 ? why((n * 100 / D.rowT[i]) + "%", "tw-wrong-group") : null, (100 - pct) + "%", (pct + 10) + "%", Math.max(1, pct - 10) + "%"].filter(Boolean), ex, TG), D.fig, "medium", "pct-what");
    },
  ];
  function fracStep2(n, d) { const r = ft(n, d); return r === n + "/" + d ? r : n + "/" + d + " = " + r; }

  // 2026-10 re-audit: "a survey of 164 voters in a fictional town survey" is now
  // "… in a fictional town". The stem and the table's title change, so the old
  // wording is kept in _before (no random draw changes).
  const OLD_PLACE = TWO.filter(c => c.oldPlace);
  TWOWAY.forEach((gen, i) => {
    TWOWAY[i] = () => {
      const q = gen();
      const c = q && q.fig && OLD_PLACE.find(x => q.fig.title === cap(x.who) + " " + x.place);
      if (c) {
        const old = (t) => t.split(c.who + " " + c.place).join(c.who + " " + c.oldPlace);
        q._before = Object.assign({}, q._before, { question: old(q.question), fig: Object.assign({}, q.fig, { title: cap(c.who) + " " + c.oldPlace }) });
      }
      return q;
    };
  });
  const MATH_GENS = { "geo-figures": GEO, "line-graphs": LINES, "parabola-graphs": PARAB, "scatterplots": SCATTER, "data-displays": DISPLAYS, "two-way-tables": TWOWAY };

  // New association questions (2026-10 re-audit 3) in place of the retired curved ones.
  if (!/association/.test(String(SCATTER[5]))) throw new Error("SCATTER[5] is not the association template");
  function genScatterAssoc() { return SCATTER[5](); }
  return { fitProblem, curveGain, CURVE_GAIN_MAX, sCurveGain, S_CURVE_GAIN_MAX, genScatterAssoc, MATH_GENS, NAMES: FIRST.concat(LAST, CHAR_NAMES, WORK_TITLES), genCrossText, genHypothesis, genHypothesisData, genQuotation, genQuantEvidence, checkQuantEvidence, QE, XT_FRAMES, XT_PLURAL, EV_FRAMES, QUOTE_TRAITS, internals: { qeAccurate, qeRelevant, qeText, cap } };
};
