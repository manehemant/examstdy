# SAT Writing refill: fact check (2026-11-20)

Scope: the 797 new items in `origin/writing-refill` @ 00b70a4 (IDs from `reports/content/2026-11-20-writing-refill-ids.json`, text decoded from `data/v4/writing.json`). I read every passage with its key filled in. I also checked options and explanations for claims that aren't in the passages; none of them add facts the passages don't already state. Claim-level log: `reports/content/factcheck/writing-refill-2026-11-20.jsonl` (35 rows).

Result: **6 items must change, 4 more should change, and 5 have optional changes.** All 13 facts the author listed are correct as numbers or dates, but two of those items (Lascaux and Petra) state other details wrongly. Most items are generic and make no checkable claim about a named real thing. Those were not sourced one by one.

## Must change

| id | Problem | Source | Fix |
|---|---|---|---|
| w2e8a6bfc12 (Lascaux) | The year 1940, the four teenagers and the animal paintings are right. "Chasing their dog" is legend. The official account has Marcel Ravidat finding the hole and returning with three friends on 12 September, with no dog. | archeologie.culture.gouv.fr/lascaux/en/discovery | Passage: "...discovered in 1940 by four teenagers exploring a hole on a hillside." Distractor B: "four young people had squeezed through a hole". Change the explanation to match. |
| w781864a065 (Petra) | The Treasury "about forty meters" is right (Archnet 38.77 m to the urn, others 39.5–39.6 m). "The city was carved directly into... cliffs" is wrong: UNESCO says Petra is "half-built, half-carved into the rock". | whc.unesco.org/en/list/326 | "Many of the buildings in the ancient city of Petra were carved directly into rose-colored sandstone cliffs." Change the explanation to match. |
| w2167d38731 | A male composer, a symphony and a New York premiere in December 1893 add up to Dvořák's *New World* Symphony. That symphony was sketched from late 1892 and the score is dated 24 May 1893, so it was not written "in six weeks during the summer". | bso.org/works/symphony-no-9-from-the-new-world | Either make it true ("finished the symphony in May 1893"; rewrite the distractors to repeat that) or make it clearly generic (drop 1893 and New York). |
| w85faa77115 | A woman finding a new comet in 1847 is Maria Mitchell. She used her family's small telescope, not one she built herself. | aps.org/apsnews/2006/10/maria-mitchell-discovers-comet | "Using her family's small telescope, the astronomer discovered a new comet in 1847." Or drop 1847 from all four options. |
| w77b1164a10 | "Developing solutions ... from silver" is wrong chemistry. Silver nitrate was the sensitizing bath; developers were ferrous sulphate or pyrogallol. | Britannica, "wet-collodion process" | "Many early photographers mixed ___ by hand, including the silver baths that made their plates sensitive to light." Options: its/their/there/they're "own chemicals". |
| w7f5304b4e0 | The key "sleeps on the underside of a leaf" conflicts with the Smithsonian National Zoo, which says the frogs "sleep on top of the leaves during the day". Other sources say underneath. | nationalzoo.si.edu/animals/red-eyed-tree-frog | Key: "sleeps pressed flat against a leaf". |

## Should change (imprecise)

| id | Issue | Fix |
|---|---|---|
| w108a00301b | Naming English and Maltese points to Malta, where schools teach in both languages. "English at school and Maltese at home" is too neat. | Key: "usually speak Maltese at home and study English at school". |
| w38df2ff101 | Only the eastern population winters in Mexico. Western monarchs winter on the California coast (FWS, WWF). | Passage: "Monarch butterflies in eastern North America that hatch in late summer...". |
| w1d72cea328 | NOAA: females "usually return to a beach in the general area where they hatched". | Passage: "Sea turtles usually return to the area where they hatched..." Then rework the distractors so they still only repeat the passage: "come back to their home region to nest", "go back to the coast where they first hatched", "lay their eggs near where they were born". |
| wab3705cc90 | NOAA gives lengths up to 110 ft (about 33.5 m) in the Antarctic and about 90 ft in the North Atlantic and North Pacific. "Measuring nearly thirty meters" reads as a fixed size. | "Reaching lengths of about thirty meters, the blue whale..." (the modifier test still works). |

## Optional

- **w8b51574d83:** The first record is the Jamestown colony in 1622, which is North America. "The Americas" is broader than that evidence. Consider "North America".
- **w35f75139da:** Wood frogs freeze about 65% of their body water, so "freeze solid" overstates it. Consider "freeze almost solid".
- **w3a94e41c2d:** "The famous clock tower built in 1859" reads as Big Ben, whose bells were silent from 2017 to 2022. Drop "famous" or say "for more than 160 years".
- **w9540420220:** Whether Saturn's rings are young is debated (Hyodo et al. 2024). Consider "appear so young".
- **wf1452c4b3a:** "Final volume appeared in 1954" is generic, but *The Return of the King* came out in 1955. Change the year only if the Tolkien echo matters.

## Confirmed (keep)

- **Moa:** NZ Birds Online gives up to 3 m with the neck raised.
- **Halley:** NASA gives an average period of 76 years and a return in 2061.
- **Curie:** Nobel Prizes in physics 1903 and chemistry 1911, and the first woman laureate (nobelprize.org).
- **Mount Etna:** On Sicily. UNESCO and IUCN call it "the most active stratovolcano in the world".
- **Glass frogs:** Transparent venter, humid neotropics (ADW).
- **Sequoias:** NPS gives "may exceed 3,000 years" (3,266 years on record) and thick, insulating bark.
- **Murano:** Furnaces moved there by the 1291 decree, so 700+ years holds.
- **Inca roads:** UNESCO gives more than 30,000 km.
- **Fleming:** 1928 (nobelprize.org).
- **Venus:** NASA confirms the hottest planet with a heat-trapping atmosphere.
- **Bats:** NPS says they are the only true mammal fliers and flying squirrels glide.
- **Joan Robinson:** She is a real person, not invented. She taught at Cambridge 1931–1971 and wrote *The Economics of Imperfect Competition* in 1933 (Britannica). The item is correct.
- **NYC subway (unnamed):** Opened 1904 and carried more than 100,000 riders on its first day (Baruch/CUNY).
- **Golden Spike:** 1869 (NPS).
- **Zebra stripes:** The biting-fly explanation is supported by Caro et al. 2019 (PLOS ONE).
- **Coral color:** Comes from zooxanthellae (NOAA).
- **Emperor penguins:** Breed in winter at temperatures below -40 °C (Australian Antarctic Division).

## Invented people

- **Paloma Reyes** (marine biologist, Chile) and **Adaeze Okafor** (economics professor, Lagos): searches found no real person matching either name and role. Both are fine.
- "Kenji's grandmother" and the other unnamed people are generic.
- The author's note that the "other people/studies are invented" is wrong for Joan Robinson, who is real, but her item is accurate.

## Source caveats

- Several official sites blocked automated fetches: Te Ara, UNESCO whc, Britannica, nobelprize.org (some pages), the Smithsonian zoo and USFS.
- I quoted those (UNESCO Petra, Britannica wet-collodion, Smithsonian frog, the Antarctic Division, parliament.uk, PLOS) from search-engine excerpts of the official page rather than from a page I fetched myself.
- Quotes taken from pages I fetched directly: Lascaux (French Ministry of Culture), NASA Halley and Venus, the Nobel women list and Fleming biography, the IUCN Etna outlook, NOAA blue whale, the NPS sequoia pages, ADW, NZ Birds Online, BSO, APS, Baruch.
- **Time-sensitive facts:** none of these are time-sensitive in the office-holder or statistics sense. Suggest `asOf: 2026-11-20`, with `validUntil` set to 2061 for Halley and no re-check needed for the others.
