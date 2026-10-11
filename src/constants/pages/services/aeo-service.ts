import { ICONS, ICONS_META } from "@/assets/images";
import type { SolutionIndustriesContent } from "@/types/services";

export const AEO_SERVICE_HERO = {
  title: "Answer Engine Optimization Services for AI-Powered Search",
  description:
    "Traditional search is changing. People are increasingly asking questions directly to AI-powered search engines and answer platforms instead of browsing through pages of traditional search results. Obrive helps businesses optimize their digital presence for Answer Engine Optimization (AEO)—creating structured, authoritative and context-rich content that makes brands easier for search engines, answer engines and AI systems to understand, retrieve and reference.",
  description2:
    "From conversational search and featured answers to AI-powered search experiences, we help businesses build a stronger digital information architecture designed around how people ask questions and how modern search systems discover and interpret information. Don't just optimize for rankings. Build a digital presence that can become the answer.",
  ctaButtons: {
    primary: "Talk to an AEO Expert",
    secondary: "SCHEDULE A DEMO",
  },
};

export const AEO_SERVICE_KEY_BENEFITS = [
  {
    title: "From Search Visibility to Business Visibility",
    description:
      "The objective of AEO is not simply to generate more impressions. It is to make your expertise easier to discover and understand at the moments when potential customers are researching a problem or evaluating a solution.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Designed Around Real Customer Questions",
    description:
      "We research the questions customers ask before, during and after a buying decision. These can include informational questions, comparisons, pricing questions, implementation questions, technical questions and location-specific searches.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Answers That Understand Context",
    description:
      "A strong AEO strategy goes beyond answering isolated questions. It establishes context around your organization, services, products, technologies, industries, locations and areas of expertise.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Built for Modern Search Experiences",
    description:
      "Search is evolving from a simple list of links into increasingly conversational and answer-oriented experiences. People can ask complete questions, compare solutions, explore recommendations and seek explanations.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Business-First AEO",
    description:
      "We begin with your business challenge, identify the questions your customers are asking and design an answer strategy around your products, services, expertise and commercial objectives.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
];

export const AEO_SERVICE_SIDEBAR_LINKS = [
  { id: "business-first-aeo-strategy", label: "Business-First AEO Strategy" },
  {
    id: "built-for-search-and-answer-experiences",
    label: "Built for Search & Answers",
  },
  { id: "our-aeo-services", label: "Our AEO Services" },
  { id: "why-choose-obrive-for-aeo", label: "Why Choose Obrive?" },
] as const;

export const AEO_SERVICE_SERVICE_SECTIONS = [
  {
    id: "business-first-aeo-strategy",
    title: "Business-First AEO Strategy",
    subtitle: "Build an Answer Strategy Around Your Business",
    description:
      "AEO should begin with your customers—not algorithms. We identify the questions, problems, comparisons and decisions that matter most to your target audience and build an answer strategy around them.",
    label: "",
    items: [
      "Customer questions",
      "Search intent",
      "Conversational queries",
      "Commercial intent",
      "Informational intent",
      "Industry terminology",
      "Brand entities",
      "Competitor positioning",
      "Search behavior",
      "Content gaps",
      "Knowledge gaps",
      "Conversion opportunities",
    ],
    footer:
      "The result is an AEO strategy designed around business visibility and customer discovery, rather than simply increasing the number of indexed pages.",
  },
  {
    id: "built-for-search-and-answer-experiences",
    title: "Built for Search and Answer Experiences",
    subtitle: "",
    description:
      "Modern search can retrieve information from multiple pages and sources before generating an answer. Your website therefore needs to be:",
    label: "",
    items: [
      "Crawlable",
      "Indexable",
      "Understandable",
      "Structured",
      "Authoritative",
      "Contextually relevant",
      "Semantically connected",
      "Easy to interpret",
    ],
    footer:
      "Obrive combines technical SEO, content strategy, structured data, entity optimization and information architecture to create websites that communicate information clearly to both people and machines.",
  },
  {
    id: "our-aeo-services",
    title: "Our AEO Services",
    subtitle: "",
    description:
      "Our AEO capabilities cover strategy, content, technical implementation, semantic relationships, entity optimization, structured data, local search, international search and ongoing measurement.",
    label: "",
    items: [],
    subSections: [
      {
        title: "AEO Strategy & Consulting",
        description:
          "Our AEO consulting services identify how your customers search, what questions they ask and which topics your business needs to own. We transform these insights into a practical roadmap for building long-term AI-search and organic-search visibility.",
        items: [
          "Target questions",
          "Search intent",
          "Content opportunities",
          "Topic clusters",
          "Entity strategy",
          "Competitor analysis",
          "Content gaps",
          "Structured data",
          "Internal linking",
          "Authority development",
          "Conversion opportunities",
        ],
      },
      {
        title: "Answer-Focused Content Development",
        description:
          "AEO starts with useful information. Content is structured to provide clear answers while maintaining depth, expertise and commercial relevance.",
        items: [
          "Question-based landing pages",
          "Comprehensive service pages",
          "FAQ content",
          "How-to guides",
          "Industry guides",
          "Comparison pages",
          "Definitions",
          "Product explanations",
          "Expert articles",
          "Case studies",
          "Research content",
          "Supporting topic clusters",
        ],
      },
      {
        title: "Conversational Search Optimization",
        description:
          "People increasingly search using complete questions and natural language. We identify conversational search patterns and create content capable of addressing the underlying intent behind these questions.",
        items: [
          "Natural-language queries",
          "Question intent",
          "Conversational search patterns",
          "Long-tail questions",
          "Problem-oriented searches",
        ],
      },
      {
        title: "AI Search Optimization",
        description:
          "AI-powered search experiences can synthesize information from multiple sources to provide answers and links to supporting websites. The goal is not to manufacture AI mentions, but to build a website that provides information worth retrieving and referencing.",
        items: [
          "Search intent optimization",
          "Topic authority",
          "Semantic content",
          "Entity relationships",
          "Structured information",
          "Internal linking",
          "Technical SEO",
          "Content depth",
          "Original expertise",
          "Trust signals",
          "Source credibility",
        ],
      },
      {
        title: "Entity Optimization",
        description:
          "Search engines need to understand who you are, what you do, what you offer, where you operate and how your organization relates to other entities. We connect these entities through structured website architecture, contextual content, internal linking and structured data.",
        items: [
          "Company entities",
          "Brand entities",
          "Products",
          "Services",
          "People",
          "Locations",
          "Industries",
          "Technologies",
          "Organizations",
          "Partnerships",
          "Projects",
        ],
      },
      {
        title: "Knowledge Graph & Semantic SEO",
        description:
          "Your website should not be a collection of disconnected pages. It should form a connected information ecosystem. We create semantic relationships that establish clearer topical relationships across your website.",
        items: [
          "Services → Technologies",
          "Technologies → Industries",
          "Industries → Products",
          "Products → Use Cases",
          "Use Cases → Case Studies",
          "Case Studies → Resources",
        ],
      },
      {
        title: "Structured Data & Schema Optimization",
        description:
          "Structured data provides search engines with additional context about the information contained on your website. We review structured data implementation to ensure it accurately represents the visible content on your pages.",
        items: [
          "Organization",
          "LocalBusiness",
          "Service",
          "Product",
          "Article",
          "FAQ",
          "Breadcrumb",
          "Person",
          "WebSite",
          "WebPage",
          "Review",
          "SoftwareApplication",
          "Event",
        ],
      },
      {
        title: "FAQ & Question Optimization",
        description:
          "Frequently asked questions can become an important part of your information architecture. We develop useful question-and-answer content that genuinely addresses customer concerns.",
        items: [
          "Services",
          "Products",
          "Pricing",
          "Technologies",
          "Implementation",
          "Features",
          "Benefits",
          "Industries",
          "Comparisons",
          "Processes",
          "Locations",
        ],
      },
      {
        title: "Featured Answer Optimization",
        description:
          "We optimize content structures around answer-oriented search formats. The objective is to make important information clear, concise and easy to interpret while preserving the depth required for complex topics.",
        items: [
          "Definitions",
          "Short direct answers",
          "Step-by-step processes",
          "Lists",
          "Comparisons",
          "Tables",
          "Specifications",
          "Pros and cons",
          "Explanations",
          "FAQs",
        ],
      },
      {
        title: "Topical Authority Development",
        description:
          "AEO is not just about individual pages. It is about demonstrating comprehensive knowledge around a subject, creating a connected content ecosystem around your expertise.",
        items: [
          "Pillar pages",
          "Supporting service pages",
          "Industry pages",
          "Use cases",
          "How-to guides",
          "Research & insights",
          "Case studies",
          "FAQs",
        ],
      },
      {
        title: "Brand & Authority Optimization",
        description:
          "AI systems and search engines use information from across the web to understand organizations and topics. The objective is to create a consistent and credible representation of your organization across your digital ecosystem.",
        items: [
          "Brand consistency",
          "Organization information",
          "Author information",
          "Expert profiles",
          "Digital PR opportunities",
          "Industry publications",
          "Relevant citations",
          "Business profiles",
          "Partnerships",
          "Original research",
          "Case studies",
          "Thought leadership",
        ],
      },
      {
        title: "Content Gap & Competitor Analysis",
        description:
          "We analyze competitors to identify opportunities for stronger topical and commercial coverage, and prioritize opportunities based on business value, search demand, relevance and competitive difficulty.",
        items: [
          "Topics competitors rank for",
          "Questions competitors answer",
          "Questions they don't answer",
          "Content gaps",
          "Service gaps",
          "Industry opportunities",
          "Supporting topics",
          "Content depth",
          "Internal-link structures",
          "Authority opportunities",
        ],
      },
      {
        title: "AEO for B2B & Enterprise",
        description:
          "Enterprise buyers often search for detailed answers before contacting a technology provider. We transform complex technical capabilities into understandable answers that support the buyer journey.",
        items: [
          "AI development",
          "AR/VR development",
          "Spatial computing",
          "Enterprise software",
          "SaaS",
          "Digital transformation",
          "Computer vision",
          "Digital twins",
          "3D visualization",
          "Enterprise XR",
        ],
      },
      {
        title: "Local AEO",
        description:
          "For organizations targeting specific cities and regions, we combine local search optimization with answer-focused content. Our approach combines location pages, local business information, relevant services, industry content and supporting authority signals.",
        items: [
          "AR development company in Bangalore",
          "AI development company in Bangalore",
          "Spatial computing company in India",
          "VR development company in Mumbai",
          "AR/VR company in Dubai",
          "AI development company in UAE",
        ],
      },
      {
        title: "International AEO",
        description:
          "For businesses targeting multiple countries, we develop localized information architectures rather than simply duplicating pages, allowing organizations to build relevant search visibility across multiple markets.",
        items: [
          "Country-specific services",
          "Location-specific search intent",
          "Localized terminology",
          "Hreflang implementation",
          "International SEO",
          "Regional content",
          "Local entities",
          "Market-specific case studies",
        ],
      },
      {
        title: "AEO Audit",
        description:
          "Our AEO audit evaluates your website across technical, content, entity, and AI search dimensions. We then produce a prioritized implementation roadmap.",
        items: [
          "Technical: crawlability, indexability, architecture, internal links, canonicals, sitemaps, robots.txt, structured data and performance",
          "Content: search intent, question coverage, content depth, originality, expertise, topic coverage and content gaps",
          "Entity: organization information, brand consistency, service relationships, product relationships and author information",
          "AI Search: conversational query coverage, answer-focused content, topic authority, semantic relationships and citation-worthy resources",
        ],
      },
    ],
    footer: "",
  },
  {
    id: "why-choose-obrive-for-aeo",
    title: "Why Choose Obrive for AEO?",
    subtitle: "",
    description: "",
    label: "",
    items: [
      "Search + AI Strategy: Combine traditional SEO foundations with answer-focused optimization.",
      "Business-First Approach: Build around customers, commercial objectives and measurable outcomes.",
      "Technical Expertise: Connect content strategy with technical SEO, development and structured data.",
      "Semantic Architecture: Build relationships between services, products, industries and expertise.",
      "Original Content: Develop useful resources that provide genuine value rather than mass-produced pages.",
      "Scalable Strategy: Build an information architecture that can expand across services, markets and industries.",
    ],
    footer: "",
  },
];

export const AEO_SERVICE_PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "We understand your business, customers, services, competitors and target markets.",
  },
  {
    step: "02",
    title: "Research",
    description:
      "We identify customer questions, search intent, entities, topics and content gaps.",
  },
  {
    step: "03",
    title: "Structure",
    description:
      "We develop your information architecture, topic clusters, internal-link strategy and content framework.",
  },
  {
    step: "04",
    title: "Optimize",
    description:
      "We optimize existing pages and create new content around high-value questions and topics.",
  },
  {
    step: "05",
    title: "Strengthen",
    description:
      "We improve structured data, technical SEO, entity relationships, authority and supporting content.",
  },
  {
    step: "06",
    title: "Measure",
    description:
      "We monitor organic visibility, search performance, content engagement, conversions and relevant AI-search visibility indicators.",
  },
];

export const AEO_SERVICE_INDUSTRIES = [
  {
    id: "automotive-mobility",
    title: "Automotive & Mobility",
    description:
      "Optimize vehicle discovery, dealer networks, mobility services, aftermarket products and technical information for conversational and traditional search.",
  },
  {
    id: "healthcare-medical",
    title: "Healthcare & Medical",
    description:
      "Create clear, trustworthy and accessible answers around healthcare services, organizations, medical information and patient journeys, with appropriate review and governance.",
  },
];

export const AEO_SERVICE_INDUSTRIES_CONTENT: SolutionIndustriesContent = {
  slug: "aeo-service",
  hero: {
    title: "From Search Results to Answers",
    description:
      "Search is evolving from finding pages to finding answers. Your website needs to communicate not only what you offer, but also why you are relevant, what you know, who you serve and how your expertise connects to the questions your customers are asking. Obrive combines SEO, AEO, semantic search, structured data, content strategy, entity optimization and technical architecture to help businesses build stronger visibility across modern search experiences.",
  },
  industries: AEO_SERVICE_INDUSTRIES,
  extraBlocks: [],
  globalDelivery: {
    title: "Global AEO Delivery",
    subtitle: "",
    description:
      "We support organizations serving local, national and international markets, including multilingual content, regional intent, localized information, distributed teams and scalable content governance.",
    items: [],
  },
  technologyCapabilities: {
    title: "AEO Capabilities",
    subtitle: "",
    items: [
      "AEO Strategy",
      "Content Strategy",
      "Technical Implementation",
      "Semantic Relationships",
      "Entity Optimization",
      "Structured Data",
      "Local Search",
      "International Search",
      "Ongoing Measurement",
    ],
  },
  footerText: "Build a Website That Can Become the Answer.",
};

export const AEO_SERVICE_FAQS = [
  {
    title: "General Questions",
    items: [
      {
        question: "What is Answer Engine Optimization?",
        answer:
          "Answer Engine Optimization (AEO) is the practice of structuring and improving digital content so that it can be more effectively discovered, understood and used in answer-oriented search experiences.",
      },
      {
        question: "Is AEO different from SEO?",
        answer:
          "AEO focuses more heavily on questions, direct answers, conversational search and answer-oriented experiences. However, it does not replace SEO. Strong technical SEO, useful content, crawlability and search visibility remain important foundations for modern AI-powered search.",
      },
      {
        question: "Does AEO work with Google AI Overviews?",
        answer:
          "AEO strategies can support the broader goal of improving the quality, relevance and discoverability of website information used in search experiences. Google states that AI Overviews and AI Mode are grounded in its core Search systems, so fundamental SEO best practices remain important.",
      },
      {
        question:
          "Does AEO guarantee that my business will appear in AI answers?",
        answer:
          "No. No legitimate agency can guarantee that an AI system will cite or recommend a particular website. The objective is to improve the quality, accessibility, relevance and authority of your information so it has a stronger opportunity to be discovered and referenced.",
      },
      {
        question: "What is the difference between AEO and GEO?",
        answer:
          "AEO generally refers to optimizing content for answer-oriented search experiences, while GEO—Generative Engine Optimization—is commonly used for optimizing visibility within generative AI search experiences. These terms describe related approaches within the broader evolution of search.",
      },
    ],
  },
  {
    title: "Services & Capabilities",
    items: [
      {
        question: "Does Obrive provide AEO audits?",
        answer:
          "Yes. Obrive can evaluate technical SEO, content, information architecture, entities, structured data, question coverage and AI-search readiness and provide a prioritized optimization roadmap.",
      },
      {
        question: "Can AEO help B2B companies?",
        answer:
          "Yes. AEO can be particularly useful for complex B2B services because potential buyers often research detailed questions, technologies, vendors, implementation approaches and comparisons before contacting a provider.",
      },
      {
        question: "How long does AEO take?",
        answer:
          "AEO is an ongoing optimization process rather than a one-time implementation. Results depend on the website's existing technical condition, content quality, competition, authority, industry and publishing strategy.",
      },
    ],
  },
];

export const AEO_SERVICE_FAQS_META = {
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about Answer Engine Optimization (AEO) services.",
};
