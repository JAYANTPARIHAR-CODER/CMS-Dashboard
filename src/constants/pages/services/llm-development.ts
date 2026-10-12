import { ICONS, ICONS_META } from "@/assets/images";
import type { SolutionIndustriesContent } from "@/types/services";

export const LLM_DEVELOPMENT_HERO = {
  title: "Large Language Model (LLM) Development Services",
  description:
    "Build intelligent applications that understand language, retrieve knowledge, generate useful responses and automate complex workflows with Large Language Models. Obrive designs and develops LLM-powered solutions for businesses looking to integrate generative AI into products, platforms and enterprise workflows.",
  description2:
    "From LLM application development and RAG systems to AI assistants, intelligent search, document intelligence and enterprise automation, we build practical solutions around real business requirements. We combine AI strategy, software engineering, data architecture, model integration, retrieval systems and user experience to turn large language models into reliable business applications.",
  ctaButtons: {
    primary: "Talk to an LLM Expert",
    secondary: "SCHEDULE A DEMO",
  },
};

export const LLM_DEVELOPMENT_KEY_BENEFITS = [
  {
    title: "Business-First LLM Strategy",
    description:
      "An LLM implementation should solve a measurable business problem. We begin by understanding your workflows, users, data, systems and desired outcomes before selecting the appropriate model and architecture.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Build LLM Applications Around Your Data",
    description:
      "Obrive designs retrieval and integration architectures that connect LLM applications with relevant business information while keeping the experience grounded in the data your organization controls.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Intelligent, Context-Aware Experiences",
    description:
      "We build applications that can understand context across conversations, documents, workflows and business systems. This can include conversational assistants, enterprise search, document analysis, and workflow automation.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "LLM Engineering Beyond the Model",
    description:
      "An effective LLM product requires application architecture, data pipelines, retrieval, prompts, evaluation, security, monitoring, observability and a user experience designed around the task.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Reliable AI for Real Business Workflows",
    description:
      "Enterprise AI needs measurable performance. We design evaluation and monitoring approaches around response quality, groundedness, latency, cost, safety and task completion.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
];

export const LLM_DEVELOPMENT_SIDEBAR_LINKS = [
  {
    id: "llm-strategy-consulting",
    label: "LLM Strategy & Consulting",
  },
  {
    id: "llm-application-development",
    label: "LLM Application Development",
  },
  {
    id: "retrieval-augmented-generation",
    label: "Retrieval-Augmented Generation (RAG)",
  },
  {
    id: "ai-agent-development",
    label: "AI Agent Development",
  },
  {
    id: "llm-integration",
    label: "LLM Integration",
  },
  {
    id: "fine-tuning-model-adaptation",
    label: "Fine-Tuning & Model Adaptation",
  },
  {
    id: "prompt-engineering",
    label: "Prompt Engineering",
  },
  {
    id: "enterprise-knowledge-ai",
    label: "Enterprise Knowledge AI",
  },
  {
    id: "document-intelligence",
    label: "Document Intelligence",
  },
  {
    id: "llm-powered-search",
    label: "LLM-Powered Search",
  },
  {
    id: "llm-automation",
    label: "LLM Automation",
  },
  {
    id: "llm-evaluation-optimization",
    label: "LLM Evaluation & Optimization",
  },
  {
    id: "ai-security-governance",
    label: "AI Security & Governance",
  },
  {
    id: "multimodal-llm-applications",
    label: "Multimodal LLM Applications",
  },
  {
    id: "llm-deployment-mlops",
    label: "LLM Deployment & MLOps",
  },
  {
    id: "why-choose-obrive-for-llm",
    label: "Why Choose Obrive for LLM Development?",
  },
] as const;

export const LLM_DEVELOPMENT_SERVICE_SECTIONS = [
  {
    id: "llm-strategy-consulting",
    title: "LLM Strategy & Consulting",
    subtitle: "",
    description:
      "Every successful LLM project starts with the right problem, architecture and success criteria. We turn business requirements into a practical LLM adoption strategy.",
    label: "",
    items: [
      "AI use-case discovery",
      "LLM readiness assessment",
      "Model selection",
      "Architecture planning",
      "Data strategy",
      "Cost and latency planning",
      "Security and privacy considerations",
      "Build-versus-buy analysis",
      "Implementation roadmap",
    ],
    footer: "",
  },
  {
    id: "llm-application-development",
    title: "LLM Application Development",
    subtitle: "",
    description:
      "We develop custom applications that use language models to deliver intelligent user and employee experiences, integrating LLM capabilities into web, mobile and enterprise applications.",
    label: "",
    items: [
      "AI assistants",
      "Conversational applications",
      "Enterprise copilots",
      "Intelligent search",
      "Content generation platforms",
      "Knowledge assistants",
      "Customer support AI",
      "Internal productivity tools",
      "AI-powered SaaS features",
    ],
    footer: "",
  },
  {
    id: "retrieval-augmented-generation",
    title: "Retrieval-Augmented Generation (RAG)",
    subtitle: "",
    description:
      "RAG enables an LLM application to retrieve relevant information from approved knowledge sources before generating a response. We design RAG architectures for grounded, context-aware enterprise applications.",
    label: "",
    items: [
      "Document ingestion",
      "Chunking strategies",
      "Embeddings",
      "Vector search",
      "Hybrid search",
      "Metadata filtering",
      "Knowledge bases",
      "Source attribution",
      "Retrieval evaluation",
      "Context optimization",
    ],
    footer: "",
  },
  {
    id: "ai-agent-development",
    title: "AI Agent Development",
    subtitle: "",
    description:
      "AI agents can combine language models with tools, APIs, business systems and workflows to complete multi-step tasks. We build agents around clearly defined tasks, controls and measurable outcomes.",
    label: "",
    items: [
      "Agent architecture",
      "Tool calling",
      "API integration",
      "Workflow orchestration",
      "Task planning",
      "Multi-agent systems",
      "Human-in-the-loop workflows",
      "Permission controls",
      "Agent evaluation",
      "Monitoring",
    ],
    footer: "",
  },
  {
    id: "llm-integration",
    title: "LLM Integration",
    subtitle: "",
    description:
      "We integrate leading language-model capabilities into existing products and platforms according to performance, cost, privacy and product requirements.",
    label: "",
    items: [
      "Model API integration",
      "Cloud AI platforms",
      "Open-source models",
      "Multi-model architectures",
      "Model routing",
      "Fallback strategies",
      "Streaming responses",
      "Context management",
      "Authentication and access control",
    ],
    footer: "",
  },
  {
    id: "fine-tuning-model-adaptation",
    title: "Fine-Tuning & Model Adaptation",
    subtitle: "",
    description:
      "Where appropriate, model adaptation can improve performance for specific tasks, terminology, formats or domain requirements.",
    label: "",
    items: [
      "Dataset preparation",
      "Instruction tuning",
      "Supervised fine-tuning",
      "Domain adaptation",
      "Evaluation datasets",
      "Model comparison",
      "Inference optimization",
      "Version management",
    ],
    footer: "",
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    subtitle: "",
    description:
      "Well-designed prompts help applications provide consistent outputs for defined tasks. We develop reusable prompt strategies and evaluate them against real application requirements.",
    label: "",
    items: [
      "System prompts",
      "Task prompts",
      "Few-shot examples",
      "Structured outputs",
      "Prompt templates",
      "Context management",
      "Prompt testing",
      "Prompt versioning",
      "Failure handling",
    ],
    footer: "",
  },
  {
    id: "enterprise-knowledge-ai",
    title: "Enterprise Knowledge AI",
    subtitle: "",
    description:
      "Organizations hold valuable knowledge across documents and internal systems. We build controlled AI experiences around business knowledge and information access requirements.",
    label: "",
    items: [
      "Enterprise knowledge assistants",
      "Policy assistants",
      "Technical knowledge systems",
      "Employee copilots",
      "Document Q&A",
      "Knowledge search",
      "Cross-document reasoning",
      "Permission-aware retrieval",
    ],
    footer: "",
  },
  {
    id: "document-intelligence",
    title: "Document Intelligence",
    subtitle: "",
    description:
      "LLMs can be combined with document processing to analyze large volumes of unstructured information. We design document workflows that connect extraction, reasoning and downstream business actions.",
    label: "",
    items: [
      "Document extraction",
      "Classification",
      "Summarization",
      "Information extraction",
      "Contract analysis",
      "Report analysis",
      "Invoice and form processing",
      "Document comparison",
      "Structured output generation",
    ],
    footer: "",
  },
  {
    id: "llm-powered-search",
    title: "LLM-Powered Search",
    subtitle: "",
    description:
      "Traditional keyword search can struggle with natural-language questions and complex information needs. We build search experiences that help users find and understand relevant information faster.",
    label: "",
    items: [
      "Semantic search",
      "Conversational search",
      "Hybrid retrieval",
      "Natural-language queries",
      "Query rewriting",
      "Result summarization",
      "Source attribution",
      "Enterprise search",
    ],
    footer: "",
  },
  {
    id: "llm-automation",
    title: "LLM Automation",
    subtitle: "",
    description:
      "We identify repetitive language-intensive tasks where LLMs can support employees and workflows, connecting LLM capabilities with existing applications.",
    label: "",
    items: [
      "Email automation",
      "Content classification",
      "Ticket summarization",
      "Lead qualification",
      "Report generation",
      "Knowledge extraction",
      "Workflow routing",
      "Customer communication",
    ],
    footer: "",
  },
  {
    id: "llm-evaluation-optimization",
    title: "LLM Evaluation & Optimization",
    subtitle: "",
    description:
      "AI applications need continuous evaluation rather than one-time testing. We create evaluation frameworks that help teams understand where an LLM application succeeds and where it needs improvement.",
    label: "",
    items: [
      "Response quality",
      "Groundedness",
      "Factuality",
      "Task completion",
      "Retrieval quality",
      "Latency",
      "Token usage",
      "Cost monitoring",
      "Safety testing",
      "Regression testing",
    ],
    footer: "",
  },
  {
    id: "ai-security-governance",
    title: "AI Security & Governance",
    subtitle: "",
    description:
      "Enterprise AI requires appropriate controls around data, access, model usage and application behavior. We incorporate security and governance requirements into the architecture.",
    label: "",
    items: [
      "Access controls",
      "Data handling",
      "PII considerations",
      "Prompt injection defenses",
      "Output validation",
      "Audit logging",
      "Model governance",
      "Human review",
      "Usage monitoring",
    ],
    footer: "",
  },
  {
    id: "multimodal-llm-applications",
    title: "Multimodal LLM Applications",
    subtitle: "",
    description:
      "Modern AI applications can work across more than text. We design multimodal experiences where the use case benefits from combining language with visual or document inputs.",
    label: "",
    items: [
      "Image understanding",
      "Document vision",
      "Visual question answering",
      "Product analysis",
      "Multimodal assistants",
      "Image-to-text workflows",
      "Structured extraction",
    ],
    footer: "",
  },
  {
    id: "llm-deployment-mlops",
    title: "LLM Deployment & MLOps",
    subtitle: "",
    description:
      "Production AI requires reliable infrastructure, monitoring and controlled deployment. We help teams operate LLM applications reliably as usage grows.",
    label: "",
    items: [
      "Cloud deployment",
      "API architecture",
      "Containerization",
      "Scaling",
      "Observability",
      "Logging",
      "Version control",
      "Model monitoring",
      "Cost monitoring",
      "Performance optimization",
    ],
    footer: "",
  },
  {
    id: "why-choose-obrive-for-llm",
    title: "Why Choose Obrive for LLM Development?",
    subtitle: "",
    description: "",
    label: "",
    items: [
      "Business-First AI: Start with the business problem and measurable outcome.",
      "End-to-End Engineering: Combine AI strategy, application development, data, retrieval, integrations and deployment.",
      "Production Focus: Design for reliability, monitoring, security, scalability and operational cost.",
      "Model Flexibility: Select models and architectures according to the specific requirements of the use case.",
      "Data-Aware Architecture: Connect AI applications to relevant enterprise information.",
      "Scalable AI Foundation: Build architectures that can evolve as models, data, users and business requirements change.",
    ],
    footer: "",
  },
];

export const LLM_DEVELOPMENT_PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Understand your business, users, data, workflows, systems and AI objectives.",
  },
  {
    step: "02",
    title: "Assess",
    description:
      "Evaluate use cases, data readiness, model options, technical constraints, privacy and expected ROI.",
  },
  {
    step: "03",
    title: "Architect",
    description:
      "Design the LLM, application, retrieval, integration, security and infrastructure architecture.",
  },
  {
    step: "04",
    title: "Prototype",
    description:
      "Build and test a focused proof of concept against real business scenarios.",
  },
  {
    step: "05",
    title: "Develop",
    description:
      "Build the production application, integrations, evaluation framework and user experience.",
  },
  {
    step: "06",
    title: "Evaluate",
    description:
      "Measure quality, groundedness, latency, cost, safety and task performance.",
  },
  {
    step: "07",
    title: "Deploy & Optimize",
    description:
      "Launch, monitor and continuously improve the system as usage and requirements evolve.",
  },
];

export const LLM_DEVELOPMENT_INDUSTRIES = [
  {
    id: "technology-saas",
    title: "Technology & SaaS",
    description:
      "Integrate LLM features into existing products, SaaS platforms, and technology solutions.",
  },
  {
    id: "financial-professional-services",
    title: "Financial & Professional Services",
    description:
      "Build document intelligence, knowledge assistants, and automated workflows securely.",
  },
];

export const LLM_DEVELOPMENT_INDUSTRIES_CONTENT: SolutionIndustriesContent = {
  slug: "llm-development",
  hero: {
    title: "From Language Models to Business Intelligence",
    description:
      "Large language models are becoming a new interface for software, information and business workflows. The opportunity is not simply to generate text—it is to make products, knowledge and processes more intelligent and accessible. Obrive combines LLM engineering, software development, data architecture, retrieval, AI agents, automation and enterprise integration to build practical AI systems that solve real problems.",
  },
  industries: LLM_DEVELOPMENT_INDUSTRIES,
  extraBlocks: [],
  globalDelivery: {
    title: "Global LLM Delivery",
    subtitle: "",
    description:
      "We deploy scalable AI solutions across international markets.",
    items: [],
  },
  technologyCapabilities: {
    title: "LLM Capabilities",
    subtitle: "",
    items: [
      "LLM Application Development",
      "RAG & Retrieval Systems",
      "AI Agents",
      "Fine-Tuning",
      "Prompt Engineering",
      "Enterprise Integration",
      "Document Intelligence",
      "MLOps & Deployment",
    ],
  },
  footerText: "Build AI That Understands Your Business.",
};

export const LLM_DEVELOPMENT_FAQS = [
  {
    title: "LLM Basics",
    items: [
      {
        question: "What is an LLM?",
        answer:
          "A Large Language Model (LLM) is an AI model trained on large amounts of data to understand and generate language. LLMs can power applications such as assistants, search, summarization, content generation, document analysis and workflow automation.",
      },
      {
        question: "What is LLM development?",
        answer:
          "LLM development involves designing and building applications that use large language models, including model integration, prompting, retrieval, data pipelines, application logic, evaluation, security and deployment.",
      },
    ],
  },
  {
    title: "Capabilities & Integrations",
    items: [
      {
        question: "What is RAG and why is it useful?",
        answer:
          "Retrieval-Augmented Generation (RAG) connects an LLM application to relevant external information so responses can be grounded in approved knowledge sources. It is useful when an application needs access to private, current or domain-specific information.",
      },
      {
        question: "Does every LLM application require fine-tuning?",
        answer:
          "No. Many applications can achieve strong results through prompt engineering, retrieval, tool integration and good application architecture. Fine-tuning should be considered when there is a clear performance requirement that these approaches cannot address efficiently.",
      },
      {
        question: "Can Obrive integrate LLMs into an existing application?",
        answer:
          "Yes. Obrive can integrate language-model capabilities into web, mobile, SaaS and enterprise applications through APIs, model platforms and custom AI architectures.",
      },
      {
        question: "Can LLMs work with company documents?",
        answer:
          "Yes. RAG and document-intelligence architectures can allow applications to retrieve and reason over approved business documents and knowledge sources, subject to the appropriate access, privacy and security controls.",
      },
      {
        question: "Can Obrive build AI agents?",
        answer:
          "Yes. Obrive develops AI agent architectures that can use tools, APIs and workflows to perform defined tasks with appropriate controls and human oversight.",
      },
    ],
  },
  {
    title: "Evaluation & Timelines",
    items: [
      {
        question: "How do you evaluate an LLM application?",
        answer:
          "Evaluation can include response quality, groundedness, factuality, retrieval quality, task completion, latency, cost, safety and regression testing against representative use cases.",
      },
      {
        question: "How long does LLM development take?",
        answer:
          "Timelines vary by scope, data readiness, integrations and product complexity. A focused proof of concept can be developed before moving into production engineering and scale.",
      },
    ],
  },
];

export const LLM_DEVELOPMENT_FAQS_META = {
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about our LLM development services.",
};
