import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { CASE_STUDIES_AVATAR, CASE_STUDIES_IMAGES } from "@/assets/images";

const caseStudiesDirectory = path.join(process.cwd(), "src/content/resources");

const legalDirectory = path.join(process.cwd(), "src/content/legal");

const supportDirectory = path.join(process.cwd(), "src/content/support");

const securityDirectory = path.join(process.cwd(), "src/content/security");

const docsDirectory = path.join(process.cwd(), "src/content/docs");

const faqDirectory = path.join(process.cwd(), "src/content/faq");

const careerDirectory = path.join(process.cwd(), "src/content/career");

export interface CaseStudyMetadata {
  title: string;
  date: string;
  quote: string;
  author: string;
  postType?: string;
  targetCountries?: string[];
  // seo specific fields here
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  // img fields
  heroImage: keyof typeof CASE_STUDIES_IMAGES | string;
  avatar: keyof typeof CASE_STUDIES_AVATAR;
  workflowSteps?: string[];
  impactMetrics?: Array<{
    benefit: string;
    description: string;
  }>;
  additionalTables?: Array<{
    title: string;
    metrics: Array<{
      benefit: string;
      description: string;
    }>;
  }>;
  quotes?: string[];
  layout?: {
    showWorkflowSteps?: boolean;
    showImpactTable?: boolean;
    showAdditionalTables?: boolean;
    showQuotes?: boolean;
  };
}

export interface CompanyInfoMetadata {
  title: string;
  description?: string;
  lastUpdated?: string;
  category?: string;
  priority?: "high" | "medium" | "low";
}

export interface FAQMetadata {
  title: string;
  description?: string;
  workflowSteps?: string[];
}

export interface CareerMetadata {
  title: string;
  department?: string;
  location?: string;
  type?: "full-time" | "part-time" | "contract" | "internship";
  experience?: string;
  salary?: string;
  description?: string;
  postedDate?: string;
  applicationDeadline?: string;
  priority?: "high" | "medium" | "low";
}

export interface CaseStudyData {
  metadata: CaseStudyMetadata;
  content: string;
  slug: string;
}

export interface CompanyInfoData {
  metadata: CompanyInfoMetadata;
  content: string;
  slug: string;
}

export interface FAQData {
  metadata: FAQMetadata;
  content: string;
  slug: string;
}

export interface CareerData {
  metadata: CareerMetadata;
  content: string;
  slug: string;
}

export async function getCaseStudyBySlug(
  slug: string,
  locale: string = "en",
): Promise<CaseStudyData | null> {
  try {
    let fullPath = path.join(
      process.cwd(),
      "src/content",
      locale,
      "resources",
      `${slug}.mdx`,
    );

    if (!fs.existsSync(fullPath)) {
      fullPath = path.join(caseStudiesDirectory, `${slug}.mdx`);
    }

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      metadata: data as CaseStudyMetadata,
      content,
      slug,
    };
  } catch (error) {
    console.error(`Error loading case study ${slug}:`, error);
    return null;
  }
}

export async function getAllCaseStudySlugs(): Promise<string[]> {
  try {
    const files = fs.readdirSync(caseStudiesDirectory);
    return files
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => file.replace(/\.mdx$/, ""));
  } catch (error) {
    console.error("Error reading case studies directory:", error);
    return [];
  }
}

export async function getAllCaseStudies(
  country?: string,
  locale: string = "en",
): Promise<CaseStudyData[]> {
  const slugs = await getAllCaseStudySlugs();
  const caseStudies = await Promise.all(
    slugs.map(async (slug) => {
      const caseStudy = await getCaseStudyBySlug(slug, locale);
      return caseStudy;
    }),
  );

  const validCaseStudies = caseStudies.filter(
    (caseStudy): caseStudy is CaseStudyData => caseStudy !== null,
  );

  if (!country) {
    return validCaseStudies;
  }

  const normalizedCountry = country.toLowerCase();
  return validCaseStudies.filter((item) => {
    const targets = item.metadata.targetCountries;
    if (!targets || targets.length === 0) return true;
    return targets.includes("all") || targets.includes(normalizedCountry);
  });
}

// Company Info functions
export async function getCompanyInfoBySlug(
  slug: string,
  type: "legal" | "support" | "security" | "docs",
  locale: string = "en",
): Promise<CompanyInfoData | null> {
  try {
    const directory =
      type === "legal"
        ? legalDirectory
        : type === "support"
          ? supportDirectory
          : type === "docs"
            ? docsDirectory
            : securityDirectory;

    let fullPath = path.join(
      process.cwd(),
      "src/content",
      locale,
      type,
      `${slug}.mdx`,
    );

    if (!fs.existsSync(fullPath)) {
      fullPath = path.join(directory, `${slug}.mdx`);
    }

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      metadata: data as CompanyInfoMetadata,
      content,
      slug,
    };
  } catch (error) {
    console.error(`Error loading ${type} document ${slug}:`, error);
    return null;
  }
}

export async function getAllCompanyInfoSlugs(
  type: "legal" | "support" | "security",
): Promise<string[]> {
  try {
    const directory =
      type === "legal"
        ? legalDirectory
        : type === "support"
          ? supportDirectory
          : securityDirectory;

    if (!fs.existsSync(directory)) {
      return [];
    }

    const files = fs.readdirSync(directory);
    return files
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => file.replace(/\.mdx$/, ""));
  } catch (error) {
    console.error(`Error reading ${type} directory:`, error);
    return [];
  }
}

export async function getAllCompanyInfo(
  type: "legal" | "support" | "security",
  locale: string = "en",
): Promise<CompanyInfoData[]> {
  const slugs = await getAllCompanyInfoSlugs(type);
  const companyInfos = await Promise.all(
    slugs.map(async (slug) => {
      const companyInfo = await getCompanyInfoBySlug(slug, type, locale);
      return companyInfo;
    }),
  );

  return companyInfos.filter(
    (companyInfo): companyInfo is CompanyInfoData => companyInfo !== null,
  );
}

// FAQ functions
export async function getFAQBySlug(
  slug: string,
  locale: string = "en",
): Promise<FAQData | null> {
  try {
    let fullPath = path.join(
      process.cwd(),
      "src/content",
      locale,
      "faq",
      `${slug}.mdx`,
    );

    if (!fs.existsSync(fullPath)) {
      fullPath = path.join(faqDirectory, `${slug}.mdx`);
    }

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      metadata: data as FAQMetadata,
      content,
      slug,
    };
  } catch (error) {
    console.error(`Error loading FAQ ${slug}:`, error);
    return null;
  }
}

export async function getAllFAQSlugs(): Promise<string[]> {
  try {
    if (!fs.existsSync(faqDirectory)) {
      return [];
    }

    const files = fs.readdirSync(faqDirectory);
    return files
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => file.replace(/\.mdx$/, ""));
  } catch (error) {
    console.error("Error reading FAQ directory:", error);
    return [];
  }
}

export async function getAllFAQs(locale: string = "en"): Promise<FAQData[]> {
  const slugs = await getAllFAQSlugs();
  const faqs = await Promise.all(
    slugs.map(async (slug) => {
      const faq = await getFAQBySlug(slug, locale);
      return faq;
    }),
  );

  return faqs.filter((faq): faq is FAQData => faq !== null);
}

// Career functions
export async function getCareerBySlug(
  slug: string,
  locale: string = "en",
): Promise<CareerData | null> {
  try {
    let fullPath = path.join(
      process.cwd(),
      "src/content",
      locale,
      "career",
      `${slug}.mdx`,
    );

    if (!fs.existsSync(fullPath)) {
      fullPath = path.join(careerDirectory, `${slug}.mdx`);
    }

    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      metadata: data as CareerMetadata,
      content,
      slug,
    };
  } catch (error) {
    console.error(`Error loading career ${slug}:`, error);
    return null;
  }
}

export async function getAllCareerSlugs(): Promise<string[]> {
  try {
    if (!fs.existsSync(careerDirectory)) {
      return [];
    }

    const files = fs.readdirSync(careerDirectory);
    return files
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => file.replace(/\.mdx$/, ""));
  } catch (error) {
    console.error("Error reading career directory:", error);
    return [];
  }
}

export async function getAllCareers(
  locale: string = "en",
): Promise<CareerData[]> {
  const slugs = await getAllCareerSlugs();
  const careers = await Promise.all(
    slugs.map(async (slug) => {
      const career = await getCareerBySlug(slug, locale);
      return career;
    }),
  );

  return careers.filter((career): career is CareerData => career !== null);
}

export const sharedMdxOptions = {
  blockJS: true,
  blockDangerousJS: true,
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
  },
};
