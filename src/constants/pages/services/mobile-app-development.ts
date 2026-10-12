import { ICONS, ICONS_META } from "@/assets/images";

import type { SolutionIndustriesContent } from "@/types/services";

export const MOBILE_APP_DEVELOPMENT_HERO = {
  title: "Mobile App Development Services Across Industries — For the AI Era",
  description:
    "Our mobile app development services combine product strategy, UX/UI collaboration, mobile engineering, cloud services, APIs, data, security, analytics and AI to create mobile products that people can rely on every day. From consumer apps and eCommerce platforms to enterprise mobility, field-service applications, connected-device experiences, financial products, healthcare services, marketplaces and AI-powered mobile products, Obrive develops applications around clear business objectives and real user needs.",
  description2:
    "We build for iOS, Android and cross-platform environments, selecting the architecture and technology approach based on the product roadmap, device requirements, performance expectations, integrations, security and long-term maintainability. In the AI era, a mobile app is more than a collection of screens. It can become an intelligent customer interface, operational tool, commerce channel, data interaction layer and gateway to AI-assisted services. Obrive designs and engineers these capabilities around genuine user and business value rather than adding AI as a marketing label.",
  ctaButtons: { primary: "Explore Solutions", secondary: "SCHEDULE A DEMO" },
};

export const MOBILE_APP_DEVELOPMENT_KEY_BENEFITS = [
  {
    title: "Build Mobile Products for the AI Era",
    description:
      "Your users expect mobile experiences that are fast, intuitive, personalized and useful. They increasingly expect to search naturally, ask questions, receive recommendations, automate routine tasks and interact with digital services in context.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Business-First Product Strategy",
    description:
      "We begin with the business model, users, journeys, operating environment, constraints, data and success measures before selecting the technical approach. The objective is to build a product that supports a real business outcome.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Human-Centered Mobile UX",
    description:
      "We collaborate across product, UX/UI and engineering so navigation, onboarding, task flows, notifications, permissions, accessibility and error states work together as one experience.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "AI-Ready Mobile Architecture",
    description:
      "We design application foundations that can connect with AI services, intelligent search, recommendations, conversational interfaces, personalization, summarization and workflow assistance when those capabilities create measurable value.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Secure, Scalable Engineering",
    description:
      "Mobile products must perform across devices, networks and operating conditions. We engineer for reliability, security, observability, maintainability and controlled growth from MVP to enterprise scale.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Connected Digital Ecosystems",
    description:
      "Mobile applications can connect with APIs, cloud platforms, databases, ERP, CRM, payment systems, IoT devices, analytics platforms and other digital products so the app becomes part of the wider business ecosystem.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
];

export const MOBILE_APP_DEVELOPMENT_SIDEBAR_LINKS = [
  {
    id: "custom-mobile-app-development",
    label: "Custom Mobile App Development",
  },
  { id: "ios-app-development", label: "iOS App Development" },
  { id: "android-app-development", label: "Android App Development" },
  {
    id: "cross-platform-mobile-app-development",
    label: "Cross-Platform Mobile App Development",
  },
  {
    id: "ai-powered-mobile-app-development",
    label: "AI-Powered Mobile App Development",
  },
  {
    id: "enterprise-mobile-app-development",
    label: "Enterprise Mobile App Development",
  },
  {
    id: "ecommerce-mobile-commerce-app-development",
    label: "eCommerce & Mobile Commerce App Development",
  },
  {
    id: "mobile-app-modernization-redesign",
    label: "Mobile App Modernization & Redesign",
  },
  {
    id: "mobile-app-integration-api-development",
    label: "Mobile App Integration & API Development",
  },
  {
    id: "connected-device-iot-mobile-apps",
    label: "Connected Device & IoT Mobile Apps",
  },
  {
    id: "mobile-app-security-performance-quality-engineering",
    label: "Mobile App Security, Performance & Quality Engineering",
  },
  {
    id: "analytics-personalization-continuous-optimization",
    label: "Analytics, Personalization & Continuous Optimization",
  },
  {
    id: "ai-era-mobile-app-development",
    label: "AI-Era Mobile App Development",
  },
  {
    id: "what-makes-a-mobile-app-development-project-successful",
    label: "What Makes a Mobile App Development Project Successful?",
  },
  {
    id: "why-choose-obrive-for-mobile-app-development",
    label: "Why Choose Obrive for Mobile App Development?",
  },
  {
    id: "business-outcomes-mobile-apps-can-support",
    label: "Business Outcomes Mobile Apps Can Support",
  },
] as const;

export const MOBILE_APP_DEVELOPMENT_SERVICE_SECTIONS = [
  {
    id: "custom-mobile-app-development",
    title: "Custom Mobile App Development",
    subtitle: "",
    description:
      "Build purpose-designed mobile applications around differentiated products, workflows, customer journeys and business models. We develop applications where the product experience, integrations and roadmap require more than a generic template or packaged solution.",
    label: "",
    items: [
      "Consumer mobile applications",
      "Enterprise mobility applications",
      "Customer self-service apps",
      "Marketplace and platform apps",
      "Workflow and productivity apps",
      "Location-aware mobile experiences",
      "Data-driven mobile applications",
      "Custom MVP and production products",
    ],
    footer: "",
  },
  {
    id: "ios-app-development",
    title: "iOS App Development",
    subtitle: "",
    description:
      "Develop mobile products for Apple platforms with platform-aware interaction, performance, security and integration considerations. Product architecture can be structured for native iOS experiences or shared technology approaches where appropriate.",
    label: "",
    items: [
      "iPhone applications",
      "iPad applications",
      "Enterprise iOS apps",
      "Commerce and subscription apps",
      "Customer portals",
      "Connected-device experiences",
      "AI-enabled iOS experiences",
    ],
    footer: "",
  },
  {
    id: "android-app-development",
    title: "Android App Development",
    subtitle: "",
    description:
      "Build Android applications for broad device coverage, real-world operating conditions and scalable product growth. We account for device fragmentation, permissions, connectivity, performance and platform-specific behavior.",
    label: "",
    items: [
      "Android consumer apps",
      "Enterprise Android applications",
      "Field-service applications",
      "Commerce and marketplace apps",
      "IoT companion apps",
      "AI-assisted Android experiences",
    ],
    footer: "",
  },
  {
    id: "cross-platform-mobile-app-development",
    title: "Cross-Platform Mobile App Development",
    subtitle: "",
    description:
      "Use cross-platform approaches when they provide the right balance of shared development, product consistency, performance and platform coverage. The decision is based on requirements rather than technology fashion.",
    label: "",
    items: [
      "Shared application experiences",
      "Reusable component systems",
      "Cross-platform MVPs",
      "Enterprise applications",
      "Commerce products",
      "Multi-device product roadmaps",
    ],
    footer: "",
  },
  {
    id: "ai-powered-mobile-app-development",
    title: "AI-Powered Mobile App Development",
    subtitle: "",
    description:
      "Create mobile experiences that use AI for useful interaction and decision support. Depending on the product, AI can support natural-language search, recommendations, summarization, conversational assistance, personalization, content creation, intelligent notifications and workflow assistance.",
    label: "",
    items: [
      "AI assistants",
      "Natural-language search",
      "Recommendation systems",
      "Personalization",
      "Document and knowledge retrieval",
      "Summarization",
      "AI-assisted content creation",
      "Contextual workflow assistance",
      "Voice-enabled interaction",
    ],
    footer: "",
  },
  {
    id: "enterprise-mobile-app-development",
    title: "Enterprise Mobile App Development",
    subtitle: "",
    description:
      "Develop secure, role-aware mobile products for employees, partners and operational teams. Enterprise apps can connect mobile workflows with existing systems while supporting governance, analytics and long-term maintainability.",
    label: "",
    items: [
      "Field-service apps",
      "Inspection and audit apps",
      "Approval workflows",
      "Asset management",
      "Sales enablement",
      "Workforce applications",
      "Partner applications",
      "Operational dashboards",
      "Knowledge and training apps",
    ],
    footer: "",
  },
  {
    id: "ecommerce-mobile-commerce-app-development",
    title: "eCommerce & Mobile Commerce App Development",
    subtitle: "",
    description:
      "Design and develop mobile commerce journeys that connect discovery, product information, search, recommendations, cart, checkout, payments, order tracking and customer support.",
    label: "",
    items: [
      "Retail apps",
      "B2B commerce apps",
      "Marketplaces",
      "Product catalogs",
      "Personalized recommendations",
      "Loyalty and membership",
      "Order tracking",
      "Mobile checkout",
    ],
    footer: "",
  },
  {
    id: "mobile-app-modernization-redesign",
    title: "Mobile App Modernization & Redesign",
    subtitle: "",
    description:
      "Modernize legacy applications where the existing product, architecture or user experience no longer supports current business needs. We can assess UX, technology, integrations, performance and AI-era opportunities before defining a modernization roadmap.",
    label: "",
    items: [
      "Legacy app assessment",
      "UX modernization",
      "Architecture modernization",
      "Performance optimization",
      "API modernization",
      "Feature redesign",
      "Migration planning",
      "AI capability assessment",
    ],
    footer: "",
  },
  {
    id: "mobile-app-integration-api-development",
    title: "Mobile App Integration & API Development",
    subtitle: "",
    description:
      "Connect mobile applications to the systems and services that power the business. Integration planning covers APIs, authentication, data flows, error handling, observability and the mobile experience affected by each integration.",
    label: "",
    items: [
      "REST and API integrations",
      "Authentication and identity",
      "ERP and CRM integration",
      "Payment integration",
      "Cloud services",
      "Analytics platforms",
      "IoT and device APIs",
      "Third-party services",
    ],
    footer: "",
  },
  {
    id: "connected-device-iot-mobile-apps",
    title: "Connected Device & IoT Mobile Apps",
    subtitle: "",
    description:
      "Develop mobile interfaces for connected products, equipment and IoT ecosystems. Experiences can cover setup, pairing, monitoring, controls, alerts, diagnostics and intelligent assistance.",
    label: "",
    items: [
      "Device onboarding",
      "Bluetooth and connected-device flows",
      "Remote controls",
      "Monitoring dashboards",
      "Alerts and notifications",
      "Equipment status",
      "IoT analytics",
      "AI-assisted device support",
    ],
    footer: "",
  },
  {
    id: "mobile-app-security-performance-quality-engineering",
    title: "Mobile App Security, Performance & Quality Engineering",
    subtitle: "",
    description:
      "Build quality into the application lifecycle through secure architecture, testing, performance engineering, observability and release discipline. Security and privacy requirements are considered according to the product, data and operating environment.",
    label: "",
    items: [
      "Authentication and authorization",
      "Secure data handling",
      "API security",
      "Performance optimization",
      "Crash and error monitoring",
      "Automated testing",
      "Device compatibility",
      "Release and deployment workflows",
    ],
    footer: "",
  },
  {
    id: "analytics-personalization-continuous-optimization",
    title: "Analytics, Personalization & Continuous Optimization",
    subtitle: "",
    description:
      "Instrument the product so teams can understand adoption, journeys, feature usage and friction. Analytics can support product decisions and, where appropriate, personalization and AI-assisted optimization.",
    label: "",
    items: [
      "Product analytics",
      "Funnel measurement",
      "Event instrumentation",
      "Feature adoption",
      "Experimentation support",
      "Personalization",
      "User feedback loops",
      "Continuous product improvement",
    ],
    footer: "",
  },
  {
    id: "ai-era-mobile-app-development",
    title: "AI-Era Mobile App Development",
    subtitle: "",
    description:
      "AI is changing how users interact with software. Instead of navigating only through menus, users can ask questions, describe what they need, scan information, receive recommendations and complete assisted tasks. Obrive designs AI capabilities around the product's purpose, data, risk level and user expectations. We can support mobile products intended for local, national and global markets, including localization, multiple languages, regional content, accessibility, different currencies, enterprise governance and controlled product evolution. We select the technology stack according to product requirements, platform needs, performance, security, integrations, team capabilities and roadmap.",
    label: "",
    items: [
      "Conversational assistance for complex information",
      "Natural-language search and discovery",
      "Personalized recommendations",
      "Contextual guidance and next-best-action concepts",
      "Summarization of long or complex information",
      "AI-assisted content and workflow creation",
      "Intelligent notifications where appropriate",
      "Voice and multimodal interaction where useful",
      "Knowledge retrieval from approved business content",
      "Human review and approval for consequential actions",
      "Transparent states for uncertainty and AI limitations",
      "Privacy-aware handling of user and business data",
      "Global Mobile App Development",
      "Multi-language and localized experiences",
      "Regional product and content rules",
      "Role-based access and governance",
      "Cloud and API integration",
      "Global analytics and monitoring",
      "Device and platform compatibility planning",
      "Scalable release and deployment workflows",
      "Design-system and component reuse across markets",
      "Mobile App Technology & Platform Capabilities",
      "Native iOS development",
      "Native Android development",
      "Cross-platform mobile development",
      "Modern mobile UI frameworks and component systems",
      "Backend services and APIs",
      "Cloud infrastructure and managed services",
      "Authentication and identity",
      "Databases and data services",
      "Payments and commerce systems",
      "Analytics and observability",
      "AI and intelligent-service integrations",
      "IoT and connected-device integrations",
      "CI/CD and release automation",
      "Automated and device-based testing",
    ],
    footer: "",
  },
  {
    id: "what-makes-a-mobile-app-development-project-successful",
    title: "What Makes a Mobile App Development Project Successful?",
    subtitle: "",
    description: "",
    label: "",
    items: [
      "Clear business objective and product proposition",
      "Well-defined users and priority journeys",
      "Appropriate native or cross-platform architecture",
      "Fast, reliable and accessible mobile experience",
      "Secure identity, data and API architecture",
      "Maintainable code and deployment practices",
      "Strong integration with existing systems",
      "Analytics that connect product activity to business outcomes",
      "Purposeful AI rather than AI for its own sake",
      "A roadmap for scaling features, users and markets",
      "Continuous testing, monitoring and improvement",
    ],
    footer: "",
  },
  {
    id: "why-choose-obrive-for-mobile-app-development",
    title: "Why Choose Obrive for Mobile App Development?",
    subtitle: "",
    description:
      "We do not treat mobile development as simply coding screens. We bring product objectives, user experience, engineering, integrations, data, security, analytics and intelligent capabilities together so the application can perform in the environment where people actually use it.",
    label: "",
    items: [
      "Business-first digital product thinking",
      "End-to-end product, UX and engineering collaboration",
      "AI-era product and architecture thinking",
      "iOS, Android and cross-platform capability",
      "Custom and enterprise mobile development",
      "API, cloud and enterprise integration",
      "Performance, security and quality engineering",
      "AI, intelligent search and workflow integration",
      "Connected-device and IoT experience",
      "Prototype-to-production delivery",
      "Global product and localization mindset",
      "Long-term product evolution and optimization",
    ],
    footer: "",
  },
  {
    id: "business-outcomes-mobile-apps-can-support",
    title: "Business Outcomes Mobile Apps Can Support",
    subtitle: "",
    description:
      "Outcomes vary by use case and implementation. We define meaningful product and business metrics during discovery rather than promising generic downloads, conversion rates or ROI before understanding the operating environment. A mobile product can begin with a focused MVP and evolve into a broader digital platform. Obrive can help organizations expand through intelligent search, personalization, AI assistance, connected devices, commerce, analytics, enterprise workflows and integrations with web, cloud and immersive technologies.",
    label: "",
    items: [
      "Stronger customer engagement and self-service",
      "Faster completion of important mobile tasks",
      "Improved commerce and conversion journeys",
      "Better employee and field-workforce productivity",
      "Connected customer and operational data",
      "More personalized digital experiences",
      "Improved access to business knowledge",
      "New AI-assisted service and workflow opportunities",
      "Better measurement of product adoption and behavior",
      "A scalable mobile foundation aligned with business growth",
      "From Mobile App to Intelligent Digital Product",
    ],
    footer: "",
  },
];

export const MOBILE_APP_DEVELOPMENT_PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Understand the business objective, users, journeys, data, devices, systems, constraints and success criteria.",
  },
  {
    step: "02",
    title: "Define",
    description:
      "Prioritize product use cases, MVP scope, technical approach, platform strategy and measurable outcomes.",
  },
  {
    step: "03",
    title: "Research",
    description:
      "Validate user needs, market context, workflows and technology assumptions.",
  },
  {
    step: "04",
    title: "Architect",
    description:
      "Define application architecture, data flows, APIs, security, integrations, AI boundaries and scalability.",
  },
  {
    step: "05",
    title: "Design",
    description:
      "Shape UX/UI, navigation, interactions, accessibility, content and design-system foundations.",
  },
  {
    step: "06",
    title: "Prototype",
    description:
      "Validate important journeys, integrations, AI behaviors and stakeholder expectations before full development.",
  },
  {
    step: "07",
    title: "Develop",
    description:
      "Build mobile applications and supporting backend services using the selected technology approach.",
  },
  {
    step: "08",
    title: "Integrate",
    description:
      "Connect APIs, ERP, CRM, payments, cloud, analytics, IoT and AI services as required.",
  },
  {
    step: "09",
    title: "Test",
    description:
      "Validate functionality, usability, performance, security, accessibility, device compatibility and reliability.",
  },
  {
    step: "10",
    title: "Deploy",
    description:
      "Release through the appropriate distribution and operational workflow with monitoring and controls.",
  },
  {
    step: "11",
    title: "Measure & Improve",
    description:
      "Monitor adoption, performance, feedback and business outcomes, then continuously evolve the product.",
  },
];

export const MOBILE_APP_DEVELOPMENT_INDUSTRIES = [
  {
    id: "automotive-mobility",
    title: "Automotive & Mobility",
    description:
      "Build vehicle discovery, ownership, service, dealership, fleet, connected-vehicle and mobility experiences with integrations, location services and intelligent assistance where appropriate.",
  },
  {
    id: "manufacturing-industrial-engineering",
    title: "Manufacturing & Industrial Engineering",
    description:
      "Develop operator, maintenance, inspection, asset, production, quality and workforce applications that work with enterprise systems and real-world operational conditions.",
  },
  {
    id: "healthcare-medical",
    title: "Healthcare & Medical",
    description:
      "Create patient, provider, appointment, education, wellness and healthcare-service applications. Products can be designed around applicable clinical, privacy, safety and regulatory requirements.",
  },
  {
    id: "pharmaceuticals-life-sciences",
    title: "Pharmaceuticals & Life Sciences",
    description:
      "Support field teams, research workflows, training, product information, laboratory operations and knowledge access through secure mobile experiences.",
  },
  {
    id: "retail-ecommerce",
    title: "Retail & eCommerce",
    description:
      "Create shopping, loyalty, product discovery, personalization, checkout, order tracking and customer-support applications across B2C and B2B journeys.",
  },
  {
    id: "consumer-goods-brands",
    title: "Consumer Goods & Brands",
    description:
      "Build branded mobile experiences, loyalty products, product education, campaigns, communities and connected customer services.",
  },
  {
    id: "real-estate-property",
    title: "Real Estate & Property",
    description:
      "Develop property discovery, listings, lead management, virtual tours, property information, tenant services and field applications.",
  },
  {
    id: "architecture-engineering-construction",
    title: "Architecture, Engineering & Construction",
    description:
      "Support site workflows, project information, inspections, documentation, field coordination, asset tracking and workforce communication.",
  },
  {
    id: "education-edtech",
    title: "Education & EdTech",
    description:
      "Develop learning, assessment, student services, collaboration, content and skills applications with accessible and engaging mobile experiences.",
  },
  {
    id: "energy-utilities-infrastructure",
    title: "Energy, Utilities & Infrastructure",
    description:
      "Build field-service, asset, inspection, maintenance, customer-service and workforce applications for distributed operational environments.",
  },
  {
    id: "oil-gas",
    title: "Oil & Gas",
    description:
      "Support field operations, asset inspection, maintenance, safety, documentation, workforce communication and knowledge access.",
  },
  {
    id: "mining-natural-resources",
    title: "Mining & Natural Resources",
    description:
      "Develop mobile applications for equipment, inspection, field data, safety, workforce operations, site information and remote support.",
  },
  {
    id: "aerospace-aviation",
    title: "Aerospace & Aviation",
    description:
      "Create applications for maintenance, operations, training, technical information, passenger services and workforce workflows.",
  },
  {
    id: "logistics-warehousing-supply-chain",
    title: "Logistics, Warehousing & Supply Chain",
    description:
      "Build route, delivery, inventory, scanning, picking, fleet, asset and workforce applications designed for operational speed and reliability.",
  },
  {
    id: "travel-tourism-hospitality",
    title: "Travel, Tourism & Hospitality",
    description:
      "Create booking, destination, guest-service, loyalty, itinerary, navigation and personalized travel experiences.",
  },
  {
    id: "media-entertainment-gaming",
    title: "Media, Entertainment & Gaming",
    description:
      "Develop content, community, streaming, fan engagement, interactive and gaming companion experiences.",
  },
  {
    id: "sports-fitness",
    title: "Sports & Fitness",
    description:
      "Build training, coaching, membership, performance, venue, fan engagement and connected fitness applications.",
  },
  {
    id: "banking-financial-services-insurance",
    title: "Banking, Financial Services & Insurance",
    description:
      "Create onboarding, account, payment, financial-service, insurance, claims and support experiences with strong emphasis on clarity, trust and secure interaction.",
  },
  {
    id: "telecommunications",
    title: "Telecommunications",
    description:
      "Develop customer self-service, plan management, network-service, device, support and field-technician applications.",
  },
  {
    id: "agriculture-agritech",
    title: "Agriculture & AgriTech",
    description:
      "Support farm operations, equipment, field data, monitoring, logistics, advisory and connected-agriculture workflows.",
  },
  {
    id: "government-public-sector",
    title: "Government & Public Sector",
    description:
      "Develop citizen services, applications, appointments, information access, workforce tools and public communication experiences with accessibility and trust in mind.",
  },
  {
    id: "corporate-learning-professional-services",
    title: "Corporate Learning & Professional Services",
    description:
      "Build knowledge, training, client-service, productivity, project, workflow and collaboration applications for distributed organizations.",
  },
];

export const MOBILE_APP_DEVELOPMENT_INDUSTRIES_CONTENT: SolutionIndustriesContent =
  {
    slug: "mobile-app-development",
    hero: {
      title:
        "Mobile App Development Services Across Industries — AI-Era Industry Solutions",
      description:
        "Obrive develops mobile applications around industry-specific users, workflows, data environments and business outcomes. We combine mobile product strategy, UX/UI collaboration, engineering, cloud services, APIs, analytics, security and AI capabilities to create applications for customer-facing and operational use cases. Our industry approach is adaptable rather than template-driven. A banking application has different trust and security needs from a warehouse application; a healthcare product has different privacy and regulatory considerations from a retail loyalty app; a field-service application has different connectivity and workflow requirements from a consumer marketplace. Mobile App Development Across Industries",
    },
    industries: MOBILE_APP_DEVELOPMENT_INDUSTRIES,
    extraBlocks: [
      {
        id: "ai-era-mobile-app-development-across-industries",
        title: "AI-Era Mobile App Development Across Industries",
        subtitle: "",
        description:
          "AI can change the interaction model from navigating screens toward asking, describing, scanning, speaking, receiving recommendations and completing assisted tasks. Obrive applies these capabilities only where they improve the product or business workflow.",
        label: "",
        items: [
          "Conversational assistance for customer and employee workflows",
          "Natural-language search across products, services and approved knowledge",
          "Personalized recommendations and next-best-action concepts",
          "Summarization of complex documents, records or activity",
          "AI-assisted content and workflow creation",
          "Contextual guidance based on user role and permitted data",
          "Intelligent notifications and prioritization",
          "Voice and multimodal interaction where useful",
          "Knowledge retrieval from controlled business sources",
          "Human review and approval for consequential actions",
          "Transparent handling of uncertainty and AI limitations",
          "Privacy-aware data and permission design",
        ],
        footer: "",
      },
    ],
    globalDelivery: {
      title: "Global Mobile App Delivery",
      subtitle: "",
      description:
        "We can support products for local, national and international markets, including multiple languages, regional content, currencies, accessibility requirements, platform governance, distributed teams and controlled product evolution.",
      items: [],
    },
    technologyCapabilities: {
      title: "Technology & Platform Capabilities",
      subtitle: "",
      items: [
        "iOS and Android application development",
        "Cross-platform mobile development",
        "Backend services and API development",
        "Cloud infrastructure",
        "Authentication and access control",
        "Databases and data platforms",
        "Payment and commerce integrations",
        "ERP and CRM integrations",
        "IoT and connected-device services",
        "Analytics and observability",
        "AI and intelligent services",
        "Automated testing and CI/CD",
        "Performance and security engineering",
      ],
    },
    footerText:
      "Our industry solutions are not limited to these sectors. We can adapt the same mobile engineering foundations to specialized workflows, customer journeys, operational environments, data models and emerging business models.",
  };
