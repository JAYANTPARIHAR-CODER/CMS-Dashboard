# Phase A - Country-Wise SEO Audit (2026-10-11)

Branch: `feature/country-wise-seo`. Stack: Next.js 15.5 / React 19 / App Router.
Workbook source of truth: `C:\Users\JAYANT\Downloads\OBRIVE_Country_Wise_SEO.xlsx`

## 1. Workbook - VERIFIED

From `scripts/_seo_headers_out.txt` + `scripts/_seo_xlsx_summary.json`:

- 28 sheets = 1x `01 Country Index` (max_row 28 = header + 27 countries) + 27 country sheets.
- Real sheet names with max_row incl header:
  AU-Australia 111, BH-Bahrain 80, BR/CN/DE/ES/FR/ID/IN/IT/JP/KR/MX/MY/NL/NZ/QA/SA/SE/SG/TH/UAE/UK/US/ZA 46 each, plus CA/CH 46.
- Estimated URL rows: AU 110 + BH 79 + 25x45 = 1314. Matches brief. Needs recount in Phase B.
- 40 headers (0-39) VERIFIED: URL, Page Type, Topic/Page Focus, Locale, Primary Keyword,
  Secondary/Long-tail/Semantic/Transactional/Commercial/Informational Keywords, Search Intent,
  Meta Title(12), Meta Description(13), Editorial Meta Keywords(14), Canonical(15),
  Hreflang Guidance(16), Robots Meta(17), H1(18), H2-H6 Structure(19-23),
  Recommended Schema(24), Answer-First AEO Summary(25), AEO/GEO Strategy(26),
  Content Modules(27), E-E-A-T/Proof(28), Internal Linking(29), Conversion CTA(30),
  Competitor Gap(31), FAQ1-3 Q/A(32-37), Technical SEO/CWV(38), Country Localization(39).
- Index headers: Code, Country, Sheet, URL Count, Recommended Locale, Language(s), Currency, Priority Cities.
- Sample AU URLs: `https://obrive.com/au`, `/au/en`, `/au/en/about`, `/career`,
  `/community-forum`, `/contact`, `/faq/...`, `/industries/...`, `/products/...`,
  `/services/...`, `/technology/...`, `/use-cases/...`. Pattern `/{cc}/{lang}/{subpath}`.

## 2. Root cause of zero-row JSON - VERIFIED

- Generator `scripts/generate-country-seo.mjs` SHEETS keys are `US, UK, India, UAE,
  Singapore, Australia, ...` but real sheets are `US - United States`, `IN - India`,
  `AU - Australia`. So `wb.Sheets[name]` misses everything -> sheets:0 rows:0.
- Secondary mismatches (need decision, do not guess):
  Generator expects Norway/Denmark/Finland/Ireland (no such sheets).
  Generator lacks BH-Bahrain / CN-China mapping (workbook HAS them).
  Generator codes UK->gb, UAE->ae but app `src/config/countries.ts` codes are `uk, uae`
  (27 codes: us,ca,mx,br,uae,cn,sa,qa,bh,uk,de,fr,nl,ch,se,es,it,ru,sg,au,nz,jp,kr,my,id,th,za).
  Workbook has IN-India but `src/middleware.ts` 301s `/in*` -> `https://obrive.in`.
  Workbook has no RU sheet but app supports `ru`.
  `xlsx` package required by generator but NOT in package.json deps (verify in Phase B).

## 3. App architecture - VERIFIED (reuse, do not rebuild)

- Routing `src/middleware.ts`: `/{country}/{lang}/{subpath}` rewritten to `/{subpath}`
  with x-obrive-country/language/pathname headers. No [country]/[lang] folder; same
  (public) pages render under header context. Legacy `/{country}/{subpath}` 301 to
  default lang. Bare `/about` = international (header us/en). Geo 307 redirect for
  non-bot users (except default country).
- Metadata: root layout static metadataBase obrive.com + Organization JSON-LD.
  (public)/layout generateMetadata returns noindex only when
  getTranslationStatus()==pending else {}. Page resolvers in services/products/
  industries/technology/use-cases + `src/lib/metadata-resolvers.ts#getAlternates()`
  build canonical `https://obrive.com{base}/{slug}` + languages map
  `COUNTRIES[].hreflang -> https://obrive.com/{code}{base}/{slug}` (NO /{lang} segment:
  conflicts with middleware + workbook `/{code}/{lang}{path}`).
  Resolvers currently IGNORE x-obrive headers (except global/resources pages).
- Sitemap `src/app/sitemap.ts`: production-ready countries x supportedLanguages gated
  by getTranslationStatus()==ready; legal/support emitted once unprefixed. Chunked 20.
- Robots: allow /, disallow api/admin/_next/private. No per-country rules.
- `country-seo.json` consumed NOWHERE. No second SEO system exists.

## 4. Already / partially / missing

- Satisfied (leave unchanged): metadataBase, root OG/Twitter, Organization schema,
  sitemap chunking + gating skeleton, robots base, 404 noindex, middleware rewrites.
- Partial: hreflang exists but URL shape disagrees; canonicals non-localized while
  workbook expects self-canonical localized `https://obrive.com/au/en/...`.
- Missing: workbook-driven per-locale overrides; per-locale validation; BH/CN decision;
  IN-vs-obrive.in resolution; xlsx dep; check scripts.

## 5. Risks needing decision (STOP before Phase B/C)

1. Canonical shape: workbook `/{cc}/{lang}/{path}` vs resolvers `/{code}/{path}`.
   Adopting workbook shape changes indexing.
2. IN-India rows as obrive.com canonicals contradict /in->obrive.in 301.
3. Generator-only NO/DK/FI/IE and missing BH/CN/RU must come from Index + countries.ts.
4. Hreflang x-default differs (sitemap `.../in/en...` vs resolvers non-localized).
5. Workbook lists paths (e.g. /faq/obmove-faq) that may not exist as routes: document,
   never fabricate pages. FAQ schema only for visible content. No CWV claims w/o data.

## Evidence

- generate-country-seo.mjs:17-47 (wrong keys), :14 (hardcoded user path), :88-141 logic.
- _seo_headers_out.txt:351-408 (sheet names), :1-82 (40 headers).
- _seo_xlsx_summary.json (index + AU samples). country-seo.json (0/0/28 missing).
- countries.ts, languages.ts, translations.ts, middleware, sitemap.ts, robots.ts,
  app/layout.tsx, (public)/layout.tsx, metadata-resolvers.ts.
