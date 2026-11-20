# Compliance review: insights-title (2026-11-20)

**Verdict:** CLEAR WITH NOTES. **GO** for exact commit dfd564f.

**Scope:** `git diff 7ee4d00..dfd564f` on branch `insights-title`: `admin.html` (the `<title>` is now "Insights" and the `<h1>` is now "ExamStdy Insights") and the new `redirects/insights/index.html` (a meta refresh to `/admin.html`, with `noindex`). I also checked `render.yaml` (it copies `redirects/` into `public/`, and sets the headers for admin.html) and `privacy.html` for anything that relies on the word "admin" or "Insights".

## Findings

1. **A guessable address. Severity: note.** `/insights/` only redirects. It serves no data, makes no request and runs no script. Access control is still the admin-role check on the server (the RPC behind admin.js), which hasn't changed. `/admin.html` was already public and easy to guess, so this adds no meaningful exposure. The page has `noindex`, there's no sitemap or robots.txt listing, and nothing in the app links to it. No change needed.

2. **No privacy.html commitment affected. Severity: note.** The notice says data is visible to "our admin account" or "our content admin". Those phrases describe a role, not a page title, so they stay accurate. The notice's "Page Insights" (Meta's Facebook statistics, lines 143 to 145) is a different thing. The two names never appear side by side to users, because only the owner sees the Insights page. No change needed.

3. **Headers on the alias page. Severity: note, optional.** `render.yaml` sets `X-Robots-Tag: noindex, nofollow` and a CSP only for `/admin.html`. `/insights/` gets the default headers, as the existing `/jee`, `/upsc` and `/mpsc` alias pages do. The page has no script and makes no external request, so the risk is negligible. Optional: add `X-Robots-Tag: noindex` for `/insights/*` to match admin.html, and use `noindex, nofollow` in its meta tag.

4. **Trademarks, children's privacy, claims, payments: not touched.** There's no exam mark, no user-facing copy, no data collection and no new third party.

## External requests found

None added. The alias page loads only same-origin `/icons/icon-192.png`.

## Open questions

None needing a lawyer. For the owner: should `/insights/` also get the `X-Robots-Tag` header (finding 3)? It's optional.
