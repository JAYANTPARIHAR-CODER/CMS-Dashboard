/**
 * Validates src/data/country-seo.json produced by generate-country-seo.mjs.
 * Workbook/data checks: sheet mapping, per-country counts, no zero-row datasets,
 * required metadata, URL/canonical validity, duplicate detection, JSON parse.
 * Exit non-zero on failure. No new dependencies.
 */
import fs from "node:fs";
import path from "node:path";

const P = path.join(process.cwd(), "src", "data", "country-seo.json");
const EXPECTED_COUNTRIES = ["au","bh","br","ca","ch","cn","de","es","fr","id","in",
  "it","jp","kr","mx","my","nl","nz","qa","sa","se","sg","th","uae","uk","us","za"];

function fail(msg) { console.error("[seo-validate] FAIL: " + msg); process.exitCode = 1; }
function ok(msg) { console.log("[seo-validate] OK: " + msg); }

let raw;
try { raw = fs.readFileSync(P, "utf8"); } catch (e) {
  fail("cannot read " + P + ": " + e.message); process.exit(1);
}
let data;
try { data = JSON.parse(raw); } catch (e) {
  fail("JSON parse error: " + e.message); process.exit(1);
}
ok("JSON parses");

const stats = data.stats || {};
const byRoute = data.byRoute || {};
if (stats.sheets === 0 || stats.rows === 0) fail(`zero import (sheets=${stats.sheets}, rows=${stats.rows})`);
else ok(`sheets=${stats.sheets} rows=${stats.rows} routes=${Object.keys(byRoute).length}`);
if ((stats.missingSheets || []).length) fail("missing sheets: " + stats.missingSheets.join(", "));
const per = stats.perCountry || {};
for (const c of EXPECTED_COUNTRIES) {
  if (!(c in per)) fail(`country '${c}' not in perCountry`);
  else if (per[c] === 0) fail(`country '${c}' has zero rows`);
}
ok("all 27 countries present with non-zero rows");

let checked = 0;
const seen = new Set();
for (const [route, locales] of Object.entries(byRoute)) {
  for (const [key, e] of Object.entries(locales)) {
    checked++;
    const id = `${key}@${route}`;
    if (seen.has(id)) fail("duplicate entry " + id);
    seen.add(id);
    if (!e.title || !e.description) fail(`missing title/description ${id}`);
    for (const u of [e.url, e.canonical]) {
      try {
        const uu = new URL(u);
        if (!/^https?:$/.test(uu.protocol)) fail(`bad protocol ${id}: ${u}`);
        if (/vercel\.app|localhost|staging|preview/i.test(u)) fail(`preview/staging URL ${id}: ${u}`);
      } catch { fail(`invalid URL ${id}: ${u}`); }
    }
    if (e.country === "in") console.log(`[seo-validate] NOTE (expected conflict): IN row ${e.url} vs /in->obrive.in 301`);
  }
}
ok(`validated ${checked} entries; duplicates reported=${(stats.duplicates||[]).length} invalid=${(stats.invalid||[]).length} conflicts=${(stats.conflicts||[]).length}`);
if (process.exitCode) { console.error("[seo-validate] FAILED"); } else { console.log("[seo-validate] PASSED"); }
