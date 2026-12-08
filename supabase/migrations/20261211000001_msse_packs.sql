-- The Maharashtra scholarship exams (owner plan, 2026-12-06): Class 4 (PSE,
-- pack msse-4) and Class 7 (UPS, pack msse-7), and the four banks they share.
-- Seeds public.packs and public.banks as 20261116000003_family_compliance.sql
-- did for the other exams, so progress_key_ok() accepts their xp keys
-- (xp.msse-4.*, xp.msse-7.*, xp.msse-math.* ...) and they sync for students
-- like every other exam's (core/storage-keys.js SCOPES and the mock backend's
-- catalogue have the same lists; tests/phase4c-unit-test.js checks all three).
-- Apply this before the client that lists these packs reaches production: an
-- unknown pack's key is refused by the server.
-- Rollback: delete from public.packs where id in ('msse-4', 'msse-7');
--           delete from public.banks where id in ('msse-math', 'msse-intel', 'msse-mr', 'msse-en');

insert into public.packs (id, status, audience_min_age, languages) values ('msse-4', 'beta', 0, array['mr', 'en']), ('msse-7', 'beta', 0, array['mr', 'en'])
  on conflict (id) do nothing;
insert into public.banks (id, status, languages) values ('msse-math', 'beta', array['mr', 'en']), ('msse-intel', 'beta', array['mr', 'en']),
  ('msse-mr', 'beta', array['mr', 'en']), ('msse-en', 'beta', array['mr', 'en'])
  on conflict (id) do nothing;
