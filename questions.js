// SAT-style question bank for PSAT 8/9 level (Grade 8 & 9)
// Each question: { passage?, question, options[4], correct (0-3), explanation }
//
// This file is SOURCE data only: the browser no longer loads it. `node build-bank.js`
// reads it, puts these hand-written questions first in each section (ahead of the
// generated ones), stamps stable IDs and writes data/<section>.json.

const QUESTIONS = {
  reading: [
    {
      _difficulty: "medium",
      passage: "Maya adjusted her glasses and stared at the chessboard, her fingers hovering over the white knight. She had been a strong player at her old school, but the pieces here seemed different — sharper, more consequential. Across from her, Devon smirked slightly, tapping his king with impatience. \"You've had three minutes,\" he said. Maya ignored him. She had learned from her grandfather that in chess, as in life, hesitation was often wiser than haste.",
      question: "The main purpose of the passage is to",
      options: [
        "describe a national chess tournament",
        "illustrate a moment of quiet decision-making",
        "show a disagreement between two friends",
        "explain the rules of the game of chess"
      ],
      correct: 1,
      explanation: "The passage focuses on Maya's internal deliberation — hovering over a piece, ignoring Devon's impatience, remembering her grandfather. It's a character moment about careful choice, not tournament rules or friendship conflict."
    },
    {
      _difficulty: "easy",
      passage: "Maya adjusted her glasses and stared at the chessboard, her fingers hovering over the white knight. She had been a strong player at her old school, but the pieces here seemed different — sharper, more consequential. Across from her, Devon smirked slightly, tapping his king with impatience. \"You've had three minutes,\" he said. Maya ignored him. She had learned from her grandfather that in chess, as in life, hesitation was often wiser than haste.",
      question: "As used in the passage, the word \"consequential\" most nearly means",
      options: ["trivial", "predictable", "significant", "attractive"],
      correct: 2,
      explanation: "\"Consequential\" here contrasts the new pieces with those from her old school — the game feels weightier and more important. \"Significant\" captures that meaning."
    },
    {
      _difficulty: "easy",
      passage: "Coral reefs, though covering less than one percent of the ocean floor, are among the most biologically productive ecosystems on the planet. They shelter roughly a quarter of all known marine species, providing food, habitat, and breeding grounds. In recent decades, however, warming sea temperatures have led to a phenomenon known as coral bleaching, in which corals expel the algae living within their tissues and turn white. Without their algae, corals cannot obtain enough nutrients and may eventually die.",
      question: "The passage primarily serves to",
      options: [
        "describe the diverse animals living in reefs",
        "argue that coral reefs are the most important ecosystem on Earth",
        "explain the causes and consequences of coral bleaching",
        "compare tropical and cold-water reefs"
      ],
      correct: 2,
      explanation: "The passage introduces reefs briefly, then focuses on what bleaching is, what causes it (warming water), and its consequences (starved corals may die)."
    },
    {
      _difficulty: "easy",
      passage: "Coral reefs, though covering less than one percent of the ocean floor, are among the most biologically productive ecosystems on the planet. They shelter roughly a quarter of all known marine species, providing food, habitat, and breeding grounds. In recent decades, however, warming sea temperatures have led to a phenomenon known as coral bleaching, in which corals expel the algae living within their tissues and turn white.",
      question: "According to the passage, coral bleaching occurs when",
      options: [
        "reefs become overcrowded with too many algae",
        "corals expel the algae that live inside them",
        "marine species overpopulate the reef",
        "ocean temperatures drop suddenly"
      ],
      correct: 1,
      explanation: "The passage directly states bleaching is when corals \"expel the algae living within their tissues.\""
    },
    {
      _difficulty: "easy",
      passage: "When the Erie Canal opened in 1825, few could have anticipated how thoroughly it would remake the American economy. Suddenly, farmers in the Midwest could send their grain by boat to New York City at a fraction of the cost of overland transport. Cities along the canal's path, once sleepy villages, boomed into hubs of trade. The canal's success also inspired a national wave of infrastructure projects, from railroads to highways.",
      question: "The author's main point about the Erie Canal is that it",
      options: [
        "was ultimately a failed economic experiment",
        "had far-reaching effects on the American economy",
        "was the first canal ever built in the United States",
        "was only significant for New York City residents"
      ],
      correct: 1,
      explanation: "The author emphasizes broad national impact: cheaper Midwest shipping, cities booming, inspiring rail and highway projects."
    },
    {
      _difficulty: "easy",
      passage: "When the Erie Canal opened in 1825, few could have anticipated how thoroughly it would remake the American economy. Suddenly, farmers in the Midwest could send their grain by boat to New York City at a fraction of the cost of overland transport. Cities along the canal's path, once sleepy villages, boomed into hubs of trade.",
      question: "As used in the passage, the word \"boomed\" most nearly means",
      options: ["exploded loudly", "grew rapidly", "collapsed", "traveled quickly"],
      correct: 1,
      explanation: "In context — \"once sleepy villages, boomed into hubs of trade\" — the word means grew rapidly, not literal sound."
    },
    {
      _difficulty: "medium",
      passage: "For years, biologists believed that octopuses were essentially solitary creatures. New underwater observations, however, suggest otherwise. In one Australian reef, researchers documented dozens of octopuses living close together, communicating through subtle color changes, and even, on occasion, throwing shells at neighbors that ventured too close. These findings have forced scientists to reconsider what \"social\" behavior looks like in invertebrates.",
      question: "The primary purpose of the passage is to",
      options: [
        "argue that octopuses are more intelligent than fish",
        "describe how octopuses hunt in groups",
        "present new evidence that challenges an older belief",
        "warn about threats to octopus populations"
      ],
      correct: 2,
      explanation: "The passage sets up an old belief (octopuses are solitary) and then presents new observations that contradict it."
    },
    {
      _difficulty: "medium",
      passage: "For years, biologists believed that octopuses were essentially solitary creatures. New underwater observations, however, suggest otherwise. In one Australian reef, researchers documented dozens of octopuses living close together, communicating through subtle color changes, and even, on occasion, throwing shells at neighbors that ventured too close.",
      question: "Which detail from the passage most strongly supports the idea that octopuses may have social behaviors?",
      options: [
        "They live in the ocean",
        "They can change color",
        "They communicate with each other and interact with neighbors",
        "They have been observed for many years"
      ],
      correct: 2,
      explanation: "The specific evidence for social behavior is the communication (color signals) and interaction (throwing shells at neighbors)."
    },
    {
      _difficulty: "medium",
      passage: "Rosa Parks is often remembered for a single moment — refusing to give up her seat on a Montgomery bus in 1955. But this act was not spontaneous. For over a decade beforehand, Parks had been an active member of the NAACP, trained in nonviolent protest, and long involved in fighting for voting rights. To reduce her to \"the woman who wouldn't stand up\" is to miss the years of steady work that made that moment possible.",
      question: "The main idea of the passage is that",
      options: [
        "Rosa Parks acted spontaneously on the bus in 1955",
        "the Montgomery bus was the beginning of Parks's activism",
        "Parks's famous act was rooted in years of prior activism",
        "the NAACP no longer exists today"
      ],
      correct: 2,
      explanation: "The author explicitly argues the bus moment wasn't spontaneous — it was preceded by a decade of NAACP work and civil rights training."
    },
    {
      _difficulty: "hard",
      passage: "The idea that we use only ten percent of our brains is one of the most persistent myths in popular culture. It appears in movies, self-help books, and casual conversation. But brain imaging studies have shown that, over the course of a day, essentially all regions of the brain show activity. The myth likely persists because it flatters us — it hints that we could unlock hidden powers if only we tried harder.",
      question: "The author suggests that the \"ten percent\" myth persists because",
      options: [
        "no scientific studies have tested it",
        "it appeals to a hopeful idea about human potential",
        "brain imaging is unreliable",
        "movies are the main source of scientific information"
      ],
      correct: 1,
      explanation: "The last sentence says the myth persists \"because it flatters us — it hints that we could unlock hidden powers.\""
    },
    {
      _difficulty: "easy",
      passage: "The idea that we use only ten percent of our brains is one of the most persistent myths in popular culture. It appears in movies, self-help books, and casual conversation. But brain imaging studies have shown that, over the course of a day, essentially all regions of the brain show activity.",
      question: "According to the passage, what does brain imaging reveal?",
      options: [
        "Only ten percent of the brain is used",
        "Most brain regions are active over the course of a day",
        "Movies accurately depict brain science",
        "The brain grows over time"
      ],
      correct: 1,
      explanation: "The passage says imaging shows \"essentially all regions of the brain show activity\" over the course of a day."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "In 1938, an unknown fisherman off the coast of South Africa hauled up a strange fish with heavy, fleshy fins. Scientists were stunned: the coelacanth, thought extinct for 65 million years, was alive. Since then, more coelacanths have been observed, mostly at great depths. The discovery reminded biologists that the fossil record, however impressive, is far from complete.",
      question: "The last sentence of the passage primarily serves to",
      options: ["warn readers not to trust scientific claims", "explain how coelacanths hunt", "draw a broader lesson from the coelacanth discovery", "describe the fisherman's reaction"],
      correct: 2,
      explanation: "The final sentence generalizes from the specific example: the discovery teaches us that the fossil record is incomplete.",
      _difficulty: "medium",
      _before: { passage: "In 1930, an unknown fisherman off the coast of South Africa hauled up a strange fish with heavy, fleshy fins. Scientists were stunned: the coelacanth, thought extinct for 65 million years, was alive. Since then, more coelacanths have been observed, mostly at great depths. The discovery reminded biologists that the fossil record, however impressive, is far from complete." },
    },
    {
      _difficulty: "easy",
      passage: "By the time Ben reached the trailhead, dawn was just spilling over the ridges to the east. He had not slept well, but the crisp mountain air seemed to erase his fatigue. Ahead of him, the path snaked upward through the pines. He tightened the straps of his pack and set off, footsteps quiet against the pine needles.",
      question: "The mood of the passage can best be described as",
      options: ["urgent and tense", "peaceful and hopeful", "grim and hopeless", "angry and restless"],
      correct: 1,
      explanation: "Dawn spilling over ridges, crisp air erasing fatigue, quiet footsteps — the mood is calm and quietly hopeful."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "By the time Ben reached the trailhead, dawn was just spilling over the ridges to the east. He had not slept well, but the crisp mountain air seemed to erase his fatigue. Ahead of him, the path snaked upward through the pines.",
      question: "The phrase \"the path snaked upward\" is an example of",
      options: ["a rhetorical question", "vivid imagery", "an argument", "a definition"],
      correct: 1,
      explanation: "Describing the path as \"snaking\" upward paints a vivid picture of its winding shape: it is imagery. It isn't a question, an argument, or a definition.",
      _difficulty: "easy",
      _before: { options: ["a rhetorical question", "personification / vivid imagery", "an argument", "a definition"] },
    },
    {
      _difficulty: "hard",
      passage: "The rise of remote work during the early 2020s prompted many workers to leave dense cities for smaller towns. Real estate prices in some rural communities rose sharply as newcomers arrived. But the shift also brought tensions: longtime residents worried about being priced out of the homes they had rented for decades.",
      question: "The passage suggests that the shift to smaller towns had",
      options: [
        "only positive effects on the towns involved",
        "no measurable effect on real estate prices",
        "both benefits for newcomers and costs for existing residents",
        "little to do with remote work"
      ],
      correct: 2,
      explanation: "The passage frames both sides: newcomers arrive and prices rise (change), while longtime residents worry about being priced out (cost)."
    },
    {
      _difficulty: "hard",
      // 2026-10 re-audit: the curator quotation "in the archives of the Museum of
      // Modern Art" can't be verified, so it is gone (the old text is in _before).
      passage: "Dorothea Lange's 1936 photograph of a mother and her children in a California pea-pickers' camp, now known as \"Migrant Mother,\" is often treated as a plain record of the Great Depression. Yet Lange did not merely record what was in front of her. She took several exposures that day, moving closer to the family each time, and chose which of them to show. She composed, selected, and framed her subjects with the eye of a painter. In this sense, her documentary work is less a mirror held up to reality than a persuasive argument about it.",
      question: "The author's central claim is that Lange's photographs are best understood as",
      options: [
        "technically inferior to those of her peers",
        "impartial documentary records of the Depression",
        "artful arguments rather than passive observations of reality",
        "less influential than critics have claimed"
      ],
      _before: {
        passage: "In the archives of the Museum of Modern Art, a photograph curator once described the Depression-era photographer Dorothea Lange as \"a woman who taught America to see itself.\" It is a striking claim. Yet if we examine her most famous image — the anxious, weathered face of the migrant mother — we find that Lange did not merely record what was in front of her. She composed, selected, and framed her subjects with the eye of a painter. In this sense, her documentary work is less a mirror held up to reality than a persuasive argument about it.",
        options: ["technically inferior to those of her peers", "impartial documentary records of the Depression", "artful arguments rather than passive observations of reality", "less influential than the Museum of Modern Art suggests"],
      },
      correct: 2,
      explanation: "The passage builds toward the last sentence: Lange's work is \"less a mirror ... than a persuasive argument.\" The author reframes her as an artist making a case, not just a documentarian."
    },
    {
      _difficulty: "hard",
      passage: "Dorothea Lange's 1936 photograph of a mother and her children in a California pea-pickers' camp, now known as \"Migrant Mother,\" is often treated as a plain record of the Great Depression. Yet Lange did not merely record what was in front of her. She took several exposures that day, moving closer to the family each time, and chose which of them to show. She composed, selected, and framed her subjects with the eye of a painter. In this sense, her documentary work is less a mirror held up to reality than a persuasive argument about it.",
      _before: { passage: "In the archives of the Museum of Modern Art, a photograph curator once described the Depression-era photographer Dorothea Lange as \"a woman who taught America to see itself.\" It is a striking claim. Yet if we examine her most famous image — the anxious, weathered face of the migrant mother — we find that Lange did not merely record what was in front of her. She composed, selected, and framed her subjects with the eye of a painter. In this sense, her documentary work is less a mirror held up to reality than a persuasive argument about it." },
      question: "As used in the final sentence, \"persuasive\" most nearly means",
      options: ["misleading", "rhetorically compelling", "advertising", "mildly interesting"],
      correct: 1,
      explanation: "\"Persuasive argument\" here means one designed to convince the viewer — a rhetorically compelling case. It's not accusing Lange of manipulation."
    },
    {
      _difficulty: "hard",
      // 2026-10 re-audit 3: the key ("the intended shortcut is to find how long
      // until the trains meet") needed the solver to work the puzzle, and the
      // literal reading of the reply ("he did not know the shortcut") was
      // defensible. The passage now states the shortcut, and the question asks
      // what the story shows about von Neumann.
      passage: "Consider a classic puzzle. Two trains start 200 miles apart and move toward each other, each at 50 miles per hour. A bee flying at 100 miles per hour bounces back and forth between them until they meet. How far does the bee fly? The shortcut is to notice that the trains meet after two hours, so the bee simply flies for two hours: 200 miles. Without that insight, a solver must add up an endless series of ever-shorter trips, which takes most people a long time. In a well-known story, the mathematician John von Neumann gave the answer almost instantly. When someone remarked that he must have seen the shortcut, he replied: \"No, I summed the series.\"",
      question: "The story most strongly suggests that von Neumann",
      options: [
        "had memorized the answer to the puzzle long before",
        "could carry out the long calculation remarkably quickly",
        "believed that the shortcut gives the wrong answer",
        "thought that the puzzle could not be solved exactly"
      ],
      correct: 1,
      explanation: "The passage says that adding up the series takes most people a long time, yet von Neumann answered almost instantly and said he had summed the series. So he carried out the long method remarkably quickly. He says he summed the series, not that he remembered the answer, and nothing suggests he doubted the shortcut or thought the puzzle unsolvable.",
      _before: {
        passage: "Consider a classic puzzle. Two identical trains leave stations 200 miles apart, moving toward each other. Each travels at 50 miles per hour. A bee, flying at 100 miles per hour, starts at the nose of Train A and flies to Train B, then back to Train A, bouncing between them until the trains collide. How far does the bee travel? Many students attempt to sum an infinite series of ever-shorter bee-trips. The mathematician John von Neumann, when asked, gave the correct answer almost instantly. When someone remarked that he must have seen the shortcut, he replied: \"No, I summed the series.\"",
        question: "The passage most strongly implies that",
        options: [
          "von Neumann did not know the elegant shortcut",
          "the intended shortcut is to find how long until the trains meet",
          "infinite series usually cannot be summed exactly",
          "bees rarely travel in straight lines"
        ],
      },
    },
    {
      _difficulty: "medium",
      passage: "In the eighteenth century, most European mapmakers depicted California as an island. This was not carelessness. It reflected trusted sources — Spanish explorers' incomplete overland surveys — and the deep human tendency to prefer clean shapes to ragged coastlines. When later surveyors corrected the error, some cartographers stubbornly clung to the older maps for decades. It is a small but useful reminder that authoritative knowledge is often a mixture of evidence, habit, and the pull of aesthetic simplicity.",
      question: "The final sentence primarily functions to",
      options: [
        "warn readers not to trust any historical maps",
        "generalize from the California example to a broader lesson",
        "describe the beauty of eighteenth-century cartography",
        "argue that Spanish explorers deliberately misled Europe"
      ],
      correct: 1,
      explanation: "The last sentence pivots from the specific case to a broader claim about how expert knowledge often blends evidence with habit and aesthetics."
    },
    {
      _difficulty: "hard",
      passage: "When Miranda finally read the letter she had been carrying for a week, she did so not at her desk, where she had imagined the scene, but in the alley behind the bakery, her back against a brick wall damp with morning fog. She had thought that reading it in a considered place — the desk, the lamp, the fresh notebook beside her — would produce a considered feeling. Now she suspected that considered feelings were, in the end, just feelings dressed in better clothes.",
      question: "Miranda's realization at the end of the passage most nearly suggests that",
      options: [
        "she regrets not opening the letter sooner",
        "planning the setting for an emotion does not fundamentally change the emotion itself",
        "the alley was, in fact, a more considered setting than her desk",
        "the letter contained upsetting news"
      ],
      correct: 1,
      explanation: "Miranda expected \"a considered feeling\" from a \"considered place,\" but concludes that dressing feelings up doesn't really change what they are. The insight is about the futility of stage-managing emotion."
    },
    {
      _difficulty: "hard",
      passage: "When Miranda finally read the letter she had been carrying for a week, she did so not at her desk, where she had imagined the scene, but in the alley behind the bakery, her back against a brick wall damp with morning fog. She had thought that reading it in a considered place — the desk, the lamp, the fresh notebook beside her — would produce a considered feeling. Now she suspected that considered feelings were, in the end, just feelings dressed in better clothes.",
      question: "The narrator's phrase \"feelings dressed in better clothes\" primarily functions to",
      options: [
        "suggest that Miranda is preoccupied with appearance",
        "undercut the supposed distinction between planned and unplanned emotional reactions",
        "criticize Miranda's choice of outfit",
        "describe the fog in the alley"
      ],
      correct: 1,
      explanation: "The figurative phrase reduces the difference between a \"considered feeling\" and an ordinary one to a change of costume — same body underneath. It's collapsing a distinction, not making one about clothing."
    },
    {
      _difficulty: "medium",
      passage: "Some researchers argue that the human sense of smell is often underrated. While vision and hearing get the lion's share of scientific attention, recent work has shown that olfaction guides subtle judgments — of freshness, of safety, even of social attraction — that we rarely notice we are making. The tricky part, one biologist observes, is that we lack a rich vocabulary for scent. We can describe a sunset in ten thousand ways, but a smell we can usually only call \"sweet,\" \"sharp,\" or by comparison to something else.",
      question: "The passage's main claim about smell is that it",
      options: [
        "is the most important human sense",
        "influences perception in ways we underestimate but is difficult to describe precisely",
        "has been fully mapped by modern science",
        "cannot really be studied at all"
      ],
      correct: 1,
      explanation: "The passage says smell guides subtle judgments we don't notice (undervalued influence) AND that we lack the vocabulary for it (hard to describe)."
    },
    {
      _difficulty: "hard",
      passage: "Some researchers argue that the human sense of smell is often underrated. While vision and hearing get the lion's share of scientific attention, recent work has shown that olfaction guides subtle judgments — of freshness, of safety, even of social attraction — that we rarely notice we are making. The tricky part, one biologist observes, is that we lack a rich vocabulary for scent. We can describe a sunset in ten thousand ways, but a smell we can usually only call \"sweet,\" \"sharp,\" or by comparison to something else.",
      question: "The comparison between describing a sunset and describing a smell primarily serves to",
      options: [
        "argue that our language for vision is much richer than our language for scent",
        "show that scientists have agreed on a smell vocabulary",
        "prove that smells cannot be measured",
        "claim vision is a more important sense than smell"
      ],
      correct: 0,
      explanation: "The point of the contrast is the mismatch in vocabulary — ten thousand ways for the sunset, only \"sweet\" or \"sharp\" for a smell. It's about descriptive language, not sensory importance."
    },
    {
      _difficulty: "hard",
      passage: "Historians of the American West often treat 1890 as a hinge year. That is when the Census Bureau officially declared the frontier \"closed.\" The claim itself was largely bureaucratic — a matter of the density of settlement per square mile — but it caught fire in the imagination. Within a decade, Frederick Jackson Turner had built an entire theory of American character around the frontier's closing, arguing that the availability of open land had shaped the nation's democratic instincts. A single administrative sentence had, in effect, produced a national mood.",
      question: "The passage most strongly suggests that Turner's theory was",
      options: [
        "a response to what was, at bottom, a bureaucratic announcement",
        "rejected by the Census Bureau at the time",
        "based on decades of prior consensus among historians",
        "primarily concerned with immigration policy"
      ],
      correct: 0,
      explanation: "The passage sets up a contrast: the Census Bureau's declaration was \"largely bureaucratic,\" yet it inspired Turner's sweeping cultural theory. The point is that an administrative fact seeded a grand interpretation."
    },
    {
      _difficulty: "medium",
      passage: "Historians of the American West often treat 1890 as a hinge year. That is when the Census Bureau officially declared the frontier \"closed.\" The claim itself was largely bureaucratic — a matter of the density of settlement per square mile — but it caught fire in the imagination.",
      question: "As used in the first sentence, \"hinge\" most nearly means",
      options: ["mechanical joint", "turning point", "argument", "confusion"],
      correct: 1,
      explanation: "In context, \"hinge year\" means a pivotal year — one on which subsequent history turns. That's a turning point."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "In 1896, the United States Post Office began delivering mail directly to farm homes, which until then had collected their mail in town. This was a modest change on paper, but it altered daily life in surprising ways. Merchants discovered they could reach far-flung customers by catalog. Political parties learned to target voters by name. Even courtship, that ancient art, migrated onto paper — young lovers could exchange letters weekly rather than monthly. A technology so ordinary today, home mail delivery, once quietly rearranged the geography of American life.",
      question: "The passage's main claim about home mail delivery is that it",
      options: ["was invented in the nineteenth century", "had wide cultural effects despite appearing to be a modest change", "was primarily used for political purposes", "replaced older forms of communication entirely"],
      correct: 1,
      explanation: "The passage repeatedly stresses that the small technical change had outsized cultural consequences: commerce, politics, and courtship all shifted.",
      _difficulty: "medium",
      _before: { passage: "By the end of the nineteenth century, the United States Postal Service had begun delivering mail directly to homes in cities. This was a modest change on paper, but it altered daily life in surprising ways. Merchants discovered they could reach far-flung customers by catalog. Political parties learned to target voters by name. Even courtship, that ancient art, migrated onto paper — young lovers could exchange letters weekly rather than monthly. A technology so ordinary today, home mail delivery, once quietly rearranged the geography of American life." },
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "In 1896, the United States Post Office began delivering mail directly to farm homes, which until then had collected their mail in town. This was a modest change on paper, but it altered daily life in surprising ways. Merchants discovered they could reach far-flung customers by catalog. Political parties learned to target voters by name. Even courtship, that ancient art, migrated onto paper — young lovers could exchange letters weekly rather than monthly. A technology so ordinary today, home mail delivery, once quietly rearranged the geography of American life.",
      question: "The final sentence primarily functions to",
      options: ["summarize by generalizing from the specific examples given", "introduce an unrelated new topic", "argue that mail should be delivered daily", "list additional practical uses of the postal service"],
      correct: 0,
      explanation: "The last sentence steps back and states the broader takeaway of the examples: an \"ordinary\" tech rearranged American life.",
      _difficulty: "medium",
      _before: { passage: "By the end of the nineteenth century, the United States Postal Service had begun delivering mail directly to homes in cities. This was a modest change on paper, but it altered daily life in surprising ways. Merchants discovered they could reach far-flung customers by catalog. Political parties learned to target voters by name. Even courtship, that ancient art, migrated onto paper — young lovers could exchange letters weekly rather than monthly. A technology so ordinary today, home mail delivery, once quietly rearranged the geography of American life." },
    },
    {
      _difficulty: "medium",
      passage: "Physicists have long debated whether time is fundamental or emergent. On one side, time appears as a basic dimension in most physical theories — a coordinate as real as space. On the other, some interpretations of quantum gravity suggest that time might arise from more basic ingredients, the way temperature emerges from the random motion of countless molecules. If the second view proves right, our intuitive sense that time \"flows\" would be, in a sense, a large-scale illusion.",
      question: "The primary contrast presented in the passage is between",
      options: [
        "space and time in modern physics",
        "two competing views on whether time is a basic feature of reality",
        "intuition and science in general",
        "physics and other scientific disciplines"
      ],
      correct: 1,
      explanation: "The whole passage is set up as \"on one side ... on the other\" — two rival positions on whether time is fundamental."
    },
    {
      _difficulty: "hard",
      passage: "Physicists have long debated whether time is fundamental or emergent. On one side, time appears as a basic dimension in most physical theories — a coordinate as real as space. On the other, some interpretations of quantum gravity suggest that time might arise from more basic ingredients, the way temperature emerges from the random motion of countless molecules.",
      question: "As used in the passage, \"emergent\" most nearly means",
      options: ["urgent", "arising from something more basic", "newly discovered", "obviously true"],
      correct: 1,
      explanation: "The temperature analogy makes it clear: \"emergent\" means arising from more basic components — not fundamental itself."
    }
  ],

  writing: [
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      question: "Choose the sentence that is grammatically correct.",
      options: ["The players won they're first game of the season.", "The players won their first game of the season.", "The players won there first game of the season.", "The players won they first game of the season."],
      correct: 1,
      explanation: "\"Their\" is the possessive (the first game belonging to the players). \"They're\" means \"they are,\" \"there\" is a place, and \"they\" isn't possessive.",
      _difficulty: "easy",
      _hint: "homophone",
      _before: { options: ["The team won they're first game of the season.", "The team won their first game of the season.", "The team won there first game of the season.", "The team won they first game of the season."] },
    },
    {
      _difficulty: "medium", _hint: "combine",
      question: "Which choice best combines the two sentences below?\n\n\"Ellen enjoys running. She practices every morning.\"",
      options: [
        "Ellen enjoys running she practices every morning.",
        "Ellen, who enjoys running, practices every morning.",
        "Ellen enjoys running; because she practices every morning.",
        "Ellen enjoys running, and she practices every morning, too."
      ],
      correct: 1,
      explanation: "Using a relative clause (\"who enjoys running\") is the most concise, grammatical combination."
    },
    {
      _difficulty: "medium", _hint: "sv-neither",
      question: "Which sentence is grammatically correct?",
      options: [
        "Neither the coach nor the players was ready for the game.",
        "Neither the coach nor the players were ready for the game.",
        "Neither the coach nor the players is ready for the game.",
        "Neither the coach nor the players has been ready for the game."
      ],
      correct: 1,
      explanation: "With \"neither...nor\", the verb agrees with the closer subject — \"players\" is plural, so \"were\" is correct."
    },
    {
      _difficulty: "easy", _hint: "homophone",
      question: "Which sentence uses the apostrophe correctly?",
      // 2026-11 repetition audit (F3): "its'" and "its's" aren't words, and the
      // generated dog item already asks this; _before is what it said before.
      options: [
        "The old bridge reopened after it's deck was repaved.",
        "The old bridge reopened after their deck was repaved.",
        "The old bridge reopened after its deck was repaved.",
        "The old bridge reopened after they're deck was repaved."
      ],
      correct: 2,
      explanation: "The deck belongs to the bridge, so the blank needs the singular possessive \"its\" (no apostrophe). \"It's\" means \"it is,\" \"their\" refers to more than one owner, and \"they're\" means \"they are.\"",
      // Review 2026-11-20 (D4): wrong-answer notes, and tagged grammar like the generated its items
      // (QUESTION_TOPICS.writing[3]; _before keeps the old topic so the rename finds the old ID).
      _why: ["its", "their-number", "", "theyre"],
      _before: { _topic: "punctuation", options: ["The dog wagged it's tail happily.", "The dog wagged its' tail happily.", "The dog wagged its tail happily.", "The dog wagged its's tail happily."] },
    },
    {
      _difficulty: "easy", _hint: "wc-tone",
      question: "Choose the word that best fills the blank.\n\n\"The professor's lecture was so ___ that even the most attentive students grew drowsy.\"",
      // 2026-10 re-audit: three positive wrong choices made the key the only negative word.
      // Re-audit 3: the negative wrong choices can describe a lecture (a lecture isn't "duplicitous").
      options: ["engaging", "monotonous", "abrasive", "erratic"],
      correct: 1,
      explanation: "For students to grow drowsy, the lecture must be boring or repetitive, so \"monotonous\" fits. \"Engaging\" means interesting, and an \"abrasive\" (harsh) or \"erratic\" (unpredictable) lecture is unpleasant in other ways, but neither would make anyone sleepy.",
      _before: { options: ["engaging", "monotonous", "provocative", "inspiring"] },
    },
    {
      _difficulty: "medium", _hint: "punct-adverb",
      question: "Which sentence uses the semicolon correctly?",
      options: [
        "The train was late; because of heavy snow.",
        "I love pizza; especially with mushrooms.",
        "I was tired; however, I finished my homework.",
        "After school; I walked home."
      ],
      correct: 2,
      explanation: "A semicolon joins two independent clauses, often before a conjunctive adverb like \"however.\" The others attach fragments."
    },
    {
      _difficulty: "easy", _hint: "fragment",
      question: "Which of the following is a complete sentence?",
      options: [
        "Walking through the crowded park.",
        "The dog that ran fast.",
        "Sarah wrote a letter.",
        "When the storm arrived suddenly."
      ],
      correct: 2,
      explanation: "\"Sarah wrote a letter\" has a subject (Sarah) and a complete verb (wrote). The others are fragments — dependent clauses or gerund phrases."
    },
    {
      _difficulty: "easy", _hint: "sv",
      question: "Which is the best revision of the sentence below?\n\n\"There is many reasons to study history.\"",
      options: [
        "There is many reasons to study history.",
        "There are many reasons to study history.",
        "There's many reasons to study history.",
        "They are many reasons to study history."
      ],
      correct: 1,
      explanation: "The subject \"reasons\" is plural, so the verb should be \"are.\""
    },
    {
      _difficulty: "easy", _hint: "tense",
      question: "Choose the correct word.\n\n\"The committee ___ its final decision yesterday.\"",
      options: ["reach", "reaches", "reached", "reaching"],
      correct: 2,
      explanation: "\"Yesterday\" signals past tense — \"reached.\""
    },
    {
      _difficulty: "easy", _hint: "wc-tone",
      // 2026-10 re-audit 3: three unwelcoming words made the key the odd one out.
      // Now four positive words and a clue that only one of them describes.
      question: "Choose the best word for the blank.\n\n\"Her ___ manner made everyone in the room feel welcomed: she greeted each guest by name and put even strangers at ease.\"",
      options: ["meticulous", "cordial", "pragmatic", "innovative"],
      correct: 1,
      explanation: "Greeting each guest by name and putting strangers at ease describes a warm, friendly manner: \"cordial.\" \"Meticulous\" (careful about details), \"pragmatic\" (practical) and \"innovative\" (inventive) are also positive qualities, but none of them is what makes people feel welcome.",
      _before: { question: "Choose the best word for the blank.\n\n\"Her ___ manner made everyone in the room feel welcomed.\"", options: ["hostile", "cordial", "suspicious", "impatient"] },
    },
    {
      _difficulty: "easy", _hint: "punct-list",
      question: "Which sentence is properly punctuated?",
      options: [
        "My favorite subjects are, math, science, and history.",
        "My favorite subjects are math, science, and history.",
        "My favorite subjects are math science, and history.",
        "My favorite subjects are: math, science, history."
      ],
      correct: 1,
      explanation: "A simple list uses commas between items, without a comma right after \"are\" and without a colon (since \"are\" already introduces the list)."
    },
    {
      _difficulty: "medium", _hint: "sv",
      question: "Choose the correct verb.\n\n\"The book on the shelf, which I bought last week, ___ missing.\"",
      options: ["is", "are", "were", "am"],
      correct: 0,
      explanation: "The subject is \"the book\" (singular). The clause \"which I bought last week\" is extra info and doesn't change the subject."
    },
    {
      _difficulty: "easy", _hint: "parallel-form",
      question: "Which sentence uses parallel structure correctly?",
      options: [
        "She likes swimming, biking, and to run.",
        "She likes to swim, biking, and to run.",
        "She likes swimming, biking, and running.",
        "She likes swim, bike, and run."
      ],
      correct: 2,
      explanation: "All three items are in gerund form (-ing) — that's parallel structure."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "The campers should bring ______ own sleeping bags to the cabin.",
      question: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["its", "they're", "their", "his or her"],
      correct: 2,
      explanation: "The pronoun refers to \"the campers,\" which is plural, so the plural possessive \"their\" is needed. \"His or her\" is singular, \"its\" refers to a thing, and \"they're\" means \"they are.\"",
      _difficulty: "medium",
      _hint: "pron-agree",
      _before: { passage: "", question: "Choose the correct pronoun.\n\n\"Everyone should bring ___ own lunch to the picnic.\"", options: ["they", "their", "his or her", "our"] },
    },
    {
      _difficulty: "easy", _hint: "concise",
      question: "Which sentence is the most concise?",
      options: [
        "Due to the fact that it was raining, we decided to postpone the picnic.",
        "Because it was raining, we decided to postpone the picnic.",
        "It was raining, and that is why we decided to postpone the picnic.",
        "On account of the rain, we made the decision to postpone the picnic."
      ],
      correct: 1,
      explanation: "\"Because it was raining\" says the same thing as the wordier options in the shortest form."
    },
    {
      _difficulty: "easy", _hint: "transition",
      question: "Choose the best transition.\n\n\"I studied hard for the exam. ___, I still felt nervous walking in.\"",
      options: ["Therefore", "Nevertheless", "For example", "Similarly"],
      correct: 1,
      explanation: "The two ideas contrast (studied hard vs. still nervous), so a contrast transition — \"Nevertheless\" — fits."
    },
    {
      _difficulty: "medium", _hint: "modifier",
      question: "Which sentence correctly uses a modifier?",
      options: [
        "Running down the street, my hat blew off.",
        "Running down the street, I felt my hat blow off.",
        "My hat blew off, running down the street.",
        "Running down the street was my hat blowing off."
      ],
      correct: 1,
      explanation: "The modifier \"Running down the street\" must attach to a person, not a hat. \"I\" was running — B is correct."
    },
    {
      _difficulty: "easy", _hint: "redundant",
      question: "Which choice best avoids redundancy?",
      options: [
        "The two twins were similar in appearance.",
        "The twins were similar in appearance.",
        "The two identical twins were similar looking.",
        "The two twins looked similar to one another."
      ],
      correct: 1,
      explanation: "\"Twins\" already implies \"two,\" so \"two twins\" is redundant. B is cleanest."
    },
    {
      _difficulty: "medium", _hint: "combine",
      question: "Which choice best combines the sentences into one?\n\n\"Marie Curie discovered two new elements. She was awarded two Nobel Prizes. She died in 1934.\"",
      options: [
        "Marie Curie, who discovered two new elements and was awarded two Nobel Prizes, died in 1934.",
        "Marie Curie discovered two new elements and she was awarded two Nobel Prizes; she died in 1934.",
        "Marie Curie died in 1934, after which she discovered two new elements and won two Nobel Prizes.",
        "Discovering two new elements, being awarded two Nobel Prizes, Marie Curie died in 1934."
      ],
      correct: 0,
      explanation: "A relative clause (\"who discovered ... and was awarded ...\") most gracefully bundles her achievements into her biographical sentence. C reverses the chronology; D is a run-on of participial phrases."
    },
    {
      _difficulty: "easy", _hint: "wc-form",
      question: "Choose the correct word.\n\n\"The judge's decision was based on ___ criteria that could be applied to any case, regardless of the parties involved.\"",
      options: ["objective", "objectively", "objection", "an objective"],
      correct: 0,
      explanation: "\"Criteria\" is a plural noun that needs an adjective — \"objective criteria.\" \"Objectively\" is an adverb; \"objection\" is a noun; \"an objective\" is singular."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      question: "Which revision makes the sentence most concise without changing its meaning?\n\n\"Due to the fact that the weather was unfavorable, we decided to postpone the outdoor event until next weekend.\"",
      options: ["Owing to the fact that the weather was unfavorable, we decided to postpone the outdoor event until next weekend.", "Because the weather was unfavorable, we postponed the outdoor event until next weekend.", "The weather being unfavorable, we decided that we would postpone the outdoor event until next weekend.", "Because the weather was unfavorable, we made the decision to postpone the outdoor event until next weekend."],
      correct: 1,
      explanation: "\"Because\" replaces \"due to the fact that,\" and \"postponed\" replaces \"decided to postpone,\" without changing the meaning. The other choices keep or add wordy phrases (\"owing to the fact that,\" \"decided that we would,\" \"made the decision to\").",
      _difficulty: "medium",
      _hint: "concise",
      _before: { options: ["Owing to the fact that the weather was unfavorable, we chose to postpone", "Because the weather was bad, we postponed", "The weather being unfavorable, we decided to postpone", "On account of the unfavorable weather, we made the decision to postpone"] },
    },
    {
      _difficulty: "medium", _hint: "parallel-form",
      question: "Which sentence maintains parallel structure?",
      options: [
        "The coach wants the team to practice daily, to eat well, and getting enough sleep.",
        "The coach wants the team to practice daily, to eat well, and to get enough sleep.",
        "The coach wants the team practicing daily, eating well, and to get enough sleep.",
        "The coach wants the team's practice, eating well, and getting sleep."
      ],
      correct: 1,
      explanation: "B keeps all three items in the same \"to + verb\" form (infinitive): to practice, to eat, to get."
    },
    {
      _difficulty: "medium", _hint: "transition",
      question: "Which choice provides the best transition?\n\n\"The archaeologist expected to find pottery fragments at the site. ___, she discovered a nearly intact bronze figurine.\"",
      options: ["Similarly", "Consequently", "Instead", "Furthermore"],
      correct: 2,
      explanation: "The two ideas contrast (expected pottery vs. actually a figurine), so \"Instead\" is the right contrastive transition."
    },
    {
      _difficulty: "medium", _hint: "punct-colon",
      question: "Which sentence uses the colon correctly?",
      options: [
        "The recipe requires: flour, sugar, and butter.",
        "The recipe requires three ingredients: flour, sugar, and butter.",
        "The recipe: requires three ingredients such as flour and sugar.",
        "The recipe requires three, ingredients: flour, sugar, and butter."
      ],
      correct: 1,
      explanation: "A colon follows a complete independent clause and introduces the list. In A, \"requires\" needs its object attached, so a colon breaks the sentence."
    },
    {
      _difficulty: "hard", _hint: "combine",
      question: "Which choice best combines the three sentences into a single, precise sentence?\n\n\"The exhibit displays impressionist paintings. It closes on Friday. Many are borrowed from private collectors.\"",
      options: [
        "The exhibit, which displays impressionist paintings many of which are borrowed from private collectors, closes on Friday.",
        "The exhibit displays impressionist paintings, many borrowed from private collectors, and closes on Friday.",
        "Closing on Friday, the exhibit displays impressionist paintings and many are borrowed from private collectors.",
        "The exhibit displays impressionist paintings but closes on Friday: many are borrowed from private collectors."
      ],
      correct: 1,
      explanation: "B is clean and precise: main clause with a compact appositive (\"many borrowed from private collectors\") and a parallel verb (\"closes\"). A stacks awkward relative clauses; C misuses \"and\"; D misuses the colon."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      question: "In a formal academic essay, which choice best fills the blank?\n\n\"The study's methodology was ___, but its conclusions were far-reaching.\"",
      options: ["shaky as heck", "kind of flimsy", "unsound", "not that great"],
      correct: 2,
      explanation: "A formal essay calls for a formal word. \"Unsound\" (not reliable) is precise and formal; the other choices are casual.",
      _difficulty: "medium",
      _hint: "register",
      _before: { options: ["shaky as heck", "somewhat flimsy", "methodologically fragile", "not that great"] },
    },
    {
      _difficulty: "medium", _hint: "modifier",
      question: "Which revision fixes the misplaced modifier?\n\n\"Rushing to catch the train, my briefcase fell open in the middle of the platform.\"",
      options: [
        "Rushing to catch the train, my briefcase fell open in the middle of the platform.",
        "My briefcase, rushing to catch the train, fell open in the middle of the platform.",
        "As I rushed to catch the train, my briefcase fell open in the middle of the platform.",
        "Rushing to catch the train, the platform was where my briefcase fell open."
      ],
      correct: 2,
      explanation: "A briefcase can't rush to catch a train. Turning the participial phrase into a subordinate clause with \"I\" fixes the dangling modifier."
    },
    {
      _difficulty: "hard", _hint: "register",
      // 2026-10 re-audit 3: the text is shown above the question, not "below".
      question: "The sentence in the text opens an academic essay. Which sentence best continues its register?\n\n\"This paper examines the economic pressures on rural school districts and their long-term consequences for student outcomes.\"",
      _before: { question: "The paragraph below opens an academic essay. Which sentence best continues its register?\n\n\"This paper examines the economic pressures on rural school districts and their long-term consequences for student outcomes.\"" },
      options: [
        "The situation is really messed up.",
        "Basically, these schools are in trouble big time.",
        "The pressures documented here are substantial and, over time, corrosive.",
        "Everyone knows things aren't great out there."
      ],
      correct: 2,
      explanation: "The opener sets an academic register; only C matches it in vocabulary and structure."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "______. In winter, thin ice bridges formed between neighboring islands, letting families visit relatives they had not seen for months. Come spring, the ice broke apart and the villages returned to isolation.",
      question: "Which choice most effectively introduces the text?",
      options: ["The climate of the northern islands remained mild year-round.", "The rhythm of life in the northern islands was shaped, above all, by the seasons.", "Boats were the only means of travel available to the islanders.", "Winters in the north were unusually short."],
      correct: 1,
      explanation: "The text describes a seasonal cycle: winter ice makes travel possible, and spring breaks it up. Only the sentence about life being shaped by the seasons introduces that; the others contradict the text or leave out its point.",
      _difficulty: "medium",
      _hint: "topic-sentence",
      _before: { passage: "", question: "Which choice best introduces the paragraph?\n\n\"___. In winter, thin ice bridges formed between neighboring islands, letting families visit relatives they had not seen for months. Come spring, the ice broke apart and the villages returned to isolation.\"" },
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      passage: "Each of the students, along with their teacher, ______ prepared for the exam.",
      question: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["are", "were", "is", "have been"],
      correct: 2,
      explanation: "The subject is \"each\" (singular); the phrase \"along with their teacher\" doesn't change that. So the singular \"is\" is correct, and \"are,\" \"were\" and \"have been\" are plural.",
      _difficulty: "medium",
      _hint: "sv",
      _before: { passage: "", question: "Which choice is grammatically INCORRECT?\n\n\"Each of the students, along with their teacher, ___ prepared for the exam.\"", options: ["is", "has", "are", "was"] },
    },
    {
      _difficulty: "medium", _hint: "punct-intro",
      question: "Which sentence uses commas correctly?",
      options: [
        "After running the marathon Sarah drank water and rested.",
        "After running the marathon, Sarah drank water and rested.",
        "After running, the marathon Sarah drank water and rested.",
        "After, running the marathon Sarah drank water and rested."
      ],
      correct: 1,
      explanation: "An introductory prepositional/participial phrase (\"After running the marathon\") is followed by a comma before the main clause."
    },
    {
      _difficulty: "medium", _hint: "sv",
      question: "Which sentence has correct subject–verb agreement?",
      options: [
        "The number of students who attended were surprising.",
        "The number of students who attended was surprising.",
        "The numbers of student who attended was surprising.",
        "The number of students who attended have been surprising."
      ],
      correct: 1,
      explanation: "The subject is \"the number\" (singular), so the verb is \"was.\" \"The number\" always takes a singular verb; \"a number of\" takes plural."
    },
    {
      _difficulty: "medium", _hint: "concise",
      question: "Which sentence is the most concise while keeping the meaning?",
      options: [
        "Owing to the fact that she had studied every night, Priya passed the test.",
        "Priya passed the test because she had studied every night.",
        "Priya, having studied every night, was able to pass the test.",
        "The reason Priya passed the test is that she had studied every night."
      ],
      correct: 1,
      explanation: "Direct \"because\" is the cleanest, tightest way to link cause and result."
    },
    {
      _difficulty: "easy", _hint: "transition",
      question: "Choose the best transition.\n\n\"The engineer proposed several innovative solutions. ___, none of them fit within the project's budget.\"",
      options: ["Therefore", "However", "In addition", "Finally"],
      correct: 1,
      explanation: "The two clauses contrast (good ideas vs. can't afford them), so a contrast transition — \"However\" — is right."
    }
  ],

  math: [
    {
      _difficulty: "easy", _hint: "lin-undo",
      question: "If 3x + 7 = 22, what is the value of x?",
      options: ["3", "5", "7", "9"],
      correct: 1,
      explanation: "3x = 22 − 7 = 15, so x = 15 ÷ 3 = 5."
    },
    {
      _difficulty: "easy", _hint: "rect-area",
      question: "A rectangle has a length of 8 and a width of 5. What is its area?",
      options: ["13", "26", "40", "45"],
      correct: 2,
      explanation: "Area = length × width = 8 × 5 = 40."
    },
    {
      _difficulty: "easy", _hint: "pct-of",
      question: "What is 15% of 80?",
      options: ["8", "12", "15", "20"],
      correct: 1,
      explanation: "15% of 80 = 0.15 × 80 = 12."
    },
    {
      _difficulty: "medium", _hint: "lin-paren",
      question: "Solve for x:  2(x + 3) = 14",
      options: ["x = 4", "x = 5", "x = 7", "x = 8"],
      correct: 0,
      explanation: "Divide both sides by 2: x + 3 = 7, so x = 4."
    },
    {
      _difficulty: "medium", _hint: "consecutive",
      question: "The sum of two consecutive integers is 45. What is the smaller integer?",
      options: ["21", "22", "23", "24"],
      correct: 1,
      explanation: "Let n and n+1 be the integers. n + (n+1) = 45 → 2n+1 = 45 → n = 22."
    },
    {
      _difficulty: "easy", _hint: "arith-abs",
      question: "What is the value of |−7| + |4|?",
      options: ["−11", "−3", "3", "11"],
      correct: 3,
      explanation: "|−7| = 7 and |4| = 4. Sum = 11."
    },
    {
      _difficulty: "easy", _hint: "fn-eval",
      question: "If y = 3x − 2 and x = 4, what is y?",
      options: ["6", "10", "12", "14"],
      correct: 1,
      explanation: "y = 3(4) − 2 = 12 − 2 = 10."
    },
    {
      _difficulty: "easy", _hint: "frac-dec",
      question: "Which fraction is equivalent to 0.75?",
      options: ["1/4", "1/3", "1/2", "3/4"],
      correct: 3,
      explanation: "0.75 = 75/100 = 3/4."
    },
    {
      _difficulty: "medium", _hint: "slope-std",
      question: "What is the slope of the line 2x + y = 5?",
      options: ["−2", "−1", "2", "5"],
      correct: 0,
      explanation: "Rewrite as y = −2x + 5. In y = mx + b form, the slope m = −2."
    },
    {
      _difficulty: "easy", _hint: "tri-angles",
      question: "A triangle has two angles measuring 40° and 65°. What is the measure of the third angle?",
      options: ["55°", "65°", "75°", "85°"],
      correct: 2,
      explanation: "Interior angles of a triangle sum to 180°. 180 − 40 − 65 = 75°."
    },
    {
      _difficulty: "easy", _hint: "alg-like",
      question: "Simplify:  4a + 3b − 2a + 5b",
      options: ["2a + 8b", "2a + 2b", "6a + 8b", "6a + 2b"],
      correct: 0,
      explanation: "Combine like terms: (4a − 2a) + (3b + 5b) = 2a + 8b."
    },
    {
      _difficulty: "medium", _hint: "rate-speed",
      question: "A car travels 60 miles in 1.5 hours. What is its average speed in miles per hour?",
      options: ["30", "40", "45", "90"],
      correct: 1,
      explanation: "Speed = distance ÷ time = 60 ÷ 1.5 = 40 mph."
    },
    {
      _difficulty: "easy", _hint: "arith-order",
      question: "What is the value of 3² + 4²?",
      options: ["7", "12", "25", "49"],
      correct: 2,
      explanation: "3² = 9, 4² = 16, sum = 25."
    },
    {
      _difficulty: "medium", _hint: "lin-both",
      question: "If x + 12 = 3x, what is the value of x?",
      options: ["4", "6", "8", "12"],
      correct: 1,
      explanation: "Subtract x: 12 = 2x, so x = 6."
    },
    {
      _difficulty: "medium", _hint: "pyth",
      question: "In a right triangle, the two legs have lengths 3 and 4. What is the length of the hypotenuse?",
      options: ["5", "6", "7", "12"],
      correct: 0,
      explanation: "By the Pythagorean theorem: 3² + 4² = c² → 9 + 16 = 25 → c = 5."
    },
    {
      _difficulty: "easy", _hint: "stat-mean",
      question: "What is the mean (average) of 4, 8, 12, and 16?",
      options: ["8", "10", "12", "14"],
      correct: 1,
      explanation: "Mean = (4 + 8 + 12 + 16) ÷ 4 = 40 ÷ 4 = 10."
    },
    {
      _difficulty: "easy", _hint: "proportion",
      question: "If x/3 = 8, what is x?",
      options: ["11/3", "24", "8/3", "5"],
      correct: 1,
      explanation: "Multiply both sides by 3: x = 8 × 3 = 24."
    },
    {
      _difficulty: "easy", _hint: "fn-eval",
      question: "If f(x) = 2x + 1, what is f(3)?",
      options: ["5", "6", "7", "8"],
      correct: 2,
      explanation: "f(3) = 2(3) + 1 = 6 + 1 = 7."
    },
    {
      _difficulty: "easy", _hint: "point-line",
      question: "Which point lies on the line y = x + 2?",
      options: ["(0, 0)", "(1, 3)", "(2, 3)", "(3, 4)"],
      correct: 1,
      explanation: "Substitute: for (1, 3), y = 1 + 2 = 3 ✓. The others fail the check."
    },
    {
      _difficulty: "medium", _hint: "alg-mono",
      question: "Simplify: (2x²)(3x³)",
      options: ["5x⁵", "6x⁵", "6x⁶", "5x⁶"],
      correct: 1,
      explanation: "Multiply coefficients: 2 × 3 = 6. Add exponents: x² · x³ = x⁵. Result: 6x⁵."
    },
    {
      _difficulty: "easy", _hint: "num-gcf",
      question: "What is the greatest common factor of 24 and 36?",
      options: ["4", "6", "12", "24"],
      correct: 2,
      explanation: "24 = 2³·3, 36 = 2²·3². GCF = 2² · 3 = 12."
    },
    {
      _difficulty: "medium", _hint: "square",
      question: "If the area of a square is 49, what is its perimeter?",
      options: ["7", "14", "21", "28"],
      correct: 3,
      explanation: "Side length = √49 = 7. Perimeter = 4 × 7 = 28."
    },
    {
      _difficulty: "easy", _hint: "pow-value",
      question: "What is the value of 2⁵?",
      options: ["10", "16", "25", "32"],
      correct: 3,
      explanation: "2⁵ = 2 × 2 × 2 × 2 × 2 = 32."
    },
    {
      _difficulty: "medium", _hint: "lin-both",
      question: "Solve for x:  3x − 5 = 2x + 4",
      options: ["x = 1", "x = 3", "x = 9", "x = −9"],
      correct: 2,
      explanation: "Subtract 2x: x − 5 = 4. Add 5: x = 9."
    },
    {
      _difficulty: "easy", _hint: "stat-median",
      question: "What is the median of  3, 7, 9, 12, 15?",
      options: ["7", "9", "10", "12"],
      correct: 1,
      explanation: "With 5 sorted values, the median is the middle one — 9."
    },
    {
      _difficulty: "medium", _hint: "pct-discount",
      question: "A shirt originally costs $40. It is on sale for 25% off. What is the sale price?",
      options: ["$10", "$25", "$30", "$35"],
      correct: 2,
      explanation: "25% of $40 = $10 discount. Sale price = $40 − $10 = $30."
    },
    {
      _difficulty: "medium", _hint: "ratio-parts",
      question: "The ratio of boys to girls in a class is 3:5. If there are 24 students, how many are girls?",
      options: ["9", "12", "15", "18"],
      correct: 2,
      explanation: "3 + 5 = 8 parts total. Each part = 24 ÷ 8 = 3. Girls = 5 × 3 = 15."
    },
    {
      _difficulty: "easy", _hint: "circle-circ",
      question: "If a circle has a radius of 5, what is its circumference? (Use π ≈ 3.14)",
      options: ["15.7", "25.0", "31.4", "78.5"],
      correct: 2,
      explanation: "Circumference = 2πr = 2 × 3.14 × 5 = 31.4."
    },
    {
      _difficulty: "easy", _hint: "arith-order",
      question: "What is the value of the expression  (5 − 2)² + 4 × 3?",
      options: ["15", "17", "21", "24"],
      correct: 2,
      explanation: "Order of operations: (5−2)² = 9, then 4 × 3 = 12, then 9 + 12 = 21."
    },
    {
      _difficulty: "medium", _hint: "slope",
      question: "Line ℓ passes through the points (2, 3) and (5, 9). What is its slope?",
      options: ["1/2", "2", "3", "6"],
      correct: 1,
      explanation: "Slope = (9 − 3) ÷ (5 − 2) = 6 ÷ 3 = 2."
    },
    {
      _difficulty: "medium", _hint: "sys",
      question: "If 2x + 3y = 12 and x − y = 1, what is the value of x?",
      options: ["1", "2", "3", "4"],
      correct: 2,
      explanation: "From x − y = 1, x = y + 1. Substitute: 2(y+1) + 3y = 12 → 5y + 2 = 12 → y = 2, so x = 3."
    },
    {
      _difficulty: "hard", _hint: "quad-vertex",
      question: "The quadratic function is defined by  f(x) = x² − 6x + 8.  What are the coordinates of the vertex of its graph?",
      options: ["(3, −1)", "(−3, 1)", "(6, 8)", "(3, 1)"],
      correct: 0,
      explanation: "Vertex x-coordinate = −b/(2a) = 6/2 = 3. Then f(3) = 9 − 18 + 8 = −1. Vertex is (3, −1)."
    },
    {
      _difficulty: "medium", _hint: "prob",
      question: "A bag contains 3 red marbles and 5 blue marbles. If one marble is drawn at random, what is the probability that it is red?",
      options: ["3/8", "5/8", "3/5", "3/15"],
      correct: 0,
      explanation: "Total = 8 marbles; 3 are red. Probability = 3/8."
    },
    {
      _difficulty: "hard", _hint: "sqrt-eq",
      question: "If √(x + 4) = 6, what is the value of x?",
      options: ["2", "32", "40", "36"],
      correct: 1,
      explanation: "Square both sides: x + 4 = 36, so x = 32."
    },
    {
      _difficulty: "medium", _hint: "exp-solve",
      question: "If 3^x = 81, what is the value of x?",
      options: ["2", "3", "4", "27"],
      correct: 2,
      explanation: "81 = 3 × 3 × 3 × 3 = 3⁴, so x = 4."
    },
    {
      _difficulty: "hard", _hint: "pct-successive",
      question: "A store first marks up an item by 40%, then offers a 20% discount off the new price. Compared to the original price, the final price is",
      options: ["a 12% increase", "a 20% increase", "a 20% decrease", "a 60% increase"],
      correct: 0,
      explanation: "Final = original × 1.40 × 0.80 = original × 1.12. That's a 12% net increase."
    },
    {
      _difficulty: "medium", _hint: "fn-comp",
      question: "If  f(x) = x² + 1  and  g(x) = 2x,  what is the value of f(g(3))?",
      options: ["10", "37", "19", "13"],
      correct: 1,
      explanation: "g(3) = 6, then f(6) = 6² + 1 = 37."
    },
    {
      _difficulty: "medium", _hint: "perp",
      question: "Line ℓ has the equation  y = 2x + 3.  What is the equation of the line perpendicular to ℓ that passes through the origin?",
      options: ["y = 2x", "y = −2x", "y = x/2", "y = −x/2"],
      correct: 3,
      explanation: "Perpendicular slope is the negative reciprocal: −1/2. Passing through (0, 0) gives y = −x/2."
    },
    {
      _difficulty: "hard", _hint: "pct-compound",
      question: "The population of a town grows by 10% each year. If it starts at 5,000, what will the population be after 3 years?",
      options: ["5,500", "6,500", "6,655", "15,000"],
      correct: 2,
      explanation: "Population = 5,000 × (1.10)³ = 5,000 × 1.331 = 6,655."
    },
    {
      _difficulty: "hard", _hint: "quad-factor",
      question: "A rectangle has length  (x + 3)  and width  (x − 1). If its area is 12, what is the value of x?",
      options: ["3", "4", "5", "6"],
      correct: 0,
      explanation: "(x + 3)(x − 1) = 12 → x² + 2x − 3 = 12 → x² + 2x − 15 = 0 → (x + 5)(x − 3) = 0. Since x must be positive, x = 3."
    },
    {
      _difficulty: "medium", _hint: "pct-of",
      question: "In a class, 60% of students play sports. Of the sports players, 50% play soccer. What percent of the class plays soccer?",
      options: ["10%", "30%", "50%", "110%"],
      correct: 1,
      explanation: "50% of 60% = 0.50 × 0.60 = 0.30 = 30% of the class."
    },
    {
      _difficulty: "hard", _hint: "alg-identity",
      question: "If x + y = 10 and x² + y² = 58, what is the value of xy?",
      options: ["21", "24", "30", "42"],
      correct: 0,
      explanation: "Use the identity (x + y)² = x² + 2xy + y². So 10² = 58 + 2xy → 100 − 58 = 2xy → xy = 21."
    },
    {
      _difficulty: "hard", _hint: "quad-sum",
      question: "The function f(x) = 2x² − 8x + 6 has two x-intercepts. What is the SUM of the x-intercepts?",
      options: ["2", "3", "4", "6"],
      correct: 2,
      explanation: "For ax² + bx + c = 0, the sum of the roots is −b/a. Here, −(−8)/2 = 4."
    },
    {
      _difficulty: "hard", _hint: "exp-solve",
      question: "If  5^(x + 1) = 125, what is the value of x?",
      options: ["1", "2", "3", "5"],
      correct: 1,
      explanation: "125 = 5³, so x + 1 = 3, giving x = 2."
    },
    {
      // 2026-10 content audit fix; _before is what it said before, so saved progress follows it.
      question: "Line ℓ passes through (2, 5) and has slope 3. Which of the following points also lies on ℓ?",
      options: ["(0, −1)", "(1, 3)", "(3, 7)", "(4, 10)"],
      correct: 0,
      explanation: "Equation: y − 5 = 3(x − 2) → y = 3x − 1. Check (0, −1): 3(0) − 1 = −1 ✓. The others are off the line: 3(1) − 1 = 2, not 3; 3(3) − 1 = 8, not 7; 3(4) − 1 = 11, not 10.",
      _difficulty: "medium",
      _hint: "point-line",
      _before: { options: ["(0, −1)", "(1, 2)", "(3, 7)", "(4, 10)"] },
    },
    {
      _difficulty: "hard", _hint: "ratio-parts",
      question: "A jar contains only red and green marbles in the ratio 3:5. If the jar contains 24 more green marbles than red marbles, how many marbles are there in total?",
      options: ["60", "72", "84", "96"],
      correct: 3,
      explanation: "Let red = 3k, green = 5k. Then 5k − 3k = 2k = 24, so k = 12. Total = 8k = 96."
    },
    {
      // 2026-10 re-audit 3: one step (√8 + √2 = 3√2), so easy (was hard). Difficulty isn't hashed.
      _difficulty: "easy", _hint: "alg-identity",
      question: "What is the value of  (√8 + √2)²?",
      options: ["10", "12", "16", "18"],
      correct: 3,
      explanation: "(√8 + √2)² = 8 + 2·√8·√2 + 2 = 10 + 2·√16 = 10 + 8 = 18."
    },
    {
      _difficulty: "hard", _hint: "abs-eq",
      question: "If  |2x − 3| = 7, what are the possible values of x?",
      options: ["5 and −2", "5 and −5", "2 and −7", "10 and 4"],
      correct: 0,
      explanation: "Either 2x − 3 = 7 → x = 5, or 2x − 3 = −7 → x = −2."
    },
    {
      _difficulty: "medium", _hint: "geo-cyl",
      question: "A cylinder has a radius of 3 and a height of 10. What is its volume?  (Use π ≈ 3.14)",
      options: ["60", "94.2", "282.6", "314"],
      correct: 2,
      explanation: "V = πr²h = 3.14 × 3² × 10 = 3.14 × 9 × 10 = 282.6."
    },
    {
      _difficulty: "medium", _hint: "trig",
      question: "In right triangle ABC, the right angle is at C, AB = 13, and BC = 5. What is  sin(A)?",
      options: ["5/12", "12/13", "5/13", "13/5"],
      correct: 2,
      explanation: "By Pythagoras, AC = 12 (5-12-13 triple). sin A = opposite/hypotenuse = BC/AB = 5/13."
    },
    {
      _difficulty: "hard", _hint: "ineq-int",
      question: "How many positive integer values of x satisfy BOTH  2x − 5 < 15  AND  x + 3 > 8 ?",
      options: ["3", "4", "5", "6"],
      correct: 1,
      explanation: "2x − 5 < 15 gives x < 10. x + 3 > 8 gives x > 5. So 5 < x < 10, positive integers: 6, 7, 8, 9 — that's 4 values."
    },
    {
      _difficulty: "hard", _hint: "stat-mean-missing",
      question: "The average (arithmetic mean) of 5 numbers is 20. Four of the numbers are 15, 18, 22, and 25. What is the fifth number?",
      options: ["18", "20", "21", "22"],
      correct: 1,
      explanation: "Sum needed = 5 × 20 = 100. Sum of the four = 15+18+22+25 = 80. Fifth = 100 − 80 = 20."
    },
    {
      _difficulty: "hard", _hint: "alg-identity",
      question: "If  a + b = 8  and  a − b = 2, what is  a² − b²?",
      options: ["4", "6", "10", "16"],
      correct: 3,
      explanation: "Difference of squares: a² − b² = (a + b)(a − b) = 8 × 2 = 16."
    },
    {
      _difficulty: "medium", _hint: "parallel",
      question: "Two parallel lines are cut by a transversal. One of the angles formed measures 65°. What is the measure of the angle vertical to its corresponding angle on the other parallel line?",
      options: ["25°", "65°", "90°", "115°"],
      correct: 1,
      explanation: "Corresponding angles are equal (65°). Vertical angles are also equal, so 65°."
    },
    {
      _difficulty: "medium", _hint: "fn-solve",
      question: "If  f(x) = 3x − 5  and  f(a) = 10, what is the value of a?",
      options: ["5/3", "3", "5", "15"],
      correct: 2,
      explanation: "3a − 5 = 10 → 3a = 15 → a = 5."
    },
    {
      _difficulty: "medium", _hint: "yint",
      question: "A line passes through the point (2, 3) and has slope −1/2. What is the y-intercept of this line?",
      options: ["2", "3", "4", "5"],
      correct: 2,
      explanation: "Using y − 3 = −(1/2)(x − 2) → y = −x/2 + 1 + 3 = −x/2 + 4. y-intercept = 4."
    },
    {
      _difficulty: "medium", _hint: "lin-both",
      question: "If  5(x − 2) = 3x + 4, what is the value of x?",
      options: ["5", "7", "9", "14"],
      correct: 1,
      explanation: "Distribute: 5x − 10 = 3x + 4 → 2x = 14 → x = 7."
    },
    {
      _difficulty: "medium", _hint: "yint",
      question: "The equation of a line is  4x − 2y = 12. What is the y-intercept?",
      options: ["−12", "−6", "6", "12"],
      correct: 1,
      explanation: "Set x = 0: −2y = 12 → y = −6. So the y-intercept is −6."
    },
    {
      _difficulty: "medium", _hint: "circle-area",
      question: "A circle has area  36π. What is its circumference, in terms of π?",
      options: ["6π", "12π", "18π", "36π"],
      correct: 1,
      explanation: "πr² = 36π → r = 6. Circumference = 2πr = 12π."
    },
    {
      _difficulty: "medium", _hint: "ratio-parts",
      question: "The three angles of a triangle are in the ratio 1 : 2 : 3. What is the measure of the largest angle?",
      options: ["30°", "60°", "90°", "120°"],
      correct: 2,
      explanation: "Let angles be x, 2x, 3x. Their sum is 180°, so 6x = 180° → x = 30°. Largest = 3x = 90°."
    },
    {
      _difficulty: "hard", _hint: "pct-compound",
      question: "A car worth $20,000 depreciates by 15% each year. What is its value after 2 years?",
      options: ["$14,000", "$14,450", "$15,000", "$17,000"],
      correct: 1,
      explanation: "Value = 20,000 × (0.85)² = 20,000 × 0.7225 = $14,450."
    },
    {
      _difficulty: "medium", _hint: "pct-change",
      question: "A student's test score improved from 60 to 75. What is the percent increase?",
      options: ["15%", "20%", "25%", "33%"],
      correct: 2,
      explanation: "Percent increase = (new − old) / old × 100 = 15/60 × 100 = 25%."
    },
    {
      _difficulty: "easy", _hint: "fn-eval",
      question: "If  g(x) = x² − 4, what is the value of g(−3)?",
      options: ["−13", "5", "13", "25"],
      correct: 1,
      explanation: "g(−3) = (−3)² − 4 = 9 − 4 = 5."
    },
    {
      _difficulty: "medium", _hint: "fn-solve",
      question: "If  f(x) = 2x + 1  and  f(x) = 9, what is the value of x?",
      options: ["3", "4", "5", "8"],
      correct: 1,
      explanation: "Set 2x + 1 = 9 → 2x = 8 → x = 4."
    },
    {
      _difficulty: "hard", _hint: "disc",
      question: "For what value of k does the quadratic  x² + 6x + k = 0  have exactly one real solution?",
      options: ["3", "6", "9", "36"],
      correct: 2,
      explanation: "One solution ⇔ discriminant = 0.  b² − 4ac = 36 − 4k = 0 → k = 9."
    },
    {
      _difficulty: "medium", _hint: "quad-factor",
      question: "Solve:  x² − 5x + 6 = 0",
      options: ["x = 2 or x = 3", "x = −2 or x = −3", "x = 5 or x = 6", "x = 1 or x = 6"],
      correct: 0,
      explanation: "Factor: (x − 2)(x − 3) = 0, so x = 2 or x = 3."
    },
    {
      _difficulty: "medium", _hint: "sys",
      question: "Solve the system:  3x + 2y = 16  and  x − y = 2",
      options: ["x = 2, y = 0", "x = 4, y = 2", "x = 6, y = 4", "x = 5, y = 3"],
      correct: 1,
      explanation: "From x − y = 2, x = y + 2. Substitute: 3(y + 2) + 2y = 16 → 5y + 6 = 16 → y = 2, x = 4."
    },
    {
      _difficulty: "medium", _hint: "sys-words",
      question: "The sum of two numbers is 30 and their difference is 8. What is the larger number?",
      options: ["11", "15", "19", "22"],
      correct: 2,
      explanation: "Let x be larger, y smaller. x + y = 30, x − y = 8. Add: 2x = 38 → x = 19."
    },
    {
      _difficulty: "easy", _hint: "prob",
      question: "A fair six-sided die is rolled once. What is the probability of rolling a number greater than 4?",
      options: ["1/6", "1/3", "1/2", "2/3"],
      correct: 1,
      explanation: "Favorable outcomes: {5, 6} = 2 out of 6, which is 1/3."
    },
    {
      _difficulty: "easy", _hint: "prob-cards",
      question: "A card is drawn at random from a standard 52-card deck. What is the probability of drawing a heart?",
      options: ["1/13", "1/4", "4/13", "1/2"],
      correct: 1,
      explanation: "There are 13 hearts in 52 cards: 13/52 = 1/4."
    },
    {
      _difficulty: "easy", _hint: "exp-mult",
      question: "Simplify:  2³ · 2⁴",
      options: ["2⁷", "2¹²", "4⁷", "4¹²"],
      correct: 0,
      explanation: "When multiplying powers of the same base, ADD exponents: 2^(3+4) = 2⁷."
    },
    {
      _difficulty: "easy", _hint: "exp-pow",
      question: "Simplify:  (x³)²",
      options: ["x⁵", "x⁶", "x⁹", "2x³"],
      correct: 1,
      explanation: "Power of a power: MULTIPLY exponents: x^(3·2) = x⁶."
    },
    {
      _difficulty: "easy", _hint: "stat-mode",
      question: "What is the mode of the data set  {2, 3, 3, 5, 7, 3, 9}?",
      options: ["3", "4", "5", "7"],
      correct: 0,
      explanation: "The mode is the most frequent value. 3 appears three times; every other value appears once."
    },
    {
      _difficulty: "easy", _hint: "stat-range",
      question: "What is the range of the data set  {12, 8, 15, 3, 20, 7}?",
      options: ["12", "15", "17", "20"],
      correct: 2,
      explanation: "Range = maximum − minimum = 20 − 3 = 17."
    },
    {
      _difficulty: "medium", _hint: "ineq-flip",
      question: "Solve for x:  −3x + 5 > 14",
      options: ["x > −3", "x < −3", "x > 3", "x < 3"],
      correct: 1,
      explanation: "Subtract 5: −3x > 9. Divide by −3 (flip the inequality): x < −3."
    }
  ]
};

// Topic of each hand-written question above, indexed by its position in its section.
// Keep in step with QUESTIONS when adding questions. The topic is part of each
// question's ID hash, so changing a topic here changes that question's stable ID.
const QUESTION_TOPICS = {
  reading: [
    "main-idea", "vocabulary", "main-idea", "detail", "main-idea",
    "vocabulary", "main-idea", "detail", "main-idea", "inference",
    "detail", "purpose", "tone", "vocabulary", "inference",
    "main-idea", "vocabulary", "inference", "purpose",
    "inference", "purpose", "main-idea", "purpose", "inference", "vocabulary",
    "main-idea", "purpose", "main-idea", "vocabulary",
  ],
  writing: [
    "grammar", "structure", "grammar", "grammar", "word-choice",
    "punctuation", "structure", "grammar", "grammar", "word-choice",
    "punctuation", "grammar", "structure", "grammar", "style",
    "structure", "structure", "style",
    "structure", "word-choice", "style", "structure", "structure",
    "punctuation", "structure", "word-choice", "structure", "word-choice", "structure", "grammar",
    "punctuation", "grammar", "style", "structure",
  ],
  math: [
    "linear-equations", "geometry", "percentages", "linear-equations", "algebra",
    "arithmetic", "functions", "numbers", "linear-equations", "geometry",
    "algebra", "ratios", "exponents", "linear-equations", "geometry",
    "statistics", "linear-equations", "functions", "functions", "algebra",
    "numbers", "geometry", "exponents", "linear-equations", "statistics",
    "percentages", "ratios", "geometry", "arithmetic", "linear-equations",
    "systems", "quadratics", "probability", "algebra", "exponents",
    "percentages", "functions", "linear-equations", "percentages", "quadratics",
    "percentages",
    "algebra", "quadratics", "exponents", "linear-equations", "ratios",
    "algebra", "linear-equations", "geometry", "geometry", "linear-equations",
    "statistics", "algebra", "geometry", "functions", "linear-equations",
    "linear-equations", "linear-equations", "geometry", "geometry", "percentages",
    "percentages", "functions", "functions", "quadratics", "quadratics",
    "systems", "systems", "probability", "probability", "exponents",
    "exponents", "statistics", "statistics", "linear-equations",
  ],
};
