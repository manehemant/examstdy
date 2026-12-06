# Traffic archive: civil-services era (17 Nov – 6 Dec 2026)

Snapshot taken 2026-12-06 when the owner paused UPSC and MPSC and moved ExamStdy to the Maharashtra scholarship exam (Class 4 and Class 7). From here on the dashboard should count only scholarship-exam traffic; this folder keeps the earlier numbers for comparison.

- `site-events-aggregate.csv`: every row of `public.site_events` grouped by day, type, path, exam, device, UTM fields, country, own-traffic flag and value, with a count `n`. No session ids or other per-visitor data.
- `accounts-per-day.csv`: new accounts per day (India time), counts only.

The raw rows stay in the production database; nothing was deleted. Read with a read-only connection.
