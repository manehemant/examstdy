# Developer report: the parent page in Marathi (scholar-parent-mr-9)

- Branch `scholar-parent-mr-9`, worktree `.claude/worktrees/parentmr`, based on e9ccef0a (production caa6e706). Not committed.
- Date: 2026-12-09.

## What changed

The parent page (parent.js) now follows the page language, like the rest of the app. #parentMain stays outside the page's DOM translator (core/i18n.js SKIP). parent.js asks for each string through `I18N.t` (core/strings.js `ph.*`) and draws itself again on `I18N.onChange`, the same way the Settings sync line does.

- **core/strings.js:** 111 new `ph.*` entries, each with `en` and `mr`, all `dom: false`. Being code-only, they can't match the same English on other screens.
  - The English is parent.js's earlier English, byte for byte.
  - Singular and plural follow the core/pyq.js `metaText` pattern: an entry ending in `1` is the singular (`ph.pdays1`/`ph.pdays`, `ph.bar1`/`ph.bar`, `ph.err.locked1`/`ph.err.locked`, `ph.vPract1`/`ph.vPract`, `ph.streakLine1`/`ph.streakLine`).
  - Devanagari digits come from `I18N.t`/`I18N.num`. Dates use `mr-IN`.
  - Register is "तुम्ही", the same as the existing strings (the app doesn't use "आपण").
  - PIN is written "पिन".
- **parent.js:**
  - **Covered:** every visible string of the main view. That means the heading, intro, zero-children line, identity note, demo line, child cards (stats, bars and their titles, exams, sync note, report emails select, locked line, plan line), the actions (View as, Rename, Reset PIN, Exams, Remove), the rename, PIN, exams and remove forms, the account section (change PIN, download, delete, parent PIN form, delete confirmation), the read-only child view, every error message (`errText`), and the PIN and name validation messages from family-core.js, mapped through `problem()`.
  - **Saved notes** ("Name saved." and so on) are stored as functions, so a language switch rewrites them too.
  - **Exam names:** in Marathi, the registry's `title.mr` is used (प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४) and the Class 7 title).
  - **Header:** parent.js now also labels the header's "Who's practising?" and Sign out buttons, and puts the मराठी / English switch there. The parent page has no Settings, so this is the only place a parent can switch. core/i18n.js already handles the switch's clicks.
- **The two pinned lines** are the zero-children line and the identity note.
  - Their English stays written literally in parent.js, so scholar-release8 and scholar-fixes3 pass unchanged and the compliance-approved note is untouched.
  - In Marathi, parent.js draws `ph.none` and `ph.identity`. The new test checks that their `en` equals the literal in parent.js.
- **tests/i18n-test.js:** a narrow exemption for **`ph.identity` only**. The banned-word check drops the words "adult" and "प्रौढ" from that one entry before checking; every other banned word is still checked there. The note is about the parent being an identifiable adult, not an adults-only claim. **Compliance should look at this exemption.**
- **styles.css:** on phones (479px and below), the parent header's buttons go on their own row under the brand and wrap. Without this, Sign out ran past 360px once the switch was added. The long Marathi "कोण सराव करत आहे?" made it worse, and "Sign out" already ended at 419px in English with one child.
- **Versions:**
  - `core/strings.js?v=16` (was 15) and `parent.js?v=19` (was 18) in index.html.
  - `styles.css?v=81` (was 80) on every page that loads it: index, admin, auth/confirm, checkout, confirm, privacy and trademarks. scholar-fixes7 requires one shared version.
  - `sw.js` SHELL_VERSION 140 (was 139).
- **New test:** `tests/scholar-parent-mr9-test.js`, described below.

The hidden add-child form (`ADD_CHILD_OPEN = false`) and its "is set up" card are left in English, as asked. The add form's Exams legend is shared with the exams form, so it is in Marathi too.

## Verification

`node tests/scholar-parent-mr9-test.js`: **25 passed, 0 failed.**
- **Node checks:**
  - every `ph.*` entry has both languages, the same `{x}` parts, `dom: false`, Devanagari digits and no Latin letters in the Marathi;
  - no "official" or "coming soon";
  - the English of `ph.none` and `ph.identity` equals parent.js's literals;
  - no English is left between tags in the main view's templates (only the hidden add form and the two pinned lines are excluded);
  - the redraw is wired to `onChange`, and the switch is mounted;
  - `t()` gives the right plurals and digits;
  - the versions are bumped.
- **English unchanged:** 22 steps run against this tree's parent.js and against the released one (`git show e9ccef0a:parent.js`, served in place through request interception). The steps are: no children; one seeded child; Rename; empty and email-like names; Reset PIN with repeated, run and mismatched PINs, then saved; Exams and saved; Remove and unticked; report emails daily and off; the parent PIN form, a bad PIN, then saved; Delete account; View as; Back. Every step gives byte-identical `#parentHome` HTML (generated ids normalised) and identical header labels.
- **Marathi:** the same 22 steps leave no Latin letters or Latin digits in text, titles or aria-labels. The only exceptions are the child's name, the email, the brand, and the names of exams that have no Marathi title in the registry.
- **Language switch:** the header switch to English gives the same HTML as a page opened in English. Switching back to मराठी gives the same Marathi again.
- **Layout:** at 360 and 1366, with no children and with one child, in both languages, there is no sideways scroll and the header buttons stay inside the screen.
- No console errors.

**Suites:** the counts are in the final message to the operator. They were run through `%TEMP%\f3-scratch\wrap.js`, which clears BASE_URL and serves this worktree.

## Not done, and things to know

- **The "Who's practising?" picker screen** (account.js, index.html `#authScreen`) is still English. In Marathi the parent page calls it "कोण सराव करत आहे?", and so does the header button, but the picker screen's own title and tiles don't match yet. Next step: translate the picker (the title, the parent tile and the PIN prompt).
- **The footer** on the parent page (the brand.js trademark line with the College Board notice, and "Trademarks and disclaimers →") stays English. It sits inside #parentMain, which the translator skips. That footnote is legal text, so I didn't touch it. Note that it still shows the College Board/PSAT notice on a scholarship-only site, which was already the case before this change.
- **Chapter names** in the read-only view ("Chapters, weakest first") come from chapter ids (`prettyChapter`) and stay as they are. The pack's Marathi chapter names aren't loaded on the parent page.
- **The Exams form** lists every exam the registry offers for children: PSAT and SAT, JEE, NEET, UPSC, MPSC and GRE, as well as the two scholarship exams. This was already the case. These names show in English in Marathi because they have no Marathi title. The scholarship-only site probably shouldn't offer them here; that is a product call.
- **Plan and billing** (`core/plans.js renderBilling`) is not translated. It only shows with FEATURES.plans on.
- **Privacy link:** "गोपनीयता सूचना" links to privacy.html, which is English.
- **Numbers in names:** a child name made only of digits (for example "12") would show in Devanagari digits in Marathi, because `I18N.t` turns numeric values into ०-९. family-core blocks 6 or more digits, so this is rare.
- **Error notes:** an error note under a card stays in the language it was first written in. Saved notes switch language. *(Changed in round 3: error notes now switch language too.)*
- **Saved progress:** none of this changes saved data or keys.

**Tester focus:** the parent page in Marathi at 360. Check that the header wraps neatly, and go through each card action. Then switch to English in the header and back, with a form open, and check that what you typed survives.

*Correction (round 3):* round 1 said open forms keep what was typed on a language switch (here and in a parent.js comment). That is only partly true. Names, ticks and confirm boxes survive, but **PIN boxes come back empty**. This is by design: a redraw never fills a password box back in (tester F4). The behaviour is unchanged; the parent.js comment now says so.

**Compliance focus:**
- the faithful Marathi of the identity note, which includes "प्रौढ" and "वय", as the approved English does;
- the `ph.identity` exemption in i18n-test;
- the remove and delete wording on plans, which is a direct translation.

## Every new Marathi string (for the Marathi reviewer)

| Key | English | मराठी |
|---|---|---|
| ph.picker | Who's practising? | कोण सराव करत आहे? |
| ph.loading | Loading your children… | तुमच्या मुलांची माहिती येत आहे… |
| ph.retry | Try again | पुन्हा प्रयत्न करा |
| ph.err.network | You're offline or the server can't be reached. Check your connection and try again. | इंटरनेट बंद आहे किंवा सर्व्हरशी संपर्क होत नाही. इंटरनेट जोडणी तपासून पुन्हा प्रयत्न करा. |
| ph.err.rate | Too many tries for now. Wait a few minutes and try again. | आत्ता खूप वेळा प्रयत्न झाले. काही मिनिटे थांबून पुन्हा प्रयत्न करा. |
| ph.err.planCancel | We couldn't cancel your plan; try again or contact us. | तुमचा प्लॅन रद्द करता आला नाही; पुन्हा प्रयत्न करा किंवा आमच्याशी संपर्क साधा. |
| ph.err.busy | This child is still being added. Check your children in a moment. | या मुलाची नोंद अजून होत आहे. थोड्या वेळाने तुमच्या मुलांची यादी पाहा. |
| ph.err.badPin | That parent PIN isn't right. | हा पालक पिन बरोबर नाही. |
| ph.err.parentLocked | Your parent PIN is needed again. Opening “Who's practising?”… | तुमचा पालक पिन पुन्हा लागेल. “कोण सराव करत आहे?” उघडत आहे… |
| ph.err.locked1 | Too many wrong PINs, so the parent PIN is locked for {n} minutes. | खूप वेळा चुकीचा पिन टाकला गेला, म्हणून पालक पिन {n} मिनिटासाठी बंद केला आहे. |
| ph.err.locked | Too many wrong PINs, so the parent PIN is locked for {n} minutes. | खूप वेळा चुकीचा पिन टाकला गेला, म्हणून पालक पिन {n} मिनिटांसाठी बंद केला आहे. |
| ph.err.generic | Something went wrong. Please try again. | काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा. |
| ph.v.pin4 | Use 4 digits. | ४ अंकी पिन लिहा. |
| ph.v.pinRepeat | Use a PIN that isn't one digit repeated. | एकच अंक पुन्हा पुन्हा नसलेला पिन वापरा. |
| ph.v.pinRun | Use a PIN that isn't a run of digits like 1234. | १२३४ सारखे सलग अंक नसलेला पिन वापरा. |
| ph.v.pinMatch | The two PINs don't match. | दोन्ही पिन जुळत नाहीत. |
| ph.v.nameEmpty | Enter a name or nickname. | नाव किंवा टोपणनाव लिहा. |
| ph.v.nameLong | Use at most {n} characters. | जास्तीत जास्त {n} अक्षरे वापरा. |
| ph.v.nameEmail | Use a name or nickname, not an email or web address. | ईमेल किंवा वेब पत्ता नको; नाव किंवा टोपणनाव लिहा. |
| ph.v.namePhone | Use a name or nickname, not a phone number. | फोन नंबर नको; नाव किंवा टोपणनाव लिहा. |
| ph.v.nameChars | Use letters, numbers and spaces. | फक्त अक्षरे, अंक आणि मोकळी जागा वापरा. |
| ph.v.tick | Tick the box first. | आधी चौकटीत खूण करा. |
| ph.demo | Demo: these accounts and emails stay in this browser. | डेमो: ही खाती आणि ईमेल या ब्राउझरमध्येच राहतात. |
| ph.inbox | Open mock inbox | नमुना इनबॉक्स उघडा |
| ph.title | Your children | तुमची मुले |
| ph.subKids | Your children practise on a device where you're signed in: they choose their name under “Who's practising?” and enter their PIN. Leaving their practice needs your parent PIN. You see their progress and choose their report emails. | तुमची मुले तुम्ही साइन इन केलेल्या डिव्हाइसवर सराव करतात: “कोण सराव करत आहे?” इथे ती आपले नाव निवडतात आणि आपला पिन टाकतात. सरावातून बाहेर पडण्यासाठी तुमचा पालक पिन लागतो. त्यांची प्रगती तुम्हाला दिसते आणि प्रगतीचे ईमेल केव्हा यावेत ते तुम्ही ठरवता. |
| ph.none | There are no child profiles on this account. | या खात्यावर मुलांची एकही प्रोफाइल नाही. |
| ph.identity | Indian law will ask us to confirm that a child's parent or guardian is an identifiable adult. Before May 2027 we'll ask you to confirm your identity and age (for example with DigiLocker); without it your children's profiles are paused and later deleted. | भारतीय कायद्यानुसार मुलाचे पालक किंवा संरक्षक ही ओळख पटवता येणारी प्रौढ व्यक्ती आहे, याची खात्री आम्हाला करावी लागेल. मे २०२७ पूर्वी आम्ही तुम्हाला तुमची ओळख आणि वय निश्चित करायला सांगू (उदाहरणार्थ डिजिलॉकरद्वारे); ते न केल्यास तुमच्या मुलांच्या प्रोफाइल थांबवल्या जातील आणि नंतर हटवल्या जातील. |
| ph.code | Code | कोड |
| ph.locked | Locked after too many wrong PINs, until {t}. Setting a new PIN unlocks it. | खूप वेळा चुकीचा पिन टाकल्यामुळे {t} पर्यंत बंद आहे. नवा पिन ठेवल्यावर पुन्हा सुरू होईल. |
| ph.streak | day streak | दिवस सलग सराव |
| ph.qWeek | questions, 7 days | प्रश्न, ७ दिवसांत |
| ph.minWeek | minutes, 7 days | मिनिटे, ७ दिवसांत |
| ph.barsLabel | Questions per day, last 7 days | रोजचे प्रश्न, मागील ७ दिवस |
| ph.bar1 | {day}: {q} questions, {m} min | {day}: {q} प्रश्न, {m} मिनिट |
| ph.bar | {day}: {q} questions, {m} min | {day}: {q} प्रश्न, {m} मिनिटे |
| ph.exams | Exams | परीक्षा |
| ph.lastPractised | Last practised {day} | शेवटचा सराव: {day} |
| ph.pdays1 | {n} practice day | {n} दिवस सराव |
| ph.pdays | {n} practice days | {n} दिवस सराव |
| ph.qRight | {n} questions, {pct}% right | {n} प्रश्न, {pct}% बरोबर |
| ph.noPractice | No practice yet | अजून सराव झालेला नाही |
| ph.noExams | No exams chosen yet. | अजून एकही परीक्षा निवडलेली नाही. |
| ph.syncNote | Practice in every exam syncs from {name}'s devices; full mock tests stay on the device they were taken on. Questions, minutes and the streak count every exam. | प्रत्येक परीक्षेचा सराव {name} च्या डिव्हाइसवरून इथे जतन होतो; पूर्ण सराव परीक्षा मात्र ज्या डिव्हाइसवर दिल्या त्यावरच राहतात. प्रश्न, मिनिटे आणि सलग सरावाचे दिवस यांत सर्व परीक्षा मोजल्या जातात. |
| ph.reportLabel | Progress emails to you | तुम्हाला प्रगतीचे ईमेल |
| ph.rep.off | None | नकोत |
| ph.rep.daily | Daily | रोज |
| ph.rep.weekly | Weekly (Mondays) | दर आठवड्याला (सोमवारी) |
| ph.repOff | Progress emails are off. | प्रगतीचे ईमेल बंद केले आहेत. |
| ph.repSaved.daily | Saved: daily progress emails. | जतन झाले: प्रगतीचा ईमेल रोज येईल. |
| ph.repSaved.weekly | Saved: weekly progress emails. | जतन झाले: प्रगतीचा ईमेल दर आठवड्याला (सोमवारी) येईल. |
| ph.viewAs | View as {name} | {name} ची प्रगती पाहा |
| ph.rename | Rename | नाव बदला |
| ph.resetPin | Reset PIN | नवा पिन ठेवा |
| ph.remove | Remove | काढून टाका |
| ph.planLabel | Plan: | प्लॅन: |
| ph.free | Free | मोफत |
| ph.renews | renews {t} | {t} रोजी पुढे सुरू राहील |
| ph.until | until {t} | {t} पर्यंत |
| ph.plans | Plans | प्लॅन |
| ph.choosePlan | Choose a plan | प्लॅन निवडा |
| ph.cancelMonthly | Cancel monthly plan | मासिक प्लॅन रद्द करा |
| ph.cancelled | Cancelled: won't renew | रद्द केला: पुढे सुरू राहणार नाही |
| ph.nameLabel | Name or nickname | नाव किंवा टोपणनाव |
| ph.saveName | Save name | नाव जतन करा |
| ph.pinNote | A new PIN replaces the old one at once and unlocks the profile. | नवा पिन लगेच जुन्या पिनऐवजी लागू होतो आणि प्रोफाइल पुन्हा सुरू होते. |
| ph.newPin | New PIN (4 digits) | नवा पिन (४ अंक) |
| ph.setPin | Set PIN | पिन ठेवा |
| ph.saveExams | Save exams | परीक्षा जतन करा |
| ph.removeQ | Remove {name}? | {name} ला काढून टाकायचे? |
| ph.removeBody | This deletes {name}'s profile and all their practice progress, on our servers and on every device the next time it opens. It withdraws your consent for them. It can't be undone. | यामुळे {name} ची प्रोफाइल आणि सरावाची सर्व प्रगती आमच्या सर्व्हरवरून लगेच, आणि प्रत्येक डिव्हाइसवरून ते पुढच्या वेळी उघडल्यावर हटवली जाईल. त्यांच्यासाठी दिलेली तुमची संमतीही मागे घेतली जाईल. हे परत करता येणार नाही. |
| ph.removePlans | Any monthly plan for {name} is cancelled now, so it won't renew, and a yearly plan ends with {name}'s profile. Time already paid for isn't refunded automatically; contact us about refunds. If we can't cancel a plan, nothing is removed and we tell you. | {name} साठीचा कोणताही मासिक प्लॅन आत्ताच रद्द होईल, त्यामुळे तो पुढे सुरू राहणार नाही, आणि वार्षिक प्लॅन {name} च्या प्रोफाइलसोबत संपेल. आधी भरलेल्या कालावधीचे पैसे आपोआप परत होत नाहीत; परताव्यासाठी आमच्याशी संपर्क साधा. प्लॅन रद्द करता आला नाही तर काहीही काढले जात नाही आणि आम्ही तुम्हाला कळवतो. |
| ph.removeSure | I understand: delete {name} and all their progress. | मला समजले: {name} आणि त्यांची सर्व प्रगती हटवा. |
| ph.removeBtn | Remove {name} | {name} ला काढून टाका |
| ph.removed | {name} was removed, with all their progress. | {name} आणि त्यांची सर्व प्रगती काढून टाकली. |
| ph.removedAnon | The child was removed, with all their progress. | मुलाची प्रोफाइल आणि सर्व प्रगती काढून टाकली. |
| ph.nameSaved | Name saved. | नाव जतन झाले. |
| ph.pinSaved | New PIN set. Tell them the new PIN. | नवा पिन ठेवला. मुलाला नवा पिन सांगा. |
| ph.examsSaved | Exams saved. | परीक्षा जतन झाल्या. |
| ph.account | Your account | तुमचे खाते |
| ph.acctNote | {email}. Children's data is shown to you only; we never use it for marketing. | {email}. मुलांची माहिती फक्त तुम्हालाच दिसते; ती आम्ही कधीही जाहिरातींसाठी वापरत नाही. |
| ph.changePpin | Change parent PIN | पालक पिन बदला |
| ph.export | Download my data | माझी माहिती डाउनलोड करा |
| ph.deleteAcct | Delete my account | माझे खाते हटवा |
| ph.curPpin | Current parent PIN | सध्याचा पालक पिन |
| ph.newPpin | New parent PIN (4 digits) | नवा पालक पिन (४ अंक) |
| ph.setPpin | Set parent PIN | पालक पिन ठेवा |
| ph.forgot | Forgot PIN? | पिन विसरलात? |
| ph.ppinSaved | Your parent PIN is changed. | तुमचा पालक पिन बदलला आहे. |
| ph.delBody | This deletes your account and every child profile on it, with all their progress. It can't be undone. | यामुळे तुमचे खाते आणि त्यावरील मुलांच्या सर्व प्रोफाइल, त्यांच्या सर्व प्रगतीसह, हटवल्या जातील. हे परत करता येणार नाही. |
| ph.delPlans | Any monthly plan you pay for is cancelled now, so it won't renew, and yearly plans end with the account. Time already paid for isn't refunded automatically; contact us about refunds. If we can't cancel a plan, nothing is deleted and we tell you. | तुम्ही पैसे भरत असलेला कोणताही मासिक प्लॅन आत्ताच रद्द होईल, त्यामुळे तो पुढे सुरू राहणार नाही, आणि वार्षिक प्लॅन खात्यासोबत संपतील. आधी भरलेल्या कालावधीचे पैसे आपोआप परत होत नाहीत; परताव्यासाठी आमच्याशी संपर्क साधा. प्लॅन रद्द करता आला नाही तर काहीही हटवले जात नाही आणि आम्ही तुम्हाला कळवतो. |
| ph.delSure | I understand: delete my account and my children's profiles. | मला समजले: माझे खाते आणि माझ्या मुलांच्या प्रोफाइल हटवा. |
| ph.delBtn | Delete everything | सर्व काही हटवा |
| ph.back | ← Back to your children | ← तुमच्या मुलांच्या यादीकडे परत |
| ph.viewTitle | {name}'s progress | {name} ची प्रगती |
| ph.viewSub | Read only: what {name} sees in their own practice, summed up. You can't answer or change anything here. | फक्त पाहण्यासाठी: {name} ला स्वतःच्या सरावात जे दिसते त्याचा सारांश. इथे तुम्ही उत्तरे देऊ शकत नाही किंवा काहीही बदलू शकत नाही. |
| ph.week | The last 7 days, every exam | मागील ७ दिवस, सर्व परीक्षा |
| ph.streakLine1 | Streak: {n} day of meeting the daily goal. | रोजचे ध्येय सलग पूर्ण केलेले दिवस: {n}. |
| ph.streakLine | Streak: {n} days of meeting the daily goal. | रोजचे ध्येय सलग पूर्ण केलेले दिवस: {n}. |
| ph.th.day | Day | दिवस |
| ph.th.q | Questions | प्रश्न |
| ph.th.right | Right | बरोबर |
| ph.th.min | Minutes | मिनिटे |
| ph.th.goal | Goal met | ध्येय पूर्ण |
| ph.vPract1 | Practised on {n} day, most recently {day} | {n} दिवस सराव झाला, शेवटचा {day} रोजी |
| ph.vPract | Practised on {n} days, most recently {day} | {n} दिवस सराव झाला, शेवटचा {day} रोजी |
| ph.vAnswered | : {q} questions answered, {pct}% right | : {q} प्रश्न सोडवले, {pct}% बरोबर |
| ph.vNone | No practice for this exam yet. | या परीक्षेचा अजून सराव झालेला नाही. |
| ph.chCaption | Chapters, weakest first | प्रकरणे, सर्वात कच्चे आधी |
| ph.th.ch | Chapter | प्रकरण |
| ph.th.ans | Answered | सोडवलेले |

**Existing entries reused** (already reviewed): `common.cancel` (रद्द करा), `common.typeAgain` (पुन्हा लिहा), `common.signout` (साइन आउट), `common.privacy` (गोपनीयता सूचना).

**Notes for the reviewer:**
- `ph.err.locked1`'s English keeps "minutes" for 1 on purpose: parent.js always said "minutes", and the English must not change.
- `{name} च्या` / `{name} ची` / `{name} ला` put a space after the name, because names are often in Latin letters ("Asha च्या"). Tell us if you prefer the name joined to the suffix.

## Round 2 (2026-12-09): Marathi proofread, exemption tightening

Inputs: the Marathi proofread (FIX, 16 changes) and the compliance review of 9be9b511 (PASS WITH NOTES). The work is in the same worktree and is not committed. English is untouched, and parent.js is not changed.

### The 16 Marathi changes (core/strings.js, `mr` only)

| Key | Severity | Before | After |
|---|---|---|---|
| ph.removeBody | wrong | …आमच्या सर्व्हरवरून **लगेच**, आणि प्रत्येक डिव्हाइसवरून ते पुढच्या वेळी उघडल्यावर हटवली जाईल. त्यांच्यासाठी दिलेली तुमची संमतीही मागे घेतली जाईल. हे **परत** करता येणार नाही. | …आमच्या सर्व्हरवरून, आणि प्रत्येक डिव्हाइसवरून ते पुढच्या वेळी उघडल्यावर, हटवली जाईल. त्यांच्यासाठी दिलेली तुमची संमतीही मागे घेतली जाईल. हे **पूर्ववत** करता येणार नाही. |
| ph.acctNote | wrong | …ती आम्ही कधीही जाहिरातींसाठी वापरत नाही. | …ती आम्ही कधीही जाहिरात किंवा मार्केटिंगसाठी वापरत नाही. |
| ph.chCaption | wrong | प्रकरणे, सर्वात कच्चे आधी | प्रकरणे, कच्च्यापासून पक्क्याकडे |
| ph.removeQ | unnatural | {name} ला काढून टाकायचे? | {name} ची प्रोफाइल काढून टाकायची? |
| ph.removeBtn | unnatural | {name} ला काढून टाका | {name} ची प्रोफाइल काढून टाका |
| ph.removeSure | unnatural | मला समजले: {name} आणि त्यांची सर्व प्रगती हटवा. | मला समजले: {name} ची प्रोफाइल आणि सर्व प्रगती हटवा. |
| ph.removed | unnatural | {name} आणि त्यांची सर्व प्रगती काढून टाकली. | {name} ची प्रोफाइल आणि सर्व प्रगती काढून टाकली. |
| ph.delBody | unnatural | …हे परत करता येणार नाही. | …हे पूर्ववत करता येणार नाही. |
| ph.removePlans | unnatural | …पैसे आपोआप परत होत नाहीत;… | …पैसे आपोआप परत मिळत नाहीत;… |
| ph.delPlans | unnatural | …पैसे आपोआप परत होत नाहीत;… | …पैसे आपोआप परत मिळत नाहीत;… |
| ph.renews | unnatural | {t} रोजी पुढे सुरू राहील | {t} रोजी नूतनीकरण होईल |
| ph.cancelled | style | रद्द केला: पुढे सुरू राहणार नाही | रद्द केला: नूतनीकरण होणार नाही |
| ph.v.pinRepeat | style | एकच अंक पुन्हा पुन्हा नसलेला पिन वापरा. | सगळे अंक सारखे नसतील असा पिन वापरा. |
| ph.v.pinRun | style | १२३४ सारखे सलग अंक नसलेला पिन वापरा. | १२३४ सारखे सलग अंक नसतील असा पिन वापरा. |
| ph.rep.off | style | नकोत | बंद |
| ph.subKids | style | …प्रगतीचे ईमेल केव्हा यावेत ते तुम्ही ठरवता. | …प्रगतीचे ईमेल यावेत की नाही आणि केव्हा, ते तुम्ही ठरवता. |

Decisions:
- **"लगेच" dropped.** Compliance confirmed that deletion on the server is immediate, so the word was true. The proofreader still asked for it to go, and without it the Marathi says exactly what the English says.
- **`{name}` stays once in ph.removeBody ("त्यांच्यासाठी" kept).** Both placeholder checks (scholar-parent-mr9 and i18n-test) compare a sorted list of `{x}` parts, so they count repeats. A second `{name}` in the Marathi would fail them, so this follows the proofreader's fallback.
- **ph.acctNote** uses the proofreader's "जाहिरात किंवा मार्केटिंग" rather than compliance's "विपणन": the proofreader notes that few parents use "विपणन". Both cover marketing.
- **ph.renews / ph.cancelled:** this is compliance note 3, done. Both lines are hidden while FEATURES.plans is off.

### Tests

- **tests/i18n-test.js, compliance note 2.**
  - The `ph.identity` exemption now removes only the exact phrases "identifiable adult" (en) and "ओळख पटवता येणारी प्रौढ व्यक्ती" (mr). It no longer removes every "adult"/"प्रौढ".
  - New checks: the entry still contains both phrases, so the exemption can't silently stop matching. The note with "फक्त प्रौढांसाठी" (or "Adults only") appended still fails the banned-word check, and the real note passes.
- **tests/i18n-test.js, a round-1 miss.**
  - **What was wrong:** The banned-word check failed on `ph.err.busy`, whose English ("This child is still being added.") is parent.js's released text, and the check flags "being added". I confirmed this on the committed 9be9b511 tree (pmr-comp): 62 passed, 1 failed. Round 1 should have caught it.
  - **The fix:** The same exact-phrase exemption, for that sentence only. Compliance note 4 already ruled that it describes a request in progress, not coverage. A new check shows that "More exams are being added." in that entry would still fail.
  - **Compliance should confirm this second exemption.**
- **tests/scholar-fixes7-test.js, another round-1 miss.**
  - **What was wrong:** The source check pinned the literal `Code <b class="parent-code">`, but parent.js writes `${T("ph.code")}` since round 1. This failed on 9be9b511 too: 52 passed, 1 failed.
  - **The fix:** The regex now accepts either form. The browser step still sees "Code K7M2-P9Q4" on the card.
- **tests/scholar-parent-mr9-test.js.**
  - New check: ph.removeBody has no "लगेच", ph.acctNote says मार्केटिंग, and "can't be undone" is पूर्ववत in ph.removeBody and ph.delBody, not "परत".
  - Version minimums raised to strings v17 and SHELL 141.
- **core/strings.js:** the comment above ph.identity now says that only the exact phrases are exempt.

### Versions
- `core/strings.js?v=17` (was 16) in index.html, the only page that loads it.
- `sw.js` SHELL_VERSION 141 (was 140).
- `parent.js?v=19` and `styles.css?v=81` stay as they are: those files did not change.

### Suites (through `%TEMP%\f3-scratch\wrap.js`, BASE_URL cleared)

| Suite | Result |
|---|---|
| scholar-parent-mr9 (node + browser) | 26 passed, 0 failed |
| i18n | 67 passed, 0 failed (on 9be9b511: 62 passed, 1 failed) |
| p4c-final-parent (chrome, firefox, webkit) | 348 passed, 0 failed |
| scholar-release8 | 42 passed, 0 failed |
| scholar-fixes3 | 102 passed, 0 failed |
| scholar-fixes7 | 53 passed, 0 failed (on 9be9b511: 52 passed, 1 failed) |
| onboarding | 199 passed, 0 failed (`ONBOARD_PORT=6181`) |
| phase4c-unit | 276 passed, 0 failed |

Run notes:
- **p4c-final-parent** failed twice when run alongside five other suites, each time in a different place in a file this round doesn't touch:
  - Firefox at 390: the picker's PIN dialog input was not visible.
  - WebKit: the consent page's `#cfGo` timed out.
  
  Run alone, it passed in all three browsers. These look like timing problems under load, not regressions.
- **onboarding:** the default port 5641, and then 5747/5748, were held by another process (probably the parallel tester), so it ran on 6181/6182.

- **English unchanged:** scholar-parent-mr9's browser part ran its 22 steps against this tree and against `git show e9ccef0a:parent.js`. The `#parentHome` HTML and header labels are byte-identical at every step.
- **Marathi:** the same 22 steps show no Latin letters or digits, apart from the child's name, the email, the brand and the exam names that have no Marathi title.
- No console errors.

### Left

- **Tester findings** on 9be9b511, if any, come in round 3.
- **Optional, from the proofreader:** join the suffix onto all-Devanagari names ("आशाच्या").
- **Out of scope:** the Exams list and the footer. They wait for the next release, as briefed.

## Round 3 (2026-12-09): tester findings F3, F4, F5 on 9be9b511

Input: the tester's report on 9be9b511 (`reports/test/2026-12-09-scholar-parent-mr-9-9be9b511.md` on `scholar-parent-mr-9-test`). F1 and F2 were fixed in round 2 (41cb7b7d). The work is in the same worktree on top of 41cb7b7d, not committed. core/strings.js is unchanged.

### F3: "PM" in the Marathi lock line (fixed)
- **The fix:** parent.js has a new `lockTime()`. In Marathi it uses the 24-hour clock, `toLocaleTimeString("mr-IN", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })`, so 13:27 reads "१३:२७" (it was "०१:२७ PM").
  - I used `hourCycle: "h23"` and not `hour12: false`, because some engines map `hour12: false` to h24 and show "२४:०५" just after midnight. Node gives "००:०५".
  - In English, `lockTime()` uses the released expression character for character (`toLocaleTimeString([], …)`).
- **Every other date or time the parent page formats in Marathi:**
  - The day labels (`fmtDay`, weekday + day + short month), the bar letters (short weekday) and the plan date (day, short month, year).
  - I checked all 12 months and all 7 weekdays in Node's ICU. They are all Devanagari ("बुध, ९ डिसें", "५ ऑग, २०२६"), with no Latin letters or digits. Only the lock time had the problem.
  - The plan line only shows with FEATURES.plans on.

### F5: an error under an open form disappeared on a language switch (fixed; a small change)
- **How errors are stored now:** `formError(form, msg)` accepts a function as well as text, and keeps it on the form. Every error a parent can reach now passes a function:
  - name and PIN validation, through `() => problem(bad)` and `pinsOf`'s errors;
  - "Tick the box first.", through `note("ph.v.tick")`;
  - backend errors, through a new `errNote(err)`.
- **What happens on a switch:** the redraw from the language switch (`render(true)`) saves each open form's visible error with its typed values, then draws the error again in the new language. Other redraws behave as before: opening a form again, or a report-email change, still clears the error.
- **No second hand-off:** `errText(err, again)` skips the parent-locked hand-off (`parentLockedAgain` after 1.5 s) when the error is only being drawn again. So a switch never triggers that hand-off a second time.
- **The report-email error under a card** is also an `errNote` now, so it switches language like the saved notes do.
- **English:** the text is identical. formError writes the same string as before.

### F4: PIN boxes empty after a switch (no change; report corrected)
- The behaviour is unchanged, by design: password boxes aren't refilled after a redraw.
- I corrected the round-1 claim in two places: the "Tester focus" paragraph above, and the parent.js comment over the `onChange` redraw. The `formState` comment now says that PIN boxes are the exception.

### Tests (tests/scholar-parent-mr9-test.js)
- **Node:**
  - The lock time is h23 in Marathi, and the English is the released expression.
  - Marathi dates and times for every month and weekday have no Latin letters or digits.
  - The onChange redraw is `render(true)`.
  - The version minimums are now parent.js v20 and SHELL 142.
- **Browser:**
  - **A new 23rd step, "locked child":** the child is locked until 13:27 today and shown after a redraw. It runs in all three passes.
    - **English:** the HTML is byte-identical to e9ccef0a's parent.js, and the locked line is there with its time.
    - **Marathi:** the card shows "१३:२७ पर्यंत बंद आहे". Its text has no Latin letters or digits apart from the child's name.
  - **The F5 cases:**
    - A wrong current parent PIN shows "हा पालक पिन बरोबर नाही.". After switching to English it reads "That parent PIN isn't right.", and back in Marathi it is the Marathi again.
    - An empty name in Rename gives "नाव किंवा टोपणनाव लिहा.", then "Enter a name or nickname.".

### Versions
- `parent.js?v=20` (was 19) in index.html, the only page that loads it.
- `sw.js` SHELL_VERSION 142 (was 141).
- `core/strings.js?v=17` and `styles.css?v=81` are unchanged: those files did not change.

### Suites (through `%TEMP%\f3-scratch\wrap.js`, BASE_URL cleared)

| Suite | Result |
|---|---|
| scholar-parent-mr9 (node + browser) | 32 passed, 0 failed |
| i18n | 67 passed, 0 failed |
| p4c-final-parent (alone; chrome, firefox, webkit) | 348 passed, 0 failed |
| scholar-release8 | 42 passed, 0 failed |
| scholar-fixes3 | 102 passed, 0 failed |
| scholar-fixes7 | 53 passed, 0 failed |
| onboarding | 199 passed, 0 failed (`--env ONBOARD_PORT=6181`) |
| phase4c-unit | 276 passed, 0 failed |
| family-pin-reset | 48 passed, 0 failed |
| pwa | 38 passed, 0 failed |

- **pwa:** the first run, alongside onboarding and family-pin-reset, crashed once at its own "update" step (`Node is either not clickable`, pwa-test.js:226). Run alone, it passed 38/0. This round touches only sw.js's version number, so I take it as load timing.
- **English unchanged:** scholar-parent-mr9 compares 23 steps against `git show e9ccef0a:parent.js`, now including the locked child. The `#parentHome` HTML and header labels are byte-identical at every step.

### Left
- **F6** (the stacked 7-day table on phones, which was already like this on production) is not in this round's brief and is untouched.
- **The picker screen, the footer and the Exams list** are as in round 2: they wait for the next release.
- **Saved progress:** no change to stored data or keys.
- **Tester focus:**
  - a locked child in Marathi at 360 ("१३:२७" style time);
  - a wrong parent PIN, or an empty name, followed by a language switch both ways;
  - English: the locked line still shows the browser's 12-hour time.
