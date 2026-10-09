import Image from "next/image";
import type { ReactNode } from "react";
import FONTS from "@/assets/fonts";
import {
  CASE_STUDIES_AVATAR,
  CASE_STUDIES_IMAGES,
  CASE_STUDIES_IMAGES_META,
  RESOURCES_BLOG_IMAGES,
  RESOURCES_BLOG_IMAGES_META,
} from "@/assets/images";
import GooglePreferredSource from "@/components/shared/GooglePreferredSource";
import FullWidthSection from "@/components/shared/layout/FullWidthSection";
import Translate from "@/components/shared/Translate";
import { Button } from "@/components/ui/button";
import type { CaseStudyMetadata } from "@/lib/mdx";
import BlogRecommendations from "./BlogRecommendations";
import ResourceBackButton from "./ResourceBackButton";
import ResourceWorkflowSteps from "./ResourceWorkflowSteps";

interface ResourceTemplateProps {
  metadata: CaseStudyMetadata;
  children: ReactNode;
  slug: string;
}

export default function ResourceTemplate({
  metadata,
  children,
  slug,
}: ResourceTemplateProps) {
  return (
    <div>
      {/* hero section */}
      <section>
        <FullWidthSection
          backgroundColor="accent"
          className="pt-20 sm:pt-28 lg:pt-38 pb-16 sm:pb-24 lg:pb-30"
        >
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-20 px-4 sm:px-8 lg:px-13 items-start justify-between">
            <div className="relative flex flex-col gap-4 w-full lg:min-w-[400px] lg:max-w-[500px]">
              <div className="w-full max-sm:w-[300px] max-sm:h-[300px] h-64 sm:h-80 lg:h-90 rounded-2xl overflow-hidden relative">
                {(() => {
                  const blogImage =
                    RESOURCES_BLOG_IMAGES[
                      slug as keyof typeof RESOURCES_BLOG_IMAGES
                    ];
                  const blogImageMeta =
                    RESOURCES_BLOG_IMAGES_META[
                      slug as keyof typeof RESOURCES_BLOG_IMAGES_META
                    ];
                  const heroKey = metadata?.heroImage as
                    | keyof typeof CASE_STUDIES_IMAGES
                    | undefined;

                  let fallbackHero:
                    | string
                    | (typeof CASE_STUDIES_IMAGES)[keyof typeof CASE_STUDIES_IMAGES]
                    | undefined;
                  if (heroKey && CASE_STUDIES_IMAGES[heroKey]) {
                    fallbackHero = CASE_STUDIES_IMAGES[heroKey];
                  } else if (
                    typeof metadata?.heroImage === "string" &&
                    metadata.heroImage.startsWith("/")
                  ) {
                    fallbackHero = metadata.heroImage;
                  }

                  const heroSrc = blogImage ?? fallbackHero;
                  const altText = blogImage
                    ? blogImageMeta?.alt || metadata.title
                    : (heroKey && CASE_STUDIES_IMAGES_META[heroKey]?.alt) ||
                      metadata.title;
                  if (!heroSrc) return null;
                  return (
                    <Image
                      src={heroSrc}
                      alt={altText}
                      fill
                      className="object-cover pointer-events-none"
                      priority
                    />
                  );
                })()}
              </div>
            </div>

            <div className="space-y-4 lg:space-y-6 w-full lg:relative lg:top-10">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <Button
                  className="text-[10px] rounded-full w-fit"
                  variant={"outline"}
                  size={"sm"}
                >
                  <Translate text={metadata.postType || "CASE STUDY"} />
                </Button>
                <span className="text-sm font-medium text-secondary ms-4">
                  <Translate text={metadata.date} />
                </span>
              </div>

              <h1
                className={`${FONTS.microgrammaBold.className} text-2xl sm:text-3xl lg:text-4xl xl:text-5xl text-secondary leading-tight`}
              >
                <Translate text={metadata.title} />
              </h1>

              <blockquote className="text-sm sm:text-base lg:text-lg text-slate-700 leading-relaxed">
                {(() => {
                  const quote = metadata?.quote || "";
                  const prefix = "Disclaimer:";
                  if (quote.startsWith(prefix)) {
                    return (
                      <>
                        <span className={`${FONTS.microgrammaBold.className}`}>
                          <Translate text="Disclaimer" />{" "}
                        </span>
                        <Translate text={quote.slice(prefix.length)} />
                      </>
                    );
                  }
                  return <Translate text={quote} />;
                })()}
              </blockquote>

              <div className="flex items-center gap-3 pt-2 sm:pt-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 overflow-hidden bg-slate-300 rounded-full flex items-center justify-center text-slate-600 text-xs">
                  <Image
                    src={CASE_STUDIES_AVATAR[metadata.avatar]}
                    alt="avatar"
                    width={48}
                    height={48}
                    className="object-contain"
                    priority
                  />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm sm:text-base">
                    <Translate text={metadata.author} />
                  </p>
                </div>
              </div>

              {/*
                Google Preferred Sources widget — editorial/resource detail placement.
                Domain-level eligibility (obrive.com) is determined by Google.
                When Google's script does not render a widget, this collapses to zero height.
              */}
              <div className="pt-2">
                <GooglePreferredSource theme="light" />
              </div>
            </div>
          </div>
        </FullWidthSection>
      </section>

      <FullWidthSection backgroundColor="none">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-20 xl:gap-40 my-8 sm:my-16 lg:my-20 px-4 sm:px-8 lg:px-0">
          {/* workflow steps sidebar */}
          {metadata.workflowSteps && metadata.workflowSteps.length > 0 && (
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="mb-4">
                <ResourceBackButton />
              </div>
              <ResourceWorkflowSteps steps={metadata.workflowSteps} />
            </div>
          )}

          {/* Back button fallback when no sidebar */}
          {(!metadata.workflowSteps || metadata.workflowSteps.length === 0) && (
            <div>
              <ResourceBackButton />
            </div>
          )}

          <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10 flex-1">
            {/* MDX Content */}
            <div
              className="max-w-none lg:pe-8 xl:pe-16 flex flex-col gap-6 sm:gap-8 lg:gap-10"
              data-resource-content
            >
              {children}
            </div>
          </div>
        </div>
      </FullWidthSection>

      {/* Blog Recommendations */}
      <BlogRecommendations currentSlug={slug} maxRecommendations={2} />
    </div>
  );
}
