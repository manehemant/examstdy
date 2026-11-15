#!/usr/bin/env python3
"""Independent key check for the math-in bank (sympy).

    python3 content/math-in/generators/verify.py

Generated items: recomputes each family's answer from the parameters that
run.js --dump reports and checks that exactly the keyed option (or the numeric
answer) is correct. Authored items: one check per item ID below, recomputed
from the mathematics (limits, roots, one-sided derivatives, brute-force counts),
never from the stored key. Exits 1 on any disagreement or unchecked item.
"""
import json, math, pathlib, random, subprocess, sys
import sympy as sp
from sympy import (Rational as R, sqrt, sin, cos, tan, exp, log, floor, Abs, oo, I, pi, E,
                   limit, series, symbols, solve, simplify, nsimplify, Interval, S)

x, k, h, t = symbols("x k h t", real=True)
HERE = pathlib.Path(__file__).resolve().parent
BANK = HERE.parent

def eq(a, b):
    try:
        return simplify(sp.sympify(a) - sp.sympify(b)) == 0
    except Exception:
        return False

def roots2(b, c, a=1):
    X = symbols("X")
    return sp.solve(a * X**2 + b * X + c, X)

def onesided_deriv(f, x0):
    return (limit((f.subs(x, x0 + h) - f.subs(x, x0)) / h, h, 0, "-"),
            limit((f.subs(x, x0 + h) - f.subs(x, x0)) / h, h, 0, "+"))

# ---------------- generated families ----------------
def gen_check(d):
    fam, P = d["family"], d.get("params", {})
    if fam == "quad-sum-squares":
        r = roots2(P["b"], P["c"], P["a"]); truth = sp.expand(r[0]**2 + r[1]**2)
        return ("mcq", truth, [R(v) for v in d["optionValues"]])
    if fam == "quad-cube-sum":
        r = roots2(-P["s"], P["p"]); return ("num", sp.expand(r[0]**3 + r[1]**3))
    if fam == "quad-equal-roots-k":
        ks = solve(sp.discriminant(x**2 - 2 * k * x + (P["A"] * k + P["B"]), x), k)
        return ("num", sum(v**2 for v in ks))
    if fam == "quad-shift-roots":
        r = roots2(P["p"], P["q"]); hh = P["h"]
        ok = [all(eq((ri + hh)**2 + b * (ri + hh) + c, 0) for ri in r) for b, c in d["optionCoeffs"]]
        return ("bools", ok)
    if fam == "lim-factor":
        a, b, c = P["a"], P["b"], P["c"]   # template v2: denominator (x - a)(x + c)
        truth = limit((x**2 - (a + b) * x + a * b) / (x**2 + (c - a) * x - a * c), x, a)
        return ("mcq", truth, [R(v) for v in d["optionValues"]])
    if fam == "lim-trig":
        return ("num", limit((1 - cos(P["p"] * x)) / (x * sin(P["q"] * x)), x, 0))
    if fam == "lim-one-inf":
        a, b, c = P["a"], P["b"], P["c"]
        truth = limit(((x + a) / (x + b))**(c * x), x, oo)   # template v2: base (x + a)/(x + b)
        return ("mcq", truth, [exp(R(v)) for v in d["optionExponents"]])
    if fam == "diff-piecewise-ab":
        r_, m, n = P["r"], P["m"], P["n"]; a, b = symbols("a b")
        sol = solve([r_**2 + a * r_ + b - (m * r_ + n), 2 * r_ + a - m], [a, b])
        return ("num", sol[a] + sol[b])
    if fam == "lim-sqrt-diff":
        p, q, c, dd, m = P["p"], P["q"], P["c"], P["d"], P.get("m", 1)   # template v3: leading m^2
        truth = limit(sqrt(m**2 * x**2 + p * x + c) - sqrt(m**2 * x**2 + q * x + dd), x, oo)
        return ("mcq", truth, [R(v) for v in d["optionValues"]])
    raise KeyError(fam)

# ---------------- authored items ----------------
def iv(a, b, lo=True, ro=True):
    return Interval(a, b, left_open=lo, right_open=ro)

def count_real_solutions(expr, lo=-50, hi=50):
    sols = sp.solveset(expr, x, domain=S.Reals)
    return sols

A = {}
def check(id_):
    def deco(fn):
        A[id_] = fn; return fn
    return deco

# --- quadratic equations, JEE Main ---
@check("math-in:pyrd2eu318")
def _():
    D = 16 - 4 * sqrt(3) * sqrt(3)
    r = roots2(-4, sqrt(3), sqrt(3))
    rational = all(ri.is_rational for ri in r)
    return ("bools", [D > 0 and rational, D > 0 and not rational, D == 0, D < 0])

@check("math-in:cavuxnwdfj")
def _():
    return ("bools", [p * p - 36 < 0 for p in (-8, -6, 5, 7)])

@check("math-in:21tgdwnhfo")
def _():
    s = sp.solveset(x**2 - 3 * Abs(x - 2) - 4, x, S.Reals)
    return ("mcq", sum(s), [-5, -3, -2, 0])

@check("math-in:jnwcxqr655")
def _():
    s = sp.solveset((x**2 - 4 * x)**2 - 8 * (x**2 - 4 * x) - 48, x, S.Reals)
    return ("num", sum(s))

@check("math-in:hc1njxb96f")
def _():
    s = sp.solveset(sqrt(x + 7) + 1 - x, x, S.Reals)
    a, b = (3 + sqrt(33)) / 2, (3 - sqrt(33)) / 2
    opts = [sp.FiniteSet(a), sp.FiniteSet(b), sp.FiniteSet(a, b), S.EmptySet]
    return ("bools", [s == o for o in opts])

@check("math-in:nqeo65qwzz")
def _():
    opts = [(-10, -30), (4, 21), (-4, -12), (4, 12)]
    return ("bools", [all(eq(v**2 - 7 * v + kk, 0) for v in (3, r)) for r, kk in opts])

@check("math-in:h2iru0jfce")
def _():
    a, b = roots2(-6, 3, 2)
    return ("mcq", 1 / a + 1 / b, [-2, R(1, 2), R(3, 2), 2])

@check("math-in:0slbfstag1")
def _():
    a, b = roots2(-6, 4)
    return ("mcq", sqrt(a) + sqrt(b), [sqrt(2), sqrt(6), sqrt(8), sqrt(10)])

@check("math-in:ae9jclcylm")
def _():
    a, b = roots2(-3, 1); want = sp.expand((x - a**2) * (x - b**2))
    opts = [x**2 - 9 * x + 1, x**2 - 7 * x + 1, x**2 + 7 * x + 1, x**2 - 7 * x - 1]
    return ("bools", [eq(o, want) for o in opts])

@check("math-in:3l6ugviatc")
def _():
    # rev 2: both roots of x^2 - 2kx + 3k - 2 real and in (0, 4); sample k on a fine grid
    # (step 1/60, which hits 2/3, 1, 2 and 14/5 exactly) and compare membership with each option
    def ok(kk):
        r = roots2(-2 * kk, 3 * kk - 2)
        return all(ri.is_real and 0 < ri < 4 for ri in r)
    U = lambda *ivs: sp.Union(*ivs)
    opts = [iv(R(2, 3), R(14, 5)), U(Interval.Lopen(0, 1), Interval.Ropen(2, 4)),
            U(Interval.Lopen(R(2, 3), 1), Interval.Ropen(2, R(14, 5))),
            U(Interval.open(-oo, R(2, 3)), Interval.open(R(14, 5), oo))]
    grid = [R(i, 60) for i in range(-120, 361)]
    return ("bools", [all(ok(g) == bool(o.contains(g)) for g in grid) for o in opts])

@check("math-in:rj3097ijmh")
def _():
    z = (5 - I * sqrt(11)) / 2
    p, q = symbols("p q", real=True)
    sol = solve([sp.re(sp.expand(z**2 + p * z + q)), sp.im(sp.expand(z**2 + p * z + q))], [p, q])
    return ("mcq", sol[p] + sol[q], [R(-3, 2), 4, R(17, 2), 14])

@check("math-in:tgali01ssa")
def _():
    n = 0
    for a in range(-100, 101):
        r = roots2(-2 * a, a + 6)
        if all(ri.is_real and ri > 1 for ri in r): n += 1
    return ("num", n)

@check("math-in:iwas1n53oh")
def _():
    a, b = roots2(-5, 3); return ("num", sp.expand(a**4 + b**4))

@check("math-in:vwg74e15xo")
def _():
    return ("num", sum(1 for kk in range(-100, 101) if kk * kk - 64 < 0))

@check("math-in:hp5dth8o8z")
def _():
    def common(kk):
        return kk != 0 and sp.resultant(x**2 - 5 * x + kk, x**2 - 7 * x + 2 * kk, x) == 0
    return ("bools", [common(v) for v in (-14, -6, 3, 6)])

@check("math-in:m89k11qcnh")
def _():
    r = set(roots2(-12, 13, 9))
    opts = [{R(2, 3) + I, R(2, 3) - I}, {R(-2, 3) + I, R(-2, 3) - I}, {R(4, 3) + 2 * I, R(4, 3) - 2 * I},
            {(2 + sqrt(17)) / 3, (2 - sqrt(17)) / 3}]
    return ("bools", [r == o for o in opts])

@check("math-in:iz8ywtjbwo")
def _():
    def ok(kk):  # kx^2 + 4x + 1 > 0 for all real x
        if kk == 0: return False
        return kk > 0 and 16 - 4 * kk < 0
    opts = [iv(0, 4), Interval(4, oo), iv(4, oo), iv(-oo, 4)]
    grid = [R(i, 4) for i in range(-40, 41)]
    return ("bools", [all(ok(g) == (g in o) for g in grid) for o in opts])

@check("math-in:akmdxjt0bl")
def _():
    # rev 2: which option c gives real roots alpha > beta of x^2 - 10x + c with alpha^2 - beta^2 = 40
    def ok(cv):
        r = roots2(-10, cv)
        if not all(ri.is_real for ri in r): return False
        hi, lo = max(r, key=float), min(r, key=float)
        return eq(hi**2 - lo**2, 40)
    return ("bools", [ok(cv) for cv in (15, 21, 42, 84)])

@check("math-in:4kp6h2ahnu")
def _():
    a, b = roots2(-4, 2); return ("num", simplify(a / b**2 + b / a**2))

@check("math-in:q6b6ak6gzu")
def _():
    s = sp.solveset(9**x - 4 * 3**x + 3, x, S.Reals)
    return ("mcq", sum(s), [0, 1, 3, 4])

@check("math-in:1sc7jowbrf")
def _():
    def ok(kk):
        r = roots2(kk - 3, kk)
        return all(ri.is_real for ri in r) and min(r) < 1 < max(r)
    opts = [iv(1, 9), sp.Union(Interval(-oo, 1), Interval(9, oo)), iv(9, oo), iv(-oo, 1)]
    grid = [R(i, 2) for i in range(-30, 41)]
    return ("bools", [all(ok(g) == (g in o) for g in grid) for o in opts])

@check("math-in:aphepdwxpl")
def _():
    b = symbols("b", positive=True)
    good = []
    for bv in [R(15, 2), 3 * sqrt(13), 15, 15 * sqrt(2)]:
        r = roots2(bv, 27, 2)
        good.append(all(ri.is_real for ri in r) and (eq(r[0] / r[1], R(2, 3)) or eq(r[1] / r[0], R(2, 3))))
    return ("bools", good)

# --- quadratic equations, JEE Advanced ---
@check("math-in:51o430d2vb")
def _():
    a, b = roots2(-1, -3)
    s2 = sp.expand(a**2 + b**2); s5 = sp.expand(a**5 + b**5)
    eq_sq = sp.expand((x - a**2) * (x - b**2)); eq_sh = sp.expand((x - a - 1) * (x - b - 1))
    return ("bools", [eq(s2, 7), eq(eq_sh, x**2 - 3 * x + 1), eq(eq_sq, x**2 - 7 * x + 9), eq(s5, 61)])

@check("math-in:dty0l54gkm")
def _():
    a, b = roots2(-5, 3); return ("num", simplify(1 / (a**2 + 3) + 1 / (b**2 + 3)))

@check("math-in:8vp55ttomt")
def _():
    S2 = k**2 - 2 * (k**2 - 4)
    dom = sp.solveset(k**2 - 4 * (k**2 - 4) >= 0, k, S.Reals)
    return ("num", sp.minimum(S2, k, dom))

@check("math-in:f3frvxy6wx")
def _():
    sets = [iv(-1, 2), iv(-oo, -2), sp.FiniteSet(-1, 2), Interval(-2, -1, left_open=True), Interval(2, oo)]
    conds = []
    def rr(kk): return roots2(-2 * kk, kk + 2)
    conds.append(lambda kk: (lambda r: all(v.is_real for v in r) and eq(r[0], r[-1]))(rr(kk)))
    conds.append(lambda kk: (lambda r: all(v.is_real and v > 0 for v in r))(rr(kk)))
    conds.append(lambda kk: (lambda r: all(v.is_real for v in r) and len(r) == 2 and r[0] * r[1] < 0)(rr(kk)))
    conds.append(lambda kk: (lambda r: not all(v.is_real for v in r))(rr(kk)))
    grid = [R(i, 4) for i in range(-24, 25)]
    match = []
    for c in conds:
        hit = [j for j, st in enumerate(sets) if all(c(g) == (g in st) for g in grid)]
        match.append(hit[0] if len(hit) == 1 else None)
    return ("match", match)

@check("math-in:su7t3mjkyh")
def _():
    rnd = random.Random(7); st = [True, True, True, True]
    seen = 0
    while seen < 4000:
        a, b, c = (rnd.uniform(-10, 10) for _ in range(3))
        if b * b - 4 * a * c >= 0 or a + c >= 0: continue
        seen += 1
        vals = [a < 0, c > 0, 9 * a + 3 * b + c < 0, b < 0]
        st = [s and v for s, v in zip(st, vals)]
    return ("bools", st)

@check("math-in:g15jmlc645")
def _():
    a, b = roots2(-3, 3); return ("num", simplify(Abs(sp.expand(a**5 - b**5))))

# --- limits and continuity, JEE Main ---
@check("math-in:w2l74ccjkw")
def _(): return ("mcq", limit(tan(6 * x) / sin(3 * x), x, 0), [0, R(1, 2), 1, 2])

@check("math-in:0i3awnjyap")
def _(): return ("mcq", limit((x**3 - 27) / (x**2 - x - 6), x, 3), [0, R(9, 5), R(27, 5), 27])

@check("math-in:030ln8w576")
def _(): return ("mcq", limit(log(1 + 5 * x) / (exp(2 * x) - 1), x, 0), [R(2, 5), R(5, 2), 5, 10])

@check("math-in:sau94ba2sh")
def _(): return ("mcq", limit((sqrt(9 + 2 * x) - 3) / x, x, 0), [R(1, 6), R(1, 3), 2, sp.Symbol("DNE")])   # rev 4 options; the last is "The limit does not exist"

@check("math-in:5h53ngktsg")
def _(): return ("mcq", limit((1 + cos(3 * x)) / (x - pi)**2, x, pi), [R(3, 2), R(9, 4), R(9, 2), 9])

@check("math-in:s03cysy256")
def _(): return ("mcq", limit((sin(2 * x) - 2 * tan(x)) / x**3, x, 0), [R(-10, 3), -2, R(-4, 3), 0])

@check("math-in:ckp3mkd7xs")
def _():
    f = (x + Abs(x)) / x
    L, Rr = limit(f, x, 0, "-"), limit(f, x, 0, "+")
    return ("bools", [L == Rr == 0, L == Rr == 1, L == Rr == 2, L != Rr])

def near(f, x0, side, eps=R(1, 10**6)):
    return f(x0 + (eps if side > 0 else -eps))

@check("math-in:naov0v240x")
def _():
    f = lambda v: floor(v) + floor(-v)
    L = {near(f, 1, -1, R(1, 10**k_)) for k_ in range(3, 9)}
    Rr = {near(f, 1, 1, R(1, 10**k_)) for k_ in range(3, 9)}
    exists = len(L) == 1 and L == Rr
    val = L.pop() if exists else None
    return ("bools", [exists and val == -2, exists and val == -1, exists and val == 0, not exists])

@check("math-in:wi2wrjw664")
def _(): return ("num", limit(sin(6 * x) / (2 * x), x, 0))

@check("math-in:m64758zb0a")
def _(): return ("num", sum(1 for n in range(1, 100) if 0 < math.sqrt(n) < 3))

@check("math-in:wznmbwraf1")
def _():
    f = Abs(x**2 - 4 * x + 3) + Abs(x - 2)
    bad = [p for p in (1, 2, 3) if (lambda d: d[0] != d[1])(onesided_deriv(f, p))]
    return ("mcq", len(bad), [1, 2, 3, 4])

@check("math-in:lfq53zamhi")
def _():
    # rev 2: f = e^(x-1) (x <= 1), x^2 - x + 1 (x > 1), at x = 1
    Lf, Rf = exp(x - 1), x**2 - x + 1
    cont = Lf.subs(x, 1) == Rf.subs(x, 1)
    d1 = sp.diff(Lf, x).subs(x, 1) == sp.diff(Rf, x).subs(x, 1)
    d2 = sp.diff(Lf, x, 2).subs(x, 1) == sp.diff(Rf, x, 2).subs(x, 1)
    return ("bools", [not cont, cont and not d1, cont and d1 and not d2, cont and d1 and d2])

@check("math-in:14hlp6mgjk")
def _():
    # rev 2: f = x^2 sin(ln|x|), f(0) = 0. f'(0) from the difference quotient; f' continuity; f''(0) quotient.
    d = limit(h * sin(log(Abs(h))), h, 0)                       # f'(0)
    fp = 2 * x * sin(log(Abs(x))) + x * cos(log(Abs(x)))       # f'(x), x != 0
    assert simplify(sp.diff(x**2 * sin(log(x)), x) - fp.subs(Abs(x), x)) == 0
    lfp = limit(fp, x, 0)                                      # 0: f' continuous at 0
    q = (fp - d) / x                                           # difference quotient of f' at 0
    samples = [float(q.subs(x, sp.exp(-t))) for t in (10, 10 + float(pi) / 2, 10 + float(pi), 10 + 3 * float(pi) / 2)]
    f2_exists = max(samples) - min(samples) < 1e-6
    diff, fp_cont = d == 0, lfp == d
    return ("bools", [not diff, diff and not fp_cont, fp_cont and not f2_exists, f2_exists])

@check("math-in:r4hle1mcwv")
def _(): return ("num", limit(((1 + x)**12 - 1 - 12 * x) / x**2, x, 0))

@check("math-in:75tywkj5wx")
def _(): return ("num", limit((exp(2 * x**2) - cos(2 * x)) / x**2, x, 0))

@check("math-in:4lbnwo4h0c")
def _(): return ("mcq", limit(log(1 + 3 * x) / (sqrt(4 + x) - 2), x, 0), [3, 6, 12, 24])

@check("math-in:posxe359oh")
def _(): return ("mcq", limit(((1 - x)**(-1 / x) - (1 + x)**(1 / x)) / x, x, 0), [0, E / 2, E, 2 * E])

@check("math-in:pdcird82tk")
def _():
    a = symbols("a", real=True)
    L = limit((tan(a * x) - sin(a * x)) / x**3, x, 0, "-"); Rr = limit((16**x - 1) / (2**x - 1), x, 0, "+")
    av = [v for v in solve(L - Rr, a) if v.is_real]
    assert len(av) == 1
    return ("num", av[0] + Rr)

@check("math-in:kwvd11almu")
def _():
    # rev 2: lim (sqrt([x^2 + 6x]) - x) as x -> oo; sample large x (exact floor) and the two squeeze bounds
    vals = [float(sqrt(floor(v**2 + 6 * v)) - v) for v in [R(10**n) + R(k, 7) for n in range(3, 9) for k in range(7)]]
    lo = limit(sqrt(x**2 + 6 * x - 1) - x, x, oo); hi = limit(sqrt(x**2 + 6 * x) - x, x, oo)
    exists = lo == hi and all(abs(v - float(lo)) < 1e-2 for v in vals)
    truth = lo if exists else None
    return ("bools", [exists and truth == 0, exists and truth == 3, exists and truth == 6, not exists])

# --- limits and continuity, JEE Advanced ---
@check("math-in:rfbuo8ipi5")
def _():
    # rev 2: f = |x| sin x + |x - pi|(1 + cos x). On each side of a corner f is one analytic
    # piece; f is n times differentiable at the corner iff the pieces agree in derivatives 0..n.
    L0, R0 = -x * sin(x) + (pi - x) * (1 + cos(x)), x * sin(x) + (pi - x) * (1 + cos(x))     # x < 0, 0 < x < pi
    Lp, Rp = x * sin(x) + (pi - x) * (1 + cos(x)), x * sin(x) + (x - pi) * (1 + cos(x))      # 0 < x < pi, x > pi
    def order(Lf, Rf, p):
        n = 0
        while n < 6 and simplify(sp.diff(Lf, x, n).subs(x, p) - sp.diff(Rf, x, n).subs(x, p)) == 0: n += 1
        return n - 1    # highest order that matches
    o0, op = order(L0, R0, 0), order(Lp, Rp, pi)
    # cross-check the corner at 0 with a limit of the difference quotient of f' (sympy, Abs form)
    f = Abs(x) * sin(x) + Abs(x - pi) * (1 + cos(x))
    d1 = onesided_deriv(f, 0)
    assert d1[0] == d1[1]
    return ("bools", [o0 >= 1 and op >= 1, o0 >= 2, op >= 2, op >= 3])

@check("math-in:419oduo1hd")
def _():
    # true statements: IVT (g(0) >= 0 >= g(1)); verified on random continuous self-maps of [0,1];
    # false statements: the constant map f = 0 is a counterexample.
    rnd = random.Random(3)
    def has_root(g, n=4000):
        vals = [g(i / n) for i in range(n + 1)]
        return any(v == 0 or vals[i] * vals[i + 1] <= 0 for i, v in enumerate(vals[:-1]))
    okA = okC = True
    for _ in range(300):
        cs = [rnd.uniform(-1, 1) for _ in range(5)]
        f = lambda v, cs=cs: min(1.0, max(0.0, 0.5 + sum(c * v**i for i, c in enumerate(cs))))
        okA &= has_root(lambda v: f(v) - v); okC &= has_root(lambda v: f(v) - v * v)
    zero = lambda v: 0.0
    B = has_root(lambda v: zero(v) - v - 0.5); D = has_root(lambda v: zero(v) - 0.5)
    return ("bools", [okA, B, okC, D])

@check("math-in:aw8wy98fy3")
def _(): return ("num", limit((log(1 / cos(x)**2) - x * sin(x)) / x**4, x, 0))

@check("math-in:c26h0tn1be")
def _():
    vals = [limit((1 + sin(x))**sp.cot(x), x, 0), limit((2**x + 3**x - 2) / x, x, 0),
            limit(x * (exp(1 / x) - 1), x, oo), limit(cos(x)**(1 / x**2), x, 0)]
    II = [exp(R(-1, 2)), 1, exp(R(1, 2)), log(6), E, log(5)]   # rev 2 adds ln 5
    match = []
    for v in vals:
        hit = [j for j, w in enumerate(II) if eq(v, w)]
        match.append(hit[0] if len(hit) == 1 else None)
    return ("match", match)

@check("math-in:sb9afe5yo7")
def _():
    a, b = symbols("a b")
    g = (exp(3 * x) - 1) / x
    r0 = limit(g, x, 0, "+")
    rd = limit((g.subs(x, h) - r0) / h, h, 0, "+")
    sol = solve([a + b - r0, 2 * a - rd], [a, b])
    return ("num", sol[a] * exp(-2) + sol[b])

def set_ab():
    a, b = symbols("a b")
    num = sp.series(a * log(1 + x) - x + b * x**2, x, 0, 6).removeO()
    sol = solve([num.coeff(x, 1), num.coeff(x, 2)], [a, b])
    f = sp.series((num.subs(sol)) / x**3, x, 0, 3).removeO()
    return sol[a], sol[b], f

@check("math-in:wiwn2fc87m")
def _():
    a, b, _f = set_ab(); return ("num", a + b)

@check("math-in:86fgn791la")
def _():
    a, b, f = set_ab()
    return ("num", f.subs(x, 0) - sp.diff(f, x).subs(x, 0))

# ---------------- comparison ----------------
def two_dp_forms(v):
    v = float(v)
    tr = math.floor(v * 100 + 1e-9) / 100 if v >= 0 else -math.floor(-v * 100 + 1e-9) / 100
    return {round(tr, 2), round(v, 2)}

def judge(item, res):
    kind = res[0]; key = item["key"]
    if kind == "mcq":
        truth, vals = res[1], res[2]
        hits = [i for i, v in enumerate(vals) if eq(v, truth)]
        return hits == key["correct"], f"truth {truth}; matching options {hits}"
    if kind == "bools":
        hits = [i for i, b in enumerate(res[1]) if b]
        return hits == key["correct"], f"true options {hits}"
    if kind == "match":
        return res[1] == key.get("match"), f"computed match {res[1]}"
    if kind == "num":
        truth = sp.nsimplify(res[1]) if not isinstance(res[1], int) else res[1]
        ans = [float(sp.Rational(a)) for a in key["answers"]]
        if key.get("integer"):
            ok = sp.sympify(truth).is_integer and ans == [float(truth)]
            return ok, f"truth {truth}"
        forms = two_dp_forms(sp.N(truth, 30))
        return set(round(a, 2) for a in ans) == forms, f"truth {sp.N(truth, 10)}; accepted forms {sorted(forms)}"
    return False, "unknown check"

def main():
    bad = 0
    dump = json.loads(subprocess.run(["node", str(HERE / "run.js"), "--dump"], capture_output=True, text=True, check=True).stdout)
    gen = {d["id"]: d for d in dump}
    seen = set()
    for f in sorted(BANK.glob("*.jsonl")):
        for line in f.read_text().splitlines():
            if not line.strip(): continue
            it = json.loads(line)
            if it["qtype"] == "set": continue
            if it["review"]["status"] == "retired": print(f"skip {it['id']}  retired"); continue
            if it["origin"] == "generated":
                res = gen_check(gen[it["id"]])
            elif it["id"] in A:
                res = A[it["id"]]()
            else:
                print(f"UNCHECKED {it['id']}"); bad += 1; continue
            seen.add(it["id"])
            ok, msg = judge(it, res)
            print(("ok   " if ok else "FAIL ") + it["id"] + f"  {f.stem}  {it['qtype']}  {msg}")
            bad += 0 if ok else 1
    extra = set(A) - seen
    for e in extra: print(f"STALE CHECK {e}"); bad += 1
    print(f"\n{len(seen)} item(s) checked, {bad} problem(s)")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
