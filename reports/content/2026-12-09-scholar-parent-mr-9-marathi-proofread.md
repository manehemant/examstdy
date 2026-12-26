FIX: 2 meaning changes in the delete/privacy lines (an added "लगेच" in ph.removeBody and "marketing" narrowed to "जाहिराती" in ph.acctNote), plus 1 gender agreement error (ph.chCaption). Everything else is minor.

# Marathi proofread: parent page strings (scholar-parent-mr-9)

- Source: `reports/dev/2026-12-09-scholar-parent-mr-9.md`, section "Every new Marathi string": 111 `ph.*` pairs.
- Reviewer: Marathi proofreader (read-only), 2026-12-09.
- Overall: the translation is good. The तुम्ही register is used throughout, "पिन" is consistent, and the gender of प्रोफाइल (feminine) and पिन (masculine) is used the same way everywhere. The singular/plural pairs are right. I checked in parent.js that `ph.bar1` is chosen by the minutes count, so "मिनिट"/"मिनिटे" is correct, and that `{day}` is a weekday plus date, so "शेवटचा {day} रोजी" reads well. The 95 strings not listed below can ship as they are.

## Changes

| key | current | suggested | reason | severity |
|---|---|---|---|---|
| ph.removeBody | यामुळे {name} ची प्रोफाइल आणि सरावाची सर्व प्रगती आमच्या सर्व्हरवरून लगेच, आणि प्रत्येक डिव्हाइसवरून ते पुढच्या वेळी उघडल्यावर हटवली जाईल. त्यांच्यासाठी दिलेली तुमची संमतीही मागे घेतली जाईल. हे परत करता येणार नाही. | यामुळे {name} ची प्रोफाइल आणि सरावाची सर्व प्रगती आमच्या सर्व्हरवरून, आणि प्रत्येक डिव्हाइसवरून ते पुढच्या वेळी उघडल्यावर, हटवली जाईल. {name} साठी दिलेली तुमची संमतीही मागे घेतली जाईल. हे पूर्ववत करता येणार नाही. | (1) "लगेच" (immediately) is not in the English. That adds a timing promise to a deletion line, so drop it unless compliance wants that promise made. (2) "परत करता येणार नाही" sits right above the refund paragraph and can be read as "can't be returned/refunded". "पूर्ववत करता येणार नाही" is the standard wording for "can't be undone". (3) "त्यांच्यासाठी" is the respectful plural for one child. Repeating {name} avoids the pronoun. Check: this adds a second {name}. If the test compares placeholder counts rather than the set of placeholders, keep "त्यांच्यासाठी". | wrong |
| ph.acctNote | {email}. मुलांची माहिती फक्त तुम्हालाच दिसते; ती आम्ही कधीही जाहिरातींसाठी वापरत नाही. | {email}. मुलांची माहिती फक्त तुम्हालाच दिसते; ती आम्ही कधीही जाहिरात किंवा मार्केटिंगसाठी वापरत नाही. | "Marketing" covers more than "जाहिराती" (ads): it also includes promotional emails, offers and so on. As written, the Marathi promise is narrower than the English, and this is a privacy commitment. "विपणन" is the formal word, but few parents use it. "मार्केटिंग" is everyday Marathi. | wrong |
| ph.chCaption | प्रकरणे, सर्वात कच्चे आधी | प्रकरणे, कच्च्यापासून पक्क्याकडे | The adjective doesn't agree. "प्रकरणे" is neuter plural, so it needs "कच्ची", and "प्रकरणे, सर्वात कच्ची आधी" is correct but stiff. "कच्च्यापासून पक्क्याकडे" (from weak to strong) is the natural way to say "weakest first" and matches the app's कच्चे/पक्के terms (r.notesHint, set.weak). Another correct option: "प्रकरणे (सर्वात कच्चे प्रकरण आधी)". | wrong |
| ph.removeQ | {name} ला काढून टाकायचे? | {name} ची प्रोफाइल काढून टाकायची? | "Asha ला काढून टाकायचे?" reads like throwing the child out (as from a class or a job). What gets removed is the profile, which is how ph.removedAnon already says it. | unnatural |
| ph.removeBtn | {name} ला काढून टाका | {name} ची प्रोफाइल काढून टाका | Same as ph.removeQ. | unnatural |
| ph.removeSure | मला समजले: {name} आणि त्यांची सर्व प्रगती हटवा. | मला समजले: {name} ची प्रोफाइल आणि सर्व प्रगती हटवा. | "Asha हटवा" (delete Asha) sounds harsh and odd in Marathi. Naming the profile is also clearer and avoids "त्यांची". The meaning is unchanged. | unnatural |
| ph.removed | {name} आणि त्यांची सर्व प्रगती काढून टाकली. | {name} ची प्रोफाइल आणि सर्व प्रगती काढून टाकली. | Same reason, and it then matches ph.removedAnon. | unnatural |
| ph.delBody | यामुळे तुमचे खाते आणि त्यावरील मुलांच्या सर्व प्रोफाइल, त्यांच्या सर्व प्रगतीसह, हटवल्या जातील. हे परत करता येणार नाही. | यामुळे तुमचे खाते आणि त्यावरील मुलांच्या सर्व प्रोफाइल, त्यांच्या सर्व प्रगतीसह, हटवल्या जातील. हे पूर्ववत करता येणार नाही. | "परत करता येणार नाही" next to the refund text (ph.delPlans) can be read as "can't be refunded". Use "पूर्ववत". | unnatural |
| ph.removePlans | …आधी भरलेल्या कालावधीचे पैसे आपोआप परत होत नाहीत; परताव्यासाठी आमच्याशी संपर्क साधा… | …आधी भरलेल्या कालावधीचे पैसे आपोआप परत मिळत नाहीत; परताव्यासाठी आमच्याशी संपर्क साधा… (rest unchanged) | Money is "परत मिळणे" (received back), not "परत होणे". The meaning is right otherwise. I checked the cancel, renew, yearly-ends, no-auto-refund and "nothing removed if cancel fails" claims, and all match the English. | unnatural |
| ph.delPlans | …आधी भरलेल्या कालावधीचे पैसे आपोआप परत होत नाहीत;… | …आधी भरलेल्या कालावधीचे पैसे आपोआप परत मिळत नाहीत;… (rest unchanged) | Same as ph.removePlans. The claims all match the English. | unnatural |
| ph.renews | {t} रोजी पुढे सुरू राहील | {t} रोजी नूतनीकरण होईल | On the plan line ("मासिक · ९ जाने. २०२७ रोजी पुढे सुरू राहील") this can be read as "starts again / resumes on {t}". "नूतनीकरण" is the word Indian billing and insurance renewals use, and parents know it. Medium confidence. "{t} रोजी रिन्यू होईल" would also work. | unnatural |
| ph.cancelled | रद्द केला: पुढे सुरू राहणार नाही | रद्द केला: नूतनीकरण होणार नाही | Keeps the term the same as ph.renews if that change is taken. "पुढे सुरू राहणार नाही" inside ph.removePlans/ph.delPlans is clear in its sentence and can stay. | style |
| ph.v.pinRepeat | एकच अंक पुन्हा पुन्हा नसलेला पिन वापरा. | सगळे अंक सारखे नसतील असा पिन वापरा. | The current line is grammatical but heavy translationese ("a not-one-digit-repeated PIN"). | style |
| ph.v.pinRun | १२३४ सारखे सलग अंक नसलेला पिन वापरा. | १२३४ सारखे सलग अंक नसतील असा पिन वापरा. | Uses the same "…नसतील असा" pattern as ph.v.pinRepeat and reads more easily. | style |
| ph.rep.off | नकोत | बंद | This is a select option under "तुम्हाला प्रगतीचे ईमेल". "बंद" matches ph.repOff ("प्रगतीचे ईमेल बंद केले आहेत") and is the usual option word. "नकोत" is fine but casual. | style |
| ph.subKids | …त्यांची प्रगती तुम्हाला दिसते आणि प्रगतीचे ईमेल केव्हा यावेत ते तुम्ही ठरवता. | …त्यांची प्रगती तुम्हाला दिसते आणि प्रगतीचे ईमेल यावेत की नाही आणि केव्हा, ते तुम्ही ठरवता. | "Choose their report emails" includes turning them off ("None"). "केव्हा यावेत" covers only the timing. A small point. | style |

Count: wrong 3, unnatural 8, style 5 (16 strings).

## The developer's questions

**"Asha च्या" (space) or "Ashaच्या"?** Keep the space for Latin-script names. Joining a Devanagari suffix onto Latin letters in one word looks cramped. Some fonts also render the joint badly, and Marathi readers see "Asha च्या" in apps and SMS all the time. A Devanagari name is different: "आशा च्या" with a space is non-standard, and the correct form is "आशाच्या". An optional improvement is to join the suffix only when the name is entirely Devanagari (for example `/^[ऀ-ॿ\s]+$/`). Even then, consonant-ending names take an oblique form in formal Marathi (अर्जुन → अर्जुनच्या is common, अर्जुनाच्या is formal), and joining without the oblique is acceptable in everyday writing. I'm confident about the space for Latin names. The Devanagari join is a nice-to-have, not a defect.

**"प्रकरणे, सर्वात कच्चे आधी" for "Chapters, weakest first":** I would change it. "कच्चे" doesn't agree with neuter plural "प्रकरणे". Use "प्रकरणे, कच्च्यापासून पक्क्याकडे" (see the table).

**"नवा पिन ठेवा" for "Reset PIN":** Good. "पिन/पासवर्ड ठेवणे" is how people talk about setting one. It stays distinct from "पालक पिन बदला" (Change parent PIN), and it pairs well with "पिन ठेवा" (Set PIN) and "नवा पिन ठेवला" (New PIN set). No change.

**"{name} ची प्रगती पाहा" for "View as {name}":** Good. It is better than a literal "as" construction, which would be awkward in Marathi, and it matches what the button opens (titled "{name} ची प्रगती", read-only). "पाहा" is the standard spelling and matches ph.err.busy. No change.

## Checked and fine (not changed)

- ph.identity is faithful. The future "will ask" is kept ("खात्री आम्हाला करावी लागेल"), as are "before May 2027", "identity and age", the DigiLocker example, and "paused and later deleted". "संरक्षक" for guardian is understood, although everyday Marathi would say "पालक". It can't be "पालक" here because the app uses that for "parent". I didn't touch it, given its compliance status.
- Remove vs delete: "काढून टाका" for Remove and "हटवा" for delete follows the English split and is used the same way throughout.
- ph.err.locked1/ph.err.locked: "मिनिटासाठी"/"मिनिटांसाठी" are correct.
- ph.bar1/ph.bar: chosen by `x.mins` in parent.js, so "मिनिट"/"मिनिटे" are right.
- ph.repSaved.weekly adds "(सोमवारी)", which the English lacks. That's harmless because it repeats the option label, and it's accurate.
- Spelling, anusvara and punctuation: no errors found. "पाहा", "प्रगती", "सराव", "जतन" and "प्रोफाइल" are each spelled one way throughout.

## Confidence

High on the ph.chCaption grammar point, "पूर्ववत" vs "परत", "परत मिळत", and the "{name} ला काढून टाका" tone. High that "लगेच" is an addition. Whether it's *wrong* depends on whether server deletion really is immediate, which compliance should decide. Medium on ph.acctNote (many speakers use "जाहिरात" loosely for marketing, but the narrower reading is real) and on ph.renews. The style items are preferences.
