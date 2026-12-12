# Project memory

## Product intent & audience

- Android app «اصطلاحات پزشکی» (medical terminology dictionary), React Native + Expo + TypeScript, fully offline (airplane-mode safe), all data bundled locally (JSON).
- Persian-speaking users; all UI text in Persian with RTL layout.
- Core features: bilingual (EN/FA) search across terms, partial words, abbreviations, definitions; details view; favorites stored on-device; splash screen prominently showing «ساخته شده توسط طهماسبی».
- Real dataset: **995 unique terms in 50 categories** (user's CSV with BOM, deduped; dedup key = English name + Persian meaning).
- **GFR (eGFR) calculator** — button on home screen next to favorites icon; fully offline.
- **New feature: medication dose calculator («ماشین‌حساب محاسبه دوز دارو»)** — standalone section, educational purpose, never prescribes doses; requires explicit disclaimer that dosing is by physician/valid reference. Built with two modes: educational (user-entered weight/dose, any drug name, dosage form, concentration) and controlled-drug mode (calculation only with valid drug-bank data). Access button «دوز» at top of search screen.

## Brand personality & voice

- Clean, professional, medical tone; all user-facing copy in Persian.

## Visual design & UX direction

- Professional medical aesthetic with teal/green palette.
- RTL layout throughout; Persian text normalization (ی/ي, ک/ك) plus whitespace/case normalization in search.
- Structure: splash/start screen, search (home) tab, favorites tab (AsyncStorage-backed), about tab (shows term/category stats); term details in a modal.
- Ranked search: exact matches above partial matches.
- GFR screen: age, sex, creatinine inputs with unit toggle (mg/dL / µmol/L, factor 88.4); result shows eGFR in mL/min/1.73m², CKD stage G1–G5 with plain-Persian explanation, formula name, full report; buttons: copy (with confirmation), recalculate, home.
- Dose calculator: clear step-by-step fields with units shown beside inputs; result page shows dose per administration, total daily dose, mg→mL conversion for liquids, tablet/capsule count, and the calculation formula in plain Persian; prominent visible safety warnings; clear/reset and recalculate buttons.

## Decisions, constraints & rationale

- No network, login, or remote APIs; assets and data bundled locally.
- Search spans all fields (English term, Persian meaning, abbreviation, category, description); CSV import via one-off script (BOM handling, dedup), no UI changes during import.
- User wants token-efficient, single-pass implementations; avoid rewrites and duplicate files. **User explicitly instructed: do NOT rewrite existing working screens/components — only finish incomplete files and wiring.**
- GFR formula auto-selection: adults (≥18) use CKD-EPI 2021 (no race coefficient); children use Bedside Schwartz (height required). 12 validated tests passed; safety disclaimers included (pregnancy/rapid creatinine changes, neonates/special pediatric cases, G1/G2 alone ≠ CKD, not a substitute for physician judgment).
- Dose calculator safety controls: strict mg/kg/dose vs mg/kg/day distinction; per-dose and daily caps checked with clear over-max warnings; incomplete data halts calculation; drug age minimums enforced (e.g. ibuprofen <6 months blocked); renal/hepatic warnings shown; no guessed or fabricated data — drugs without valid info are labeled «غیرقابل تجویز» and excluded from auto-calculation.
- Independent drug bank seeded with 3 drugs (استامینوفن، ایبوپروفن، آموکسی‌سیلین) incl. concentrations, tablet dose, caps, min age, organ warnings, scientific sources (BNFc, WHO, NICE), and review status.
- 15 dose-calculator tests passed (calculations, dose-type distinction, unit conversion, max-cap warning, age blocking, incomplete-data halt); TypeScript check clean.
- Removed a duplicate expo-clipboard entry that broke the build; build passes cleanly.

## Open questions & assumptions

- Category set driven by the real CSV (50 categories); no further dataset upload expected.
- AsyncStorage assumed sufficient for favorites; SQLite may be needed if dataset grows.
- Dedup rule (English name + Persian meaning) was an assistant choice — unconfirmed by user.
- GFR formula/threshold choices were assistant-driven; user hasn't explicitly confirmed clinical preferences.
- Dose calculator: only 3 drugs seeded; user hasn't specified full drug list or whether more should be added. Patient/hospital use of dose results (vs. educational) not yet clarified beyond the disclaimer requirement.