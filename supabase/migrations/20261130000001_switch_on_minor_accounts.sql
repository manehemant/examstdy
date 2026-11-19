-- SWITCH-ON: parent accounts (the family picker) for everyone (owner, 2026-11-19).
-- Runs after 20261129000001_consent_record_retention.sql. This file only turns
-- the server's switch on; hold it back (don't push it) to ship the rest of the
-- release with parent accounts still off. config.js FEATURES.minorAccounts
-- (production) is turned on in the same commit; the page and the server must
-- agree.
--
-- Turning it off again (no data is lost; parent and child profiles are held):
--   update public.app_settings set minor_accounts = false, updated_at = now();

update public.app_settings set minor_accounts = true, updated_at = now();
