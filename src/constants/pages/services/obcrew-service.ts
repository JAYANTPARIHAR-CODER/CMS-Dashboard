import { ICONS, ICONS_META } from "@/assets/images";
import type { SolutionIndustriesContent } from "@/types/services";

export const OBCREW_SERVICE_HERO = {
  title: "OBCREW — Powering the People and Services Behind OBPARK",
  description:
    "OBCREW is the workforce and service enablement platform built for the OBPARK ecosystem, connecting drivers, mechanics and automotive service professionals with OBPARK's B2C customers. OBPARK helps customers discover, navigate, reserve and access parking and automotive services. OBCREW provides the operational infrastructure behind those services—enabling drivers, mechanics and service partners to onboard, manage their profiles, receive service requests, accept jobs and deliver services to customers.",
  description2:
    "From driver onboarding and mechanic verification to service bookings, job management, location-based assignments and backend micro-service operations, OBCREW creates a connected ecosystem between customers, service professionals and OBPARK. One ecosystem. Multiple services. One connected automotive experience.",
  ctaButtons: {
    primary: "Join the OBCREW Network",
    secondary: "Partner With OBCREW",
  },
};

export const OBCREW_SERVICE_KEY_BENEFITS = [
  {
    title: "Powering the Next Layer of OBPARK",
    description:
      "As new service categories are introduced, OBCREW can provide the common infrastructure needed to onboard providers, manage service requests, dispatch jobs, process transactions and measure performance.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "A Connected Experience for Service Providers",
    description:
      "For drivers and mechanics, OBCREW provides the tools required to participate in a structured service network. Providers can onboard, complete verification, define their capabilities, receive service requests, manage jobs and build a record of their performance.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Designed as a Micro-Services Platform",
    description:
      "OBCREW is not limited to a single service workflow. Its backend can be designed as a collection of modular micro-services that can be reused across multiple automotive experiences.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Location-Aware Service Delivery",
    description:
      "OBCREW can use location and service-area information to help identify suitable providers and support dispatch workflows. This creates a natural connection between OBPARK's parking experience and on-demand automotive services.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "One Workforce. Multiple Automotive Services.",
    description:
      "OBCREW creates a shared workforce, booking, dispatch, payment and service-management foundation that can support multiple services through OBPARK.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
];

export const OBCREW_SERVICE_SIDEBAR_LINKS = [
  { id: "platform-capabilities", label: "Platform Capabilities" },
  { id: "automotive-services", label: "Automotive Services" },
  { id: "ecosystem-benefits", label: "Ecosystem Benefits" },
] as const;

export const OBCREW_SERVICE_SERVICE_SECTIONS = [
  {
    id: "platform-capabilities",
    title: "Platform Capabilities",
    subtitle: "",
    description:
      "OBCREW provides comprehensive tools for onboarding, verification, and service management.",
    label: "",
    items: [],
    subSections: [
      {
        title: "Driver Onboarding",
        description:
          "OBCREW provides a structured onboarding experience for drivers who want to access OBPARK services and opportunities.",
        items: [
          "Mobile number verification",
          "Driver profile",
          "Driver identity verification",
          "Driving licence details",
          "Vehicle information",
          "Vehicle registration",
          "Insurance information",
          "Vehicle photographs",
          "Service preferences",
          "Location",
          "Availability",
          "Payment information",
          "Documents",
          "Verification status",
          "Ratings",
          "Completed jobs",
          "Service history",
        ],
      },
      {
        title: "Mechanic Onboarding & Skill Profiles",
        description:
          "OBCREW enables mechanics and automotive technicians to join the OBPARK service network with verified professional profiles.",
        items: [
          "Personal and professional profile",
          "Experience, skills and certifications",
          "Workshop information",
          "Service categories and area",
          "Identity and document verification",
          "General vehicle servicing",
          "Engine diagnostics",
          "Battery services",
          "Tyre services",
          "Brake services",
          "Electrical services",
          "AC services",
          "Emergency roadside assistance",
          "Vehicle inspection",
          "Preventive maintenance",
          "EV services",
          "Car detailing",
        ],
      },
      {
        title: "Micro-Services Backend",
        description:
          "OBCREW is designed as a backend ecosystem of modular micro-services that can support multiple automotive services within OBPARK.",
        items: [
          "User Service",
          "Driver Service",
          "Mechanic Service",
          "Partner Service",
          "Vehicle Service",
          "Service Catalogue",
          "Booking Service",
          "Job Management",
          "Assignment / Dispatch Service",
          "Location Service",
          "Availability Service",
          "Pricing Service",
          "Payment Service",
          "Notification Service",
          "Rating & Review Service",
          "Document Verification",
          "Identity Verification",
          "Service History",
          "Wallet",
          "Commission Management",
          "Support",
          "Analytics",
          "Admin Management",
        ],
      },
      {
        title: "Booking & Job Management",
        description:
          "OBCREW manages the operational lifecycle of a service request. The system provides real-time status updates throughout the service lifecycle.",
        items: [
          "Request",
          "Matching",
          "Assignment",
          "Acceptance",
          "Arrival",
          "Service Started",
          "Service Completed",
          "Payment",
          "Rating",
          "Service History",
        ],
      },
      {
        title: "Intelligent Service Assignment",
        description:
          "Match the Right Professional With the Right Customer. OBCREW can use multiple parameters to identify suitable service providers.",
        items: [
          "Customer location",
          "Provider location",
          "Service type",
          "Skills",
          "Availability",
          "Distance",
          "Service radius",
          "Provider rating",
          "Previous performance",
          "Vehicle type",
          "Estimated response time",
          "Workload",
          "Service priority",
        ],
      },
      {
        title: "Verification & Trust",
        description:
          "Build a Trusted Service Network. Verify provider identity, documents, and business credentials.",
        items: [
          "Identity verification",
          "Driving licence verification",
          "Vehicle verification",
          "Business verification",
          "Professional credentials",
          "Certifications",
          "Insurance",
          "Document expiry",
          "Background verification where appropriate",
          "Trust Indicators: Verified status, Rating, Reviews, Experience, Completed services, Service categories, Response performance",
        ],
      },
      {
        title: "Payments & Commission Management",
        description:
          "Connect Service Delivery With Transactions. This enables OBPARK to develop multiple monetization models around automotive services.",
        items: [
          "Customer payments",
          "Service charges",
          "Provider payouts",
          "Platform commissions",
          "Partner commissions",
          "Refunds",
          "Cancellation charges",
          "Wallets",
          "Transaction history",
          "Settlement reports",
        ],
      },
      {
        title: "Ratings, Reviews & Notifications",
        description:
          "Build a Trusted Automotive Community and Keep Customers and Service Providers Connected.",
        items: [
          "Overall rating, Service quality, Response time, Professionalism, Value, Completion rate",
          "Push notifications, SMS, Email, In-app notifications",
          "Events: New service request, Job assigned, Job accepted, Provider arriving, Service started, Service completed, Payment received, Cancellation, Verification status, Document expiry, New booking, New review",
        ],
      },
      {
        title: "OBCREW Backend Dashboard",
        description:
          "One Operational Command Center. OBPARK administrators can manage the entire service ecosystem through a centralized dashboard.",
        items: [
          "Users: Customers, Drivers, Mechanics, Partners",
          "Operations: Bookings, Jobs, Assignments, Active services, Completed services, Cancellations",
          "Service Network: Providers, Workshops, Service areas, Availability",
          "Finance: Revenue, Commissions, Payouts, Refunds, Transactions",
          "Analytics: Booking volume, Service demand, Provider performance, Customer retention, Revenue, Service completion, Response times",
        ],
      },
      {
        title: "Future Micro-Services",
        description:
          "The platform is designed to scale and support a broader ecosystem of automotive micro-services in the future.",
        items: [
          "Car wash booking",
          "Detailing",
          "Tyre replacement",
          "Battery replacement",
          "Fuel delivery",
          "EV charging assistance",
          "Roadside assistance",
          "Vehicle towing",
          "Vehicle inspection",
          "Car servicing",
          "Insurance assistance",
          "Vehicle pickup/drop",
          "Emergency assistance",
          "Spare parts",
          "Automotive marketplace services",
        ],
      },
    ],
    footer: "",
  },
  {
    id: "automotive-services",
    title: "Automotive Services",
    subtitle: "",
    description:
      "OBCREW supports a wide array of automotive services by connecting qualified providers with users in need.",
    label: "",
    items: [],
    subSections: [
      {
        title: "Driver Services",
        description:
          "Essential on-demand vehicle assistance and support services.",
        items: [
          "Vehicle assistance",
          "Battery assistance",
          "Tyre assistance",
          "Emergency support",
          "Car wash",
          "Vehicle detailing",
          "Vehicle inspection",
          "Maintenance booking",
          "Pickup and drop",
          "Driver assistance",
          "Parking assistance",
        ],
      },
      {
        title: "Mechanic Services",
        description:
          "On-Demand Automotive Expertise delivered directly to the customer.",
        items: [
          "Vehicle diagnostics",
          "Battery replacement",
          "Tyre replacement",
          "Puncture assistance",
          "Engine diagnostics",
          "Brake inspection",
          "Electrical repairs",
          "AC services",
          "Preventive maintenance",
          "Vehicle inspection",
          "Emergency roadside assistance",
          "EV support",
        ],
      },
      {
        title: "Partner Management",
        description: "Bring Automotive Service Businesses Into OBPARK.",
        items: [
          "Business profile",
          "Service catalogue",
          "Service locations",
          "Employees",
          "Mechanics",
          "Operating hours",
          "Service radius",
          "Pricing",
          "Availability",
          "Bookings",
          "Transactions",
          "Reviews",
        ],
      },
    ],
    footer: "",
  },
  {
    id: "ecosystem-benefits",
    title: "Ecosystem Benefits",
    subtitle: "",
    description:
      "OBCREW delivers value across all participants in the OBPARK automotive ecosystem.",
    label: "",
    items: [],
    subSections: [
      {
        title: "For OBPARK",
        description: "",
        items: [
          "Expand the service ecosystem",
          "Increase customer engagement",
          "Generate additional revenue",
          "Build a service-provider network",
          "Create reusable backend infrastructure",
          "Launch new services faster",
          "Improve customer retention",
        ],
      },
      {
        title: "For Drivers",
        description: "",
        items: [
          "Digital onboarding",
          "Access to service opportunities",
          "Service management",
          "Job history",
          "Earnings visibility",
          "Profile and ratings",
        ],
      },
      {
        title: "For Mechanics",
        description: "",
        items: [
          "Digital professional profile",
          "Access to customers",
          "Service requests",
          "Job management",
          "Location-based assignments",
          "Earnings and transaction tracking",
        ],
      },
      {
        title: "For Customers",
        description: "",
        items: [
          "Convenient automotive services",
          "Verified professionals",
          "Location-aware service",
          "Transparent booking",
          "Service tracking",
          "Ratings and reviews",
          "Digital service history",
        ],
      },
    ],
    footer: "",
  },
];

export const OBCREW_SERVICE_PROCESS_STEPS = [
  {
    step: "01",
    title: "Customer Request",
    description:
      "A customer requires assistance (e.g., battery, tyre, car wash) and initiates a service request through the OBPARK app.",
  },
  {
    step: "02",
    title: "Service Matching",
    description:
      "OBCREW identifies available providers based on location, skills, availability, and rating.",
  },
  {
    step: "03",
    title: "Provider Assignment",
    description:
      "The service request is assigned and routed to the most suitable verified professional.",
  },
  {
    step: "04",
    title: "Job Acceptance",
    description:
      "The driver or mechanic accepts the job and navigates to the customer's location.",
  },
  {
    step: "05",
    title: "Service Delivery",
    description:
      "The professional arrives, performs the requested automotive service, and updates the status in real-time.",
  },
  {
    step: "06",
    title: "Payment & Rating",
    description:
      "Payment is processed through the platform, followed by customer ratings and service history recording.",
  },
];

export const OBCREW_SERVICE_INDUSTRIES = [
  {
    id: "automotive-mobility",
    title: "Automotive & Mobility",
    description:
      "Provide infrastructure for drivers, mechanics and service partners to serve B2C users.",
  },
];

export const OBCREW_SERVICE_INDUSTRIES_CONTENT: SolutionIndustriesContent = {
  slug: "obcrew-service",
  hero: {
    title: "Why OBCREW?",
    description:
      "OBCREW isn't simply a driver or mechanic application. It is the service infrastructure that enables OBPARK to expand from parking into a broader automotive mobility and services ecosystem. By connecting customers, drivers, mechanics, partners and backend micro-services, OBCREW creates the foundation for a scalable B2C automotive services marketplace.",
  },
  industries: OBCREW_SERVICE_INDUSTRIES,
  extraBlocks: [],
  globalDelivery: {
    title: "Scalable Automotive Infrastructure",
    subtitle: "",
    description:
      "OBCREW is designed to support the gradual expansion from a small provider network to a broader multi-location service ecosystem.",
    items: [],
  },
  technologyCapabilities: {
    title: "Micro-Services Architecture",
    subtitle: "",
    items: [
      "User & Provider Services",
      "Booking & Dispatch",
      "Location & Pricing Services",
      "Payment & Wallet",
      "Notification & Rating",
      "Verification Services",
      "Analytics & Support",
    ],
  },
  footerText: "Power the Next Generation of Automotive Services",
};

export const OBCREW_SERVICE_FAQS = [
  {
    title: "General Questions",
    items: [
      {
        question: "What is OBCREW?",
        answer:
          "OBCREW is the driver, mechanic and service-provider onboarding and management platform supporting the OBPARK ecosystem.",
      },
      {
        question: "How does OBCREW work with OBPARK?",
        answer:
          "OBPARK is the customer-facing B2C platform, while OBCREW provides the workforce, service-provider and backend infrastructure required to deliver automotive services.",
      },
      {
        question: "Who can join OBCREW?",
        answer:
          "Drivers, mechanics, automotive technicians, workshops, roadside assistance providers and other approved automotive service partners can potentially join the network.",
      },
    ],
  },
  {
    title: "Services & Workflows",
    items: [
      {
        question: "What services can OBCREW support?",
        answer:
          "OBCREW can support parking-related assistance, roadside assistance, vehicle servicing, battery services, tyre services, car wash, detailing, inspection and other automotive micro-services.",
      },
      {
        question: "Does OBCREW handle bookings?",
        answer:
          "Yes. OBCREW can provide booking, assignment, acceptance, service-status and completion workflows for services initiated through OBPARK.",
      },
      {
        question: "Can mechanics receive nearby service requests?",
        answer:
          "Yes. A location-aware dispatch system can identify available mechanics based on location, service type, availability and other operational parameters.",
      },
      {
        question: "Can OBCREW manage payments?",
        answer:
          "Yes. The backend can support customer payments, commissions, provider payouts, refunds and transaction management.",
      },
      {
        question: "Can new services be added later?",
        answer:
          "Yes. The micro-services architecture is designed to allow additional automotive services to be introduced without rebuilding the entire OBPARK platform.",
      },
    ],
  },
];

export const OBCREW_SERVICE_FAQS_META = {
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about the OBCREW platform and its integration with OBPARK.",
};
