"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/shared/LocalizedLink";
import { FadeInOnView } from "@/components/shared/motion/GsapMotion";
import Translate from "@/components/shared/Translate";
import type {
  ServiceSection,
  SidebarLink,
  WorkflowStep,
} from "@/types/services";
import SolutionProcessSteps from "./SolutionProcessSteps";
import SolutionServiceSection from "./SolutionServiceSection";

interface SolutionSidebarLayoutProps {
  slug: string;
  sidebarLinks: SidebarLink[];
  serviceSections: ServiceSection[];
  processSteps: WorkflowStep[];
  serviceLabel?: string;
}

const SolutionSidebarLayout = ({
  slug,
  sidebarLinks,
  serviceSections,
  processSteps,
  serviceLabel = "Our Services",
}: SolutionSidebarLayoutProps) => {
  const visibleLinks = sidebarLinks.filter(
    (link) => link.label.trim().toLowerCase() !== serviceLabel.trim().toLowerCase()
  );
  const [activeId, setActiveId] = useState<string>(
    visibleLinks[0]?.id || sidebarLinks[0]?.id || ""
  );
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Intersection observer — highlight active sidebar link on scroll
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    const sectionsToObserve = [...serviceSections.map((s) => s.id)];

    sectionsToObserve.forEach((id) => {
      const el = sectionRefs.current[id];
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveId(id);
          }
        },
        { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [serviceSections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      {/* ── Sidebar + Content ────────────────────────────────────────────── */}
      <div className="flex items-start gap-12 lg:gap-24 xl:gap-32 my-20 max-xl:gap-16 max-lg:flex-col max-lg:items-stretch max-md:my-14 max-sm:my-10">
        {/* Sticky Sidebar */}
        <div className="sticky top-20 self-start max-lg:hidden flex-shrink-0">
          <div className="w-sm">
            <p className="text-xs py-4 px-2">
              <Translate text={serviceLabel} />
            </p>
            {visibleLinks.map((link, index) => (
              <div
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`flex items-center gap-3 py-4 px-2 cursor-pointer hover:bg-primary/10 transition-colors text-xs
                  ${index === 0 ? "border-y" : "border-b"} border-primary/80
                  ${activeId === link.id ? "text-primary font-semibold" : ""}
                `}
              >
                <span>
                  <Translate text={link.label} />
                </span>
              </div>
            ))}
            <div
              onClick={() => {
                const element = document.getElementById("our-process");
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="flex items-center gap-3 py-4 px-2 cursor-pointer hover:bg-primary/10 transition-colors text-xs border-b border-primary/80"
            >
              <span>
                {" "}
                <Translate text="Our Process" />{" "}
              </span>
            </div>
            <Link
              href={`/services/${slug}/industries`}
              className="flex items-center gap-3 py-4 px-2 cursor-pointer hover:bg-primary/10 transition-colors text-xs border-b border-primary/80"
            >
              <Translate text="Industries We Serve" />{" "}
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col gap-8 md:gap-12 lg:gap-16 flex-1 max-lg:gap-8 max-md:gap-6">
          {serviceSections.map((section) => (
            <FadeInOnView key={section.id}>
              <div
                ref={(el) => {
                  sectionRefs.current[section.id] = el;
                }}
              >
                <SolutionServiceSection {...section} />
              </div>
            </FadeInOnView>
          ))}
        </div>
      </div>

      {/* ── Full-Width Process Steps (breaks out of container padding) ───── */}
      <FadeInOnView>
        <div className="w-[100vw] relative left-1/2 -translate-x-1/2">
          <SolutionProcessSteps steps={processSteps} />
        </div>
      </FadeInOnView>
    </div>
  );
};

export default SolutionSidebarLayout;
