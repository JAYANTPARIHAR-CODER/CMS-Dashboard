/**
 * Phase C pre-integration audit: match workbook routes (country-seo.json)
 * against real app routes (public page files + slug registries).
 * Writes scripts/country-route-match.json. No app code touched.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const seo = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/country-seo.json"), "utf8"));

function keysFromTs(file) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  // Match both `  "slug": {` and `  slugname: {` key styles.
  const re = /^  "?([a-z0-9][a-z0-9-]*)"?: \{$/gm;
  const out = [];
  let m;
  while ((m = re.exec(src))) out.push(m[1]);
  return out;
}

const slugs = {
  services: keysFromTs("src/lib/services.ts"),
  products: keysFromTs("src/lib/products.ts"),
  industries: keysFromTs("src/lib/industries.ts"),
  technology: keysFromTs("src/lib/technology.ts"),
  "use-cases": keysFromTs("src/lib/use-cases.ts"),
};

// Walk (public) pages
const pubRoot = path.join(ROOT, "src/app/(public)");
const staticRoutes = [];
const dynamicBases = [];
function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel + "/" + e.name;
    if (e.isDirectory()) walk(p, r);
    else if (e.name === "page.tsx") {
      const segs = r.split("/").filter(Boolean).slice(0, -1);
      if (segs.some((s) => s.startsWith("[") && s.endsWith("]"))) {
        dynamicBases.push("/" + segs.filter((s) => !(s.startsWith("[") && s.endsWith("]"))).join("/"));
      } else {
        staticRoutes.push("/" + segs.join("/"));
      }
    }
  }
}
walk(pubRoot, "");
const staticSet = new Set(staticRoutes.map((r) => (r === "/" ? "/" : r)));

function routeExists(route) {
  // Workbook byRoute keys may retain the /{cc} prefix when the source URL lacked
  // a /{lang} segment (e.g. https://obrive.com/ca/services/x on non-AU sheets,
  // and all /in/* rows). Strip a leading known country token for matching
  // purposes only; the stored canonical URL is still validated separately.
  // "in" is included so /in/* rows normalize for reporting even though the
  // app 301s /in -> obrive.in (consumption stays blocked in country-seo.ts).
  let r = route;
  const m = r.match(/^\/(us|ca|mx|br|uae|cn|sa|qa|bh|uk|de|fr|nl|ch|se|es|it|ru|sg|au|nz|jp|kr|my|id|th|za|in)(\/|$)/);
  if (m) r = r.slice(m[1].length + 1) || "/";
  if (!r.startsWith("/")) r = "/" + r;
  if (staticSet.has(r)) return { kind: "static", normalized: r };
  for (const b of dynamicBases) {
    if (r === b) return { kind: "dynamic-base", normalized: r };
    if (r.startsWith(b + "/")) {
      const rest = r.slice(b.length + 1);
      if (!rest.includes("/")) {
        const section = b.slice(1);
        if (slugs[section] && slugs[section].includes(rest)) return { kind: "dynamic-slug", section, slug: rest, normalized: r };
        return { kind: "dynamic-unknown-slug", section, normalized: r };
      }
      // Nested service sub-pages: /services/[slug]/faqs|industries (verified routes)
      const nn = r.match(/^\/(services)\/([^/]+)\/(faqs|industries)$/);
      if (nn && slugs.services.includes(nn[2])) return { kind: "dynamic-nested", base: "/services", slug: nn[2], sub: nn[3], normalized: r };
      return { kind: "dynamic-nested", base: b, normalized: r };
    }
  }
  return null;
}

const matched = [];
const unmatched = [];
for (const [route, locales] of Object.entries(seo.byRoute)) {
  const hit = routeExists(route);
  const countries = Object.keys(locales);
  if (hit) matched.push({ route, ...hit, countries: countries.length, sample: locales[countries[0]].url });
  else unmatched.push({ route, countries: countries.length, sample: locales[countries[0]].url });
}

const report = {
  slugs,
  slugCounts: Object.fromEntries(Object.entries(slugs).map(([k, v]) => [k, v.length])),
  staticRoutes: staticRoutes.sort(),
  dynamicBases: [...new Set(dynamicBases)].sort(),
  matchedCount: matched.length,
  unmatchedCount: unmatched.length,
  matched,
  unmatched,
};
fs.writeFileSync(path.join(ROOT, "scripts/country-route-match.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ matched: matched.length, unmatched: unmatched.length, slugs: report.slugCounts }));
