import { ICONS, ICONS_META } from "@/assets/images";
import type { SolutionIndustriesContent } from "@/types/services";

export const GEO_SERVICE_HERO = {
  title: "Generative Engine Optimization (GEO) Services for AI-Powered Search",
  description:
    "Search is evolving from traditional lists of links toward experiences that can understand questions, synthesize information and provide conversational answers. Businesses now need more than keyword rankings—they need a digital presence that communicates expertise clearly across modern search and generative AI experiences. Obrive helps businesses build Generative Engine Optimization (GEO) strategies that strengthen how their brand, services, expertise and content can be discovered and understood across AI-powered search experiences.",
  description2:
    "From content architecture and entity optimization to technical SEO, original research, structured information and digital authority, we build GEO strategies around real business objectives. Don't just compete for clicks. Build a digital presence that can be understood, trusted and discovered in generative search.",
  ctaButtons: { primary: "Talk to a GEO Expert", secondary: "SCHEDULE A DEMO" },
};

export const GEO_SERVICE_KEY_BENEFITS = [
  {
    title: "Business-First GEO",
    description:
      "Technology changes quickly, but your business objectives remain the foundation. We identify the products, services, markets and expertise you want to be discovered for, then build a strategy around the questions and topics that matter to your customers. Our GEO approach connects search intent with commercial intent.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Built for Generative Search Experiences",
    description:
      "Generative search can synthesize information from multiple sources and present users with conversational responses, summaries, comparisons and recommendations. Obrive combines SEO foundations, content strategy, semantic relationships, entity optimization, structured data, technical implementation and digital authority.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Make Your Expertise Easier to Understand",
    description:
      "Generative systems need context. A page should make it clear what your company does, what its services mean, which industries it serves, what technologies it uses and why its information is credible.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Original Information Creates Differentiation",
    description:
      "Generic content is easy to reproduce. Original information is harder to replace. We help businesses develop case studies, research, expert insights, data, use cases, product information and industry resources that demonstrate first-hand knowledge.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "From Search Visibility to Generative Visibility",
    description:
      "GEO is not about guaranteeing that an AI system will mention a company. The goal is to strengthen the quality, relevance, accessibility and authority of information so it has a better opportunity to be discovered and used in generative search experiences.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
];

export const GEO_SERVICE_SIDEBAR_LINKS = [
  { id: "our-geo-services", label: "Our GEO Services" },
  { id: "why-choose-obrive-for-geo", label: "Why Choose Obrive?" },
] as const;

export const GEO_SERVICE_SERVICE_SECTIONS = [
  {
    id: "our-geo-services",
    title: "Our GEO Services",
    subtitle: "",
    description:
      "Our GEO capabilities cover strategy, content, technical SEO, semantic architecture, entity optimization, digital authority, original research, structured information, local visibility and international search.",
    label: "",
    items: [],
    subSections: [
      {
        title: "GEO Strategy & Consulting",
        description:
          "Every GEO program starts with a clear understanding of your business, customers, competitors and target markets. We turn research into a practical GEO roadmap aligned with business outcomes.",
        items: [
          "Generative search opportunity analysis",
          "Business and audience research",
          "Topic and intent mapping",
          "Competitor analysis",
          "Entity strategy",
          "Content opportunity mapping",
          "Digital authority strategy",
          "Technical SEO roadmap",
          "Measurement framework",
        ],
      },
      {
        title: "Generative Search Content Optimization",
        description:
          "Useful content remains the foundation of search visibility. We optimize and create content that provides clear answers, context, evidence and depth.",
        items: [
          "Service pages",
          "Product pages",
          "Industry pages",
          "Expert guides",
          "How-to content",
          "Comparison content",
          "Research articles",
          "Case studies",
          "Definitions",
          "FAQs",
          "Original insights",
        ],
      },
      {
        title: "AI Search Optimization",
        description:
          "We optimize the information architecture and content ecosystem that supports visibility across AI-powered search experiences.",
        items: [
          "Search intent optimization",
          "Topic authority",
          "Semantic content",
          "Entity relationships",
          "Internal linking",
          "Technical SEO",
          "Structured information",
          "Original content",
          "Trust signals",
          "Source credibility",
        ],
      },
      {
        title: "Entity & Brand Optimization",
        description:
          "Generative search depends heavily on context. We strengthen the relationships between your organization, brands, people, products, services, technologies, industries and locations.",
        items: [
          "Organization entities",
          "Brand entities",
          "Products",
          "Services",
          "People",
          "Locations",
          "Technologies",
          "Industries",
          "Projects",
          "Partnerships",
        ],
      },
      {
        title: "Semantic SEO & Knowledge Architecture",
        description:
          "Your website should communicate how its information relates. We build semantic relationships between pages, topics and entities.",
        items: [
          "Service → technology relationships",
          "Service → industry relationships",
          "Product → use case relationships",
          "Case study → service relationships",
          "Resource → topic relationships",
          "Internal linking architecture",
          "Topic clusters",
        ],
      },
      {
        title: "Original Research & Data Content",
        description:
          "Original research can differentiate a brand from generic competitors. We help create evidence-led resources that demonstrate expertise.",
        items: [
          "Industry research",
          "Market reports",
          "Original statistics",
          "Surveys",
          "Benchmark reports",
          "Data studies",
          "Expert analysis",
          "Case studies",
          "Technical research",
          "Visual reports",
        ],
      },
      {
        title: "Digital PR & Authority Development",
        description:
          "GEO is strengthened when your organization is represented consistently across relevant external sources.",
        items: [
          "Digital PR",
          "Industry publications",
          "Expert contributions",
          "Thought leadership",
          "Relevant business profiles",
          "Partnership opportunities",
          "Unlinked brand mentions",
          "Editorial opportunities",
          "Industry citations",
        ],
      },
      {
        title: "Structured Data & Technical GEO",
        description:
          "Technical foundations remain important for modern search. We review how your website can be crawled, indexed and interpreted.",
        items: [
          "Structured data",
          "Organization schema",
          "Service schema",
          "Product schema",
          "Article schema",
          "Breadcrumbs",
          "Canonicalization",
          "XML sitemaps",
          "Robots.txt",
          "Internal linking",
          "Indexation",
          "Core Web Vitals",
        ],
      },
      {
        title: "Conversational & Query Optimization",
        description:
          "Users increasingly express complex needs as natural-language questions. We map these questions to useful content opportunities.",
        items: [
          "Long-tail questions",
          "Conversational queries",
          "Problem statements",
          "Comparisons",
          "Buying questions",
          "Implementation questions",
          "Location queries",
          "Industry-specific questions",
        ],
      },
      {
        title: "Local GEO",
        description:
          "For location-driven businesses, we combine local SEO and GEO principles to make business information consistent, useful and locally relevant.",
        items: [
          "Location pages",
          "Local business information",
          "Local services",
          "City-specific questions",
          "Regional terminology",
          "Local case studies",
          "Local authority signals",
          "Business profiles",
        ],
      },
      {
        title: "International GEO",
        description:
          "International expansion requires more than translating the same page. We build market-specific information architectures around local search intent.",
        items: [
          "Country pages",
          "Regional services",
          "Localized terminology",
          "Hreflang",
          "Market-specific content",
          "Regional case studies",
          "Local entities",
          "International technical SEO",
        ],
      },
      {
        title: "GEO Audit",
        description:
          "Our GEO audit evaluates the website across technical, content, entity, authority and search dimensions to deliver a prioritized action plan.",
        items: [
          "Technical crawlability and indexability",
          "Content quality and originality",
          "Question and intent coverage",
          "Entity consistency",
          "Semantic relationships",
          "Structured data",
          "Internal linking",
          "Authority signals",
          "Competitive gaps",
          "Generative search opportunities",
        ],
      },
    ],
    footer: "",
  },
  {
    id: "why-choose-obrive-for-geo",
    title: "Why Choose Obrive for GEO?",
    subtitle: "",
    description: "",
    label: "",
    items: [
      "Search + AI Strategy: Combine traditional SEO foundations with generative-search optimization.",
      "Technology + Marketing: Connect search strategy with technical development, content and digital experience.",
      "Business-First Approach: Prioritize commercial objectives instead of vanity metrics.",
      "Original Information: Develop useful, differentiated resources based on expertise and evidence.",
      "Semantic Architecture: Connect services, products, industries, technologies and expertise.",
      "Scalable Framework: Create an architecture that can expand across markets, services and content.",
    ],
    footer: "",
  },
];

export const GEO_SERVICE_PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Understand your business, audience, products, services, markets and competitive environment.",
  },
  {
    step: "02",
    title: "Research",
    description:
      "Identify search intent, generative-search opportunities, entities, topics, questions and content gaps.",
  },
  {
    step: "03",
    title: "Architect",
    description:
      "Build the information architecture, topic clusters, semantic relationships and internal-link strategy.",
  },
  {
    step: "04",
    title: "Create & Optimize",
    description:
      "Improve existing pages and develop original, useful content around strategic opportunities.",
  },
  {
    step: "05",
    title: "Strengthen",
    description:
      "Improve technical SEO, structured data, authority, entity consistency and supporting digital assets.",
  },
  {
    step: "06",
    title: "Measure & Improve",
    description:
      "Monitor organic performance, content engagement, conversions and available signals from modern search experiences.",
  },
];

export const GEO_SERVICE_INDUSTRIES = [
  {
    id: "technology-saas",
    title: "Technology & SaaS",
    description:
      "Organize technical capabilities, use cases, and software solutions into structured knowledge.",
  },
  {
    id: "professional-services",
    title: "Professional Services",
    description:
      "Demonstrate expertise and thought leadership through conversational content and semantic architecture.",
  },
];

export const GEO_SERVICE_INDUSTRIES_CONTENT: SolutionIndustriesContent = {
  slug: "geo-service",
  hero: {
    title: "From Search Results to Generative Experiences",
    description:
      "The search journey is becoming more conversational, contextual and multimodal. Businesses need a digital presence that can communicate expertise clearly across traditional and generative search experiences. Obrive combines SEO, GEO, content strategy, entity optimization, structured data, technical architecture, original research and digital authority to help businesses build a stronger foundation for modern discovery.",
  },
  industries: GEO_SERVICE_INDUSTRIES,
  extraBlocks: [],
  globalDelivery: {
    title: "Global GEO Delivery",
    subtitle: "",
    description:
      "We support organizations serving local, national and international markets.",
    items: [],
  },
  technologyCapabilities: {
    title: "GEO Capabilities",
    subtitle: "",
    items: [
      "GEO Strategy",
      "Content Strategy",
      "Semantic Architecture",
      "Entity Optimization",
      "Original Research",
      "Structured Data",
      "Digital Authority",
      "Technical SEO",
    ],
  },
  footerText:
    "Build a Brand That Can Be Discovered in the Age of Generative Search.",
};

export const GEO_SERVICE_FAQS = [
  {
    title: "General Questions",
    items: [
      {
        question: "What is Generative Engine Optimization (GEO)?",
        answer:
          "Generative Engine Optimization (GEO) is a broad term used for strategies intended to improve how a brand's information can be discovered, understood and surfaced in generative AI and AI-powered search experiences.",
      },
      {
        question: "Is GEO the same as SEO?",
        answer:
          "No. GEO focuses specifically on generative and AI-powered search experiences, while SEO covers the broader discipline of improving organic search visibility. Strong SEO foundations remain important for generative search.",
      },
      {
        question: "Does GEO guarantee AI citations or mentions?",
        answer:
          "No. No legitimate agency can guarantee that an AI system will cite, recommend or mention a particular brand. GEO focuses on improving the quality, relevance, accessibility, originality and authority of information.",
      },
      {
        question: "Does GEO work with Google AI Overviews and AI Mode?",
        answer:
          "Google provides guidance for optimizing websites for its generative AI search features and emphasizes that core SEO best practices remain relevant. GEO can therefore be approached as an extension of strong search, content and technical practices rather than a separate guaranteed ranking system.",
      },
      {
        question: "What is the difference between GEO and AEO?",
        answer:
          "The terms overlap. AEO is often used for optimizing content around direct answers and questions, while GEO is commonly used for visibility in generative AI experiences. Obrive can combine both approaches within a broader AI search strategy.",
      },
    ],
  },
  {
    title: "Services & Implementation",
    items: [
      {
        question: "Can GEO help B2B companies?",
        answer:
          "Yes. B2B buyers often research complex services, technologies, vendors, comparisons and implementation questions. GEO can help organize and communicate that expertise more effectively.",
      },
      {
        question: "What content works best for GEO?",
        answer:
          "Useful, original and well-supported content is the strongest foundation. Examples include research, case studies, expert analysis, comprehensive service pages, product information, technical guides, comparisons and industry resources.",
      },
      {
        question: "How long does GEO take?",
        answer:
          "GEO is an ongoing optimization process. Results vary based on technical health, content quality, competition, authority, industry, publishing consistency and the strength of the existing digital footprint.",
      },
    ],
  },
];

export const GEO_SERVICE_FAQS_META = {
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about Generative Engine Optimization (GEO).",
};
