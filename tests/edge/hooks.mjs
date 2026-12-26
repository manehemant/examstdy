// Module hooks for tests/p4c-edge-test.js: the Edge Functions import
// "npm:@supabase/supabase-js@…" (Deno); here that is the PGlite stand-in.
const FAKE = new URL("./fake-supabase-js.mjs", import.meta.url).href;
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("npm:@supabase/supabase-js")) return { url: FAKE, shortCircuit: true };
  return next(specifier, context);
}
