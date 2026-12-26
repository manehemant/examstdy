# ExamStdy: visual assets brief

Status: DRAFT, revised 2026-11-15 after the compliance re-check `reports/compliance/2026-11-15-examstdy-social-kit-recheck.md` (R1 and R4 fixed). **Pre-launch assets (made first, used now):** profile picture, the coming-soon Facebook cover (2a), the YouTube banner, Telegram and WhatsApp avatars, the "Start here" highlight, and the pre-launch notice card. None of them carries a URL or a "Practice now" claim. The campaign manager writes the brief; a designer (or the owner) makes the files. Palette taken from `styles.css` `:root` (light theme) so social matches the site.

## Brand basics

- **Name:** ExamStdy (capital E, capital S, one word). Never with an exam name in the logo.
- **Mark:** the site uses a rounded-square "brand mark" holding one letter (`.brand-mark`: ink background, white heavy letter, 8 px radius at 30 px, so about a 27% corner radius). For ExamStdy the mark is **"E"** (brand.js `mark` should change from "S" to "E" in the rename).
- **Wordmark:** "ExamStdy" in a heavy weight (800), letter-spacing −0.02em, as in the site's `.auth-pitch`.

## Palette (from styles.css :root)

| Role | Token | Hex | Use |
|---|---|---|---|
| Ink (primary) | `--ink` / `--auth-brand-bg` | **#1e1b3a** | Logo square, headlines, dark backgrounds |
| White | `--card` | #ffffff | Text on ink, cards |
| Page background | `--bg` | #fafafd | Light backgrounds |
| Tint | `--tint` | #f5f3ff | Soft panels, rule cards |
| Accent (text-safe) | `--accent-ink` | **#7c3aed** | Links, accent text on white (AA) |
| Purple | `--purple` | #8b5cf6 | Gradients, large shapes only (not small text on white) |
| Pink | `--pink` | #ec4899 | Gradient end, highlights |
| Pink (text-safe) | `--chart-rw` | #db2777 | Accent text and numbers |
| Green (text-safe) | `--chart-math` / `--ok-text` | #047857 | "Correct" marks, positive numbers |
| Soft lavender | `--auth-brand-soft` | #d9d6ee | Secondary text on ink |
| Muted text | `--ink-muted` | #6e6985 | Captions, footnotes (5.2:1 on white) |

**Signature gradient:** #8b5cf6 → #ec4899 at 135°, echoing the site's page glow (pink and cyan radial washes). Use it as an accent bar, a ring or a corner glow, never behind body text.

**Exam accents** (fills with ink or white text as stated; avoid light accents as text on white):

| Exam | Fill | Text on fill |
|---|---|---|
| JEE Main / Advanced | #6366f1 (indigo) | white |
| NEET-UG | #10b981 (green) | ink |
| UPSC | #f97316 (orange) | ink |
| MPSC | #ec4899 (pink) | white (bold, large text only) |
| GRE® | #06b6d4 (cyan) | ink |
| SAT® | #7c3aed (accent purple) | white |
| Study tips / parents | #f5f3ff (tint) | ink |

## Typography

- **Latin:** Inter (SIL Open Font License), weights 800 for headlines, 600 for subheads, 400 for body. The site's stack is system UI with Inter as a fallback, so Inter is the closest match for graphics.
- **Devanagari (Hindi, Marathi):** Noto Sans Devanagari (OFL), 700 and 400.
- Keep a record of font licences with the design files (compliance item 9: licences for fonts, icons and images).
- Minimum sizes: 40 px for any text on a 1080-wide feed image; 56 px headlines on Reels.

## Assets to produce

### 1. Profile picture (all platforms), master 1080x1080

- **Design:** an ink (#1e1b3a) circle-safe square with a white heavy **"E"**, optically centred. A thin gradient arc (#8b5cf6 → #ec4899) runs along the lower-right quarter, inside the circle. No wordmark (unreadable at small sizes).
- **Circle test:** must read clearly as a **110 px circle** (Instagram profile on mobile) and at 40 px (comments). Keep the "E" within the central 60% (about 650 px of 1080), and nothing important outside the inscribed circle.
- **Exports:** 1080x1080 PNG (master); 400x400 (Facebook; shown at 196 px desktop, about 176 px mobile); 320x320 (Instagram); 800x800 (YouTube; shown as a circle at 98 px); 640x640 (Telegram and WhatsApp, both cropped to a circle). PNG, sRGB, under 1 MB.
- **Variant:** a white background with an ink "E" for places where a dark avatar clashes (not for the main profiles).

### 2. Facebook Page cover

- **Canvas:** 1702x630 px (2× the 851x315 desktop display), PNG or high-quality JPG under 100 KB per Meta's guidance for the sharpest result (or PNG for text).
- **Safe area:** all text and the logo inside the **central 1230x630** (mobile shows a narrower centre crop, about 640x360 at 1× scaled). Keep the **bottom-left 400x250** (2×) clear, where the profile picture and Page name overlap on some layouts.
#### 2a. Coming-soon cover (Pre-launch stage: use now)
- **Content:** ink background with the signature gradient glow in the top-right corner. Centre: the "ExamStdy" wordmark (white, 800), and under it "Daily exam practice. Coming soon." (white, 600). A smaller line beneath in lavender #d9d6ee: "Follow for a daily question."
- **No exam pills, no exam names, no URL, no "Practice now".** No people, no exam-body logos.
- **Alt text:** "ExamStdy cover: Daily exam practice. Coming soon. Follow for a daily question."

#### 2b. Now cover (only after every gate box in `setup-checklist.md` is ticked)
- **Content:** ink background with the signature gradient glow in the top-right corner. Centre: "Daily exam practice, one short set at a time" (white, 800). Under it, two rows of pills:
  - **"Practice now"** in full exam accents: GRE® · SAT® · UPSC & MPSC CSAT;
  - **"Coming soon"** as outline pills (lavender #d9d6ee outline and text) with a small "soon" tag: JEE · NEET · GS.
  Bottom-right inside the safe area: "examstdy.com". No people, no exam-body logos.
- **Variants to keep ready:** (v2) JEE and NEET moved to "Practice now" and only GS "coming soon"; (v3) one row, all exams live. Swap a cover only when the exam is live on the site.
- **Alt text:** "ExamStdy cover: Daily exam practice, one short set at a time. Practice now: GRE, SAT, UPSC and MPSC CSAT. Coming soon: JEE, NEET, GS. examstdy.com."

### 3. YouTube channel banner

- **Canvas:** 2560x1440 px, under 6 MB.
- **Safe area (text and logo):** central **1546x423** px. Everything outside it may be cropped on phones and desktop; on TVs the full canvas shows.
- **Content:** inside the safe area: wordmark "ExamStdy" at the left, the line "One question a day. An explanation every time." at the right. Outside the safe area: the ink background with a soft gradient wash and faint outlines of a progress chart (decorative only).
- **Alt text** (for the channel About): "ExamStdy banner: One question a day. An explanation every time."

### 4. Telegram channel avatar

- 640x640, the profile picture master. Telegram shows it as a circle, down to about 40 px in chat lists, so use the thick "E" version with no thin arc if the arc blurs at that size.

### 5. WhatsApp channel icon

- 640x640, same as Telegram. WhatsApp crops to a circle and shows it small in the Updates tab; check at 48 px.

### 6. Instagram Story highlight covers

- 1080x1920, with the icon inside the central 1080x1080 circle area. Each is a white line icon on its exam accent fill (Tips on tint with an ink icon). No exam-body logos.
- Covers: **Pre-launch:** "Start here" (logo) only. **Now:** add UPSC, MPSC, GRE and Tips. JEE and NEET covers are made but added only when those banks are live.
- **"Start here" highlight content** (Story cards, 1080x1920, plain text at least 40 px, ink on white, no link sticker):
  - **Pre-launch (use now):** (1) "ExamStdy: daily exam practice, coming soon"; (2) "First: GRE®, SAT®, UPSC & MPSC CSAT. Then: JEE, NEET, GS"; (3) how the daily question works ("Follow for a daily question"); (4) **the pre-launch notice** from `setup-checklist.md`.
  - **Now (after the gate):** card 2 becomes "Practice now: GRE®, SAT®, UPSC & MPSC CSAT / Coming soon: JEE, NEET, GS"; card 4 becomes the full notice; a link sticker is allowed.
- **Pinned notice post** (Instagram feed, 1080x1350; also the Facebook pinned post):
  - **Pre-launch:** the logo, "Daily exam practice. Coming soon.", and the pre-launch notice as text. No "Practice now", no URL. Alt text: the same text.
  - **Now:** the full notice plus the "Practice now / Coming soon" lines.

### 7. Post templates (for the designer to build once)

| Template | Size | Safe zone | Notes |
|---|---|---|---|
| Feed card / carousel slide | 1080x1350 | 64 px margins; the grid crops to the centre 1080x1080, so keep the headline inside it | Gradient bar 12 px at the top; the logo mark at 48 px, top left on slide 1; "examstdy.com" bottom strip on the last slide |
| Question card | 1080x1350 | as above | Label pill ("CSAT · Question of the day"), question in ink 44–48 px, options as large pills, "Solution at 9 pm" footer |
| Answer card | 1080x1350 / 1080x1920 | as above | Correct option in green (#047857 text on #ecfdf5), one-line reason, item hint |
| Reel / Story | 1080x1920 | Keep text out of the top 250 px and the bottom 340 px, and out of the right 120 px (buttons) | Burned-in captions; end card with the logo and "Follow for a daily question" |
| YouTube thumbnail | 1280x720 | Keep the bottom-right 200x80 clear (duration badge) | 3 to 5 words max, 120 px or larger; the exam accent stripe at the left |
| Parent post (Facebook) | 1080x1350 | as feed | Tint background, illustration only, never a photo of a real child |

## Do and don't

- **Do** use illustrations, hands-only footage, app screen recordings with sample data and no student names.
- **Don't** use exam-body emblems, logos, buildings or seals (NTA, UPSC, MPSC, IITs, ETS, College Board), the Government of Maharashtra emblem, or photos of real students. Don't use stock photos of "toppers" holding results.
- **Don't** show any number that looks like a real result or rank. Sample charts say "Sample data".
- Check contrast: body text needs at least 4.5:1. White on #7c3aed passes (about 5.7:1); white on #8b5cf6 doesn't for small text; cyan, orange and green fills take ink text.
