// A stand-in for npm:@supabase/supabase-js, for tests/p4c-edge-test.js: the
// Edge Functions' service-role client (adminClient() in _shared/util.ts) runs
// its queries against the PGlite database the test puts in globalThis.__EDGE_DB,
// so the real function code is exercised against the real migrations.
// Covers only what the functions use: from().select/insert/update/delete/upsert
// with eq, neq, is, not(is), in, lte, gte, order, range, limit, single,
// maybeSingle; rpc() (a set-returning function answers with its rows); auth.getUser(jwt) (the jwt is the user id here) and
// auth.admin.getUserById / createUser / deleteUser / updateUserById; auth.signInWithPassword / signOut (globalThis.__EDGE_PASSWORDS).
const db = () => globalThis.__EDGE_DB;
const ident = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error("bad identifier " + s); return '"' + s + '"'; };
const cols = (c) => (!c || c === "*" ? "*" : c.split(",").map(x => ident(x.trim())).join(", "));
// Supabase returns timestamps as ISO strings, not Date objects.
const plain = (row) => { const o = {}; for (const [k, v] of Object.entries(row)) o[k] = v instanceof Date ? v.toISOString() : v; return o; };

class Query {
  constructor(table) { this.table = table; this.op = "select"; this.where = []; this.params = []; this.ret = null; this.mode = "many"; this.orderBy = []; }
  p(v) { this.params.push(v); return "$" + this.params.length; }
  select(c = "*", opts = {}) {
    if (this.op === "select") { this.cols = c; this.countMode = opts.count; this.head = opts.head; } else this.ret = c;
    return this;
  }
  insert(v) { this.op = "insert"; this.values = Array.isArray(v) ? v : [v]; return this; }
  upsert(v, opts = {}) { this.op = "insert"; this.values = Array.isArray(v) ? v : [v]; this.conflict = opts; return this; }
  update(v) { this.op = "update"; this.set = v; return this; }
  delete() { this.op = "delete"; return this; }
  eq(c, v) { this.where.push(ident(c) + " = " + this.p(v)); return this; }
  neq(c, v) { this.where.push(ident(c) + " <> " + this.p(v)); return this; }
  lte(c, v) { this.where.push(ident(c) + " <= " + this.p(v)); return this; }
  gte(c, v) { this.where.push(ident(c) + " >= " + this.p(v)); return this; }
  in(c, arr) { this.where.push(ident(c) + " = any(" + this.p(arr) + ")"); return this; }
  is(c, v) { if (v !== null) throw new Error("is() only with null here"); this.where.push(ident(c) + " is null"); return this; }
  not(c, op, v) { if (op !== "is" || v !== null) throw new Error("not() only as not(col, 'is', null) here"); this.where.push(ident(c) + " is not null"); return this; }
  order(c, o = {}) { this.orderBy.push(ident(c) + (o.ascending === false ? " desc" : "")); return this; }
  range(a, b) { this.lim = b - a + 1; this.off = a; return this; }
  limit(n) { this.lim = n; return this; }
  single() { this.mode = "single"; return this; }
  maybeSingle() { this.mode = "maybe"; return this; }
  sql() {
    const t = "public." + ident(this.table);
    const w = this.where.length ? " where " + this.where.join(" and ") : "";
    if (this.op === "select") {
      if (this.head) return `select count(*)::int as n from ${t}${w}`;
      return `select ${cols(this.cols)} from ${t}${w}${this.orderBy.length ? " order by " + this.orderBy.join(", ") : ""}${this.lim ? " limit " + Number(this.lim) : ""}${this.off ? " offset " + Number(this.off) : ""}`;
    }
    const ret = this.ret ? " returning " + cols(this.ret) : "";
    if (this.op === "insert") {
      const keys = Object.keys(this.values[0]);
      const rows = this.values.map(v => "(" + keys.map(k => this.p(v[k])).join(", ") + ")").join(", ");
      const conflict = this.conflict ? ` on conflict (${String(this.conflict.onConflict).split(",").map(c => ident(c.trim())).join(", ")}) do ${this.conflict.ignoreDuplicates ? "nothing" : "update set " + keys.map(k => ident(k) + " = excluded." + ident(k)).join(", ")}` : "";
      return `insert into ${t} (${keys.map(ident).join(", ")}) values ${rows}${conflict}${ret}`;
    }
    if (this.op === "update") {
      // SET parameters first in the text, but they are numbered as added: build them now.
      const set = Object.entries(this.set).map(([k, v]) => ident(k) + " = " + this.p(v)).join(", ");
      return `update ${t} set ${set}${w}${ret}`;
    }
    return `delete from ${t}${w}${ret}`;
  }
  async run() {
    try {
      const text = this.sql();
      const res = await db().query(text, this.params);
      if (this.head) return { data: null, error: null, count: res.rows[0].n };
      const rows = (res.rows || []).map(plain);
      if (this.mode === "single") return rows.length === 1 ? { data: rows[0], error: null } : { data: null, error: { message: "expected one row, got " + rows.length } };
      if (this.mode === "maybe") return rows.length <= 1 ? { data: rows[0] || null, error: null } : { data: null, error: { message: "more than one row" } };
      return { data: this.ret || this.op === "select" ? rows : null, error: null };
    } catch (e) {
      return { data: null, error: { message: e.message, code: e.code } };
    }
  }
  then(ok, bad) { return this.run().then(ok, bad); }
}

async function rpc(name, args = {}) {
  if (!/^[a-z_]+$/.test(name)) throw new Error("bad function");
  const keys = Object.keys(args);
  try {
    const call = `public.${name}(${keys.map((k, i) => ident(k) + " => $" + (i + 1)).join(", ")})`;
    // A function returning a table answers with its rows, as PostgREST does.
    const set = (await db().query("select bool_or(proretset) s from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [name])).rows[0].s;
    if (set) return { data: (await db().query(`select * from ${call}`, keys.map(k => args[k]))).rows.map(plain), error: null };
    const res = await db().query(`select ${call} as r`, keys.map(k => args[k]));
    const r = res.rows[0].r;
    return { data: r instanceof Date ? r.toISOString() : r, error: null };
  } catch (e) {
    return { data: null, error: { message: e.message, code: e.code } };
  }
}

// A user with an email counts as confirmed (email_confirmed_at), as the hosted project's "Confirm email" makes them before they can sign in.
const iso = (v) => (v instanceof Date ? v.toISOString() : v);
const userOut = (r) => ({ id: r.id, email: r.email, user_metadata: r.raw_user_meta_data || {}, created_at: iso(r.created_at), email_confirmed_at: r.email ? iso(r.created_at) : null });
async function getUser(id) {
  if (!/^[0-9a-f-]{36}$/.test(String(id))) return { data: { user: null }, error: { message: "invalid", status: 401 } };
  const r = (await db().query("select * from auth.users where id = $1", [id])).rows[0];
  return r ? { data: { user: userOut(r) }, error: null } : { data: { user: null }, error: { message: "User not found", status: 404 } };
}

export function createClient() {
  return {
    from: (t) => new Query(t),
    rpc,
    auth: {
      getUser,
      // Passwords live in globalThis.__EDGE_PASSWORDS ({ email: password }), set by the tests.
      async signInWithPassword({ email, password }) {
        const pw = (globalThis.__EDGE_PASSWORDS || {})[String(email || "").toLowerCase()];
        if (!pw || pw !== password) return { data: { user: null, session: null }, error: { message: "Invalid login credentials", status: 400 } };
        const r = (await db().query("select * from auth.users where lower(email) = lower($1)", [email])).rows[0];
        return r ? { data: { user: userOut(r), session: { access_token: r.id } }, error: null } : { data: { user: null }, error: { message: "Invalid login credentials" } };
      },
      async signOut() { return { error: null }; },
      admin: {
        getUserById: getUser,
        async createUser(attrs) {
          try {
            const r = (await db().query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning *", [attrs.email || null, JSON.stringify(attrs.user_metadata || {})])).rows[0];
            return { data: { user: userOut(r) }, error: null };
          } catch (e) { return { data: null, error: { message: e.message } }; }
        },
        async deleteUser(id) { try { await db().query("delete from auth.users where id = $1", [id]); return { data: {}, error: null }; } catch (e) { return { data: null, error: { message: e.message } }; } },
        async updateUserById(id, attrs) {
          if (attrs.user_metadata) await db().query("update auth.users set raw_user_meta_data = $2 where id = $1", [id, JSON.stringify(attrs.user_metadata || {})]);
          if (attrs.password) {
            const r = (await db().query("select email from auth.users where id = $1", [id])).rows[0];
            if (r && r.email) (globalThis.__EDGE_PASSWORDS || (globalThis.__EDGE_PASSWORDS = {}))[r.email.toLowerCase()] = attrs.password;
          }
          return getUser(id);
        },
      },
    },
  };
}
