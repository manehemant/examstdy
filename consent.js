/*
 * Parental consent ages: the one table to edit when the law or legal advice
 * changes. Shared by the page (account.js), the mock backend (backend.js), the
 * tests and the database: `node supabase/build-consent-sql.js` writes
 * supabase/migrations/20261012000002_consent_ages.sql from this table, and
 * tests/phase4c-unit-test.js fails if the two disagree.
 *
 * A student whose country's age isn't listed uses DEFAULT_AGE. Every number
 * here is a DRAFT for legal review (see privacy.html).
 *
 * Only the birth year is collected, so a student is treated as under the age
 * when they could be: in the year they turn the consent age they may not have
 * had their birthday yet (currentYear - birthYear <= age means "needs consent").
 */
(function (root) {
  "use strict";

  const DEFAULT_AGE = 16;

  // The version of the consent notice (the parent's email and confirm page,
  // supabase/functions/_shared/templates.js consentNotice()). Saved with every
  // consent (consent_records.notice_version). Change it whenever the notice's
  // wording changes; templates.js has the same constant and the unit test
  // checks they agree. 2026-11-d: the adults-first launch (the privacy notice
  // is for adults' accounts; the parental notices are parked, unchanged,
  // behind FEATURES.minorAccounts).
  const CONSENT_NOTICE_VERSION = "2026-11-d";

  // Adults first (ops/launch-adults-first.md): with FEATURES.minorAccounts off
  // (config.js), accounts are for students aged 18 and over, in every country.
  // The same birth-year rule as needsConsent(): someone born in the year that
  // makes them 18 may not have had their birthday yet, so counts as under 18.
  // The database's is_minor_year() is the same rule.
  const ADULT_AGE = 18;

  // COPPA covers the United States and its territories (16 CFR 312.2,
  // "operator"), so these count as the US everywhere: the consent age, the
  // card check, the consent page. Same list in consent_method_for() (schema).
  const US_TERRITORIES = ["PR", "GU", "VI", "AS", "MP", "UM"];
  const US_LIKE = new Set(["US"].concat(US_TERRITORIES));

  // How a parent confirms (the database's consent_method_for() is the same rule):
  //   card        US students, territories included (COPPA, under 13): a USD
  //               0.50 card payment through Stripe Checkout, refunded at once
  //               (16 CFR 312.5(b)(2)(ii)); a confirmation email with the
  //               withdraw link follows straight away.
  //   email_plus  everyone else: the parent confirms from the emailed link, and
  //               a second, confirmatory email follows EMAIL_PLUS_DELAY_HOURS
  //               later with how to withdraw (312.5(b)(2)(viii) style).
  // Sharing progress with tutors or teachers is a disclosure, which email plus
  // can't cover (312.5(b)(2)(viii)): it is only possible after a card check
  // (sharingAllowedFor). The server enforces this too (confirm_consent(),
  // contacts-core.js planContacts(), and a check constraint on profiles).
  // TODO(India, DPDP Rule 10, expected around May 2027; verify in the Gazette):
  // parents of Indian students (under 18) must be checked as identifiable
  // adults (identity and age details already held, or a virtual token from an
  // authorised entity such as DigiLocker). Add a "verified_adult" method here,
  // return it for "IN", and implement it behind the backend adapter like
  // "card" (see supabase/README.md, "India").
  const CONSENT_METHODS = ["card", "email_plus"];
  const EMAIL_PLUS_DELAY_HOURS = 24;
  function consentMethod(country) {
    return US_LIKE.has(country) ? "card" : "email_plus";
  }
  const sharingAllowedFor = (method) => method === "card";

  // country (ISO 3166-1 alpha-2) -> { age, basis }
  const CONSENT_AGES = {
    US: { age: 13, basis: "COPPA" },
    // US territories: COPPA applies there too.
    PR: { age: 13, basis: "COPPA (Puerto Rico)" },
    GU: { age: 13, basis: "COPPA (Guam)" },
    VI: { age: 13, basis: "COPPA (U.S. Virgin Islands)" },
    AS: { age: 13, basis: "COPPA (American Samoa)" },
    MP: { age: 13, basis: "COPPA (Northern Mariana Islands)" },
    UM: { age: 13, basis: "COPPA (U.S. Minor Outlying Islands)" },
    GB: { age: 13, basis: "UK GDPR / Data Protection Act 2018" },
    IN: { age: 18, basis: "Digital Personal Data Protection Act 2023" },
    // EU: GDPR Art. 8 sets 16 unless a member state chose an age from 13 to 16.
    AT: { age: 14, basis: "GDPR Art. 8 (Austria)" },
    BE: { age: 13, basis: "GDPR Art. 8 (Belgium)" },
    BG: { age: 14, basis: "GDPR Art. 8 (Bulgaria)" },
    HR: { age: 16, basis: "GDPR Art. 8 (Croatia)" },
    CY: { age: 14, basis: "GDPR Art. 8 (Cyprus)" },
    CZ: { age: 15, basis: "GDPR Art. 8 (Czechia)" },
    DK: { age: 13, basis: "GDPR Art. 8 (Denmark)" },
    EE: { age: 13, basis: "GDPR Art. 8 (Estonia)" },
    FI: { age: 13, basis: "GDPR Art. 8 (Finland)" },
    FR: { age: 15, basis: "GDPR Art. 8 (France)" },
    DE: { age: 16, basis: "GDPR Art. 8 (Germany)" },
    GR: { age: 15, basis: "GDPR Art. 8 (Greece)" },
    HU: { age: 16, basis: "GDPR Art. 8 (Hungary)" },
    IE: { age: 16, basis: "GDPR Art. 8 (Ireland)" },
    IT: { age: 14, basis: "GDPR Art. 8 (Italy)" },
    LV: { age: 13, basis: "GDPR Art. 8 (Latvia)" },
    LT: { age: 14, basis: "GDPR Art. 8 (Lithuania)" },
    LU: { age: 16, basis: "GDPR Art. 8 (Luxembourg)" },
    MT: { age: 13, basis: "GDPR Art. 8 (Malta)" },
    NL: { age: 16, basis: "GDPR Art. 8 (Netherlands)" },
    PL: { age: 16, basis: "GDPR Art. 8 (Poland)" },
    PT: { age: 13, basis: "GDPR Art. 8 (Portugal)" },
    RO: { age: 16, basis: "GDPR Art. 8 (Romania)" },
    SK: { age: 16, basis: "GDPR Art. 8 (Slovakia)" },
    SI: { age: 15, basis: "GDPR Art. 8 (Slovenia)" },
    ES: { age: 14, basis: "GDPR Art. 8 (Spain)" },
    SE: { age: 13, basis: "GDPR Art. 8 (Sweden)" },
    // EEA states outside the EU apply the GDPR too.
    IS: { age: 13, basis: "GDPR Art. 8 (Iceland)" },
    LI: { age: 16, basis: "GDPR Art. 8 (Liechtenstein)" },
    NO: { age: 13, basis: "GDPR Art. 8 (Norway)" },
  };

  // Every ISO 3166-1 alpha-2 code, for the country list (names come from Intl).
  const COUNTRY_CODES = (
    "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
    "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
    "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO " +
    "JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR " +
    "MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO " +
    "RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV " +
    "TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
  ).split(" ");
  const COUNTRY_SET = new Set(COUNTRY_CODES);

  // Birth years the sign-up form offers: 5 to 100 years old this year.
  const MIN_AGE = 5;
  const MAX_AGE = 100;

  function isCountry(code) { return typeof code === "string" && COUNTRY_SET.has(code); }

  function consentAge(country) {
    const row = CONSENT_AGES[country];
    return row ? row.age : DEFAULT_AGE;
  }

  function isBirthYear(y, year) {
    const now = year || new Date().getFullYear();
    return Number.isInteger(y) && y <= now - MIN_AGE && y >= now - MAX_AGE;
  }

  // True when a student born in birthYear may be under country's consent age.
  function needsConsent(birthYear, country, year) {
    const now = year || new Date().getFullYear();
    return now - birthYear <= consentAge(country);
  }

  // True when someone born in birthYear may be under 18 (see ADULT_AGE).
  function isUnder18(birthYear, year) {
    const now = year || new Date().getFullYear();
    return now - birthYear <= ADULT_AGE;
  }

  // "parent@example.com" -> "pa•••@example.com", for screens that show where a link went.
  function maskEmail(email) {
    const s = String(email || "");
    const at = s.lastIndexOf("@");
    if (at < 1) return s;
    return s.slice(0, Math.min(2, at)) + "•••" + s.slice(at);
  }

  // Loose on purpose: the server checks again and the email itself proves it.
  function isEmail(s) {
    return typeof s === "string" && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
  }

  // Country names in the reader's language, sorted, for <select> lists.
  function countryOptions(locale) {
    let names = null;
    try { names = new Intl.DisplayNames([locale || "en"], { type: "region" }); } catch (_) {}
    return COUNTRY_CODES
      .map(code => { let name = code; try { name = (names && names.of(code)) || code; } catch (_) {} return { code, name }; })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // The country in the browser's language tag (en-US -> US), if it is one.
  function guessCountry(langs) {
    for (const tag of langs || []) {
      const m = /-([A-Za-z]{2})\b/.exec(String(tag));
      if (m && isCountry(m[1].toUpperCase())) return m[1].toUpperCase();
    }
    return "";
  }

  const CONSENT = {
    DEFAULT_AGE, CONSENT_AGES, COUNTRY_CODES, MIN_AGE, MAX_AGE, ADULT_AGE,
    CONSENT_NOTICE_VERSION, CONSENT_METHODS, EMAIL_PLUS_DELAY_HOURS, US_TERRITORIES,
    isCountry, consentAge, consentMethod, sharingAllowedFor, isBirthYear, needsConsent, isUnder18, maskEmail, isEmail, countryOptions, guessCountry,
  };
  root.CONSENT = CONSENT;
  if (typeof module !== "undefined" && module.exports) module.exports = CONSENT;
})(typeof self !== "undefined" ? self : globalThis);
