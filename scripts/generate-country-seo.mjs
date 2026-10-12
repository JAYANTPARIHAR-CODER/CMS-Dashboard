/**
 * Compiles OBRIVE_Country_Wise_SEO.xlsx into src/data/country-seo.json.
 * Source of truth: the workbook. Does not invent rows.
 *
 * Usage: SEO_XLSX=/path/to/workbook.xlsx node scripts/generate-country-seo.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let XLSX;
try {
  XLSX = require("xlsx");
} catch (e) {
  console.error(
    "[country-seo] Missing dependency 'xlsx': " + e.message
  );
  process.exit(2);
}

// Workbook path: SEO_XLSX env var, else repo-adjacent workbooks, else the
// original analyst download path (last resort so `npm run seo:all` keeps
// working on the source machine). No values are invented; missing file fails.
const CANDIDATES = [
  process.env.SEO_XLSX,
  path.join(process.cwd(), "OBRIVE_Country_Wise_SEO.xlsx"),
  path.join(process.cwd(), "..", "OBRIVE_Country_Wise_SEO.xlsx"),
  "C:\\Users\\JAYANT\\Downloads\\OBRIVE_Country_Wise_SEO.xlsx",
].filter(Boolean);
function resolveXlsxPath() {
  for (const p of CANDIDATES) {
    try {
      if (p && fs.existsSync(p)) return p;
    } catch {}
  }
  console.error(
    "[country-seo] Workbook not found. Set SEO_XLSX=/path/to/OBRIVE_Country_Wise_SEO.xlsx"
  );
  process.exit(2);
}
const XLSX_PATH = resolveXlsxPath();
const OUT = path.join(process.cwd(), "src", "data", "country-seo.json");

// Explicit verified mapping: workbook sheet name -> app country code.
// Verified vs "01 Country Index" + src/config/countries.ts (uk/uae tokens).
// NOTE: "IN - India" rows conflict with /in -> obrive.in 301 (flagged in stats).
const SHEET_MAP = {
  "AU - Australia": "au",
  "BH - Bahrain": "bh",
  "BR - Brazil": "br",
  "CA - Canada": "ca",
  "CH - Switzerland": "ch",
  "CN - China": "cn",
  "DE - Germany": "de",
  "ES - Spain": "es",
  "FR - France": "fr",
  "ID - Indonesia": "id",
  "IN - India": "in",
  "IT - Italy": "it",
  "JP - Japan": "jp",
  "KR - South Korea": "kr",
  "MX - Mexico": "mx",
  "MY - Malaysia": "my",
  "NL - Netherlands": "nl",
  "NZ - New Zealand": "nz",
  "QA - Qatar": "qa",
  "SA - Saudi Arabia": "sa",
  "SE - Sweden": "se",
  "SG - Singapore": "sg",
  "TH - Thailand": "th",
  "UAE - United Arab Emirates": "uae",
  "UK - United Kingdom": "uk",
  "US - United States": "us",
  "ZA - South Africa": "za",
};

function cell(v) {
  if (v == null) return "";
  return String(v).replace(/\s+/g, " ").trim();
}

function splitKeywords(v) {
  const raw = cell(v);
  if (!raw) return [];
  return raw
    .split(/[;,\n|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 24);
}

function routeFromUrl(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    // /{cc}/{lang}/rest -- cc is 2-3 letters (incl. uae), lang is 2 letters
    if (
      parts.length >= 2 &&
      /^[a-z]{2,3}$/i.test(parts[0]) &&
      /^[a-z]{2}$/i.test(parts[1])
    ) {
      return "/" + parts.slice(2).join("/");
    }
    if (parts.length === 1 && /^[a-z]{2,3}$/i.test(parts[0])) return "/";
    return u.pathname.replace(/\/$/, "") || "/";
  } catch {
    return "";
  }
}

function parseFaqs(row) {
  const faqs = [];
  for (let n = 1; n <= 3; n++) {
    const q = cell(row[`FAQ ${n} Question`]);
    const a = cell(row[`FAQ ${n} Answer`]);
    if (q && a) faqs.push({ q, a });
  }
  return faqs;
}

const wb = XLSX.readFile(XLSX_PATH);
const byRoute = {};
const stats = {
  sheets: 0,
  rows: 0,
  skipped: 0,
  missingSheets: [],
  extraSheets: [],
  perCountry: {},
  duplicates: [],
  invalid: [],
  conflicts: [],
};

// Warn about workbook sheets that are not mapped (e.g. index sheet is expected).
for (const name of wb.SheetNames) {
  if (name === "01 Country Index") continue;
  if (!Object.hasOwn(SHEET_MAP, name)) stats.extraSheets.push(name);
}

for (const [sheetName, country] of Object.entries(SHEET_MAP)) {
  const sheet = wb.Sheets[sheetName];
  if (!sheet) {
    stats.missingSheets.push(sheetName);
    continue;
  }
  stats.sheets += 1;
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  let kept = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const excelRow = i + 2;
    const url = cell(row.URL);
    const locale = cell(row.Locale);
    const title = cell(row["Meta Title"]);
    const description = cell(row["Meta Description"]);
    // Skip fully blank filler rows (intentionally excluded) vs invalid rows.
    if (!url && !title && !description && !locale) {
      stats.skipped += 1;
      continue;
    }
    const missing = [];
    if (!url) missing.push("URL");
    if (!locale) missing.push("Locale");
    if (!title) missing.push("Meta Title");
    if (!description) missing.push("Meta Description");
    // Normalize + validate URL without changing meaning; never invent values.
    if (url && !/^https?:\/\//i.test(url)) missing.push("URL(malformed)");
    if (missing.length) {
      stats.skipped += 1;
      stats.invalid.push({ sheet: sheetName, row: excelRow, url: url || "(blank)", missing });
      continue;
    }
    const route = routeFromUrl(url) || "/";
    const lang = locale.toLowerCase().split("-")[0] || "en";
    const canonical = cell(row.Canonical) || url;
    const robots = cell(row["Robots Meta"]) || "index, follow";
    const entry = {
      country,
      sheet: sheetName,
      lang,
      locale,
      url,
      route,
      pageType: cell(row["Page Type"]),
      focus: cell(row["Topic / Page Focus"]),
      title,
      description,
      keywords: splitKeywords(row["Editorial Meta Keywords"]),
      secondaryKeywords: cell(row["Secondary Keywords"]),
      longTailKeywords: cell(row["Long-Tail Keywords"]),
      primaryKeyword: cell(row["Primary Keyword"]),
      searchIntent: cell(row["Search Intent"]),
      canonical,
      hreflangGuidance: cell(row["Hreflang Guidance"]),
      robots,
      h1: cell(row.H1),
      h2Structure: cell(row["H2 Structure"]),
      h3Structure: cell(row["H3 Structure"]),
      schema: cell(row["Recommended Schema"]),
      aeoSummary: cell(row["Answer-First AEO Summary"]),
      aeoGeoStrategy: cell(row["AEO / GEO Strategy"]),
      contentModules: cell(row["Content Modules"]),
      eeatProof: cell(row["E-E-A-T / Proof"]),
      internalLinking: cell(row["Internal Linking"]),
      conversionCta: cell(row["Conversion CTA"]),
      countryLocalization: cell(row["Country Localization"]),
      technicalSeo: cell(row["Technical SEO / CWV"]),
      faqs: parseFaqs(row),
    };
    // IN conflict: middleware 301s /in -> obrive.in; flag, do not silently rewrite.
    if (country === "in") {
      stats.conflicts.push({ sheet: sheetName, row: excelRow, url, reason: "IN rows conflict with /in -> obrive.in 301" });
    }
    if (!byRoute[route]) byRoute[route] = {};
    // Duplicate URL/locale: keep first complete row, report conflict.
    const key = `${country}:${lang}`;
    if (!byRoute[route][key]) {
      byRoute[route][key] = entry;
      stats.rows += 1;
      kept += 1;
    } else {
      stats.duplicates.push({ route, key, sheet: sheetName, row: excelRow, url, keptUrl: byRoute[route][key].url });
    }
  }
  stats.perCountry[country] = kept;
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generatedFrom: path.basename(XLSX_PATH), stats, byRoute }));
console.log(JSON.stringify({ out: OUT, ...stats, routes: Object.keys(byRoute).length }, null, 2));

// Fail loudly on critical validation: zero import or any missing mapped sheet.
const critical = [];
if (stats.sheets === 0) critical.push("no mapped sheets found");
if (stats.rows === 0) critical.push("zero rows imported");
if (stats.missingSheets.length) critical.push(`missing sheets: ${stats.missingSheets.join(", ")}`);
if (critical.length) {
  console.error("[country-seo] CRITICAL: " + critical.join("; "));
  process.exit(1);
}
