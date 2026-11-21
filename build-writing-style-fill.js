/*
 * SAT Writing style fill (2026-11-21), used by build-bank.js (never by the browser).
 *
 * With easy items no longer served, Grammar, Sentence Structure, Word Choice and
 * Punctuation had fewer than 60 hard SAT Writing items. This file adds
 * hand-written hard items in formats the digital SAT tests:
 *   - each item is its own academic or informational sentence, written for this bank;
 *   - each wrong choice makes one realistic error, with a rationale code
 *     (coach.js RATIONALES) only where that note is exactly true;
 *   - key length, medoid and odd-one-out cues are measured per group
 *     (tools/style-fill-cues.js).
 * Round 2 (2026-11-21): the concision and redundancy groups were dropped (the
 * digital SAT no longer tests them), along with the paired-punctuation group and
 * the word-choice items whose clause defined the word; items that played medium
 * were rebuilt.
 * People, organizations and studies named here are invented; general facts are
 * well established or kept generic.
 *
 * Item: [passage, key, wrongs, explanation, question?] where wrongs is a list
 * of [text, code] (code "" for none). Groups set topic, difficulty, hint and stem.
 */
"use strict";

module.exports = function writingStyleFill(h) {
  const { makeQ, why, BLANK, Q_CONVENTIONS, Q_PRECISE } = h;
  const B = BLANK;

  const GROUPS = [];
  function group(name, topic, difficulty, hint, question, items) { GROUPS.push({ name, topic, difficulty, hint, question, items }); }
  const DROPPED = (n) => Array(n).fill(null);
  const w = (list) => list.map(x => (Array.isArray(x) ? x : [x, ""]));

  // Round 2 (2026-11-21): the 90 Style concision and redundancy items that stood
  // here were dropped (the digital SAT no longer tests concision). DROPPED keeps
  // their places in the seeded stream so that no later item's choices move.
  group("sf-dropped-style", "style", "medium", "", "", DROPPED(90));

  // ════════════════════════════════════════════════════════════
  // GRAMMAR, HARD
  // ════════════════════════════════════════════════════════════
  // Agreement as a number × tense grid: right = "plural|singular" forms in the tense the
  // sentence's main clause fixes, alt = the same in a tense it rules out.
  function sv4(passage, subj, plural, right, alt, note, time) {
    const [rp, rs] = right.split("|"), [ap, as] = alt.split("|");
    const numCode = plural ? "sv-singular" : "sv-plural";
    const key = plural ? rp : rs, twin = plural ? rs : rp, same = plural ? ap : as, other = plural ? as : ap;
    const e = "The subject of the verb is \"" + subj + ",\" which is " + (plural ? "plural" : "singular") + (note ? "; " + note : "") + ", so \"" + twin + "\" and \"" + other + "\" don't agree with it. " + time + ", which rules out \"" + same + ".\" So the verb is \"" + key + ".\"";
    return [passage, key, [[twin, numCode], [same, "tense-time"], [other, numCode]], e];
  }
  const PAST = (x) => "\"" + x + "\" places this in the past";
  const NOW = (x) => "\"" + x + "\" places this in the present";
  group("sf-sv-hard", "grammar", "hard", "sv", Q_CONVENTIONS, [
    sv4(`In 1858, at the head of the parade that marked the railroad's arrival, ${B} the mayor and three members of the city council.`, "the mayor and three members of the city council", true, "were riding|was riding", "are riding|is riding", "the sentence is inverted, so the compound subject comes after the verb", PAST("In 1858")),
    sv4(`At present, neither the original surveyor's notes nor the map that was later drawn from them ${B} with the creek's course.`, "the map", false, "are consistent|is consistent", "were consistent|was consistent", "with \"neither … nor,\" the verb agrees with the nearer subject, and \"that was later drawn from them\" describes the map", NOW("At present")),
    sv4(`Last spring, the committee of scientists, historians and engineers that the governor appointed in 2019 ${B} its final report.`, "the committee", false, "were ready to release|was ready to release", "are ready to release|is ready to release", "it acts as one body here, as \"its\" shows, and the list after \"of\" describes it", PAST("Last spring")),
    sv4(`In 1950, each of the islands in the chain, including the two that had no permanent residents, ${B} by its own park ranger.`, "each", false, "were patrolled|was patrolled", "are patrolled|is patrolled", "\"each\" is singular, and the phrase between the commas describes the islands", PAST("In 1950")),
    sv4(`In 1934, the number of farms that the dust storms drove into bankruptcy, along with the debts their owners left behind, ${B} beyond anything the state had planned for.`, "the number", false, "were growing|was growing", "are growing|is growing", "\"the number of …\" is singular (unlike \"a number of\"), and \"along with the debts their owners left behind\" is an added phrase", PAST("In 1934")),
    sv4(`When the storm hit last night, either the two lead researchers or their laboratory manager ${B} the samples back from the field station.`, "their laboratory manager", false, "were bringing|was bringing", "are bringing|is bringing", "with \"either … or,\" the verb agrees with the nearer subject", PAST("When the storm hit last night")),
    sv4(`In 1977, what the two probes were designed to study ${B} on the outer planets and their moons.`, "what the two probes were designed to study", false, "were focused|was focused", "are focused|is focused", "a clause used as a subject is singular, even when a plural noun follows the verb", PAST("In 1977")),
    sv4(`Today, the variety of birds that nest in the marsh, from herons to tiny wrens, ${B} visitors from across the country.`, "the variety", false, "are a magnet for|is a magnet for", "were a magnet for|was a magnet for", "\"of birds that nest in the marsh\" and the phrase between the commas describe it", NOW("Today")),
    sv4(`Throughout the 1960s, on the shelf behind the studio's mixing desk, ${B} a row of tapes that the band never released.`, "a row", false, "were sitting|was sitting", "are sitting|is sitting", "the sentence is inverted, so the subject, \"a row of tapes that the band never released,\" comes after the verb, and its head noun is \"row\"", PAST("Throughout the 1960s")),
    sv4(`Since the bridge reopened, every one of the ferries that once crossed the bay ${B} out of service.`, "every one", false, "have been taken|has been taken", "were taken|was taken", "\"one\" is singular, and \"of the ferries that once crossed the bay\" describes it", "\"Since the bridge reopened\" calls for the present perfect"),
    sv4(`At this point in the trial, the jury, which has heard from more than sixty witnesses, ${B} to begin deliberating.`, "the jury", false, "are expected|is expected", "were expected|was expected", "it acts as one body here, and the clause between the commas describes it", NOW("At this point in the trial … has heard")),
    sv4(`In the 1990s, the cost of the repairs to the harbor's three damaged piers ${B} the city's yearly budget for the waterfront.`, "the cost", false, "were greater than|was greater than", "are greater than|is greater than", "\"of the repairs to the harbor's three damaged piers\" describes it", PAST("In the 1990s")),
    sv4(`Nowadays, the bread, cheese and olives that the farmers bring to the Saturday market ${B} within an hour of opening.`, "the bread, cheese and olives", true, "are sold|is sold", "were sold|was sold", "three subjects joined by \"and\" are plural, and the clause after them describes them", NOW("Nowadays")),
    sv4(`In 1931, a collection of letters that the explorer had written to his sister ${B} in a trunk in the attic.`, "a collection", false, "were found|was found", "are found|is found", "\"of letters that the explorer had written …\" describes it", PAST("In 1931")),
    sv4(`Every winter now, a herd of several hundred bison, some of them weighing a ton, ${B} the river where it freezes solid.`, "a herd", false, "are seen crossing|is seen crossing", "were seen crossing|was seen crossing", "\"of several hundred bison\" and the phrase between the commas describe it", NOW("Every winter now")),
    sv4(`Last year, the instructions printed inside each of the kits, along with a short video, ${B} by teachers as too hard to follow.`, "the instructions", true, "were criticized|was criticized", "are criticized|is criticized", "\"printed inside each of the kits\" describes them, and \"along with a short video\" is an added phrase", PAST("Last year")),
  ]);

  // tense: wrongs "a|b|c", each a tense error unless written "text#code"
  const tItem = (passage, key, wrongs, e) => [passage, key, wrongs.split("|").map(x => (x.includes("#") ? x.split("#") : [x, "tense-time"])), e];
  group("sf-tense-hard", "grammar", "hard", "tense", Q_CONVENTIONS, [
    tItem(`Had the city council approved the funding when the engineers first asked for it, the bridge ${B} before the flood.`, "would have been repaired", "would be repaired|will have been repaired|had been repaired", "\"Had the city council approved\" means \"if the council had approved,\" a condition that didn't happen in the past, so the result needs \"would have\" with a passive past participle: \"would have been repaired.\""),
    tItem(`The manuscript, which the author revised many times, ${B} to three publishers before one finally accepted it in 1952.`, "had been sent", "has been sent|was being sent#|is sent", "The sending was complete before another past event (the acceptance in 1952), so the past perfect \"had been sent\" is needed; it is passive because the manuscript was sent by someone."),
    tItem(`By the time the new library opens next fall, volunteers ${B} more than ten thousand books onto its shelves.`, "will have placed", "placed|have placed|had placed", "\"By the time the new library opens next fall\" sets a future deadline by which the placing will be complete, so the future perfect \"will have placed\" is needed; the clause after \"by the time\" uses the present \"opens\" for a future event."),
    tItem(`Ever since the factory closed in 1985, the river that runs past it ${B} cleaner each year.`, "has grown", "grew|had grown|was growing", "\"Ever since the factory closed in 1985\" describes a change that began in the past and continues now, so the present perfect \"has grown\" is needed; the simple past belongs only to the \"since\" clause."),
    tItem(`When the inspectors arrived at the mine in 1907, the workers ${B} for nearly fourteen hours without a break.`, "had been working", "have been working|were working|worked", "The working had gone on for fourteen hours before another past event (the inspectors' arrival), so the past perfect progressive \"had been working\" is needed; \"were working\" doesn't show that the work had already lasted that long."),
    tItem(`If the samples ${B} at the right temperature, the results would have been much easier to interpret.`, "had been stored", "were stored|would have been stored|have been stored", "The result clause \"would have been much easier\" describes something that didn't happen in the past, so the \"if\" clause needs the past perfect: \"had been stored.\" \"Would have\" doesn't belong in the \"if\" clause."),
    tItem(`The historian argues that the treaty, which both nations signed in 1648, ${B} the borders of Europe for more than a century.`, "shaped", "has shaped|shapes|will shape", "\"For more than a century\" after a treaty signed in 1648 is a finished span in the past, so the simple past \"shaped\" is needed, even though \"argues\" is present."),
    tItem(`The survey, which the team began in 2019 and expects to finish next year, ${B} more than four hundred species so far.`, "has recorded", "recorded|had recorded|will have recorded", "\"So far\" measures a count that runs from the survey's start up to now, so the present perfect \"has recorded\" is needed. \"Began in 2019\" and \"next year\" describe the survey's start and end, not this count: \"recorded\" and \"had recorded\" treat the counting as finished, and \"will have recorded\" looks ahead to the end of the survey."),
    tItem(`Not until the last of the snow had melted ${B} able to reach the cabin.`, "were the rescuers", "the rescuers were#|have the rescuers been|are the rescuers", "After \"not until\" at the start, the verb comes before the subject, and \"had melted\" places the event in the past: \"were the rescuers.\" \"The rescuers were\" keeps normal order, which doesn't follow \"not until\"; the other two choices are in the wrong tense."),
    tItem(`By 2030, the company hopes, its trucks ${B} entirely on electricity for at least five years.`, "will have been running", "were running|have been running|had been running", "\"By 2030\" sets a future point, and \"for at least five years\" measures a span leading up to it, so the future perfect progressive \"will have been running\" is needed."),
    tItem(`Researchers who reviewed the old records concluded that the bridge ${B} twice before it finally collapsed in 1879.`, "had been repaired", "has been repaired|was being repaired#|is repaired", "The repairs came before another past event (the collapse in 1879), so the past perfect \"had been repaired\" is needed; it is passive because the bridge was repaired by someone."),
    tItem(`Not since the canal first opened in the 1880s ${B} through it in a single month.`, "have so many ships passed", "so many ships have passed#|had so many ships passed|did so many ships pass", "A sentence that begins with \"not since\" puts the helping verb before the subject, and \"since\" measures a span that runs up to now, so it takes the present perfect: \"have so many ships passed.\" \"So many ships have passed\" keeps normal word order after \"not since\"; \"had\" needs a later past moment to look back from; and \"did\" is the simple past, but a span that runs from \"since\" up to now takes the present perfect."),
    tItem(`The poet, who was born in 1902, ${B} her first collection only after she had turned fifty.`, "published", "has published|had published#|publishes", "Her publishing happened after another past event (turning fifty), so the simple past \"published\" is needed; the past perfect \"had published\" would put the publishing before she turned fifty, the reverse of what \"only after\" says."),
    tItem(`Had the archive not been moved to a drier building in 1990, many of the letters that scholars now study ${B} long ago.`, "would have crumbled", "would crumble|had crumbled|will have crumbled", "\"Had the archive not been moved\" means \"if it had not been moved,\" a past condition that didn't happen, and \"long ago\" places the result in the past too, so it needs \"would have crumbled.\" \"Now study\" describes the scholars today and doesn't change the tense of the result."),
    tItem(`The scientist was surprised to learn that the theory she ${B} for a decade had been disproved by a student.`, "had defended", "has defended|defends|will defend", "Her defending of the theory went on before another past event (her learning of the disproof), so the past perfect \"had defended\" is needed."),
    tItem(`Once the last of the surveys ${B} next month, the team will publish its report.`, "is returned", "will be returned|was returned|had been returned", "In a sentence about the future, a clause starting with \"once\" uses the present tense for the earlier future event: \"is returned.\" \"Will be returned\" doesn't belong after \"once\" here."),
  ]);

  // ════════════════════════════════════════════════════════════
  // STRUCTURE, HARD
  // ════════════════════════════════════════════════════════════
  const strip = (s) => s.replace(/\.$/, "");
  const mod = (passage, key, wrongs, actor) => [passage, key, wrongs.map(x => [x, "dangling-subject"]),
    "The opening phrase describes " + actor + ", so " + actor + " must come right after the comma as the subject. In each of the other choices something else comes first, so it seems to be doing what the phrase describes."];
  const par = (passage, key, wrongs, pattern) => [passage, key, wrongs.map(x => [x, "parallel"]),
    "The parts joined here " + pattern + ", so the missing part must have the same form: \"" + strip(key) + ".\""];
  const cmp = (passage, key, wrongs, e) => [passage, key, wrongs.map(x => [x, "comp-unlike"]), e];
  group("sf-modifier-hard", "structure", "hard", "modifier", Q_CONVENTIONS, [
    mod(`Trained as a chemist before she became a novelist, ${B}`, "the author fills her books with laboratories.", ["her books are filled with laboratories.", "laboratories appear throughout her books.", "the author's novels often include laboratories."], "the author"),
    mod(`Stretching nearly two kilometers across the bay, ${B}`, "the bridge carries six lanes of traffic.", ["six lanes of traffic cross the bridge.", "drivers cross the bay on the bridge's six lanes.", "traffic moves across it on six lanes."], "the bridge"),
    mod(`Written in a single summer, ${B}`, "the novel became an instant best seller.", ["the author finished the novel quickly and saw it sell well.", "readers made the novel an instant best seller.", "its success as a best seller came at once."], "the novel"),
    mod(`After reviewing the evidence for three days, ${B}`, "the jury found the defendant not guilty.", ["the defendant was found not guilty.", "a verdict of not guilty was finally reached by them.", "the jury's verdict was not guilty."], "the jury"),
    mod(`Hidden for centuries beneath a layer of plaster, ${B}`, "the mural was uncovered during repairs in 1998.", ["workers uncovered the mural during repairs in 1998.", "repairs in 1998 revealed the mural.", "the church's restorers found the mural in 1998."], "the mural"),
    mod(`Exhausted by the long climb, ${B}`, "the hikers rested at the ridge.", ["the ridge was where the hikers rested.", "a rest at the ridge was needed.", "the guide let them rest at the ridge."], "the hikers"),
    mod(`Known for its clear water, ${B}`, "the lake attracts divers from across the region.", ["divers come to the lake from across the region.", "people from across the region dive in the lake.", "the lake's divers come from across the region."], "the lake"),
    mod(`Having lost her notes on the train, ${B}`, "the speaker gave the talk from memory.", ["the talk was given from memory.", "her memory had to supply every word of the talk.", "the speaker's talk came from memory."], "the speaker"),
    mod(`Built to withstand earthquakes, ${B}`, "the tower sways but does not crack.", ["engineers made the tower sway without cracking.", "swaying without cracking is the tower's design.", "its swaying never causes cracks."], "the tower"),
    mod(`Arriving at the station an hour late, ${B}`, "we found that the last train had left.", ["the last train had already left.", "the station's last train had gone.", "our train was gone by then."], "the speakers (\"we\")"),
  ]);
  group("sf-parallel-hard", "structure", "hard", "parallel-form", Q_CONVENTIONS, [
    par(`The grant will pay for restoring the mill's waterwheel, which has not turned since 1952, and for ${B}`, "training two apprentices to keep it running.", ["two apprentices to be trained to keep it running.", "to train two apprentices to keep it running.", "the two apprentices will learn to keep it running."], "follow \"for\" as -ing words (\"for restoring\"), with the clause about 1952 describing the waterwheel in between"),
    par(`The researchers hoped not only to measure the glacier's melting but also ${B}`, "to predict how fast it will retreat.", ["predicting how fast it will retreat.", "how fast it will retreat.", "a prediction of its retreat."], "are infinitives joined by \"not only … but also\" (\"to measure\" and the missing part)"),
    par(`Visitors come to the gardens for their roses, their fountains, and ${B}`, "their maze of hedges.", ["walking through a maze of hedges.", "a hedge maze that visitors can walk.", "having a maze of hedges."], "are noun phrases beginning \"their\""),
    par(`Her duties include not only cataloging new acquisitions, a task that can take weeks for a single collection, but also ${B}`, "answering questions from visiting scholars.", ["to answer questions from visiting scholars.", "she answers questions from visiting scholars.", "questions from visiting scholars must be answered."], "are joined by \"not only … but also\" and both follow \"include\" (\"cataloging\" and the missing part); the phrase between the commas describes the cataloging"),
    par(`The museum's new exhibit is meant less to entertain visitors than ${B}`, "to teach them about the river's history.", ["teaching them about the river's history.", "a lesson in the river's history.", "so that they learn the river's history."], "are infinitives compared by \"less … than\" (\"to entertain\" and the missing part)"),
    par(`The city plans either to repair the old library or ${B}`, "to build a new one downtown.", ["building a new one downtown.", "a new one could be built downtown.", "constructing a replacement downtown."], "are infinitives joined by \"either … or\" (\"to repair\" and the missing part)"),
    par(`The museum's founders wanted its collection to be as useful to farmers studying soil as ${B}`, "to scholars studying ancient tools.", ["scholars studying ancient tools.", "of scholars studying ancient tools.", "it is for scholars studying ancient tools."], "are compared by \"as … as\" and both begin with \"to\" (\"useful to farmers\"); without \"to,\" the sentence could mean that scholars are useful, and \"useful\" doesn't take \"of\""),
    par(`The archive's rules require researchers to wear gloves when handling any document older than 1900 and ${B}`, "to request rare maps a day in advance.", ["requesting rare maps a day in advance.", "that rare maps be requested a day in advance.", "rare maps are to be requested a day in advance."], "follow \"require researchers\" as infinitives (\"to wear\" and the missing part); \"requesting\" would attach to \"when handling,\" so that the gloves would be needed when requesting maps"),
    par(`The committee could either approve the budget as written, which would mean cutting two programs, or ${B}`, "send it back to the mayor with changes.", ["sending it back to the mayor with changes.", "it could be sent back to the mayor with changes.", "to send it back to the mayor with changes."], "follow \"could\" as plain verbs joined by \"either … or\" (\"approve\" and the missing part)"),
  ]);
  group("sf-comparison-hard", "structure", "hard", "faulty-comp", Q_CONVENTIONS, [
    cmp(`The rainfall in the coastal towns is heavier than ${B}`, "that in the mountain villages.", ["the mountain villages.", "the mountain villages' weather.", "villages that sit high up in the mountains."], "Rainfall must be compared with rainfall: \"that in the mountain villages\" means \"the rainfall in the mountain villages.\" The other choices compare it with villages or with weather."),
    cmp(`The novels of her later years are darker than ${B}`, "those she wrote as a young woman.", ["she was as a young woman.", "her early years.", "the young woman she was when she wrote them."], "Novels must be compared with novels: \"those she wrote\" means \"the novels she wrote.\" The other choices compare them with the author or with years."),
    cmp(`Like the cathedrals of medieval France, ${B}`, "the city's oldest church has pointed arches.", ["the city built its oldest church with pointed arches.", "pointed arches fill the city's oldest church.", "the builders gave the city's oldest church pointed arches."], "\"Like the cathedrals of medieval France\" must be followed by a building, so the subject must be \"the city's oldest church.\""),
    cmp(`The salaries paid to nurses in the city are higher than ${B}`, "those paid in rural areas.", ["rural areas.", "rural nurses.", "the countryside's."], "Salaries must be compared with salaries: \"those paid in rural areas\" means \"the salaries paid in rural areas.\" The other choices compare them with places or with nurses."),
    cmp(`Compared with the paintings in the east wing, ${B}`, "the sculptures in the west wing draw larger crowds.", ["the west wing draws larger crowds.", "larger crowds visit the west wing.", "visitors crowd into the west wing more often."], "Paintings must be compared with works of art, so the subject after the comma must be \"the sculptures in the west wing.\""),
    cmp(`The new tower's roof is higher than ${B}`, "that of any other building in the city.", ["any other building in the city.", "the other buildings that stand in the city today.", "any building in the city."], "A roof must be compared with a roof: \"that of any other building\" means \"the roof of any other building.\" The other choices compare the roof with whole buildings, and the last also includes the tower itself."),
    cmp(`Unlike her brother, who studied law, ${B}`, "the novelist never finished college.", ["the novelist's career began without a degree.", "college was never finished by the novelist.", "a degree was something the novelist never earned."], "\"Unlike her brother\" must be followed by a person, so the subject must be \"the novelist.\""),
    cmp(`The diet of the city's foxes differs from ${B}`, "that of foxes in the countryside.", ["foxes in the countryside.", "the countryside.", "the foxes that live out in the countryside."], "A diet must be compared with a diet: \"that of foxes in the countryside\" means \"the diet of foxes in the countryside.\""),
    cmp(`The temperatures recorded this summer were higher than ${B}`, "those recorded in any previous summer.", ["any previous summer.", "any summer before it.", "the heat waves of every summer that came before."], "Temperatures must be compared with temperatures: \"those recorded in any previous summer.\" The other choices compare them with summers or with heat waves."),
  ]);
  const fin = (passage, key, wrongs, e) => [passage, key, wrongs.map(x => (Array.isArray(x) ? x : [x, ""])), e];
  group("sf-finite-hard", "structure", "hard", "fragment", Q_CONVENTIONS, [
    fin(`The paintings that the museum acquired from the estate last year, several of them never exhibited before, ${B} on view until March.`, "will remain", [["remains", "sv-singular"], "remaining", "still remaining"], "The long subject (\"the paintings that the museum acquired …\") still needs its main verb: \"will remain.\" \"Remains\" is a main verb but singular; \"remaining\" and \"still remaining\" leave the sentence without a main verb."),
    fin(`Scientists ${B} the eruption from a ship offshore recorded the sound of the explosion.`, "watching", ["watched", "had watched", "who watching"], "The main verb is \"recorded,\" so the words before it must describe the scientists without a verb of their own: \"scientists watching the eruption.\" \"Watched\" and \"had watched\" add a second main verb, and \"who watching\" starts a clause with no verb."),
    fin(`The letters that the two sisters exchanged during the war, now held in a private collection, ${B} a vivid picture of daily life in the city.`, "give", [["gives", "sv-singular"], "giving", "still giving"], "After the phrase between the commas, the subject \"the letters that the two sisters exchanged …\" still needs its main verb: \"give.\" \"Gives\" is singular; \"giving\" and \"still giving\" leave the sentence without a main verb."),
    fin(`The bridge, ${B} by a storm in 1938, was rebuilt the following year.`, "damaged", ["was damaged", "it was damaged", "damaging"], "The main verb is \"was rebuilt,\" so the words between the commas must describe the bridge without a main verb: \"damaged by a storm.\" \"Was damaged\" and \"it was damaged\" add a second main verb, and \"damaging\" says the bridge did the damaging."),
    fin(`Every musician who auditioned for the orchestra, including several who had trained abroad, ${B} a handwritten note from the conductor.`, "received", [["receive", "sv-plural"], "receiving", "who received"], "The subject \"every musician who auditioned for the orchestra\" needs its main verb: \"received.\" \"Receive\" is plural, but \"every musician\" is singular; \"receiving\" and \"who received\" leave the sentence without a main verb."),
    fin(`The volunteers, ${B} for hours in the freezing rain, finally reached the stranded climbers.`, "having searched", ["searched", "they searched", "to search"], "The main verb is \"reached,\" so the words between the commas must describe the volunteers without a main verb of their own: \"having searched.\" \"Searched\" and \"they searched\" add a second main verb, and \"to search\" reads as a purpose, not as what they had done."),
    fin(`One of the reasons that the experiment failed, according to the lab's own report, ${B} a faulty thermometer.`, "was", [["were", "sv-plural"], "being", "which was"], "The subject \"one of the reasons …\" needs its main verb: \"was.\" \"Were\" is plural, but \"one\" is singular; \"being\" and \"which was\" leave the sentence without a main verb."),
    fin(`Hundreds of people ${B} outside the theater waited hours for the doors to open.`, "standing", ["stood", "stand", "who standing"], "The main verb is \"waited,\" so the words before it must describe the people without a verb of their own: \"people standing outside.\" \"Stood\" and \"stand\" add a second main verb, and \"who standing\" starts a clause with no verb."),
  ]);

  // ════════════════════════════════════════════════════════════
  // WORD CHOICE, HARD
  // ════════════════════════════════════════════════════════════
  const wc = (passage, key, wrongs, e) => [passage, key, wrongs.map(x => [x, ""]), e];
  group("sf-precise-hard", "word-choice", "hard", "wc-precise", Q_PRECISE, [
    wc(`Although the committee's report was ${B}, running to more than four hundred pages, it left the central question unanswered.`, "exhaustive", ["cursory", "succinct", "tentative"], "\"Although\" sets the report's length against its failure to answer the question, so the report must be thorough: exhaustive. \"Cursory\" and \"succinct\" contradict four hundred pages, and \"tentative\" (hesitant) says nothing about length."),
    wc(`The senator's ${B} remarks, which seemed to support both sides at once, satisfied no one.`, "equivocal", ["emphatic", "candid", "acerbic"], "Remarks that seem to support both sides are equivocal (deliberately unclear). \"Emphatic\" and \"candid\" suggest a clear position, and \"acerbic\" (sharp, bitter) doesn't explain supporting both sides."),
    wc(`The new evidence ${B} the theory: it confirms a prediction that critics had called impossible.`, "bolsters", ["undermines", "complicates", "supersedes"], "Evidence that confirms the theory's prediction strengthens it: it bolsters the theory. \"Undermines\" and \"complicates\" suggest the opposite, and \"supersedes\" means replaces."),
    null, // dropped in round 2 (the clause defined the word)
    wc(`Far from being ${B}, the artist's late sketches show a hand as steady as it was in her youth.`, "tremulous", ["meticulous", "prolific", "derivative"], "\"Far from being\" signals the opposite of \"steady,\" so the missing word means shaky: tremulous. \"Meticulous\" agrees with a steady hand, and \"prolific\" and \"derivative\" aren't opposites of steady."),
    wc(`The mayor's apology was ${B}: delivered a week late, in a short written statement, it named none of the families affected.`, "perfunctory", ["heartfelt", "effusive", "premature"], "A late, brief statement that names no one is perfunctory (done as a mere formality). \"Heartfelt\" and \"effusive\" suggest the opposite, and \"premature\" contradicts \"a week late.\""),
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
    wc(`The novelist's prose is famously ${B}, so dense with references to old books that readers often need notes to follow it.`, "erudite", ["colloquial", "sparse", "sentimental"], "Prose full of learned references is erudite. \"Colloquial\" (conversational) and \"sparse\" contradict dense references, and \"sentimental\" doesn't explain the need for notes."),
    wc(`The ancient road's route was ${B}, winding back and forth across the valley to avoid the marshes.`, "circuitous", ["direct", "perilous", "ceremonial"], "A route that winds back and forth is circuitous. \"Direct\" is the opposite, and \"perilous\" and \"ceremonial\" don't describe the winding."),
    wc(`The board's decision to close the library was ${B}; it was announced without any public meeting or vote.`, "unilateral", ["unanimous", "provisional", "popular"], "A decision made with no meeting or vote, by one party alone, is unilateral. \"Unanimous\" requires a vote, \"popular\" isn't supported, and \"provisional\" (temporary) doesn't follow from the missing vote."),
    wc(`The scientist's early warnings about the dam, ignored at the time, seem ${B} now that it has failed.`, "prophetic", ["alarmist", "naive", "irrelevant"], "Warnings that came true when the dam failed now seem prophetic. \"Alarmist\" means overstated, which the failure disproves, and \"naive\" and \"irrelevant\" contradict the outcome."),
    wc(`The diplomat's tone in the negotiations was ${B}; she gave up small points to keep the larger agreement alive.`, "conciliatory", ["belligerent", "aloof", "sardonic"], "Giving up small points to keep an agreement alive is conciliatory. \"Belligerent\" is the opposite, and \"aloof\" (distant) and \"sardonic\" (mocking) don't describe giving ground."),
    wc(`The professor's lectures were so ${B} that students often left unsure what the main point had been.`, "digressive", ["concise", "engaging", "rigorous"], "Lectures that wander so much that the point is lost are digressive. \"Concise\" and \"rigorous\" would make the point clearer, and \"engaging\" doesn't explain the confusion."),
    wc(`Because the species is ${B}, found only on a single island, even a small fire could wipe it out.`, "endemic", ["invasive", "nocturnal", "migratory"], "A species found only in one place is endemic. \"Invasive\" and \"migratory\" suggest it lives in many places, and \"nocturnal\" (active at night) doesn't explain the risk."),
    wc(`The court's ruling was ${B}: it applied only to the two companies in the case and set no general rule.`, "circumscribed", ["sweeping", "retroactive", "unanimous"], "A ruling limited to one case is circumscribed (narrowly limited). \"Sweeping\" is the opposite, and \"retroactive\" (applying to the past) and \"unanimous\" don't describe its reach."),
    wc(`The biography is ${B}; it praises the general so warmly that his defeats are barely mentioned.`, "uncritical", ["balanced", "skeptical", "exhaustive"], "An account that praises its subject and skips his failures is uncritical. \"Balanced\" and \"skeptical\" are the opposite, and \"exhaustive\" contradicts barely mentioning the defeats."),
    wc(`The orchestra's performance was ${B}: every note was correct, but the music never seemed to come alive.`, "mechanical", ["inspired", "erratic", "improvised"], "Playing that is correct but lifeless is mechanical. \"Inspired\" is the opposite, \"erratic\" contradicts every note being correct, and \"improvised\" doesn't fit a fixed, correct performance."),
    wc(`The documentary takes a ${B} view of the city's history, presenting its founders as heroes and leaving out the conflicts.`, "romanticized", ["nuanced", "cynical", "exhaustive"], "Showing only heroes and leaving out conflicts is a romanticized view. \"Nuanced\" and \"exhaustive\" contradict leaving things out, and \"cynical\" is the opposite of heroic."),
    null, // dropped in round 2 (the clause defined the word)
    wc(`Her argument rests on a ${B} distinction between "saving" and "storing" energy that most readers would not even notice.`, "subtle", ["glaring", "arbitrary", "obsolete"], "A distinction most readers wouldn't notice is subtle. \"Glaring\" is the opposite, and \"arbitrary\" and \"obsolete\" don't explain why it would go unnoticed."),
    null, // dropped in round 2 (the clause defined the word)
    wc(`The young poet's early work was ${B}; critics noted that she seemed to be borrowing the voices of the writers she admired.`, "derivative", ["groundbreaking", "unpublished", "satirical"], "Work that borrows other writers' voices is derivative. \"Groundbreaking\" is the opposite, and \"unpublished\" and \"satirical\" don't explain the borrowing that critics noted."),
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
    wc(`The new bridge's design is ${B}, using only a few slender cables to hold up the entire roadway.`, "spare", ["ornate", "cumbersome", "conventional"], "A design with only a few slender cables is spare (plain and minimal). \"Ornate\" and \"cumbersome\" suggest the opposite, and \"conventional\" doesn't follow from the few cables."),
    wc(`The chef's menu is ${B}, mixing dishes from Peru and Korea with recipes from her own family in Sicily.`, "eclectic", ["traditional", "austere", "seasonal"], "A menu that draws on several cuisines is eclectic. \"Traditional\" and \"austere\" suggest the opposite, and \"seasonal\" doesn't describe the mix."),
    wc(`The scientist ${B} her earlier claim after new measurements showed that the effect was much smaller than she had reported.`, "retracted", ["reiterated", "publicized", "substantiated"], "Withdrawing a claim that new measurements contradict is retracting it. \"Reiterated\" and \"publicized\" mean repeating or spreading it, and \"substantiated\" means supporting it."),
    null, // dropped in round 2 (the clause defined the word)
    wc(`The lawyer's questions were ${B}, aimed at exposing small contradictions in the witness's story.`, "probing", ["perfunctory", "rhetorical", "sympathetic"], "Questions meant to expose contradictions are probing. \"Perfunctory\" and \"sympathetic\" suggest the opposite, and \"rhetorical\" questions expect no answer."),
    wc(`The economist's forecast, dismissed at first as too gloomy, proved ${B} when growth slowed exactly as she had predicted.`, "sound", ["alarmist", "premature", "optimistic"], "A forecast borne out exactly is sound. \"Alarmist\" is the charge the outcome disproves, \"optimistic\" contradicts \"too gloomy,\" and \"premature\" doesn't fit a prediction that came true as described."),
    null, // dropped in round 2 (the clause defined the word)
    wc(`The old map is ${B} in its detail, showing even the individual farmhouses along the coast.`, "painstaking", ["sketchy", "schematic", "fanciful"], "A map that shows every farmhouse is painstaking in its detail. \"Sketchy\" and \"schematic\" suggest little detail, and \"fanciful\" means imaginary."),
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
    null, // dropped in round 2 (the clause defined the word)
  ]);

  // ════════════════════════════════════════════════════════════
  // PUNCTUATION, HARD
  // ════════════════════════════════════════════════════════════
  const pu = (passage, key, wrongs, e) => [passage, key, w(wrongs), e];
  // Round 2: the 15 paired-punctuation items that stood here were dropped (the
  // matching opener settled every one); DROPPED keeps their stream places.
  group("sf-dropped-paired", "punctuation", "hard", "", "", DROPPED(15));
  group("sf-boundary-hard", "punctuation", "hard", "punct-adverb", Q_CONVENTIONS, [
    pu(`The first test failed; the second test, ${B} confirmed the team's prediction.`, "however,", ["however;", ["however", "appos-pair"], "however:"], "\"However\" interrupts the second clause between its subject and verb, so it needs a comma on each side; the first comma is already there."),
    pu(`The museum had planned to reopen in ${B} the repairs took longer than expected.`, "March, but", [["March but,", "comma-after-conj"], ["March,", "splice"], ["March but", "run-on"]], "Two complete sentences are joined by \"but\" with a comma before it. A comma alone makes a comma splice, and with no comma the sentences run together."),
    pu(`The new law addresses three ${B} wages, overtime and paid leave.`, "issues:", [["issues;", "semi-dependent"], "issues", "issues, which"], "A complete sentence (\"The new law addresses three issues\") introduces the list that names them, so a colon is used; a semicolon needs a complete sentence after it."),
    pu(`Few of the seeds sprouted in the dry ${B} the botanist moved the trays to a more humid room.`, "soil; accordingly,", [["soil, accordingly,", "adverb-comma-splice"], ["soil accordingly,", "adverb-run-on"], "soil accordingly;"], "Two complete sentences meet here, and \"accordingly\" begins the second, so a semicolon comes before it and a comma after it."),
    pu(`The river floods almost every ${B} the town's houses all stand on stilts.`, "spring, so", [["spring so,", "comma-after-conj"], ["spring,", "splice"], ["spring so", "run-on"]], "Two complete sentences are joined by \"so\" with a comma before it."),
    pu(`The two violins sound almost ${B} only a trained ear can tell which is the older one.`, "alike;", [["alike,", "splice"], ["alike", "run-on"], ["alike; and", "semi-and"]], "Each side is a complete sentence, so a semicolon joins them. A comma alone makes a comma splice, no punctuation runs the sentences together, and a semicolon with \"and\" uses two joiners where one is enough."),
    pu(`The engineers faced a hard ${B} reinforce the old bridge or build a new one.`, "choice:", [["choice;", "semi-dependent"], "choice", "choice, which"], "The complete sentence \"The engineers faced a hard choice\" announces what follows, so a colon introduces it; what follows isn't a complete sentence, so a semicolon can't."),
    pu(`The orchestra rehearsed for weeks; on opening ${B} the conductor fell ill.`, "night, however,", [["night however,", "appos-pair"], "night, however", "night; however,"], "\"However\" interrupts the second clause after \"on opening night,\" so it is set off by a comma on each side."),
    pu(`The lake freezes solid every ${B} skaters can cross it from December to March.`, "winter;", [["winter,", "splice"], ["winter", "run-on"], "winter: so"], "Each side is a complete sentence, so a semicolon joins them."),
    pu(`The museum's new wing is striking; its ${B} made entirely of recycled glass.`, "walls, in fact, are", [["walls in fact, are", "appos-pair"], ["walls, in fact are", "appos-pair"], "walls; in fact, are"], "\"In fact\" interrupts the clause between its subject and verb, so it needs a comma on each side; a semicolon here would cut the subject off from its verb."),
    pu(`The researchers repeated the ${B} they wanted to be sure that the first result was not a fluke.`, "experiment, for", [["experiment for,", "comma-after-conj"], ["experiment,", "splice"], ["experiment for", "run-on"]], "Two complete sentences are joined by \"for\" (meaning \"because\") with a comma before it."),
    pu(`The bakery sells out of bread by ${B} it opens at five in the morning.`, "noon, yet", [["noon yet,", "comma-after-conj"], ["noon,", "splice"], ["noon yet", "run-on"]], "Two complete sentences are joined by \"yet\" with a comma before it."),
    pu(`The report named the bridge's main ${B} rust in the cables and cracks in two of its towers.`, "problems:", [["problems;", "semi-dependent"], "problems", "problems, which"], "The complete sentence \"The report named the bridge's main problems\" introduces the problems, so a colon is used."),
    pu(`The morning ferry was nearly two hours ${B} the passengers waited on the dock in the rain.`, "late; as a result,", [["late, as a result,", "adverb-comma-splice"], ["late as a result,", "adverb-run-on"], "late as a result;"], "Two complete sentences meet here, and \"as a result\" begins the second, so a semicolon comes before it and a comma after it."),
  ]);
  group("sf-possessive-hard", "punctuation", "hard", "punct-apos", Q_CONVENTIONS, [
    pu(`The ${B} annual report, which it published in March, criticized two of the city's largest landlords.`, "agency's", [["agencies'", "apos-plural"], ["agencies", "apos-missing"], "agencys'"], "\"It published\" shows a single agency, so the singular possessive \"agency's\" is needed."),
    pu(`The ${B} nests, which they build from mud each spring, cling to the cliff below the lighthouse.`, "swallows'", [["swallow's", "apos-singular"], ["swallows", "apos-missing"], ["swallows's", "apos-extra-s"]], "\"They build\" shows several birds, so the plural possessive \"swallows'\" is needed."),
    pu(`The software ${B} new policy on remote work, which its founder announced last week, takes effect in March.`, "company's", ["companies'", "companys'", ["companies", "apos-missing"]], "\"Its founder\" shows a single company, so the singular possessive \"company's\" is needed."),
    pu(`The library's ${B} section has more than five thousand picture books.`, "children's", ["childrens'", ["childrens", "apos-missing"], ["children", "apos-missing"]], "\"Children\" is already plural, so its possessive adds an apostrophe and an s: \"children's.\""),
    pu(`Each of the four ${B} paintings was hung in a separate room.`, "artists'", [["artist's", "apos-singular"], ["artists", "apos-missing"], ["artists's", "apos-extra-s"]], "\"The four\" shows several owners, so the plural possessive \"artists'\" is needed."),
    pu(`The ${B} decision surprised the crowd, but she defended it in a short statement after the match.`, "referee's", [["referees'", "apos-plural"], ["referees", "apos-missing"], "referees's"], "\"She defended it\" shows a single referee, so the singular possessive \"referee's\" is needed."),
    pu(`The city's ${B} association voted to repair the old pier before the season opens.`, "fishermen's", ["fishermens'", ["fishermans", "apos-missing"], ["fishermen", "apos-missing"]], "\"Fishermen\" is already plural, so its possessive adds an apostrophe and an s: \"fishermen's.\""),
    pu(`The ${B} joint statement, in which they called for an immediate ceasefire, was released at midnight.`, "nations'", [["nation's", "apos-singular"], ["nations", "apos-missing"], ["nations's", "apos-extra-s"]], "\"Joint\" and \"they called\" show several nations, so the plural possessive \"nations'\" is needed."),
    pu(`Several of the set ${B} original sketches, which she had thought were lost, turned up in a drawer at the theater.`, "designer's", [["designers'", "apos-plural"], ["designers", "apos-missing"], "designers's"], "\"She\" shows a single designer, so the singular possessive \"designer's\" is needed."),
  ]);

  // No punctuation at all: the bare choice is keyed (round 2), so the shortest
  // choice is not always wrong across the punctuation groups.
  group("sf-boundary-bare-hard", "punctuation", "hard", "punct-subj-verb", Q_CONVENTIONS, [
    pu(`Visitors may arrange the gallery's movable panels ${B} they like, as long as every path stays clear.`, "however", ["however,", "however;", "; however,"], "Here \"however\" means \"in whatever way\" and begins the clause \"however they like,\" which tells how visitors may arrange the panels, so no punctuation belongs next to it. The other choices treat it as the transition \"however\" (\"but\"), which makes no sense before \"they like.\""),
    pu(`The report that the city's engineers released after two years of testing the old ${B} recommended replacing every pipe.`, "reservoir", [["reservoir,", "subj-verb-punct"], ["reservoir;", "semi-dependent"], ["reservoir—", "subj-verb-punct"]], "The whole long phrase \"The report that the city's engineers released after two years of testing the old reservoir\" is the subject of \"recommended,\" and no punctuation belongs between a subject and its verb."),
    pu(`Only the passengers ${B} had booked cabins were allowed below deck during the storm.`, "who", [[", who", "restrictive"], ["—who", "restrictive"], ", whom"], "\"Who had booked cabins\" tells which passengers were allowed below deck, so it is not extra information and takes no commas; \"only\" shows that it limits the group. \"Whom\" would be the object form, but \"who\" is the subject of \"had booked.\""),
  ]);

  // Every item as a question: the keyed choice, three distinct wrong ones (with
  // their rationale codes), the group's topic, difficulty, hint and stem.
  function build() {
    const out = [];
    for (const g of GROUPS) for (const it of g.items) {
      // A dropped item still takes its one draw from the stream (makeQ draws a
      // single permutation of four), so the items after it keep their choices.
      if (it === null) { makeQ("dropped", "a", ["b", "c", "d"], "", g.topic); continue; }
      const [passage, key, wrongs, explanation, question] = it;
      const texts = [key].concat(wrongs.map(x => x[0]));
      if (wrongs.length !== 3 || new Set(texts).size !== 4 || texts.some(t => !t || t !== t.trim())) throw new Error("style fill: bad choices in " + passage.slice(0, 80));
      if (!passage.includes(B)) throw new Error("style fill: no blank in " + passage.slice(0, 80));
      const qq = makeQ(question || g.question, key, wrongs.map(([t, c]) => (c ? why(t, c) : t)), explanation, g.topic);
      qq.passage = passage;
      qq._difficulty = g.difficulty;
      if (g.hint) qq._hint = g.hint;
      qq._repl = "style-fill " + g.name;
      out.push(qq);
    }
    return out;
  }
  return { GROUPS, build };
};
