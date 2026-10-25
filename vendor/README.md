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
