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
  // behind FEATURES.minorAccounts). 2026-11-e: the privacy notice covers
  // where an adult came from (M0: the source, campaign and ad name of our
  // link, saved on an adult's account at sign-up), before the code ships.
  // 2026-12-a: parent accounts open (the family picker's consent notice,
  // templates.js familyConsentNotice(); privacy.html published with it).
  const CONSENT_NOTICE_VERSION = "2026-12-a";

  // Students under 18 have no account of their own (in India, from 13, a
  // parent or guardian adds them to the parent's account). The same
  // birth-year rule as needsConsent(): someone born in the year that makes
  // them 18 may not have had their birthday yet, so counts as under 18. The
  // database's is_minor_year() is the same rule.
  const ADULT_AGE = 18;

  // Where new accounts can be made (owner, 2026-11-21: "Whole site: India
  // only" for now). Visitors from anywhere can browse every exam; only a
  // country listed here can sign up, finish a Google or email-link sign-up,
  // or make a parent account. Opening another country is this one change
  // plus the same list in the database (public.signup_countries(),
  // supabase/migrations/20261205000001_india_signups.sql; tests/india-signup-test.js
  // checks the two agree). Accounts made before keep working wherever they are.
  const SIGNUP_COUNTRIES = Object.freeze(["IN"]);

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

  // True when new accounts can be made for someone in this country (SIGNUP_COUNTRIES).
  function signupOpen(country) { return SIGNUP_COUNTRIES.includes(country); }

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

  // Time zone -> country (IANA zone.tab, 2026, plus the old names browsers
  // still report, e.g. Asia/Calcutta). The browser's own time zone, so nothing
  // leaves the device (no IP lookup). Only a default the visitor can change.
  const TZ_COUNTRY = (() => {
    const by = {"AD":"Europe/Andorra","AE":"Asia/Dubai","AF":"Asia/Kabul","AG":"America/Antigua","AI":"America/Anguilla","AL":"Europe/Tirane","AM":"Asia/Yerevan","AO":"Africa/Luanda","AQ":"Antarctica/Casey Antarctica/Davis Antarctica/DumontDUrville Antarctica/Mawson Antarctica/McMurdo Antarctica/Palmer Antarctica/Rothera Antarctica/Syowa Antarctica/Troll Antarctica/Vostok","AR":"America/Argentina/Buenos_Aires America/Argentina/Catamarca America/Argentina/Cordoba America/Argentina/Jujuy America/Argentina/La_Rioja America/Argentina/Mendoza America/Argentina/Rio_Gallegos America/Argentina/Salta America/Argentina/San_Juan America/Argentina/San_Luis America/Argentina/Tucuman America/Argentina/Ushuaia America/Buenos_Aires America/Catamarca America/Cordoba America/Jujuy America/Mendoza","AS":"Pacific/Pago_Pago","AT":"Europe/Vienna","AU":"Antarctica/Macquarie Australia/ACT Australia/Adelaide Australia/Brisbane Australia/Broken_Hill Australia/Canberra Australia/Darwin Australia/Eucla Australia/Hobart Australia/Lindeman Australia/Lord_Howe Australia/Melbourne Australia/NSW Australia/Perth Australia/Sydney","AW":"America/Aruba","AX":"Europe/Mariehamn","AZ":"Asia/Baku","BA":"Europe/Sarajevo","BB":"America/Barbados","BD":"Asia/Dacca Asia/Dhaka","BE":"Europe/Brussels","BF":"Africa/Ouagadougou","BG":"Europe/Sofia","BH":"Asia/Bahrain","BI":"Africa/Bujumbura","BJ":"Africa/Porto-Novo","BL":"America/St_Barthelemy","BM":"Atlantic/Bermuda","BN":"Asia/Brunei","BO":"America/La_Paz","BQ":"America/Kralendijk","BR":"America/Araguaina America/Bahia America/Belem America/Boa_Vista America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio America/Manaus America/Noronha America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Sao_Paulo","BS":"America/Nassau","BT":"Asia/Thimbu Asia/Thimphu","BW":"Africa/Gaborone","BY":"Europe/Minsk","BZ":"America/Belize","CA":"America/Atikokan America/Blanc-Sablon America/Cambridge_Bay America/Creston America/Dawson America/Dawson_Creek America/Edmonton America/Fort_Nelson America/Glace_Bay America/Goose_Bay America/Halifax America/Inuvik America/Iqaluit America/Moncton America/Montreal America/Rankin_Inlet America/Regina America/Resolute America/St_Johns America/Swift_Current America/Toronto America/Vancouver America/Whitehorse America/Winnipeg Canada/Atlantic Canada/Central Canada/Eastern Canada/Mountain Canada/Newfoundland Canada/Pacific","CC":"Indian/Cocos","CD":"Africa/Kinshasa Africa/Lubumbashi","CF":"Africa/Bangui","CG":"Africa/Brazzaville","CH":"Europe/Zurich","CI":"Africa/Abidjan","CK":"Pacific/Rarotonga","CL":"America/Coyhaique America/Punta_Arenas America/Santiago Pacific/Easter","CM":"Africa/Douala","CN":"Asia/Chongqing Asia/Chungking Asia/Harbin Asia/Kashgar Asia/Shanghai Asia/Urumqi PRC","CO":"America/Bogota","CR":"America/Costa_Rica","CU":"America/Havana","CV":"Atlantic/Cape_Verde","CW":"America/Curacao","CX":"Indian/Christmas","CY":"Asia/Famagusta Asia/Nicosia Europe/Nicosia","CZ":"Europe/Prague","DE":"Europe/Berlin Europe/Busingen","DJ":"Africa/Djibouti","DK":"Europe/Copenhagen","DM":"America/Dominica","DO":"America/Santo_Domingo","DZ":"Africa/Algiers","EC":"America/Guayaquil Pacific/Galapagos","EE":"Europe/Tallinn","EG":"Africa/Cairo Egypt","EH":"Africa/El_Aaiun","ER":"Africa/Asmara","ES":"Africa/Ceuta Atlantic/Canary Europe/Madrid","ET":"Africa/Addis_Ababa","FI":"Europe/Helsinki","FJ":"Pacific/Fiji","FK":"Atlantic/Stanley","FM":"Pacific/Chuuk Pacific/Kosrae Pacific/Pohnpei Pacific/Ponape Pacific/Truk","FO":"Atlantic/Faeroe Atlantic/Faroe","FR":"Europe/Paris","GA":"Africa/Libreville","GB":"Europe/Belfast Europe/London GB","GD":"America/Grenada","GE":"Asia/Tbilisi","GF":"America/Cayenne","GG":"Europe/Guernsey","GH":"Africa/Accra","GI":"Europe/Gibraltar","GL":"America/Danmarkshavn America/Godthab America/Nuuk America/Scoresbysund America/Thule","GM":"Africa/Banjul","GN":"Africa/Conakry","GP":"America/Guadeloupe","GQ":"Africa/Malabo","GR":"Europe/Athens","GS":"Atlantic/South_Georgia","GT":"America/Guatemala","GU":"Pacific/Guam","GW":"Africa/Bissau","GY":"America/Guyana","HK":"Asia/Hong_Kong Hongkong","HN":"America/Tegucigalpa","HR":"Europe/Zagreb","HT":"America/Port-au-Prince","HU":"Europe/Budapest","ID":"Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak Asia/Ujung_Pandang","IE":"Eire Europe/Dublin","IL":"Asia/Jerusalem Asia/Tel_Aviv Israel","IM":"Europe/Isle_of_Man","IN":"Asia/Calcutta Asia/Kolkata","IO":"Indian/Chagos","IQ":"Asia/Baghdad","IR":"Asia/Tehran Iran","IS":"Atlantic/Reykjavik","IT":"Europe/Rome","JE":"Europe/Jersey","JM":"America/Jamaica","JO":"Asia/Amman","JP":"Asia/Tokyo Japan","KE":"Africa/Nairobi","KG":"Asia/Bishkek","KH":"Asia/Phnom_Penh","KI":"Pacific/Kanton Pacific/Kiritimati Pacific/Tarawa","KM":"Indian/Comoro","KN":"America/St_Kitts","KP":"Asia/Pyongyang","KR":"Asia/Seoul ROK","KW":"Asia/Kuwait","KY":"America/Cayman","KZ":"Asia/Almaty Asia/Aqtau Asia/Aqtobe Asia/Atyrau Asia/Oral Asia/Qostanay Asia/Qyzylorda","LA":"Asia/Vientiane","LB":"Asia/Beirut","LC":"America/St_Lucia","LI":"Europe/Vaduz","LK":"Asia/Colombo","LR":"Africa/Monrovia","LS":"Africa/Maseru","LT":"Europe/Vilnius","LU":"Europe/Luxembourg","LV":"Europe/Riga","LY":"Africa/Tripoli","MA":"Africa/Casablanca","MC":"Europe/Monaco","MD":"Europe/Chisinau","ME":"Europe/Podgorica","MF":"America/Marigot","MG":"Indian/Antananarivo","MH":"Pacific/Kwajalein Pacific/Majuro","MK":"Europe/Skopje","ML":"Africa/Bamako","MM":"Asia/Rangoon Asia/Yangon","MN":"Asia/Hovd Asia/Ulaanbaatar Asia/Ulan_Bator","MO":"Asia/Macau","MP":"Pacific/Saipan","MQ":"America/Martinique","MR":"Africa/Nouakchott","MS":"America/Montserrat","MT":"Europe/Malta","MU":"Indian/Mauritius","MV":"Indian/Maldives","MW":"Africa/Blantyre","MX":"America/Bahia_Banderas America/Cancun America/Chihuahua America/Ciudad_Juarez America/Hermosillo America/Matamoros America/Mazatlan America/Merida America/Mexico_City America/Monterrey America/Ojinaga America/Tijuana","MY":"Asia/Kuala_Lumpur Asia/Kuching","MZ":"Africa/Maputo","NA":"Africa/Windhoek","NC":"Pacific/Noumea","NE":"Africa/Niamey","NF":"Pacific/Norfolk","NG":"Africa/Lagos","NI":"America/Managua","NL":"Europe/Amsterdam","NO":"Europe/Oslo","NP":"Asia/Kathmandu Asia/Katmandu","NR":"Pacific/Nauru","NU":"Pacific/Niue","NZ":"NZ Pacific/Auckland Pacific/Chatham","OM":"Asia/Muscat","PA":"America/Panama","PE":"America/Lima","PF":"Pacific/Gambier Pacific/Marquesas Pacific/Tahiti","PG":"Pacific/Bougainville Pacific/Port_Moresby","PH":"Asia/Manila","PK":"Asia/Karachi","PL":"Europe/Warsaw Poland","PM":"America/Miquelon","PN":"Pacific/Pitcairn","PR":"America/Puerto_Rico","PS":"Asia/Gaza Asia/Hebron","PT":"Atlantic/Azores Atlantic/Madeira Europe/Lisbon Portugal","PW":"Pacific/Palau","PY":"America/Asuncion","QA":"Asia/Qatar","RE":"Indian/Reunion","RO":"Europe/Bucharest","RS":"Europe/Belgrade","RU":"Asia/Anadyr Asia/Barnaul Asia/Chita Asia/Irkutsk Asia/Kamchatka Asia/Khandyga Asia/Krasnoyarsk Asia/Magadan Asia/Novokuznetsk Asia/Novosibirsk Asia/Omsk Asia/Sakhalin Asia/Srednekolymsk Asia/Tomsk Asia/Ust-Nera Asia/Vladivostok Asia/Yakutsk Asia/Yekaterinburg Europe/Astrakhan Europe/Kaliningrad Europe/Kirov Europe/Moscow Europe/Samara Europe/Saratov Europe/Ulyanovsk Europe/Volgograd","RW":"Africa/Kigali","SA":"Asia/Riyadh","SB":"Pacific/Guadalcanal","SC":"Indian/Mahe","SD":"Africa/Khartoum","SE":"Europe/Stockholm","SG":"Asia/Singapore Singapore","SH":"Atlantic/St_Helena","SI":"Europe/Ljubljana","SJ":"Arctic/Longyearbyen","SK":"Europe/Bratislava","SL":"Africa/Freetown","SM":"Europe/San_Marino","SN":"Africa/Dakar","SO":"Africa/Mogadishu","SR":"America/Paramaribo","SS":"Africa/Juba","ST":"Africa/Sao_Tome","SV":"America/El_Salvador","SX":"America/Lower_Princes","SY":"Asia/Damascus","SZ":"Africa/Mbabane","TC":"America/Grand_Turk","TD":"Africa/Ndjamena","TF":"Indian/Kerguelen","TG":"Africa/Lome","TH":"Asia/Bangkok","TJ":"Asia/Dushanbe","TK":"Pacific/Fakaofo","TL":"Asia/Dili","TM":"Asia/Ashgabat","TN":"Africa/Tunis","TO":"Pacific/Tongatapu","TR":"Asia/Istanbul Europe/Istanbul Turkey","TT":"America/Port_of_Spain","TV":"Pacific/Funafuti","TW":"Asia/Taipei ROC","TZ":"Africa/Dar_es_Salaam","UA":"Europe/Kiev Europe/Kyiv Europe/Simferopol","UG":"Africa/Kampala","UM":"Pacific/Midway Pacific/Wake","US":"America/Adak America/Anchorage America/Boise America/Chicago America/Denver America/Detroit America/Fort_Wayne America/Indiana/Indianapolis America/Indiana/Knox America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Juneau America/Kentucky/Louisville America/Kentucky/Monticello America/Knox_IN America/Los_Angeles America/Louisville America/Menominee America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center America/North_Dakota/New_Salem America/Phoenix America/Sitka America/Yakutat Pacific/Honolulu US/Alaska US/Arizona US/Central US/Eastern US/Hawaii US/Michigan US/Mountain US/Pacific","UY":"America/Montevideo","UZ":"Asia/Samarkand Asia/Tashkent","VA":"Europe/Vatican","VC":"America/St_Vincent","VE":"America/Caracas","VG":"America/Tortola","VI":"America/St_Thomas","VN":"Asia/Ho_Chi_Minh Asia/Saigon","VU":"Pacific/Efate","WF":"Pacific/Wallis","WS":"Pacific/Apia","YE":"Asia/Aden","YT":"Indian/Mayotte","ZA":"Africa/Johannesburg","ZM":"Africa/Lusaka","ZW":"Africa/Harare"};
    const m = Object.create(null);
    for (const c of Object.keys(by)) for (const z of by[c].split(" ")) m[z] = c;
    return m;
  })();
  // The visitor's likely country for the country list's default: the
  // browser's time zone first (Asia/Kolkata -> IN; an "English (US)" browser
  // in India still gets India), then the region in its language tag (en-GB ->
  // GB), else "" (the list shows "Choose…").
  function guessCountry(langs, timeZone) {
    const byTz = timeZone && TZ_COUNTRY[String(timeZone)];
    if (byTz && isCountry(byTz)) return byTz;
    for (const tag of langs || []) {
      const m = /-([A-Za-z]{2})\b/.exec(String(tag));
      if (m && isCountry(m[1].toUpperCase())) return m[1].toUpperCase();
    }
    return "";
  }

  const CONSENT = {
    DEFAULT_AGE, CONSENT_AGES, COUNTRY_CODES, MIN_AGE, MAX_AGE, ADULT_AGE, SIGNUP_COUNTRIES, signupOpen,
    CONSENT_NOTICE_VERSION, CONSENT_METHODS, EMAIL_PLUS_DELAY_HOURS, US_TERRITORIES,
    isCountry, consentAge, consentMethod, sharingAllowedFor, isBirthYear, needsConsent, isUnder18, maskEmail, isEmail, countryOptions, guessCountry,
  };
  root.CONSENT = CONSENT;
  if (typeof module !== "undefined" && module.exports) module.exports = CONSENT;
})(typeof self !== "undefined" ? self : globalThis);
