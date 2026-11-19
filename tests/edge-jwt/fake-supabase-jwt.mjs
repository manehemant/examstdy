// Tester stand-in (2026-11-19, minors-launch): tests/edge/fake-supabase-js.mjs,
// except that auth.getUser accepts a JWT-shaped token (header.payload.sig) and
// resolves its payload's sub, so a function can read real-looking claims (amr).
// The signature isn't checked: the hosted Auth server does that.
import { createClient as base } from "../edge/fake-supabase-js.mjs";
export function createClient(...a) {
  const c = base(...a);
  const g = c.auth.getUser;
  c.auth.getUser = (jwt) => {
    const s = String(jwt || "");
    const parts = s.split(".");
    if (parts.length === 3) { try { return g(JSON.parse(Buffer.from(parts[1], "base64url").toString()).sub); } catch (_) { /* fall through */ } }
    return g(jwt);
  };
  return c;
}
