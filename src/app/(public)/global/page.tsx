import type { Metadata } from "next";
import { headers } from "next/headers";
import GlobalMarketExplorer from "@/components/pages/global/GlobalMarketExplorer";
import Translate from "@/components/shared/Translate";
import {
  DEFAULT_COUNTRY,
  getCountryConfig,
  isValidCountryCode,
} from "@/config/countries";

export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const countryCode = headerList.get("x-obrive-country");
  const config = getCountryConfig(
    isValidCountryCode(countryCode) ? countryCode : DEFAULT_COUNTRY,
  );

  const base: Metadata = {
    title: `Obrive Global — Country & Market Explorer (${config.name}) | One Obrive. Every Market.`,
    description: `Explore the global country and market explorer for Obrive across 26 international markets. Seamlessly connect country, city, industry, solution, product, and resource architectures for ${config.name}.`,
    openGraph: {
      title: `Obrive Global — Country & Market Explorer | One Obrive. Every Market.`,
      description: `Explore the global country and market explorer for Obrive across 26 international markets.`,
      type: "website",
      siteName: "Obrive",
    },
  };

  // Workbook "/global" record wins for title/description when verified.
  const { countrySeoOverride } = await import("@/lib/metadata-resolvers");
  const country = await countrySeoOverride("/global");
  if (!country.title) return base;
  return {
    ...base,
    title: country.title,
    description: (country.description as string | undefined) ?? base.description,
    keywords: (country.keywords as string[] | undefined) ?? base.keywords,
    openGraph: {
      ...base.openGraph,
      title: String(country.title),
      description: String(
        (country.description as string | undefined) ?? base.description ?? ""
      ),
    },
  };
}

export default function GlobalPage() {
  return <GlobalMarketExplorer />;
}
