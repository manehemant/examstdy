# ExamStdy social assets (generated 2026-11-15)

Made from visual-assets-brief.md (palette from styles.css). Re-render: `INTER_CSS=<embedded Inter @font-face css> node render.js`.

| File | Use |
|---|---|
| profile-1080.png (+ -400, -320, -640, -800) | Profile picture: FB 400, IG 320, Telegram/WhatsApp 640, YouTube 800 |
| profile-white-1080.png | Light variant (not for main profiles) |
| fb-cover-1702x630.png | Facebook Page cover (text inside the central 1230 px safe area) |
| pinned-post-1080x1350.png | First pinned "coming soon" post, IG + FB (no site link until the rename ships) |
| ig-highlight-*.png | Instagram highlight covers: start, jee, neet, upsc, mpsc, gre, tips |
| fb-cover-coming-soon-1702x630.png | **Use this** Facebook cover (compliance M3: no exam names, no URL). Replaces fb-cover-1702x630.png |
| pinned-post-prelaunch-1080x1350.png | **Use this** pinned image (compliance M4: no GRE/SAT pills, pre-launch notice on the card). Replaces pinned-post-1080x1350.png |

render-prelaunch.js renders the two pre-launch images.

| File | Use |
|---|---|
| fb-cover-now-1702x630.png | **Now stage** Facebook cover (UPSC/MPSC Prelims, JEE Main, NEET-UG; no marks). Use only after the Now switch in ../now-stage.md |
| pinned-post-now-1080x1350.png | **Now stage** pinned post (IG + FB), coverage per exam, notice at 26 px. Never boost |

render-now.js renders the two Now-stage images (same method as render-prelaunch.js; guards for the cover safe area and the notice overlap).
