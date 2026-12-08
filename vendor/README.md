# Third-party files served with the site

Served from our own host, so visitors' browsers make no request to a CDN
(compliance F7: no jsDelivr in the privacy notice's list of recipients).

| File | What | Source | License |
| --- | --- | --- | --- |
| `supabase-js-2.117.2.js` | `@supabase/supabase-js` 2.117.2, UMD build, unchanged | `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.2/dist/umd/supabase.js` (the npm package's `dist/umd/supabase.js`) | MIT, `supabase-js-2.117.2.LICENSE` |

`backend.js` (`SUPABASE_JS`) loads it only when the real Supabase backend is
configured, with its Subresource Integrity hash, so a changed file is refused:

    sha384-Rj26LVGvoeRVR6+mwQmFfcR3QOBEwT+ZmuCWpuiqeTzJpCs0ER4ITAWGb4Hiy3Ok

To update: download the new version's `dist/umd/supabase.js` and `LICENSE`,
save them here under the new version number, compute the hash
(`openssl dgst -sha384 -binary FILE | openssl base64 -A`), and change the
version, file name and hash in `backend.js` (`SUPABASE_JS`), the file name in
`sw.js` (`SUPABASE_JS_URL`), and the version of `npm:@supabase/supabase-js`
in `supabase/functions` if it should match. Then bump the versions in
`index.html` / `confirm.html` and `SHELL_VERSION` in `sw.js`.

## KaTeX 0.19.1 with mhchem (`katex-0.19.1/`)

Maths and chemistry notation for the platform's item banks (platform plan
E2.1). Version 0.19.1 was published to npm on 2026-10-23, three weeks before
it was vendored (2026-11-13). Files are copied unchanged from the npm tarball
`katex-0.19.1.tgz` (npm integrity
`sha512-jG8uKntjSEcm2EpQOh0XturpPuuC9r3Sq5HLHdsFdWZT27E672SF19QEi+of0/YeOy15lDgRhKvr5614uRrEfA==`):

| File | From the package | License |
| --- | --- | --- |
| `katex-0.19.1/katex.min.js` | `dist/katex.min.js` (UMD) | MIT, `katex-0.19.1/LICENSE` |
| `katex-0.19.1/katex.min.css` | `dist/katex.min.css` | MIT |
| `katex-0.19.1/contrib/mhchem.min.js` | `dist/contrib/mhchem.min.js` (UMD; needs `katex` loaded first) | MIT (KaTeX adaptation) and Apache-2.0 (mhchem / MathJax), `katex-0.19.1/contrib/mhchem.LICENSE` |
| `katex-0.19.1/fonts/*.woff2` | `dist/fonts/*.woff2` (all 20) | shipped in the package under its MIT `LICENSE` |

Only the `.woff2` fonts are vendored: every browser the app supports takes
woff2, which `katex.min.css` lists first in each `@font-face`, so the `.woff`
and `.ttf` fallbacks it also names are never requested (about 260 KB of fonts
instead of 1.1 MB). The whole folder is about 650 KB; nothing loads it until
`core/math-render.js` `MATH_RENDER.load()` is called.

Subresource Integrity hashes (also in `core/math-render.js` `VENDOR`, which
sets them on the elements it adds, so a changed file is refused):

    katex.min.js           sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE
    katex.min.css          sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG
    contrib/mhchem.min.js  sha384-fB8BH//9nBzROkMUsu/Dr35jWHIbnKesUo9rW0hfEgw8mZGnkAyBAjKX9F98OVuo

Node uses the same two scripts (`tools/content-schema.js` runs them in a `vm`
context), so the content validator parses exactly what the page renders.

To update: `npm pack katex@<version>` (pick a release at least two weeks
old), copy the files above into `vendor/katex-<version>/` with `LICENSE`,
recompute the three hashes, change `VENDOR` in `core/math-render.js`, update
this section, run `node tests/content-toolchain-test.js`, and delete the old
folder. Once the page loads KaTeX, also add the files to `sw.js` and bump
`SHELL_VERSION`.

## Noto Sans Devanagari (`noto-sans-devanagari/`)

The Marathi screens' font (core/i18n.js, styles.css `:root[lang="mr"]`; 2026-12-06). Served
from our own host (CSP `font-src 'self'`), with a `unicode-range` of the Devanagari blocks, so
only a Marathi page downloads it and Latin text keeps the system font.

- Source: `NotoSansDevanagari[wdth,wght].ttf` from `github.com/google/fonts`
  (`ofl/notosansdevanagari/`, main branch, read 2026-12-06; sha256 starts `14ec4af41f274822`).
- Made with fontTools 4.69.1: `fonttools varLib.instancer … wght=400 wdth=100` (and 700),
  then `pyftsubset --unicodes="U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+25CC,U+A830-A839,U+A8E0-A8FF,U+0020,U+00A0" --layout-features='*' --flavor=woff2`.
  All OpenType layout features are kept, so conjuncts, half forms and the reph shape as in the full font.
- `noto-sans-devanagari-400.woff2` (46 KB), `noto-sans-devanagari-700.woff2` (50 KB).
- License: SIL Open Font License 1.1, `noto-sans-devanagari/OFL.txt`.

`sw.js` caches each file the first time a Marathi page needs it (like KaTeX's fonts).
