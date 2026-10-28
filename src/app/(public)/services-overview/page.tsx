import type { Metadata } from "next";
import FONTS from "@/assets/fonts";
import FullWidthSection from "@/components/shared/layout/FullWidthSection";
import Translate from "@/components/shared/Translate";
import ServicesOverviewContent from "./components/ServicesOverviewContent";

export const metadata: Metadata = {
  title: "Services Overview | Obrive Industries",
  description:
    "Explore Obrive's specialized enterprise engineering solutions, custom LLM development, AI agents, and practical digital product capabilities.",
  alternates: {
    canonical: "https://obrive.com/services-overview",
  },
  openGraph: {
    title: "Services Overview | Obrive Industries",
    description:
      "Explore Obrive's specialized enterprise engineering solutions, custom LLM development, AI agents, and practical digital product capabilities.",
    url: "https://obrive.com/services-overview",
    type: "website",
  },
};

export default function ServicesOverviewPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <FullWidthSection backgroundColor="accent" className="py-10 pt-30">
        <div className="text-center flex flex-col items-center gap-8">
          <div className="text-secondary text-xs font-bold tracking-[0.14em] uppercase mb-4">
            <Translate text="Obrive Services Overview" />
          </div>
          <h1
            className={`${FONTS.microgrammaBold.className} text-secondary sm:leading-20 text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-[90vw] sm:max-w-3xl md:max-w-4xl break-words text-balance`}
          >
            <Translate text="Explore our specialized services." />
          </h1>
          <p className="text-base sm:text-md text-center max-w-3xl px-4 font-medium text-primary/80">
            <Translate text="Discover tailored engineering capabilities, artificial intelligence systems, and enterprise digital solutions designed for real-world business impact." />
          </p>
        </div>
      </FullWidthSection>

      {/* Interactive Services Overview Content */}
      <ServicesOverviewContent />
    </div>
  );
}
