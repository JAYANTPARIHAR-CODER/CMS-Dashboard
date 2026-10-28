import type { Metadata } from "next";
import Script from "next/script";
import LlmServicePage from "@/components/pages/services/llm-development/LlmServicePage";

export const metadata: Metadata = {
  title: "Custom LLM Development Services | Obrive",
  description:
    "Custom LLM applications, RAG systems, enterprise knowledge assistants, and autonomous AI agents designed around your business data and workflows.",
  alternates: {
    canonical: "https://obrive.com/services-overview/llm-development",
  },
  openGraph: {
    title: "Custom LLM Development Services | Obrive",
    description:
      "Custom LLM applications, RAG systems, enterprise knowledge assistants, and autonomous AI agents designed around your business data and workflows.",
    url: "https://obrive.com/services-overview/llm-development",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom LLM Development Services | Obrive",
    description:
      "Custom LLM applications, RAG systems, enterprise knowledge assistants, and autonomous AI agents designed around your business data and workflows.",
  },
};

export default function LlmDevelopmentOverviewPage() {
  return (
    <>
      <Script
        id="llm-development-overview-schema"
        type="application/ld+json"
        strategy="afterInteractive"
      >
        {JSON.stringify([
          {
            "@context": "https://schema.org/",
            "@type": "Service",
            "@id": "https://obrive.com/services-overview/llm-development",
            url: "https://obrive.com/services-overview/llm-development",
            name: "Custom LLM Development Services",
            description:
              "Custom LLM applications, RAG systems, enterprise knowledge assistants, and autonomous AI agents designed around your business data and workflows.",
            provider: {
              "@type": "Organization",
              name: "Obrive Industries",
              url: "https://obrive.com",
            },
            serviceType: "Software Development",
            areaServed: "Worldwide",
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
                name: "Services Overview",
                item: "https://obrive.com/services-overview",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: "Custom LLM Development",
                item: "https://obrive.com/services-overview/llm-development",
              },
            ],
          },
        ])}
      </Script>
      <LlmServicePage />
    </>
  );
}
