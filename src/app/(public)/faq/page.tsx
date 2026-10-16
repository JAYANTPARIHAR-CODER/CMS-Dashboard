import type { Metadata } from "next";
import FAQMainClientLayout from "@/components/pages/faq/FAQMainClientLayout";
import mainFaqs from "@/data/main-faqs.json";
import { countrySeoOverride } from "@/lib/metadata-resolvers";

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: "Frequently Asked Questions (FAQs) | Obrive",
    description:
      "Explore comprehensive frequently asked questions about Obrive's digital product development, web design, web development, AI, AR, VR, MR, 3D design, Spatial Computing, pricing, timelines, and services.",
    alternates: {
      canonical: "https://obrive.com/faq",
    },
  };

  // Workbook "/faq" record (AU sheet uses /au/en/faq) wins for
  // title/description/keywords when verified; canonical preserved.
  const country = await countrySeoOverride("/faq");
  if (!country.title) return base;
  return {
    ...base,
    title: country.title,
    description:
      (country.description as string | undefined) ?? base.description,
    keywords: (country.keywords as string[] | undefined) ?? base.keywords,
  };
}

export default function FaqPage() {
  return <FAQMainClientLayout faqs={mainFaqs} />;
}
