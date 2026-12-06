# MSCE scholarship exams: past-paper source register (Class 4/7 new format; Class 5/8 old format)

Not affiliated with or endorsed by the Maharashtra State Council of Examination (MSCE), Pune. MSCE question papers may be used as labelled previous-year items (owner policy 2026-11-21). Never use MSCE's logo or the state emblem printed on them.

- verifiedOn: 2026-12-06. Companion to `packs/msse/facts.md` (sources, marking, syllabus).
- **Where the papers are.** All are public files on MSCE's S3 bucket, linked from the scholarship portal:
  - New format, April 2026 (Class 4/7): `https://2027.puppssmsce.in/question-paper/april-26` and `https://2027.puppssmsce.in/ans-key/feb-26` (the key listing is labelled "एप्रिल २०२६"; files sit under `Final_Answer_Key/FEB_2026/PSE_4th|UPS_7th/`). The same lists are on `https://2026-2.puppssmsce.in/`.
  - Old format, Class 5 (PUP) and Class 8 (PSS), Feb 2017 to Feb 2026: `https://2026.puppssmsce.in/question-paper/<slug>` and `/ans-key/<slug>`, with slugs `feb-26`, `feb-25`, `feb-24`, `feb-23`, `july-22`, `august-21`, `feb-20`, `feb-19`, `feb-18`, `feb-17`. `https://2025.puppssmsce.in/` has the same lists up to feb-25. mscepune.in also links a 2017 set page (`/gcc/scholarshipQP2017.aspx`).
  - The portal pages are JavaScript apps. The S3 URLs below are direct and stable. Four Feb 2026 key buttons open their files by script; those URLs were captured by clicking.
- **What exists, every exam:** Paper 1 and Paper 2 for each class in **every medium**: Marathi, Urdu, Hindi, Gujarati, English, Telugu and Kannada (2017 adds Sindhi). The portal lists set A only, except 2017, which lists sets A to D.
- **Final keys exist for every exam**, per class and paper, in seven key groups: Marathi, Urdu, English, Hindi/Gujarati/Telugu/Kannada (one shared key), and semi-English Marathi, semi-English Urdu, semi-English Hindi/Gujarati/Telugu/Kannada. 2018-2019 split Hindi from Gujarati/Telugu/Kannada.
  - The portal labels every key as the final answer key (अंतिम उत्तरसूची).
  - **Exception: every Feb 2020 Class 8 key is headed "अंतरिम उत्तरसूची" (interim)**, in all six files checked (Marathi, English and semi-English, Papers 1 and 2), even though they sit on the final-key page. Treat them as interim.
  - Headers checked: Marathi Paper 1 for every exam, all April 2026 keys and all Feb 2020 Class 8 keys. All say final except Feb 2020 Class 8. Check each key's header when ingesting.
- **Key notation:** "2" is one correct option. "1 OR 2" (printed `1OR2`) means either is accepted (an objection outcome; content/PYQ.md `optionMarks`). Old Class 8 only: "3&4" means a two-correct question where both must be marked (`msse-pss-two-correct`, qtype `mcq-multi`). Keys give the answer per set, A to D.
- **Formats:**
  - "text PDF": the file has a text layer. English booklets extract cleanly.
  - **Marathi booklets use a legacy (non-Unicode) Devanagari font**, so their Marathi text extracts as gibberish (e.g. `àW‘ ^mfm d J{UV`). Ingestion needs a font-to-Unicode converter or transcription from page images. Their English parts (the bilingual maths and IQ pages in 2026 Marathi booklets) extract cleanly.
  - "scan": image only, so transcribe from page images.
  - Keys are one-page grids of 75 rows x 4 sets.
- **Exam dates** (from each key's header): 26 Feb 2017, 18 Feb 2018, 24 Feb 2019, 16 Feb 2020, 12 Aug 2021 (booklets printed "MAY 2021"; the portal folder is `Feb_2021`; the exam was delayed by COVID), 31 Jul 2022, 12 Feb 2023, 18 Feb 2024, 9 Feb 2025, 22 Feb 2026 (last Class 5/8), 26 Apr 2026 (first Class 4/7).
- **Pattern of all of them:** two papers of 75 questions (first language 25 + maths 50; third language 25 + intelligence 50), 2 marks each, no negative marking, 90 minutes each (covers of 2018, 2021, 2025 and 2026 read). Old Class 8 booklets add the two-correct instruction (2025 cover read; required since the GR of 15.11.2016).
- **Not found:** any MSCE sample or model paper for the new Class 4/7 format (only sample OMR sheets), and any paper from before 2017. The exam was at Class 4/7 until Feb 2016, but those papers aren't on MSCE's portal.

## Summary: exam x class x medium x key

Marathi (M) and English (E) medium, Papers 1 and 2. "final" = final key on MSCE's portal (semi-English Marathi keys too). Every other medium also has both papers and a final key, listed on the same pages.

| Exam (date) | Format | Class | M P1/P2 | E P1/P2 | Final key M / E / semi-E (Marathi) | Paper files | Key files |
|---|---|---|---|---|---|---|---|
| Apr 2026 (26 Apr) | **new** | 4 (PSE) | yes / yes | yes / yes | final / final / final | text | scan |
| Apr 2026 (26 Apr) | **new** | 7 (UPS) | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2026 (22 Feb) | old | 5 (PUP) | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2026 (22 Feb) | old | 8 (PSS) | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2025 (9 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2025 (9 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2024 (18 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2024 (18 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2023 (12 Feb) | old | 5 | yes / yes | yes / yes | final / final (E P2 "REVISED") / final | text | scan |
| Feb 2023 (12 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Jul 2022 (31 Jul) | old | 5 | yes / yes | yes / yes | final / final / final | text | scan |
| Jul 2022 (31 Jul) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Aug 2021 (12 Aug) | old | 5 | yes / yes | yes / yes | final / final / final | text | scan |
| Aug 2021 (12 Aug) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2020 (16 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | **scan** | scan |
| Feb 2020 (16 Feb) | old | 8 | yes / yes | yes / yes | **interim (headed अंतरिम) / interim / interim** | **scan** | text |
| Feb 2019 (24 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2019 (24 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | text | scan |
| Feb 2018 (18 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | text | text |
| Feb 2018 (18 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | text | text |
| Feb 2017 (26 Feb) | old | 5 | yes / yes | yes / yes | final / final / final | **scan** (sets A-D) | text |
| Feb 2017 (26 Feb) | old | 8 | yes / yes | yes / yes | final / final / final | **scan** (sets A-D) | text |

Totals for Marathi + English: 11 exams x 2 classes x 2 media x 2 papers = 88 papers, with official keys for all (24 of them, Feb 2020 Class 8, interim only). New-format coverage is **one year (April 2026)** for each class. Old format gives ten years (2017-2026) of Class 5 and Class 8.

## Every Marathi and English paper (set A; 2017 set A only listed here)

sha256 (16) is of the file read on 2026-12-06. Pages: 32 for Marathi booklets (bilingual maths and IQ in 2026 new format), 16 for English (2018-2019 papers have 24-32 pages, 2020 scans 8-16).

| Exam | Date | Class | Paper | Medium | Set | Format | Pages | sha256 (16) | URL |
|---|---|---|---|---|---|---|---|---|---|
| Apr 2026 | 2026-04-26 | 4 | 1 | Marathi | A | text PDF | 32 | d037bc02c21af934 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/4th_Paper-I/Marathi/0101_4th_MarathiI-P-1_26_A.pdf |
| Apr 2026 | 2026-04-26 | 4 | 2 | Marathi | A | text PDF | 32 | dde917c904e3546b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/4th_Paper-II/Marathi/CCC_0102_4th_Marathi-II-26_-_A.pdf |
| Apr 2026 | 2026-04-26 | 4 | 1 | English | A | text PDF | 16 | cc705bbf028c94bc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/4th_Paper-I/English/CCC_0501_V_English_-P-1_26_A.pdf |
| Apr 2026 | 2026-04-26 | 4 | 2 | English | A | text PDF | 16 | 088573dc8fb962d3 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/4th_Paper-II/English/CCC_0502_4th_English-II-26_-_A.pdf |
| Apr 2026 | 2026-04-26 | 7 | 1 | Marathi | A | text PDF | 32 | b79efb176132f1c1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/7th_Paper-I/Marathi/CCC_0111_7th_MarathiI-P-1_26_A.pdf |
| Apr 2026 | 2026-04-26 | 7 | 2 | Marathi | A | text PDF | 32 | 261be92093af1bbf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/7th_Paper-II/Marathi/CCC_0122_7th_Marathi-II-26_-_A.pdf |
| Apr 2026 | 2026-04-26 | 7 | 1 | English | A | text PDF | 16 | 826e96cd8411c2ff | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/7th_Paper-I/English/CCC_0511_7th_English_-P-1_26_A.pdf |
| Apr 2026 | 2026-04-26 | 7 | 2 | English | A | text PDF | 16 | e065557354450679 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/April_2026/7th_Paper-II/English/CCC_0522_7th_English-II-26_A.pdf |
| Feb 2026 | 2026-02-22 | 5 | 1 | Marathi | A | text PDF | 32 | f2577f01b7431a20 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PUP_5th/Paper_1/Marathi/0101_V_MarathiI-P-1-26-A.pdf |
| Feb 2026 | 2026-02-22 | 5 | 2 | Marathi | A | text PDF | 32 | 389655781f378100 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PUP_5th/Paper_2/Marathi/CCC_0102_V_Marathi-II-26-A.pdf |
| Feb 2026 | 2026-02-22 | 5 | 1 | English | A | text PDF | 16 | 7e6cca6bdeb9b9cf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PUP_5th/Paper_1/English/CCC_0501_V_English-P-1-26_A.pdf |
| Feb 2026 | 2026-02-22 | 5 | 2 | English | A | text PDF | 16 | 297b0604df5cac51 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PUP_5th/Paper_2/English/CCC_0502_V_English-II-26-A.pdf |
| Feb 2026 | 2026-02-22 | 8 | 1 | Marathi | A | text PDF | 32 | c1995ac926a804e2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PSS_8th/Paper_1/Marathi/CCC-111_VIII_Marathi_I_Set%20A.pdf |
| Feb 2026 | 2026-02-22 | 8 | 2 | Marathi | A | text PDF | 32 | d694e0d61735251f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PSS_8th/Paper_2/Marathi/CCC-0122_VIII_Marathi_Paper-II_A.pdf |
| Feb 2026 | 2026-02-22 | 8 | 1 | English | A | text PDF | 16 | 4861d3f0c794601e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PSS_8th/Paper_1/English/CCC_0511_VIII_English-I_A.pdf |
| Feb 2026 | 2026-02-22 | 8 | 2 | English | A | text PDF | 16 | fda96adf03250616 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PSS_8th/Paper_2/English/CCC_0522_VIII_English_II_A.pdf |
| Feb 2025 | 2025-02-09 | 5 | 1 | Marathi | A | text PDF | 32 | d2fa008c2a3f7c48 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PUP_5th/Marathi/Paper_1/CCC_0101_V_MarathiI_P_1_25_A.pdf |
| Feb 2025 | 2025-02-09 | 5 | 2 | Marathi | A | text PDF | 32 | 01560271cefcc2f8 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi_II_25_A.pdf |
| Feb 2025 | 2025-02-09 | 5 | 1 | English | A | text PDF | 16 | e72cdd68d5a8f9bf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PUP_5th/English/Paper_1/CCC_0501_V_English_P_1_25_A.pdf |
| Feb 2025 | 2025-02-09 | 5 | 2 | English | A | text PDF | 16 | 3e92770864f8000f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PUP_5th/English/Paper_2/CCC_0502_V_English_II_25_A.pdf |
| Feb 2025 | 2025-02-09 | 8 | 1 | Marathi | A | text PDF | 32 | 4a2403c3a5a8a7bf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PSS_8th/Marathi/Paper_1/CCC_111_VIII_Marathi_I_Set_A.pdf |
| Feb 2025 | 2025-02-09 | 8 | 2 | Marathi | A | text PDF | 32 | 2ac90468ccf63732 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PSS_8th/Marathi/Paper_2/CCC_0122_Marathi_Paper_II_A.pdf |
| Feb 2025 | 2025-02-09 | 8 | 1 | English | A | text PDF | 16 | 1b834d395250d815 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PSS_8th/English/Paper_1/CCC_0511_VIII_English_I_A.pdf |
| Feb 2025 | 2025-02-09 | 8 | 2 | English | A | text PDF | 16 | 43f6d4c14abbfdc5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2025/PSS_8th/English/Paper_2/CCC_0522_VIII_English_II_A.pdf |
| Feb 2024 | 2024-02-18 | 5 | 1 | Marathi | A | text PDF | 32 | acccdae3121e29d1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PUP_5th/Marathi/Paper_1/CCC_0101_V_Marathi-I_A.pdf |
| Feb 2024 | 2024-02-18 | 5 | 2 | Marathi | A | text PDF | 32 | 83b60547841d6df7 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi-II_A.pdf |
| Feb 2024 | 2024-02-18 | 5 | 1 | English | A | text PDF | 16 | 51437abe6bb410ab | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PUP_5th/English/Paper_1/CCC_0501_V_English-I_A.pdf |
| Feb 2024 | 2024-02-18 | 5 | 2 | English | A | text PDF | 16 | 39533d4cdd93f019 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PUP_5th/English/Paper_2/CCC_0502_V_English-II_A.pdf |
| Feb 2024 | 2024-02-18 | 8 | 1 | Marathi | A | text PDF | 32 | 58fad3f8b914101a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PSS_8th/Marathi/Paper_1/CCC_0111_VIII_Marathi-I_A.pdf |
| Feb 2024 | 2024-02-18 | 8 | 2 | Marathi | A | text PDF | 32 | 0a98be9819484e2c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PSS_8th/Marathi/Paper_2/CCC_0122_Std.%208th_Marathi_Paper%20II_A.pdf |
| Feb 2024 | 2024-02-18 | 8 | 1 | English | A | text PDF | 16 | 692acfebb72a3a49 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PSS_8th/English/Paper_1/CCC_0511_VIII_English-I_A.pdf |
| Feb 2024 | 2024-02-18 | 8 | 2 | English | A | text PDF | 16 | 3a991f82f99c919b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2024/PSS_8th/English/Paper_2/CCC_0522_VIII_English-II_A.pdf |
| Feb 2023 | 2023-02-12 | 5 | 1 | Marathi | A | text PDF | 32 | 1ec1ea12de1dd215 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PUP_5th/Marathi/Paper_1/CCC_0101_V_Marathi-I_A.pdf |
| Feb 2023 | 2023-02-12 | 5 | 2 | Marathi | A | text PDF | 32 | bd25d131de8c126a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi-II_A.pdf |
| Feb 2023 | 2023-02-12 | 5 | 1 | English | A | text PDF | 16 | aad705e2ed5dbe87 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PUP_5th/English/Paper_1/CCC_0501_V_English-I_A.pdf |
| Feb 2023 | 2023-02-12 | 5 | 2 | English | A | text PDF | 16 | 0fd4cdda38b067a2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PUP_5th/English/Paper_2/CCC_0502_V_English-II_A.pdf |
| Feb 2023 | 2023-02-12 | 8 | 1 | Marathi | A | text PDF | 32 | 5a4a723867f8db56 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/Marathi/Paper_1/CCC_0111_VIII_Marathi-I_A.pdf |
| Feb 2023 | 2023-02-12 | 8 | 2 | Marathi | A | text PDF | 32 | e80063723033f241 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/Marathi/Paper_2/CCC_0122_Std.%208th_Marathi_Paper%20II_A.pdf |
| Feb 2023 | 2023-02-12 | 8 | 1 | English | A | text PDF | 16 | d84ab78cfa479b67 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/English/Paper_1/CCC_0511_VIII_English-I_A.pdf |
| Feb 2023 | 2023-02-12 | 8 | 2 | English | A | text PDF | 16 | 9162d33f8ff0b7c0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/English/Paper_2/CCC_0522_VIII_English-II_A.pdf |
| Jul 2022 | 2022-07-31 | 5 | 1 | Marathi | A | text PDF | 32 | ef7f07fa2853a9b2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PUP_5th/Marathi/Paper_1/101_V_Marathi_Paper-I_A.pdf |
| Jul 2022 | 2022-07-31 | 5 | 2 | Marathi | A | text PDF | 32 | 6ad91f58b61af30d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PUP_5th/Marathi/Paper_2/102_V_Marathi-II_A.pdf |
| Jul 2022 | 2022-07-31 | 5 | 1 | English | A | text PDF | 16 | 6be9675aca255965 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PUP_5th/English/Paper_1/0501_V_English-I_A.pdf |
| Jul 2022 | 2022-07-31 | 5 | 2 | English | A | text PDF | 16 | bbc4c30b488bbd1c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PUP_5th/English/Paper_2/0502_V_English_II_A.pdf |
| Jul 2022 | 2022-07-31 | 8 | 1 | Marathi | A | text PDF | 32 | 489e945e2892248a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/Marathi/Paper_1/111_VIII-STD%20Marathi_Paper%20I_Set%20A.pdf |
| Jul 2022 | 2022-07-31 | 8 | 2 | Marathi | A | text PDF | 32 | feac70c51ddbfa67 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/Marathi/Paper_2/0122_Marathi_Paper%20II%20-%20A.pdf |
| Jul 2022 | 2022-07-31 | 8 | 1 | English | A | text PDF | 16 | d6814db10fb3f0fa | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/English/Paper_1/511_English%20Std%208_Paper%20I_Set%20A.pdf |
| Jul 2022 | 2022-07-31 | 8 | 2 | English | A | text PDF | 16 | 1560aa28a4ca0548 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/English/Paper_2/0522_VIII_English_II_A.pdf |
| Aug 2021 | 2021-08-12 | 5 | 1 | Marathi | A | text PDF | 32 | 06d88c8c6781a746 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PUP_5th/Marathi/Paper_1/CCC-101-A.pdf |
| Aug 2021 | 2021-08-12 | 5 | 2 | Marathi | A | text PDF | 32 | b01210aedd1846ef | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PUP_5th/Marathi/Paper_2/0102_V%20Std_Marathi_A.pdf |
| Aug 2021 | 2021-08-12 | 5 | 1 | English | A | text PDF | 16 | 4d4787bd2c0b4711 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PUP_5th/English/Paper_1/CCC_0501_V-std_2021_A.pdf |
| Aug 2021 | 2021-08-12 | 5 | 2 | English | A | text PDF | 16 | eae5c73ce897557b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PUP_5th/English/Paper_2/CCC_0502_V-std_2021_A.pdf |
| Aug 2021 | 2021-08-12 | 8 | 1 | Marathi | A | text PDF | 32 | c0ed1944d86e3ba4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PSS_8th/Marathi/Paper_1/CCC_0111_VIII-Std_2021_A.pdf |
| Aug 2021 | 2021-08-12 | 8 | 2 | Marathi | A | text PDF | 32 | aad92e8679987dc5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PSS_8th/Marathi/Paper_2/CCC_0122-A.pdf |
| Aug 2021 | 2021-08-12 | 8 | 1 | English | A | text PDF | 16 | 3e86eca167623ddc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PSS_8th/English/Paper_1/CCC_0511-A.pdf |
| Aug 2021 | 2021-08-12 | 8 | 2 | English | A | text PDF | 16 | 5f9a376d9b272967 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2021/PSS_8th/English/Paper_2/CCC_0522-A.pdf |
| Feb 2020 | 2020-02-16 | 5 | 1 | Marathi | A | scan | 16 | df9b53e161f996ac | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PUP_5th/Marathi/Paper_1/5th_marathi_p1_a.pdf |
| Feb 2020 | 2020-02-16 | 5 | 2 | Marathi | A | scan | 16 | b334b57fbb3d8b2c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PUP_5th/Marathi/Paper_2/5th_marathi_p2_a.pdf |
| Feb 2020 | 2020-02-16 | 5 | 1 | English | A | scan | 9 | aa152f6f1785abda | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PUP_5th/English/Paper_1/5thengp1_a.pdf |
| Feb 2020 | 2020-02-16 | 5 | 2 | English | A | scan | 8 | e94f463953a6cd8a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PUP_5th/English/Paper_2/5thengp2_a.pdf |
| Feb 2020 | 2020-02-16 | 8 | 1 | Marathi | A | scan | 16 | 09ccf7d7dc16dac1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PSS_8th/Marathi/Paper_1/8th_marathi_p1_a.pdf |
| Feb 2020 | 2020-02-16 | 8 | 2 | Marathi | A | scan | 16 | 5232f95e633b7a2e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PSS_8th/Marathi/Paper_2/8th_marathi_p2_a.pdf |
| Feb 2020 | 2020-02-16 | 8 | 1 | English | A | scan | 15 | 6842ecaabc72ee7b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PSS_8th/English/Paper_1/8engP1_A.pdf |
| Feb 2020 | 2020-02-16 | 8 | 2 | English | A | scan | 10 | c2bab8017cf1cea7 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2020/PSS_8th/English/Paper_2/8engP2_A.pdf |
| Feb 2019 | 2019-02-24 | 5 | 1 | Marathi | A | text PDF | 32 | 3cac4fb4dafa842a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PUP_5th/Marathi/Paper_1/mar_p1-A.pdf |
| Feb 2019 | 2019-02-24 | 5 | 2 | Marathi | A | text PDF | 32 | d7636889859659eb | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PUP_5th/Marathi/Paper_2/mar_p2-A.pdf |
| Feb 2019 | 2019-02-24 | 5 | 1 | English | A | text PDF | 24 | 892a95833634086d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PUP_5th/English/Paper_1/eng_p1-A.pdf |
| Feb 2019 | 2019-02-24 | 5 | 2 | English | A | text PDF | 24 | e4e921189b2bc55a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PUP_5th/English/Paper_2/eng_p2-A.pdf |
| Feb 2019 | 2019-02-24 | 8 | 1 | Marathi | A | text PDF | 32 | 895407af5604b72a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PSS_8th/Marathi/Paper_1/mar_p1A.pdf |
| Feb 2019 | 2019-02-24 | 8 | 2 | Marathi | A | text PDF | 32 | 68005aba9e05b64e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PSS_8th/Marathi/Paper_2/mar_p2A.pdf |
| Feb 2019 | 2019-02-24 | 8 | 1 | English | A | text PDF | 24 | 12aac449bd5121da | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PSS_8th/English/Paper_1/eng_p1A.pdf |
| Feb 2019 | 2019-02-24 | 8 | 2 | English | A | text PDF | 24 | 0c34ec6e50072c9e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2019/PSS_8th/English/Paper_2/eng_p2A.pdf |
| Feb 2018 | 2018-02-18 | 5 | 1 | Marathi | A | text PDF | 32 | 780f9b80a2775af0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PUP_5th/Marathi/Paper_1/mar_p1A.pdf |
| Feb 2018 | 2018-02-18 | 5 | 2 | Marathi | A | text PDF | 32 | 47d2708a08e276e1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PUP_5th/Marathi/Paper_2/mar_p2A.pdf |
| Feb 2018 | 2018-02-18 | 5 | 1 | English | A | text PDF | 32 | d96eef89c780e0cc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PUP_5th/English/Paper_1/eng_p1A.pdf |
| Feb 2018 | 2018-02-18 | 5 | 2 | English | A | text PDF | 32 | 55eb7a2297daabc3 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PUP_5th/English/Paper_2/eng_p2A.pdf |
| Feb 2018 | 2018-02-18 | 8 | 1 | Marathi | A | text PDF | 32 | 260d6f22281729d4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PSS_8th/Marathi/Paper_1/mar_p1A.pdf |
| Feb 2018 | 2018-02-18 | 8 | 2 | Marathi | A | text PDF | 32 | 0fc7158563a8e52a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PSS_8th/Marathi/Paper_2/mar_p2A.pdf |
| Feb 2018 | 2018-02-18 | 8 | 1 | English | A | text PDF | 32 | 16f74e4032229355 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PSS_8th/English/Paper_1/eng_p1A.pdf |
| Feb 2018 | 2018-02-18 | 8 | 2 | English | A | text PDF | 32 | 020a82fe53e389d3 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2018/PSS_8th/English/Paper_2/eng_p2A.pdf |
| Feb 2017 | 2017-02-26 | 5 | 1 | Marathi | A | scan | 32 | c0a54b6e3dcee411 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PUP_5th/Marathi/Paper_1/0101-A.pdf |
| Feb 2017 | 2017-02-26 | 5 | 2 | Marathi | A | scan | 32 | c193dc94d9e6b29d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PUP_5th/Marathi/Paper_2/0102-A.pdf |
| Feb 2017 | 2017-02-26 | 5 | 1 | English | A | scan | 32 | faf4ce4ce4761f2a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PUP_5th/English/Paper_1/0501-A.pdf |
| Feb 2017 | 2017-02-26 | 5 | 2 | English | A | scan | 32 | 32137dacfdf06def | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PUP_5th/English/Paper_2/0502-A.pdf |
| Feb 2017 | 2017-02-26 | 8 | 1 | Marathi | A | scan | 32 | aac246ba580b6a99 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/Marathi/Paper_1/0111A.pdf |
| Feb 2017 | 2017-02-26 | 8 | 2 | Marathi | A | scan | 32 | 0bea0f2ec44da2c2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/Marathi/Paper_2/0122-A.pdf |
| Feb 2017 | 2017-02-26 | 8 | 1 | English | A | scan | 32 | d5dbc5a3983553d4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/English/Paper_1/0511A.pdf |
| Feb 2017 | 2017-02-26 | 8 | 2 | English | A | scan | 32 | 0fd9bddff659f079 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/English/Paper_2/0522A.pdf |

## Every Marathi, English and semi-English (Marathi) key

| Exam | Date | Class | Paper | Medium | Format | sha256 (16) | URL |
|---|---|---|---|---|---|---|---|
| Apr 2026 | 2026-04-26 | 4 | 1 | Marathi | scan | a03f9047feb7b52b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_1/4_MARATHI_1.pdf |
| Apr 2026 | 2026-04-26 | 4 | 2 | Marathi | scan | c1ebe95979f914b2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_2/4_MARATHI_2.pdf |
| Apr 2026 | 2026-04-26 | 4 | 1 | English | scan | 961c559cae5ddd40 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_1/4_ENGLISH_1.pdf |
| Apr 2026 | 2026-04-26 | 4 | 2 | English | scan | acf46a6bfbca87e1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_2/4_ENGLISH_2.pdf |
| Apr 2026 | 2026-04-26 | 4 | 1 | Semi-English (Marathi) | scan | c2f83455a26bdb9e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_1/4_SEMI%20MARATHI_1.pdf |
| Apr 2026 | 2026-04-26 | 4 | 2 | Semi-English (Marathi) | scan | d4a10f3bb7d582d1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSE_4th/PAPER_2/4_SEMI%20MARATHI_2.pdf |
| Apr 2026 | 2026-04-26 | 7 | 1 | Marathi | scan | 12e844b97a508f9a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_1/7_MARATHI_1.pdf |
| Apr 2026 | 2026-04-26 | 7 | 2 | Marathi | scan | eadac0bf93b54e52 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_2/7_MARATHI_2.pdf |
| Apr 2026 | 2026-04-26 | 7 | 1 | English | scan | e544f230c4e8a0e4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_1/7_ENGLISH_1.pdf |
| Apr 2026 | 2026-04-26 | 7 | 2 | English | scan | 7feb0d8516e2566b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_2/7_ENGLISH_2.pdf |
| Apr 2026 | 2026-04-26 | 7 | 1 | Semi-English (Marathi) | scan | 538bd7cf1c39837d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_1/7_SEMI%20MARATHI_1.pdf |
| Apr 2026 | 2026-04-26 | 7 | 2 | Semi-English (Marathi) | scan | 2bc0330fe8b2591a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/UPS_7th/PAPER_2/7_SEMI%20MARATHI_2.pdf |
| Feb 2026 | 2026-02-22 | 5 | 1 | Marathi | scan | 8aac3cec567d22b9 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_1/5_MARATHI_1.pdf |
| Feb 2026 | 2026-02-22 | 5 | 2 | Marathi | scan | 3438eadcf4efacb0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_2/5_MARATHI_2.pdf |
| Feb 2026 | 2026-02-22 | 5 | 1 | English | scan | 7b2b2dbb3de3ea6f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_1/5_ENGLISH_1.pdf |
| Feb 2026 | 2026-02-22 | 5 | 2 | English | scan | 9887a705e25804ed | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_2/5_ENGLISH_2.pdf |
| Feb 2026 | 2026-02-22 | 5 | 1 | Semi-English (Marathi) | scan | a83d35faa42c4e96 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_1/5_SEMI%20MARATHI_1.pdf |
| Feb 2026 | 2026-02-22 | 5 | 2 | Semi-English (Marathi) | scan | 627121de9d6b9449 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PUP_5th/PAPER_2/5_SEMI%20MARATHI_2.pdf |
| Feb 2026 | 2026-02-22 | 8 | 1 | Marathi | scan | 91b4d53b7be173ce | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_1/8_MARATHI_1.pdf |
| Feb 2026 | 2026-02-22 | 8 | 2 | Marathi | scan | addb43e9e4d7819f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_2/8_MARATHI_2.pdf |
| Feb 2026 | 2026-02-22 | 8 | 1 | English | scan | 219f33843f5233da | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_1/8_ENGLISH_1.pdf |
| Feb 2026 | 2026-02-22 | 8 | 2 | English | scan | 370d105db5ca86e4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_2/8_ENGLISH_2.pdf |
| Feb 2026 | 2026-02-22 | 8 | 1 | Semi-English (Marathi) | scan | e84f9b81ca428fb0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_1/8_SEMI%20MARATHI_1.pdf |
| Feb 2026 | 2026-02-22 | 8 | 2 | Semi-English (Marathi) | scan | 20dec6636947fab5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/FEB_2026/PSS_8th/PAPER_2/8_SEMI%20MARATHI_2.pdf |
| Feb 2025 | 2025-02-09 | 5 | 1 | Marathi | scan | 616aa1fa07c4526b | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2025 | 2025-02-09 | 5 | 2 | Marathi | scan | 3529a1d2b5ac3164 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2025 | 2025-02-09 | 5 | 1 | English | scan | 20639530d1b89130 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/English/5_ENGLISH_1.pdf |
| Feb 2025 | 2025-02-09 | 5 | 2 | English | scan | 48fe38090d7a9b22 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/English/5_ENGLISH_2.pdf |
| Feb 2025 | 2025-02-09 | 5 | 1 | Semi-English (Marathi) | scan | 180cf93bf287fe2a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Feb 2025 | 2025-02-09 | 5 | 2 | Semi-English (Marathi) | scan | 94006d6aeaf94798 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Feb 2025 | 2025-02-09 | 8 | 1 | Marathi | scan | 94560c449489273a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Feb 2025 | 2025-02-09 | 8 | 2 | Marathi | scan | d334bf38c21b1536 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Feb 2025 | 2025-02-09 | 8 | 1 | English | scan | 205af876afb08602 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2025 | 2025-02-09 | 8 | 2 | English | scan | 2df6c137941db693 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2025 | 2025-02-09 | 8 | 1 | Semi-English (Marathi) | scan | a0b75a5258e3ab4e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Feb 2025 | 2025-02-09 | 8 | 2 | Semi-English (Marathi) | scan | d88073c8abb787af | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2025_1/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_2.pdf |
| Feb 2024 | 2024-02-18 | 5 | 1 | Marathi | scan | 06d35ce31d42219a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2024 | 2024-02-18 | 5 | 2 | Marathi | scan | 966b13e8f5a3fd16 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2024 | 2024-02-18 | 5 | 1 | English | scan | 31d6691238bc0c7a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/English/5_ENGLISH_1.pdf |
| Feb 2024 | 2024-02-18 | 5 | 2 | English | scan | 1a5ac8b3b13a952e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/English/5_ENGLISH_2.pdf |
| Feb 2024 | 2024-02-18 | 5 | 1 | Semi-English (Marathi) | scan | cfc13073ae7e6242 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Feb 2024 | 2024-02-18 | 5 | 2 | Semi-English (Marathi) | scan | 7a913181ec7fc68a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Feb 2024 | 2024-02-18 | 8 | 1 | Marathi | scan | 5d2a1e2872831f3e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Feb 2024 | 2024-02-18 | 8 | 2 | Marathi | scan | 7e2707e765d47202 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Feb 2024 | 2024-02-18 | 8 | 1 | English | scan | c289f6e745999521 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2024 | 2024-02-18 | 8 | 2 | English | scan | a854eb6c33270658 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2024 | 2024-02-18 | 8 | 1 | Semi-English (Marathi) | scan | 3c830266f367efcc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Feb 2024 | 2024-02-18 | 8 | 2 | Semi-English (Marathi) | scan | 535a8c84b311c4ad | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2024/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_2.pdf |
| Feb 2023 | 2023-02-12 | 5 | 1 | Marathi | scan | ab1198b0eede4eaf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2023 | 2023-02-12 | 5 | 2 | Marathi | scan | 1ef8ef9de0bbd38e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2023 | 2023-02-12 | 5 | 1 | English | scan | c4c90d929ca69140 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/English/5_ENGLISH_1.pdf |
| Feb 2023 | 2023-02-12 | 5 | 2 | English | scan | f3fd0214715bc5b6 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/English/5_ENGLISH_2_REVISED.pdf |
| Feb 2023 | 2023-02-12 | 5 | 1 | Semi-English (Marathi) | scan | afb5adc5b5bb514e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Feb 2023 | 2023-02-12 | 5 | 2 | Semi-English (Marathi) | scan | fdb5c116de84a43c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Feb 2023 | 2023-02-12 | 8 | 1 | Marathi | scan | 21ad2069c84433bf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Feb 2023 | 2023-02-12 | 8 | 2 | Marathi | scan | a1d0e8e8b0568d7a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Feb 2023 | 2023-02-12 | 8 | 1 | English | scan | c74cc6953bee6174 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2023 | 2023-02-12 | 8 | 2 | English | scan | 24c6aabd2974076f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2023 | 2023-02-12 | 8 | 1 | Semi-English (Marathi) | scan | 8c8a752214ad6ba4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Feb 2023 | 2023-02-12 | 8 | 2 | Semi-English (Marathi) | scan | eac1a46da65cd327 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_2.pdf |
| Jul 2022 | 2022-07-31 | 5 | 1 | Marathi | scan | 323f9e68ead51249 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Jul 2022 | 2022-07-31 | 5 | 2 | Marathi | scan | 3dc5e6eb9f5db8da | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Jul 2022 | 2022-07-31 | 5 | 1 | English | scan | a00ce7d6c148bdcf | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/English/5_ENGLISH_1.pdf |
| Jul 2022 | 2022-07-31 | 5 | 2 | English | scan | aa542df28a8271c4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/English/5_ENGLISH_2.pdf |
| Jul 2022 | 2022-07-31 | 5 | 1 | Semi-English (Marathi) | scan | 1e0c62340cf8ce6c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Jul 2022 | 2022-07-31 | 5 | 2 | Semi-English (Marathi) | scan | ecb12aeeab3fe755 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Jul 2022 | 2022-07-31 | 8 | 1 | Marathi | scan | be7ae471018e7bdc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Jul 2022 | 2022-07-31 | 8 | 2 | Marathi | scan | 9277f23761138855 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Jul 2022 | 2022-07-31 | 8 | 1 | English | scan | ea1cb9d79c73517a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/English/8_ENGLISH_1.pdf |
| Jul 2022 | 2022-07-31 | 8 | 2 | English | scan | 992951b8afdec7e9 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/English/8_ENGLISH_2.pdf |
| Jul 2022 | 2022-07-31 | 8 | 1 | Semi-English (Marathi) | scan | 7f59559c462819da | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Jul 2022 | 2022-07-31 | 8 | 2 | Semi-English (Marathi) | scan | 49598162f54031b1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_2.pdf |
| Aug 2021 | 2021-08-12 | 5 | 1 | Marathi | scan | 2a8efe372556397c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Aug 2021 | 2021-08-12 | 5 | 2 | Marathi | scan | 733df1afdda823cb | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Aug 2021 | 2021-08-12 | 5 | 1 | English | scan | 2bba807855e411a1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/English/5_ENGLISH_1.pdf |
| Aug 2021 | 2021-08-12 | 5 | 2 | English | scan | ada20abc59150576 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/English/5_ENGLISH_2.pdf |
| Aug 2021 | 2021-08-12 | 5 | 1 | Semi-English (Marathi) | scan | fcc41c713b2ec6a5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Aug 2021 | 2021-08-12 | 5 | 2 | Semi-English (Marathi) | scan | eec90d2b1172fd4f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Aug 2021 | 2021-08-12 | 8 | 1 | Marathi | scan | 8afec4e2527045d8 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Aug 2021 | 2021-08-12 | 8 | 2 | Marathi | scan | 87c827f1143583ac | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Aug 2021 | 2021-08-12 | 8 | 1 | English | scan | 1dcdff28e525d3d5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/English/8_ENGLISH_1.pdf |
| Aug 2021 | 2021-08-12 | 8 | 2 | English | scan | fa117b8e4c46dfc5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/English/8_ENGLISH_2.pdf |
| Aug 2021 | 2021-08-12 | 8 | 1 | Semi-English (Marathi) | scan | 7c7b1f9e395417a9 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Aug 2021 | 2021-08-12 | 8 | 2 | Semi-English (Marathi) | scan | 915d4b03b0f2da49 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2021/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_2.pdf |
| Feb 2020 | 2020-02-16 | 5 | 1 | Marathi | scan | 981b5be2d075e2bc | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2020 | 2020-02-16 | 5 | 2 | Marathi | scan | 4cbfdd694e8b7533 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2020 | 2020-02-16 | 5 | 1 | English | scan | 42b7ee9471368be3 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/English/5_ENGLISH_1_2020.pdf |
| Feb 2020 | 2020-02-16 | 5 | 2 | English | scan | 90d487621a315b9e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/English/5_ENGLISH_2.pdf |
| Feb 2020 | 2020-02-16 | 5 | 1 | Semi-English (Marathi) | scan | 87f25a0601f15dd6 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_1.pdf |
| Feb 2020 | 2020-02-16 | 5 | 2 | Semi-English (Marathi) | scan | 5b876d991ffc3289 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PUP_5th/Semi_English_Marathi/5_SEMI%20MARATHI_2.pdf |
| Feb 2020 | 2020-02-16 | 8 | 1 | Marathi | text PDF | 6bd2d2e7f53cef94 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Feb 2020 | 2020-02-16 | 8 | 2 | Marathi | text PDF | c7e49c1eb634593c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Feb 2020 | 2020-02-16 | 8 | 1 | English | text PDF | 2140d11b88206be3 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2020 | 2020-02-16 | 8 | 2 | English | text PDF | 451ff642b42f43a1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2020 | 2020-02-16 | 8 | 1 | Semi-English (Marathi) | text PDF | ecf15f09f8dc1935 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/Semi_English_Marathi/8_SEMIMARATHI_1_R%20(1).pdf |
| Feb 2020 | 2020-02-16 | 8 | 2 | Semi-English (Marathi) | text PDF | 35541c58076d8ff6 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2020/PSS_8th/Semi_English_Marathi/8_SEMIMARATHI_2.pdf |
| Feb 2019 | 2019-02-24 | 5 | 1 | Marathi | scan | 0ab321cc72ca5038 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2019 | 2019-02-24 | 5 | 2 | Marathi | scan | 34975ee5e1347727 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2019 | 2019-02-24 | 5 | 1 | English | scan | 9dab636b76f72fb7 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/English/5_ENGLISH_1.pdf |
| Feb 2019 | 2019-02-24 | 5 | 2 | English | scan | 2e874b32845e84ab | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/English/5_ENGLISH_2.pdf |
| Feb 2019 | 2019-02-24 | 5 | 1 | Semi-English (Marathi) | scan | 51d011032ebc7ca1 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/Semi_English_Marathi/5_SEMIMARATHI_1.pdf |
| Feb 2019 | 2019-02-24 | 5 | 2 | Semi-English (Marathi) | scan | 4640c51623f37506 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PUP_5th/Semi_English_Marathi/5_SEMIMARATHI_2.pdf |
| Feb 2019 | 2019-02-24 | 8 | 1 | Marathi | scan | ac6d03208e9980ad | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/Marathi/8_MARATHI_1.pdf |
| Feb 2019 | 2019-02-24 | 8 | 2 | Marathi | scan | afeae41e6ea5f894 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Feb 2019 | 2019-02-24 | 8 | 1 | English | scan | d2619a08a6444fa0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2019 | 2019-02-24 | 8 | 2 | English | scan | ca8520158abaa10f | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2019 | 2019-02-24 | 8 | 1 | Semi-English (Marathi) | scan | 2f4dc954dc030e75 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/Semi_English_Marathi/8_SEMIMARATHI_1.pdf |
| Feb 2019 | 2019-02-24 | 8 | 2 | Semi-English (Marathi) | scan | 8bf0fbf8969c569e | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2019/PSS_8th/Semi_English_Marathi/8_SEMIMARATHI_2.pdf |
| Feb 2018 | 2018-02-18 | 5 | 1 | Marathi | text PDF | 55ff2796d914a266 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/Marathi/5_MARATHI_1.pdf |
| Feb 2018 | 2018-02-18 | 5 | 2 | Marathi | text PDF | 3dbf9df1cb2065e5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/Marathi/5_MARATHI_2.pdf |
| Feb 2018 | 2018-02-18 | 5 | 1 | English | text PDF | eef83d5ea574676d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/English/5_ENGLISH_1.pdf |
| Feb 2018 | 2018-02-18 | 5 | 2 | English | text PDF | 05ab3cbb0c2c6300 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/English/5_ENGLISH_2.pdf |
| Feb 2018 | 2018-02-18 | 5 | 1 | Semi-English (Marathi) | text PDF | 33f2744e1cc631d2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/Semi_English_Marathi/5_SEMI_MARATHI_1.pdf |
| Feb 2018 | 2018-02-18 | 5 | 2 | Semi-English (Marathi) | text PDF | b3f03d030d00680a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PUP_5th/Semi_English_Marathi/5_SEMI_MARATHI_2.pdf |
| Feb 2018 | 2018-02-18 | 8 | 1 | Marathi | text PDF | 596086716a44af53 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/Marathi/8_MARATHI_1%20(1).pdf |
| Feb 2018 | 2018-02-18 | 8 | 2 | Marathi | text PDF | 087bee1a1ba7259a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/Marathi/8_MARATHI_2%20(1).pdf |
| Feb 2018 | 2018-02-18 | 8 | 1 | English | text PDF | ec8470c14c8e944c | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/English/8_ENGLISH_1.pdf |
| Feb 2018 | 2018-02-18 | 8 | 2 | English | text PDF | dc1785c0ad86e7b0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/English/8_ENGLISH_2.pdf |
| Feb 2018 | 2018-02-18 | 8 | 1 | Semi-English (Marathi) | text PDF | 71e181b4effdb6e5 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/Semi_English_Marathi/8_SEMI%20MARATHI_1.pdf |
| Feb 2018 | 2018-02-18 | 8 | 2 | Semi-English (Marathi) | text PDF | 3c45af9e9dbce0c4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2018/PSS_8th/Semi_English_Marathi/8_SEMI_MARATHI_2.pdf |
| Feb 2017 | 2017-02-26 | 5 | 1 | Marathi | text PDF | 01f4c3060b9b075a | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/Marathi/5MARATHI1.pdf |
| Feb 2017 | 2017-02-26 | 5 | 2 | Marathi | text PDF | 94d53f1f81d6cfd8 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/Marathi/5MARATHI2.pdf |
| Feb 2017 | 2017-02-26 | 5 | 1 | English | text PDF | 52ba0609a3df810d | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/English/5ENGLISH1.pdf |
| Feb 2017 | 2017-02-26 | 5 | 2 | English | text PDF | 6f2c2294d3beab66 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/English/5ENGLISH2.pdf |
| Feb 2017 | 2017-02-26 | 5 | 1 | Semi-English (Marathi) | text PDF | 789785696629de25 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/Semi_English_Marathi/5SEMIMARATHI1.pdf |
| Feb 2017 | 2017-02-26 | 5 | 2 | Semi-English (Marathi) | text PDF | e4e4d2c13d503ca9 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_5th/Semi_English_Marathi/5SEMIMARATHI2.pdf |
| Feb 2017 | 2017-02-26 | 8 | 1 | Marathi | text PDF | 4d8cbe57081b4158 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/Marathi/8MARATHI1.pdf |
| Feb 2017 | 2017-02-26 | 8 | 2 | Marathi | text PDF | ee02bcb19023eec4 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/Marathi/8MARATHI2.pdf |
| Feb 2017 | 2017-02-26 | 8 | 1 | English | text PDF | b962b3307658c9e0 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/English/8ENGLISH1.pdf |
| Feb 2017 | 2017-02-26 | 8 | 2 | English | text PDF | dbde03a120452df6 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/English/8ENGLISH2.pdf |
| Feb 2017 | 2017-02-26 | 8 | 1 | Semi-English (Marathi) | text PDF | 2c29c16731c8b024 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/Semi_English_Marathi/8SEMIMARATHI1.pdf |
| Feb 2017 | 2017-02-26 | 8 | 2 | Semi-English (Marathi) | text PDF | 5a79504ef0e5cbbb | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2017/PSS_8th/Semi_English_Marathi/8SEMIMARATHI2.pdf |
