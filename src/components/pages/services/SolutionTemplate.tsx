import FONTS from "@/assets/fonts";
import { KeyBenefitsCard } from "@/components/shared/cards/KeyBenefitsCard";
import FullWidthSection from "@/components/shared/layout/FullWidthSection";
import { InfiniteHorizontalScroll } from "@/components/shared/layout/InfiniteHorizontalScroll";
import { FadeInOnView } from "@/components/shared/motion/GsapMotion";
import Translate from "@/components/shared/Translate";
import type {
  ServiceSection,
  SidebarLink,
  WorkflowStep,
} from "@/types/services";
import SolutionSidebarLayout from "./components/SolutionSidebarLayout";
import WorkflowSection from "./components/WorkflowSection";

interface SolutionTemplateProps {
  slug: string;
  hero: {
    title: string;
    description: string;
    description2: string;
  };
  keyBenefits: readonly any[];
  howItWorks?: readonly any[];
  workflowStepsSidebar?: readonly string[];
  sidebarLinks?: readonly SidebarLink[];
  serviceSections?: readonly ServiceSection[];
  processSteps?: readonly WorkflowStep[];
  serviceLabel?: string;
}

export function SolutionTemplate({
  slug,
  hero,
  keyBenefits,
  howItWorks,
  workflowStepsSidebar,
  sidebarLinks,
  serviceSections,
  processSteps,
  serviceLabel,
}: SolutionTemplateProps) {
  return (
    <div>
      <FadeInOnView>
        <FullWidthSection backgroundColor="none">
          <div className="flex mt-24 items-center flex-col gap-12 max-xl:mt-20 max-lg:mt-16 max-md:mt-12 max-sm:mt-16 max-md:gap-8">
            <div className="w-4xl max-xl:w-full">
              <h1
                className={`${FONTS.microgrammaBold.className} text-center text-primary text-7xl max-xl:text-6xl max-lg:text-5xl max-md:text-4xl max-sm:text-3xl`}
              >
                <Translate text={hero.title} />
              </h1>
            </div>
            <div className="flex items-center relative max-xl:w-full max-lg:flex-col max-lg:items-stretch max-lg:gap-6">
              <div className="flex flex-col w-full max-w-[507px] items-start gap-2.5 pt-[25px] pb-2.5 px-2.5 relative self-stretch mt-[-1.00px] mb-[-1.00px] rounded-2xl border-[0.5px] border-solid border-primary/40 max-lg:max-w-none max-md:px-4 max-sm:px-3">
                <div className="flex h-[58px] items-center gap-2.5 p-2.5 relative self-stretch w-full max-md:h-auto max-md:p-2">
                  <div className="relative w-fit mt-[-2.00px] font-normal text-sm text-zinc-500 max-md:text-xs">
                    <Translate text="Overview" />{" "}
                  </div>
                </div>
              </div>

              <div className="inline-flex flex-col items-center justify-center gap-2.5 ps-6 pe-[90px] pt-4 pb-6 relative flex-[0_0_auto] mt-[-1.00px] mb-[-1.00px] rounded-2xl border-[0.5px] border-solid border-primary/40 max-lg:w-full max-lg:px-6 max-lg:py-6 max-md:px-4 max-md:py-5 max-sm:px-3">
                <div className="flex w-full max-w-[804px] items-center justify-center gap-2.5 p-2.5 relative flex-[0_0_auto] max-lg:max-w-none max-lg:p-0">
                  <p className="relative w-full max-w-[804px] mt-[-1.00px] ms-[-4.50px] me-[-4.50px] font-normal text-base tracking-[1.00px] leading-7 max-lg:max-w-none max-lg:m-0 max-md:text-sm max-md:leading-6 max-sm:text-xs">
                    <Translate text={hero.description} />
                    <br />
                    <br />
                    <Translate text={hero.description2} />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </FullWidthSection>
      </FadeInOnView>

      <FadeInOnView>
        <div className="flex gap-10 my-5 max-lg:flex-col max-lg:items-stretch max-md:gap-6 max-md:my-14 max-sm:my-10 relative">
          <InfiniteHorizontalScroll
            speed={25}
            gap={16}
            pauseOnHover={true}
            showNavigation={true}
            className="w-full"
            itemClassName="flex items-stretch max-md:basis-full"
          >
            {keyBenefits?.map((item) => (
              <KeyBenefitsCard key={item.title} {...item} />
            ))}
          </InfiniteHorizontalScroll>
        </div>
      </FadeInOnView>

      <FullWidthSection backgroundColor="none">
        {howItWorks ? (
          <WorkflowSection
            howItWorks={howItWorks}
            workflowStepsSidebar={workflowStepsSidebar}
            sidebarLinks={sidebarLinks as SidebarLink[]}
            serviceSections={serviceSections as ServiceSection[]}
          />
        ) : (
          <SolutionSidebarLayout
            slug={slug}
            sidebarLinks={sidebarLinks as SidebarLink[]}
            serviceSections={serviceSections as ServiceSection[]}
            processSteps={processSteps as WorkflowStep[]}
            serviceLabel={serviceLabel}
          />
        )}
      </FullWidthSection>
    </div>
  );
}
