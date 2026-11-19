// Module hooks for the tester's minors-launch edge probe: "npm:@supabase/supabase-js@…" -> the JWT-aware stand-in.
const FAKE = new URL("./fake-supabase-jwt.mjs", import.meta.url).href;
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("npm:@supabase/supabase-js")) return { url: FAKE, shortCircuit: true };
  return next(specifier, context);
}
