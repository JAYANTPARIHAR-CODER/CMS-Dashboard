import type { StaticImageData } from "next/image";
import { IMAGES } from "@/assets/images";
import {
  THREE_D_DESIGN_FAQ_META,
  THREE_D_DESIGN_FAQS,
  THREE_D_DESIGN_HERO,
  THREE_D_DESIGN_KEY_BENEFITS,
  THREE_D_DESIGN_PROCESS_STEPS,
  THREE_D_DESIGN_SERVICE_SECTIONS,
  THREE_D_DESIGN_SIDEBAR_LINKS,
} from "@/constants/pages/services/3d-design-development";
import {
  AEO_SERVICE_FAQS,
  AEO_SERVICE_FAQS_META,
  AEO_SERVICE_HERO,
  AEO_SERVICE_KEY_BENEFITS,
  AEO_SERVICE_PROCESS_STEPS,
  AEO_SERVICE_SERVICE_SECTIONS,
  AEO_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/aeo-service";
import {
  AI_CONSULTING_HERO,
  AI_CONSULTING_KEY_BENEFITS,
  AI_CONSULTING_PROCESS_STEPS,
  AI_CONSULTING_SERVICE_SECTIONS,
  AI_CONSULTING_SIDEBAR_LINKS,
} from "@/constants/pages/services/ai-consulting";
import {
  AR_DEVELOPMENT_FAQS,
  AR_DEVELOPMENT_FAQS_META,
  AR_DEVELOPMENT_HERO,
  AR_DEVELOPMENT_KEY_BENEFITS,
  AR_DEVELOPMENT_PROCESS_STEPS,
  AR_DEVELOPMENT_SERVICE_SECTIONS,
  AR_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/ar-development";
import {
  CONTENT_MARKETING_SERVICE_HERO,
  CONTENT_MARKETING_SERVICE_KEY_BENEFITS,
  CONTENT_MARKETING_SERVICE_PROCESS_STEPS,
  CONTENT_MARKETING_SERVICE_SERVICE_SECTIONS,
  CONTENT_MARKETING_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/content-marketing-service";
import {
  GEO_SERVICE_FAQS,
  GEO_SERVICE_FAQS_META,
  GEO_SERVICE_HERO,
  GEO_SERVICE_KEY_BENEFITS,
  GEO_SERVICE_PROCESS_STEPS,
  GEO_SERVICE_SERVICE_SECTIONS,
  GEO_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/geo-service";
import {
  LLM_DEVELOPMENT_FAQS,
  LLM_DEVELOPMENT_FAQS_META,
  LLM_DEVELOPMENT_HERO,
  LLM_DEVELOPMENT_KEY_BENEFITS,
  LLM_DEVELOPMENT_PROCESS_STEPS,
  LLM_DEVELOPMENT_SERVICE_SECTIONS,
  LLM_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/llm-development";
import {
  MIXED_REALITY_DEVELOPMENT_HERO,
  MIXED_REALITY_DEVELOPMENT_KEY_BENEFITS,
  MIXED_REALITY_DEVELOPMENT_PROCESS_STEPS,
  MIXED_REALITY_DEVELOPMENT_SERVICE_SECTIONS,
  MIXED_REALITY_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/mixed-reality-development";
import {
  MOBILE_APP_DESIGN_SERVICE_HERO,
  MOBILE_APP_DESIGN_SERVICE_KEY_BENEFITS,
  MOBILE_APP_DESIGN_SERVICE_PROCESS_STEPS,
  MOBILE_APP_DESIGN_SERVICE_SERVICE_SECTIONS,
  MOBILE_APP_DESIGN_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/mobile-app-design-service";
import {
  MOBILE_APP_DEVELOPMENT_HERO,
  MOBILE_APP_DEVELOPMENT_KEY_BENEFITS,
  MOBILE_APP_DEVELOPMENT_PROCESS_STEPS,
  MOBILE_APP_DEVELOPMENT_SERVICE_SECTIONS,
  MOBILE_APP_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/mobile-app-development";
import {
  OBCREW_SERVICE_FAQS,
  OBCREW_SERVICE_FAQS_META,
  OBCREW_SERVICE_HERO,
  OBCREW_SERVICE_KEY_BENEFITS,
  OBCREW_SERVICE_PROCESS_STEPS,
  OBCREW_SERVICE_SERVICE_SECTIONS,
  OBCREW_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/obcrew-service";
import {
  SEO_SERVICE_HERO,
  SEO_SERVICE_KEY_BENEFITS,
  SEO_SERVICE_PROCESS_STEPS,
  SEO_SERVICE_SERVICE_SECTIONS,
  SEO_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/seo-service";
import {
  SPATIAL_COMPUTING_FAQ_META,
  SPATIAL_COMPUTING_FAQS,
  SPATIAL_COMPUTING_HERO,
  SPATIAL_COMPUTING_KEY_BENEFITS,
  SPATIAL_COMPUTING_PROCESS_STEPS,
  SPATIAL_COMPUTING_SERVICE_SECTIONS,
  SPATIAL_COMPUTING_SIDEBAR_LINKS,
} from "@/constants/pages/services/spatial-computing-development";
import {
  VR_DEVELOPMENT_FAQS,
  VR_DEVELOPMENT_FAQS_META,
  VR_DEVELOPMENT_HERO,
  VR_DEVELOPMENT_KEY_BENEFITS,
  VR_DEVELOPMENT_PROCESS_STEPS,
  VR_DEVELOPMENT_SERVICE_SECTIONS,
  VR_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/vr-development";
import {
  WEB_APP_SAAS_MVP_DEVELOPMENT_HERO,
  WEB_APP_SAAS_MVP_DEVELOPMENT_KEY_BENEFITS,
  WEB_APP_SAAS_MVP_DEVELOPMENT_PROCESS_STEPS,
  WEB_APP_SAAS_MVP_DEVELOPMENT_SERVICE_SECTIONS,
  WEB_APP_SAAS_MVP_DEVELOPMENT_SIDEBAR_LINKS,
} from "@/constants/pages/services/web-app-saas-mvp-development";
import {
  WEBSITE_DESIGN_SERVICE_HERO,
  WEBSITE_DESIGN_SERVICE_KEY_BENEFITS,
  WEBSITE_DESIGN_SERVICE_PROCESS_STEPS,
  WEBSITE_DESIGN_SERVICE_SERVICE_SECTIONS,
  WEBSITE_DESIGN_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/website-design-service";
import {
  WEBSITE_DEVELOPMENT_SERVICE_HERO,
  WEBSITE_DEVELOPMENT_SERVICE_KEY_BENEFITS,
  WEBSITE_DEVELOPMENT_SERVICE_PROCESS_STEPS,
  WEBSITE_DEVELOPMENT_SERVICE_SERVICE_SECTIONS,
  WEBSITE_DEVELOPMENT_SERVICE_SIDEBAR_LINKS,
} from "@/constants/pages/services/website-development-service";
import {
  WHITE_LABEL_FAQS,
  WHITE_LABEL_FAQS_META,
  WHITE_LABEL_HERO,
  WHITE_LABEL_KEY_BENEFITS,
  WHITE_LABEL_PROCESS_STEPS,
  WHITE_LABEL_SERVICE_SECTIONS,
  WHITE_LABEL_SIDEBAR_LINKS,
} from "@/constants/pages/services/white-label-partnerships";
import solutionFaqsRaw from "@/data/solution-faqs.json";
import type {
  ServiceSection,
  SidebarLink,
  WorkflowStep,
} from "@/types/services";

export interface SolutionHero {
  title: string;
  description: string;
  description2: string;
  backgroundImage: string | StaticImageData;
  icon?: React.ComponentType;
  ctaButtons: {
    primary: string;
    secondary: string;
  };
}

export interface SolutionFAQItem {
  question: string;
  answer: string;
}

export interface SolutionFAQCategory {
  title: string;
  items: SolutionFAQItem[];
}

export interface SolutionFAQMeta {
  title: string;
  description?: string;
}

export interface SolutionData {
  slug: string;
  hero: SolutionHero;
  howItWorks?: readonly any[];
  keyBenefits: readonly any[];
  workflowStepsSidebar?: readonly string[];
  faqs?: readonly SolutionFAQCategory[];
  faqMeta?: SolutionFAQMeta;
  sidebarLinks?: readonly SidebarLink[];
  serviceSections?: readonly ServiceSection[];
  processSteps?: readonly WorkflowStep[];
}

const SOLUTIONS_DATA: Record<string, SolutionData> = {
  "llm-development": {
    slug: "llm-development",
    hero: {
      ...LLM_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBNAVI_HERO,
    },
    keyBenefits: LLM_DEVELOPMENT_KEY_BENEFITS,
    faqs: LLM_DEVELOPMENT_FAQS,
    faqMeta: LLM_DEVELOPMENT_FAQS_META,
    sidebarLinks: LLM_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: LLM_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: LLM_DEVELOPMENT_PROCESS_STEPS,
  },
  "obcrew-service": {
    slug: "obcrew-service",
    hero: {
      ...OBCREW_SERVICE_HERO,
      backgroundImage: IMAGES.OBPARK_HERO,
    },
    keyBenefits: OBCREW_SERVICE_KEY_BENEFITS,
    faqs: OBCREW_SERVICE_FAQS,
    faqMeta: OBCREW_SERVICE_FAQS_META,
    sidebarLinks: OBCREW_SERVICE_SIDEBAR_LINKS,
    serviceSections: OBCREW_SERVICE_SERVICE_SECTIONS,
    processSteps: OBCREW_SERVICE_PROCESS_STEPS,
  },
  "augmented-reality-development": {
    slug: "augmented-reality-development",
    hero: {
      ...AR_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBPARK_HERO,
    },
    keyBenefits: AR_DEVELOPMENT_KEY_BENEFITS,
    faqs: AR_DEVELOPMENT_FAQS,
    faqMeta: AR_DEVELOPMENT_FAQS_META,
    sidebarLinks: AR_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: AR_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: AR_DEVELOPMENT_PROCESS_STEPS,
  },
  "virtual-reality-development": {
    slug: "virtual-reality-development",
    hero: {
      ...VR_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBNEST_HERO,
    },
    keyBenefits: VR_DEVELOPMENT_KEY_BENEFITS,
    faqs: VR_DEVELOPMENT_FAQS,
    faqMeta: VR_DEVELOPMENT_FAQS_META,
    sidebarLinks: VR_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: VR_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: VR_DEVELOPMENT_PROCESS_STEPS,
  },
  "3d-design-development": {
    slug: "3d-design-development",
    hero: {
      ...THREE_D_DESIGN_HERO,
      backgroundImage: IMAGES.OBNAVI_HERO,
    },
    keyBenefits: THREE_D_DESIGN_KEY_BENEFITS,
    faqs: THREE_D_DESIGN_FAQS,
    faqMeta: THREE_D_DESIGN_FAQ_META,
    sidebarLinks: THREE_D_DESIGN_SIDEBAR_LINKS,
    serviceSections: THREE_D_DESIGN_SERVICE_SECTIONS,
    processSteps: THREE_D_DESIGN_PROCESS_STEPS,
  },
  "white-label-technology-partnerships": {
    slug: "white-label-technology-partnerships",
    hero: WHITE_LABEL_HERO,
    keyBenefits: WHITE_LABEL_KEY_BENEFITS,
    faqs: WHITE_LABEL_FAQS,
    faqMeta: WHITE_LABEL_FAQS_META,
    sidebarLinks: WHITE_LABEL_SIDEBAR_LINKS,
    serviceSections: WHITE_LABEL_SERVICE_SECTIONS,
    processSteps: WHITE_LABEL_PROCESS_STEPS,
  },
  "spatial-computing-app-development": {
    slug: "spatial-computing-app-development",
    hero: {
      ...SPATIAL_COMPUTING_HERO,
      backgroundImage: IMAGES.OBMOVE_HERO,
    },
    keyBenefits: SPATIAL_COMPUTING_KEY_BENEFITS,
    faqs: SPATIAL_COMPUTING_FAQS,
    faqMeta: SPATIAL_COMPUTING_FAQ_META,
    sidebarLinks: SPATIAL_COMPUTING_SIDEBAR_LINKS,
    serviceSections: SPATIAL_COMPUTING_SERVICE_SECTIONS,
    processSteps: SPATIAL_COMPUTING_PROCESS_STEPS,
  },
  "mixed-reality-development": {
    slug: "mixed-reality-development",
    hero: {
      ...MIXED_REALITY_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBNAVI_HERO,
    },
    keyBenefits: MIXED_REALITY_DEVELOPMENT_KEY_BENEFITS,
    sidebarLinks: MIXED_REALITY_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: MIXED_REALITY_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: MIXED_REALITY_DEVELOPMENT_PROCESS_STEPS,
  },
  "aeo-service": {
    slug: "aeo-service",
    hero: {
      ...AEO_SERVICE_HERO,
      backgroundImage: IMAGES.OBPARK_HERO,
    },
    keyBenefits: AEO_SERVICE_KEY_BENEFITS,
    faqs: AEO_SERVICE_FAQS,
    faqMeta: AEO_SERVICE_FAQS_META,
    sidebarLinks: AEO_SERVICE_SIDEBAR_LINKS,
    serviceSections: AEO_SERVICE_SERVICE_SECTIONS,
    processSteps: AEO_SERVICE_PROCESS_STEPS,
  },
  "ai-consulting": {
    slug: "ai-consulting",
    hero: {
      ...AI_CONSULTING_HERO,
      backgroundImage: IMAGES.OBNEST_HERO,
    },
    keyBenefits: AI_CONSULTING_KEY_BENEFITS,
    sidebarLinks: AI_CONSULTING_SIDEBAR_LINKS,
    serviceSections: AI_CONSULTING_SERVICE_SECTIONS,
    processSteps: AI_CONSULTING_PROCESS_STEPS,
  },
  "content-marketing-service": {
    slug: "content-marketing-service",
    hero: {
      ...CONTENT_MARKETING_SERVICE_HERO,
      backgroundImage: IMAGES.OBNAVI_HERO,
    },
    keyBenefits: CONTENT_MARKETING_SERVICE_KEY_BENEFITS,
    sidebarLinks: CONTENT_MARKETING_SERVICE_SIDEBAR_LINKS,
    serviceSections: CONTENT_MARKETING_SERVICE_SERVICE_SECTIONS,
    processSteps: CONTENT_MARKETING_SERVICE_PROCESS_STEPS,
  },
  "geo-service": {
    slug: "geo-service",
    hero: {
      ...GEO_SERVICE_HERO,
      backgroundImage: IMAGES.OBMOVE_HERO,
    },
    keyBenefits: GEO_SERVICE_KEY_BENEFITS,
    faqs: GEO_SERVICE_FAQS,
    faqMeta: GEO_SERVICE_FAQS_META,
    sidebarLinks: GEO_SERVICE_SIDEBAR_LINKS,
    serviceSections: GEO_SERVICE_SERVICE_SECTIONS,
    processSteps: GEO_SERVICE_PROCESS_STEPS,
  },
  "mobile-app-design-service": {
    slug: "mobile-app-design-service",
    hero: {
      ...MOBILE_APP_DESIGN_SERVICE_HERO,
      backgroundImage: IMAGES.OBPARK_HERO,
    },
    keyBenefits: MOBILE_APP_DESIGN_SERVICE_KEY_BENEFITS,
    sidebarLinks: MOBILE_APP_DESIGN_SERVICE_SIDEBAR_LINKS,
    serviceSections: MOBILE_APP_DESIGN_SERVICE_SERVICE_SECTIONS,
    processSteps: MOBILE_APP_DESIGN_SERVICE_PROCESS_STEPS,
  },
  "mobile-app-development": {
    slug: "mobile-app-development",
    hero: {
      ...MOBILE_APP_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBNEST_HERO,
    },
    keyBenefits: MOBILE_APP_DEVELOPMENT_KEY_BENEFITS,
    sidebarLinks: MOBILE_APP_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: MOBILE_APP_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: MOBILE_APP_DEVELOPMENT_PROCESS_STEPS,
  },
  "seo-service": {
    slug: "seo-service",
    hero: {
      ...SEO_SERVICE_HERO,
      backgroundImage: IMAGES.OBNAVI_HERO,
    },
    keyBenefits: SEO_SERVICE_KEY_BENEFITS,
    sidebarLinks: SEO_SERVICE_SIDEBAR_LINKS,
    serviceSections: SEO_SERVICE_SERVICE_SECTIONS,
    processSteps: SEO_SERVICE_PROCESS_STEPS,
  },
  "web-app-saas-mvp-development": {
    slug: "web-app-saas-mvp-development",
    hero: {
      ...WEB_APP_SAAS_MVP_DEVELOPMENT_HERO,
      backgroundImage: IMAGES.OBMOVE_HERO,
    },
    keyBenefits: WEB_APP_SAAS_MVP_DEVELOPMENT_KEY_BENEFITS,
    sidebarLinks: WEB_APP_SAAS_MVP_DEVELOPMENT_SIDEBAR_LINKS,
    serviceSections: WEB_APP_SAAS_MVP_DEVELOPMENT_SERVICE_SECTIONS,
    processSteps: WEB_APP_SAAS_MVP_DEVELOPMENT_PROCESS_STEPS,
  },
  "website-design-service": {
    slug: "website-design-service",
    hero: {
      ...WEBSITE_DESIGN_SERVICE_HERO,
      backgroundImage: IMAGES.OBPARK_HERO,
    },
    keyBenefits: WEBSITE_DESIGN_SERVICE_KEY_BENEFITS,
    sidebarLinks: WEBSITE_DESIGN_SERVICE_SIDEBAR_LINKS,
    serviceSections: WEBSITE_DESIGN_SERVICE_SERVICE_SECTIONS,
    processSteps: WEBSITE_DESIGN_SERVICE_PROCESS_STEPS,
  },
  "website-development-service": {
    slug: "website-development-service",
    hero: {
      ...WEBSITE_DEVELOPMENT_SERVICE_HERO,
      backgroundImage: IMAGES.OBNEST_HERO,
    },
    keyBenefits: WEBSITE_DEVELOPMENT_SERVICE_KEY_BENEFITS,
    sidebarLinks: WEBSITE_DEVELOPMENT_SERVICE_SIDEBAR_LINKS,
    serviceSections: WEBSITE_DEVELOPMENT_SERVICE_SERVICE_SECTIONS,
    processSteps: WEBSITE_DEVELOPMENT_SERVICE_PROCESS_STEPS,
  },
};

export function getSolutionSlugs(): string[] {
  return Object.keys(SOLUTIONS_DATA);
}

export function getSolutionData(slug: string): SolutionData | null {
  const data = SOLUTIONS_DATA[slug];
  if (!data) return null;

  // Clone data to avoid mutating the static object
  const result = { ...data };

  // Map FAQs dynamically if not present
  if (!result.faqs) {
    const rawFaqs = (solutionFaqsRaw as any)[slug];
    if (rawFaqs) {
      result.faqs = Object.entries(rawFaqs)
        .map(([title, items]) => ({
          title,
          items: Array.isArray(items)
            ? items.map((item) => ({ question: item.q, answer: item.a }))
            : [],
        }))
        .filter((cat) => cat.items.length > 0);
    }
  }

  return result;
}

export function getAllSolutions(): SolutionData[] {
  return getSolutionSlugs().map((slug) => getSolutionData(slug)!);
}
