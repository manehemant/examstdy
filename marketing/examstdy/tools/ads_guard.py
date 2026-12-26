"""Spending guards for ExamStdy's Meta ads, as pure functions (no network), so
every rule is tested in marketing/examstdy/tests/test_meta_tools.py.

Used by meta_ads.py before anything that raises spend (activate, a higher
budget, a new draft's budget). Lowering or pausing is always allowed.

Caps (INR): ADS_MAX_DAILY_INR and ADS_MAX_MONTHLY_INR from the environment
or marketing/examstdy/.env. If a variable is absent the starter-test
defaults apply (₹300/day, ₹4,200/month: the owner's 2026-11-18 starter test,
ads/2026-11-17-launch-campaign.md section 4.0). If a variable is set but is
not a positive number, that cap counts as missing and nothing that raises
spend is allowed. The monthly cap is checked against month-to-date spend
plus each running budget until its end date (or the month's end).
"""
import datetime as dt
import os
from calendar import monthrange
from dataclasses import dataclass, field

IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
# Ad set / campaign states that spend (or will once Meta's review passes)
LIVE = {"ACTIVE", "PENDING_REVIEW", "IN_PROCESS", "PREAPPROVED", "WITH_ISSUES"}
DEFAULT_DAILY_INR = 300
DEFAULT_MONTHLY_INR = 4200


def _pos_int(v) -> int | None:
    try:
        n = int(float(v))
    except (TypeError, ValueError):
        return None
    return n if n > 0 else None


@dataclass
class Caps:
    daily: int | None
    monthly: int | None
    notes: list = field(default_factory=list)

    @property
    def complete(self) -> bool:
        return self.daily is not None and self.monthly is not None


def effective_caps(env=None) -> Caps:
    env = os.environ if env is None else env
    out, notes = {}, []
    for kind, name, default in [("daily", "ADS_MAX_DAILY_INR", DEFAULT_DAILY_INR),
                                ("monthly", "ADS_MAX_MONTHLY_INR", DEFAULT_MONTHLY_INR)]:
        raw = env.get(name)
        if raw is None or str(raw).strip() == "":
            out[kind] = default
            notes.append(f"{name} not set: starter-test default ₹{default}")
        else:
            out[kind] = _pos_int(raw)
            if out[kind] is None:
                notes.append(f"{name}={raw!r} is not a positive number: treated as no cap (nothing may spend)")
    return Caps(out["daily"], out["monthly"], notes)


def days_left_in_month(today: dt.date) -> int:
    """Days from today to the end of the month, today included."""
    return monthrange(today.year, today.month)[1] - today.day + 1


@dataclass
class Budget:
    """One daily budget that spends (an ad set, or a campaign-level budget).
    start/end are the first and last dates it can deliver (None: open)."""
    daily_inr: float
    start: dt.date | None = None
    end: dt.date | None = None


def days_this_month(b: Budget, today: dt.date) -> int:
    """Days from today (or b.start if later) to the month's end (or b.end if
    earlier), both included. Today counts in full: on the safe side."""
    first = max(today, b.start) if b.start else today
    last = today.replace(day=monthrange(today.year, today.month)[1])
    if b.end:
        last = min(last, b.end)
    return max(0, (last - first).days + 1)


def projected_month_spend(mtd: float, budgets: list, today: dt.date) -> float:
    """Month-to-date spend plus every budget's remaining days this month."""
    return mtd + sum(b.daily_inr * days_this_month(b, today) for b in budgets)


def check_spend(budgets_after: list, mtd: float | None, today: dt.date, caps: Caps) -> tuple:
    """(ok, reason) for a state where `budgets_after` (list of Budget) spend.
    Used before every activation or budget raise."""
    daily = sum(b.daily_inr for b in budgets_after)
    if caps.daily is None:
        return False, "no valid daily cap (ADS_MAX_DAILY_INR)"
    if daily > caps.daily:
        return False, f"₹{daily:.0f}/day would exceed the daily cap ₹{caps.daily}"
    if caps.monthly is None:
        return False, "no valid monthly cap (ADS_MAX_MONTHLY_INR)"
    if mtd is None:
        return False, "month-to-date spend could not be read"
    proj = projected_month_spend(mtd, budgets_after, today)
    if proj > caps.monthly:
        open_ended = any(b.end is None for b in budgets_after)
        return False, (f"month-to-date ₹{mtd:.0f} + the running budgets to their end dates = ₹{proj:.0f} "
                       f"would exceed the monthly cap ₹{caps.monthly}"
                       + (" (an ad set without an end date counts to the month's end; set end_time)"
                          if open_ended else ""))
    return True, ""
