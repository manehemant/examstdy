# Compliance review: msse-platform ffbb8eb7..28007c9f

**Date:** 2026-12-08
**Verdict:** PASS (CLEAR)
**Migration or function deploy needed:** No. Nothing under `supabase/` changed, and no schema or function change was made.

## Scope
One commit, 28007c9f ("whole 'ExamStdy' in the practice bar at Large text and a 20px browser font; Marathi results line and daily-task title"). Reviewed with `git diff ffbb8eb7 28007c9f`.
- `styles.css`: on phones up to 480px the `.pbar-brand` keeps fixed px sizes, is no longer clipped, and `.pbar` may wrap. The old rule that let the brand shrink was removed.
- `core/strings.js`: added `set.plan` (Plan → नियोजन), `r.about2` and `r.aboutPct2` (the results line covering both papers).
- Cache busters: `styles.css?v=73` in `index.html` and `admin.html`, `core/strings.js?v=6` in `index.html`, and `SHELL_VERSION` "127" in `sw.js`.
- `tests/practice-marathi-test.js`.
- `privacy.html` and `supabase/` were not touched (the diff stat for both paths is empty).

## Checks
| Area | Result |
|---|---|
| Data collected / storage | Nothing new. The only `localStorage` line in the delta is in the test. It seeds the existing `sat-prep-settings` key (theme and font size) in the headless test browser. |
| Network / external requests | None added. The only added `<script>`/`<link>` lines are same-origin cache-buster bumps. No new `fetch`, beacon, pixel, font or CDN request. `sw.js` changes only the version string. |
| Age prompts / consent / sign-up | Unchanged. |
| Claims ("official", guarantees, untrue statements, downplaying wording) | None. See the Marathi check below. |
| Attribution / marks | No SAT/PSAT/College Board marks or footnotes affected. The brand rendering change only stops "ExamStdy" from being clipped. |
| Payments | Unchanged. The `set.plan` comment confirms the subscription "Plan" legend is left alone, because the key matches the whole string. |

## Marathi strings
- `r.about2`: "{label} सुमारे {n} गुण, {name} सुमारे {m} गुण". सुमारे means "about/approximately", so it reads as an approximate figure, the same as the existing `r.about` ("{label} सुमारे {n} गुण"). The line sits under the existing estimate note (प्रगतीच्या तक्त्यात भर … सरावाचा ढोबळ अंदाज … तो कल म्हणून पाहा, अपेक्षित गुण म्हणून नाही: "a rough practice estimate … see it as a trend, not as expected marks"). It promises no marks, rank or selection. That fits the CCPA coaching-ad guideline (no guaranteed score) and FTC estimate labelling.
- `r.aboutPct2`: the same wording without "गुण", likewise approximate.
- `set.plan`: "नियोजन · {label} · {t}" is a neutral translation of "Plan". It makes no claim.

## Findings
None.

## External requests found
None new in this delta. The external-request inventory from the previous review (2026-12-08-msse-platform-delta-ffbb8eb7.md) is unchanged.

## Open questions for the owner or a lawyer
None arising from this delta.
