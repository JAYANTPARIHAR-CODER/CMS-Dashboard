import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { SolutionTemplate } from "@/components/pages/services/SolutionTemplate";
import { COUNTRIES, SUPPORTED_COUNTRIES } from "@/config/countries";
import { getTechnologyData, getTechnologySlugs } from "@/lib/technology";

function getAlternates(slug: string) {
  const activeCountries = SUPPORTED_COUNTRIES.filter(
    (code) => COUNTRIES[code].isProductionReady,
  );
  const langs: Record<string, string> = {
    "x-default": `https://obrive.com/technology/${slug}`,
  };
  for (const code of activeCountries) {
    langs[COUNTRIES[code].hreflang] =
      `https://obrive.com/${code}/technology/${slug}`;
  }
  return {
    canonical: `https://obrive.com/technology/${slug}`,
    languages: langs,
  };
}

interface TechnologyPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getTechnologySlugs().map((slug: string) => ({ slug }));
}

import { countrySeoOverride, resolveTechnologyMetadata } from "@/lib/metadata-resolvers";

export async function generateMetadata(props: any): Promise<Metadata> {
  const slug = (await props.params).slug;
  const base = await resolveTechnologyMetadata(slug);
  const country = await countrySeoOverride(`/technology/${slug}`);
  if (!country.title) return base;
  return { ...base, title: country.title, description: country.description ?? base.description, keywords: (country.keywords as string[] | undefined) ?? base.keywords, openGraph: { ...base.openGraph, title: country.title, description: (country.description as string | undefined) ?? base.description as string | undefined }, twitter: { ...base.twitter, title: country.title, description: (country.description as string | undefined) ?? base.description as string | undefined } };
}

export default async function TechnologyPage({ params }: TechnologyPageProps) {
  const { slug } = await params;
  const technologyData = getTechnologyData(slug);

  if (!technologyData) {
    notFound();
    return null;
  }

  return (
    <>
      {/* WebPage Schema Markup mirroring Solutions/Industries pattern */}
      <Script
        id={`${slug}-schema`}
        type="application/ld+json"
        strategy="afterInteractive"
      >
        {JSON.stringify([
          {
            "@context": "https://schema.org/",
            "@type": "WebPage",
            "@id": `https://obrive.com/technology/${slug}`,
            url: `https://obrive.com/technology/${slug}`,
            name: technologyData.hero.title,
            description: technologyData.hero.description,
            provider: {
              "@type": "Organization",
              name: "Obrive Industries",
              url: "https://obrive.com",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://obrive.com",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Technology",
                item: "https://obrive.com/technology",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: technologyData.hero.title,
                item: `https://obrive.com/technology/${slug}`,
              },
            ],
          },
        ])}
      </Script>
      <SolutionTemplate
        slug={slug}
        hero={technologyData.hero}
        keyBenefits={technologyData.keyBenefits}
        howItWorks={technologyData.howItWorks}
        workflowStepsSidebar={technologyData.workflowStepsSidebar}
        sidebarLinks={technologyData.sidebarLinks}
        serviceSections={technologyData.serviceSections}
      />
    </>
  );
}
