// Batch 4: a margin above the targets for the thinnest levels (Supporting
// Details medium and hard, tone hard, textual evidence hard), so one rejected
// question in review doesn't drop a level below its floor. See index.js.
"use strict";
const SUP = (who) => `Which finding, if true, would most directly support ${who}?`;
const WEAK = (who) => `Which finding, if true, would most directly weaken ${who}?`;
const QUOTE = (work) => `Which quotation from ${work} most effectively illustrates the claim?`;

const DETAIL_M = [
  ["m", "Beekeeper Tomasz Abiola keeps hives on the rooftops of the fictional city of Harrowgate. He expected city honey to taste the same all year, since the parks are planted with the same flowers each spring. Instead, he found that the flavor changed sharply in midsummer. The cause, he discovered, was the linden trees that line the city's avenues: for about two weeks in July, his bees visit almost nothing else.",
    "According to the text, what causes the midsummer change in the honey's flavor?",
    "For two weeks the bees feed almost only on linden trees.",
    [["The parks are replanted with different flowers each summer.", "rd-contradicts"], ["The bees stop visiting flowers in the city's parks entirely by July.", "rd-too-far"], ["Abiola moves the hives from the rooftops to the parks in July.", "rd-unsupported"]],
    "For about two weeks in July, the bees \"visit almost nothing else\" but the linden trees. The parks have \"the same flowers each spring\"; \"almost nothing else\" is not the same as stopping entirely; and the hives stay on the rooftops."],
  ["m", "The fictional Corvane Library installed a small lending shelf of umbrellas by its front door, asking only that borrowers bring them back. Librarian Hye-jin Oduya expected to lose most of the umbrellas within a month. Instead, nearly all came back, and the shelf began to fill with umbrellas the library had never owned: residents, Oduya realized, were donating the spares that had piled up in their own closets.",
    "According to the text, why did the umbrella shelf begin to fill with new umbrellas?",
    "Residents were donating spares from their own homes.",
    [["Borrowers returned more umbrellas than they had taken out.", "rd-distorts"], ["The library bought more umbrellas to replace lost ones.", "rd-unsupported"], ["Oduya asked local shops to donate umbrellas to the shelf.", "rd-unsupported"]],
    "Residents \"were donating the spares that had piled up in their own closets.\" The text says nearly all borrowed umbrellas came back, not that borrowers returned extra ones; nothing was bought; and shops aren't mentioned."],
  ["m", "Each winter, the fictional Halden River freezes solid near the town of Pell. For a century, residents judged the ice safe for skating by its color. Engineer Marisol Okeke tested the old rule and found that it mostly holds: clear black ice was far stronger than cloudy white ice of the same thickness, because the white ice is full of tiny air bubbles that weaken it. She warns, however, that black ice can still be too thin to bear a person's weight.",
    "According to the text, why is cloudy white ice weaker than clear black ice?",
    "It contains many small air bubbles that reduce its strength.",
    [["It forms on the river much later in the winter season.", "rd-unsupported"], ["It is usually thinner than black ice on the same river.", "rd-contradicts"], ["It melts faster than black ice when the sun shines on it.", "rd-unsupported"]],
    "The white ice \"is full of tiny air bubbles that weaken it.\" When it forms and how it melts aren't discussed, and the comparison is between ice \"of the same thickness.\""],
  ["m", "The following text is from an original short story. Beatriz is learning to drive with her father.\nBeatriz gripped the wheel so hard her knuckles went pale, and every time a car passed in the other lane she drifted toward the curb. Her father did not tell her to relax. Instead, he asked her to describe out loud everything she saw ahead: the red car, the cyclist, the sign for the school. By the third block, talking, she had stopped drifting, and her hands had loosened without her noticing.",
    "According to the text, what helped Beatriz stop drifting toward the curb?",
    "Describing aloud what she saw ahead of her as she drove.",
    [["Her father telling her firmly to relax her grip on the wheel.", "rd-contradicts"], ["Driving on a quieter street with fewer passing cars.", "rd-unsupported"], ["Watching her father's hands as he showed her how to steer.", "rd-unsupported"]],
    "Her father had her \"describe out loud everything she saw ahead,\" and \"talking, she had stopped drifting.\" He \"did not tell her to relax\"; no change of street is mentioned; and he never takes the wheel to demonstrate."],
  ["m", "Most snowshoe hares of the fictional Varro Mountains turn white in winter, matching the snow. Biologist Ansel Kowalski found that in recent years the hares have been changing color on the same dates as always, but the snow has been arriving about two weeks later. During those weeks, the white hares stand out against brown ground, and Kowalski recorded that far more of them were caught by foxes than in years when the snow came on time.",
    "According to the text, why were more hares caught by foxes in recent years?",
    "The hares turned white before the snow had arrived.",
    [["The hares turned white two weeks later than they used to.", "rd-reversed"], ["The foxes have learned to hunt hares in the snow.", "rd-unsupported"], ["The hares have stopped turning white in the winter.", "rd-contradicts"]],
    "The hares change \"on the same dates as always,\" but the snow comes later, so white hares \"stand out against brown ground.\" The hares' timing hasn't shifted; the snow's has; fox learning isn't mentioned; and the hares still turn white."],
  ["m", "When the fictional Bellamy School moved recess from after lunch to before it, teachers hoped students would be calmer in the afternoon. Cafeteria staff noticed a different change first: students who had played before eating finished more of their lunches and threw away far less food. Many students, a survey found, had once rushed through lunch to get outside sooner.",
    "According to the text, why had students once thrown away so much food?",
    "They hurried through lunch to get to recess sooner.",
    [["They were too tired after recess to finish their lunches.", "rd-reversed"], ["They did not like the food the cafeteria was serving.", "rd-unsupported"], ["They were given more food than they were able to eat.", "rd-unsupported"]],
    "Students \"had once rushed through lunch to get outside sooner.\" Recess came after lunch then, so tiredness from recess can't explain it; food quality and portion size aren't mentioned."],
];

const DETAIL_H = [
  ["h", "The fictional Larkspur Museum asked visitors to rate each painting in a new gallery on a tablet beside it. Curators expected the most famous paintings to earn the highest ratings. They did receive the most ratings, since nearly everyone stopped at them, but their average scores were lower than those of several little-known works. Curator Ingrid Fairbanks suspects that visitors who sought out the obscure paintings were the ones most moved by them, while famous works drew everyone, including the indifferent.",
    "According to the text, how did the famous paintings compare with several little-known works?",
    "They drew more ratings but lower average scores than those works.",
    [["They drew more ratings and higher average scores than those works.", "rd-half-right"], ["They drew fewer ratings but higher average scores than those works.", "rd-half-right"], ["They were rated mostly by visitors who had sought them out.", "rd-reversed"]],
    "Famous works \"did receive the most ratings\" but had lower average scores than several obscure ones. Each half-right choice reverses one measure, and seeking out describes the visitors to obscure works, not famous ones."],
  ["h", "Historian Kalinda Mensah studied the fictional town of Wrenfield, where a 1902 fire destroyed most of the business district. Town histories say the district was rebuilt in brick because a new law required it. Mensah found that the law was passed in 1907, five years after most of the rebuilding was finished. What changed in 1902, she found, was insurance: companies refused to cover wooden buildings in the district, so owners built in brick to get coverage.",
    "According to Mensah, why was Wrenfield's business district rebuilt in brick?",
    "Insurers would no longer cover wooden buildings there.",
    [["A new town law required brick for every new building.", "rd-other-view"], ["The 1907 law was passed before most rebuilding began.", "rd-contradicts"], ["Brick was cheaper than wood in the years after the fire.", "rd-unsupported"]],
    "Insurers \"refused to cover wooden buildings in the district, so owners built in brick.\" The law is the town histories' explanation; it came in 1907, after most rebuilding; and cost isn't mentioned."],
  ["h", "Ecologist Darius Holm studied why the fictional Tamber Lake loons have raised fewer chicks over two decades. Anglers blamed the lake's rising number of boats. Holm found that nests near busy boat lanes did fail more often, but that the largest drop came at nests far from any boats, on the lake's quiet northern shore, where a growing population of raccoons now eats many of the eggs.",
    "According to the text, where was the decline in loon nesting success greatest?",
    "At quiet northern-shore nests, where raccoons eat many eggs.",
    [["At nests near the busy boat lanes, just as the anglers believed.", "rd-other-view"], ["At nests that raccoons could not reach from the shore.", "rd-contradicts"], ["Equally at all nests, whether near boats or far from them.", "rd-contradicts"]],
    "\"The largest drop came at nests far from any boats, on the lake's quiet northern shore,\" where raccoons eat eggs. Boat-lane nests did fail more but weren't the largest drop; raccoons reach the northern nests; and the drop was not equal."],
  ["h", "The following text is from an original short story. Leandro has inherited his aunt's bookshop.\nLeandro had planned to modernize the shop at once: new shelves, a café counter, a computer catalog. He began with the catalog, entering each book as he dusted it. It took him a month to discover what his aunt had known without a catalog: which customers would buy which books, and which shelf held the poetry that a widower from across the street came in every Tuesday to read but never bought. Leandro kept the old shelves.",
    "According to the text, what did Leandro learn while making the catalog?",
    "Much of the shop's value was his aunt's knowledge of customers.",
    [["The old shelves were too weak to hold the shop's heavy books.", "rd-unsupported"], ["A café counter would bring in more customers than the catalog.", "rd-unsupported"], ["His aunt had kept a detailed catalog of the books that he had overlooked.", "rd-contradicts"]],
    "Cataloging, he discovered \"what his aunt had known without a catalog\" about her customers, and he kept the old shelves. Weak shelves and the café aren't discussed, and his aunt worked \"without a catalog.\""],
];

const TONE_H = [
  ["h", "The fictional Merrin Valley wind farm has been called an eyesore by some residents, and I understand why: fifty white towers on a ridge that was once bare. I grew up looking at that ridge. I also grew up downwind of the coal plant the turbines replaced, and I remember the gray film on our windowsills every spring. If I must choose what to look at, I will take the towers.",
    "Which choice best describes the author's attitude toward the wind farm?",
    "Accepting it as better than the alternative despite its looks",
    [["Delighted by it as a beautiful addition to the ridge", "rd-contradicts"], ["Resentful of it for spoiling the view of the ridge she grew up with", "rd-tone-one-side"], ["Indifferent to whether the valley has the turbines or not", "rd-contradicts"]],
    "The author \"understand[s]\" the eyesore complaint but, remembering the coal plant's soot, would \"take the towers.\" That's acceptance, not delight; the lost view is acknowledged but outweighed; and choosing between them isn't indifference."],
  ["h", "The fictional author Henrik Lachance's new memoir describes his years as a chef with great affection for everyone he worked with, including, by his own account, a head cook who threw pans at the staff. I admire his generosity. I am less sure it serves the book. A memoir in which every cruelty is softened into a charming quirk tells us a great deal about its author's kindness and rather less about what the kitchen was actually like.",
    "Which choice best describes the reviewer's attitude toward the memoir?",
    "Admiring of the author's warmth but doubtful it gives an honest picture",
    [["Admiring of the author's warmth and confident it gives an honest picture", "rd-half-right"], ["Critical of the author for exaggerating the cruelty of his coworkers", "rd-reversed"], ["Amused by the head cook's habit of throwing pans at the kitchen staff", "rd-tone-absent"]],
    "The reviewer \"admire[s] his generosity\" but says softened cruelty tells \"less about what the kitchen was actually like.\" The doubt rules out confidence; the complaint is that cruelty is softened, not exaggerated; and the pan-throwing is cited as softened, not as funny."],
  ["h", "The following text is from an original short story. Old Mrs. Varga has entered her jam in the county fair for the fortieth year.\nShe had won a blue ribbon thirty-one times, and she did not intend to stop now. When the judge, a young man with a clipboard, tasted her apricot jam and said it was \"very nice,\" Mrs. Varga thanked him warmly and made a note, in the small book she kept in her purse, of his name.",
    "Which choice best describes the narrator's attitude toward Mrs. Varga?",
    "Amused by her competitive pride beneath her polite manners",
    [["Worried that she has grown too old to keep competing at the fair", "rd-tone-absent"], ["Disapproving of her rudeness toward the young judge", "rd-contradicts"], ["Saddened that her jam no longer wins blue ribbons", "rd-unsupported"]],
    "She thanks the judge \"warmly\" while noting his name in her little book after a lukewarm \"very nice\": polite manners over fierce pride, told with dry humor. No worry is voiced; she isn't rude; and nothing says she has stopped winning."],
];

const EVIDENCE_H = [
  ["h", "Marine biologist Lucía Okonjo hypothesizes that the fictional Corran Bay mussels have grown thinner shells over the past forty years because the bay's water has become more acidic, which makes it harder for mussels to build shell, rather than because the mussels' main predator, a crab, has declined.",
    WEAK("Okonjo's hypothesis"), "Mussels kept in water with the bay's old acidity still grew thin shells.",
    [["The bay's water has become steadily more acidic over the past forty years.", "rd-opposite-effect"], ["Mussels in a nearby bay where the crab is still common have kept thick shells.", "rd-opposite-effect"], ["The crabs that eat the bay's mussels crack thin shells far more easily.", "rd-irrelevant"]],
    "If mussels in water restored to the old acidity still grew thin shells, acidity can't explain the change. Rising acidity fits her hypothesis; thick shells where crabs remain point toward the crab explanation she rejects; and how easily crabs crack shells doesn't test either cause."],
  ["h", "The following text refers to an original novel, Winter Harbor. In the novel, Captain Ilse Brandt is portrayed as someone who is stern with her crew but privately worries about their safety.",
    QUOTE("Winter Harbor"), "\"'Back to work,' Brandt snapped; that night she checked every lifeline herself.\"",
    [["\"Brandt rarely smiled, and the crew learned to fear her sharp voice and sharper orders.\"", "rd-quote-partial"], ["\"Brandt lay awake listening to the storm, thinking of the young sailors on the deck.\"", "rd-quote-partial"], ["\"Brandt had sailed the northern route for twenty years without losing a single ship.\"", "rd-irrelevant"]],
    "Only this quotation shows both sternness (snapping at the crew) and private concern (checking every lifeline herself that night). One choice shows only sternness, one only worry, and the sailing record shows neither."],
  ["h", "Economist Teodor Achebe claims that a fictional city's new bike-share program increased sales at shops near its stations mainly by bringing in customers who would not otherwise have come downtown, rather than by shifting the shopping of people who already visited.",
    SUP("Achebe's claim"), "Most riders surveyed said they had rarely come downtown before.",
    [["Shops near the stations reported higher sales in the year the program began.", "rd-irrelevant"], ["Most riders surveyed said they already shopped downtown every week.", "rd-opposite-effect"], ["Bike-share stations were placed on the city's busiest shopping streets.", "rd-irrelevant"]],
    "If most riders seldom came downtown before, the program brought new customers, which supports Achebe. Higher sales is the effect to be explained, not evidence for its cause; riders who already shopped weekly suggest shifted shopping; and station placement doesn't say who the customers were."],
];

module.exports = { DETAIL_M, DETAIL_H, TONE_H, EVIDENCE_H };
