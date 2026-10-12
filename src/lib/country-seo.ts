import countrySeo from "@/data/country-seo.json";
import { getCountryConfig, isValidCountryCode } from "@/config/countries";

export interface CountrySeoEntry {
  country: string;
  sheet: string;
  lang: string;
  locale: string;
  url: string;
  route: string;
  pageType: string;
  focus: string;
  title: string;
  description: string;
  keywords: string[];
  secondaryKeywords: string;
  longTailKeywords: string;
  primaryKeyword: string;
  searchIntent: string;
  canonical: string;
  hreflangGuidance: string;
  robots: string;
  h1: string;
  h2Structure: string;
  h3Structure: string;
  schema: string;
  aeoSummary: string;
  aeoGeoStrategy: string;
  contentModules: string;
  eeatProof: string;
  internalLinking: string;
  conversionCta: string;
  countryLocalization: string;
  technicalSeo: string;
  faqs: { q: string; a: string }[];
}

type ByRoute = Record<string, Record<string, CountrySeoEntry>>;

// Country tokens that may prefix workbook routes when the source URL lacked
// a /{lang} segment (IN + non-AU sheets). Stripped for matching only;
// canonical strategy itself is intentionally NOT changed in Phase C.
// NOTE: "in" included so /in/* rows normalize for reporting; consumption of
// IN rows stays blocked (middleware 301s /in -> obrive.in).
const CC_PREFIX = /^\/(us|ca|mx|br|uae|cn|sa|qa|bh|uk|de|fr|nl|ch|se|es|it|ru|sg|au|nz|jp|kr|my|id|th|za|in)(\/|$)/;

function normalizeRoute(route: string): string {
  let r = route || "/";
  const m = r.match(CC_PREFIX);
  if (m) r = r.slice(m[1].length + 1) || "/";
  if (!r.startsWith("/")) r = "/" + r;
  return r === "/" ? "/" : r.replace(/\/$/, "");
}

/** Safest lookup: verified existing route + known country + known lang. Never invents values. */
export function getCountrySeoEntry(
  route: string,
  countryHeader: string | null,
  langHeader: string | null
): CountrySeoEntry | null {
  const byRoute = (countrySeo as { byRoute: ByRoute }).byRoute;
  const norm = normalizeRoute(route);
  const locales = byRoute[route] ?? byRoute[norm];
  if (!locales) return null;
  if (!countryHeader || !isValidCountryCode(countryHeader)) return null;
  // India rows are excluded: /in -> obrive.in 301 makes obrive.com canonicals invalid.
  if (countryHeader.toLowerCase() === "in") return null;
  const country = countryHeader.toLowerCase();
  const lang = (langHeader || getCountryConfig(country).defaultLanguage).toLowerCase();
  const entry = locales[`${country}:${lang}`] ?? locales[`${country}:en`];
  if (!entry || !entry.title || !entry.description) return null;
  return entry;
}

/** Robots string from workbook ("index,follow,..." / "noindex") to Next Metadata form. */
export function robotsFromWorkbook(robots: string): { index: boolean; follow: boolean } | undefined {
  const v = (robots || "").toLowerCase();
  if (!v) return undefined;
  // Only honor explicit noindex; never loosen existing index policy.
  if (v.includes("noindex")) return { index: false, follow: v.includes("follow") && !v.includes("nofollow") };
  return undefined;
}
