import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { COUNTRIES, SUPPORTED_COUNTRIES } from "@/config/countries";
import { getIndustrySlugs } from "@/lib/industries";
import {
  getAllCaseStudySlugs,
  getAllCompanyInfoSlugs,
  getAllFAQSlugs,
} from "@/lib/mdx";
import { getProductSlugs } from "@/lib/products";
import { getSolutionSlugs } from "@/lib/services";
import { getTechnologySlugs } from "@/lib/technology";
import { getUseCaseSlugs } from "@/lib/use-cases";

export const dynamic = "force-dynamic";

type BasePath = {
  path: string;
  priority: number;
  changeFreq: any;
  isLegalOrSupport?: boolean;
};

async function getAllBasePaths(): Promise<BasePath[]> {
  const basePaths: BasePath[] = [];

  // Static
  [
    "",
    "/about",
    "/site-map",
    "/servicecharges",
    "/contact",
    "/global",
    "/community-forum",
    "/services",
    "/faq",
    "/resources",
  ].forEach((p) =>
    basePaths.push({
      path: p,
      priority: p === "" ? 1.0 : 0.8,
      changeFreq: p === "" ? "weekly" : "monthly",
    }),
  );

  // Products
  getProductSlugs().forEach((s) =>
    basePaths.push({
      path: `/products/${s}`,
      priority: 0.9,
      changeFreq: "weekly",
    }),
  );

  // Solutions
  getSolutionSlugs().forEach((s) =>
    basePaths.push({
      path: `/services/${s}`,
      priority: 1.0,
      changeFreq: "weekly",
    }),
  );

  // Industries
  getIndustrySlugs().forEach((s) =>
    basePaths.push({
      path: `/industries/${s}`,
      priority: 0.9,
      changeFreq: "weekly",
    }),
  );

  // Use Cases
  getUseCaseSlugs().forEach((s) =>
    basePaths.push({
      path: `/use-cases/${s}`,
      priority: 0.9,
      changeFreq: "weekly",
    }),
  );

  // Technology
  getTechnologySlugs().forEach((s) =>
    basePaths.push({
      path: `/technology/${s}`,
      priority: 0.9,
      changeFreq: "weekly",
    }),
  );

  // Resources
  const caseStudySlugs = await getAllCaseStudySlugs();
  const { getAllBlogs } = await import("@/lib/blogs");
  const { getAllCaseStudySlugs: getAllJsonCaseStudySlugs } = await import(
    "@/lib/case-studies"
  );
  const allResourceSlugs = [
    ...caseStudySlugs,
    ...getAllBlogs().map((b) => b.slug),
    ...getAllJsonCaseStudySlugs(),
  ];
  allResourceSlugs
    .filter((s) => s !== "index")
    .forEach((s) =>
      basePaths.push({
        path: `/resources/${s}`,
        priority: 0.7,
        changeFreq: "monthly",
      }),
    );

  // FAQ
  const faqSlugs = await getAllFAQSlugs();
  faqSlugs
    .filter((s) => s !== "index")
    .forEach((s) =>
      basePaths.push({
        path: `/faq/${s}`,
        priority: 0.6,
        changeFreq: "monthly",
      }),
    );

  // Legal
  const legalSlugs = await getAllCompanyInfoSlugs("legal");
  legalSlugs
    .filter((s) => s !== "index")
    .forEach((s) =>
      basePaths.push({
        path: `/legal/${s}`,
        priority: 0.4,
        changeFreq: "yearly",
        isLegalOrSupport: true,
      }),
    );

  // Support
  const supportSlugs = await getAllCompanyInfoSlugs("support");
  supportSlugs
    .filter((s) => s !== "index")
    .forEach((s) =>
      basePaths.push({
        path: `/support/${s}`,
        priority: 0.5,
        changeFreq: "monthly",
        isLegalOrSupport: true,
      }),
    );

  return basePaths;
}

const activeCountries = SUPPORTED_COUNTRIES.filter(
  (code) => COUNTRIES[code].isProductionReady,
);

const makeAlternates = (subpath: string) => {
  const cleanSubpath = subpath.replace(/\/+/g, "/");
  const langs: Record<string, string> = {
    "x-default": `https://obrive.com${cleanSubpath}`,
    en: `https://obrive.com${cleanSubpath}`,
    "en-IN": `https://obrive.in${cleanSubpath}`,
  };

  for (const code of activeCountries) {
    if (code === "in") continue;
    const config = COUNTRIES[code];
    const regionCode =
      code === "uk" ? "GB" : code === "uae" ? "AE" : code.toUpperCase();

    for (const lang of config.supportedLanguages) {
      const hrefLangKey = `${lang}-${regionCode}`;
      if (code === "us" && lang === "en") {
        langs[hrefLangKey] = `https://obrive.com/us/en${cleanSubpath}`;
      } else {
        langs[hrefLangKey] =
          `https://obrive.com/${code}/${lang}${cleanSubpath}`;
      }
    }
  }

  return { languages: langs };
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") || headerList.get("host") || "";
  const isIndiaDomain = host.includes("obrive.in");
  const baseUrl = isIndiaDomain ? "https://obrive.in" : "https://obrive.com";

  const allPaths = await getAllBasePaths();
  const pages: MetadataRoute.Sitemap = [];

  for (const { path, priority, changeFreq, isLegalOrSupport } of allPaths) {
    if (isLegalOrSupport) {
      pages.push({
        url: `${baseUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: changeFreq,
        priority: priority,
      });
    } else {
      pages.push({
        url: `${baseUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: changeFreq,
        priority: priority,
        alternates: makeAlternates(path),
      });
    }
  }

  return pages;
}
