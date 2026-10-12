import { ICONS, ICONS_META, OBPARK_IMAGES } from "@/assets/images";

export const OBCREW_BUSINESS_BENEFIT = [
  {
    title: "Driver & Valet Onboarding",
    description:
      "Structured mobile and web registration capturing identity verification, driving licence credentials, vehicle registration, and active insurance.",
  },
  {
    title: "Mechanic Skill Profiles & Certifications",
    description:
      "Deep technical capability profiling across engine diagnostics, brake systems, electrical repairs, AC servicing, preventive maintenance, and certified EV care.",
  },
  {
    title: "Workshop & Partner Fleet Integration",
    description:
      "Multi-bay garage and workshop onboarding with customized service radius, staff assignments, operating schedules, and business verification.",
  },
  {
    title: "Location-Based Availability Toggles",
    description:
      "Real-time GPS availability controls, geo-fenced operating zones, and dynamic status tracking for on-duty service personnel.",
  },
  {
    title: "Digital Wallet & Automated Settlement",
    description:
      "Transparent fee breakdowns, automated commission management, tip disbursement, and instant direct-to-bank provider payouts.",
  },
  {
    title: "Reputation Records & Verified Badges",
    description:
      "Comprehensive service history, milestone completion records, and verified reviews that reward high-performing professionals.",
  },
] as const;

export const OBCREW_WHY = [
  {
    title: "Shared Foundation for OBPARK",
    description:
      "Enables OBPARK to rapidly expand from smart parking into a comprehensive automotive mobility marketplace with reusable backend infrastructure.",
  },
  {
    title: "Empowered Earning for Drivers",
    description:
      "Provides drivers with structured digital onboarding, steady service opportunities, transparent earnings tracking, and professional rating history.",
  },
  {
    title: "High-Intent Customers for Mechanics",
    description:
      "Connects automotive technicians and independent workshops directly with nearby vehicle owners needing maintenance or roadside support.",
  },
  {
    title: "Frictionless Assurance for Vehicle Owners",
    description:
      "Guarantees customers access to verified automotive professionals, upfront pricing, live tracking, and digital service records.",
  },
  {
    title: "Modular Micro-Services Architecture",
    description:
      "Decoupled micro-services for user, driver, mechanic, booking, dispatch, and billing ensure 99.99% reliability and zero single points of failure.",
  },
  {
    title: "Multi-Point Trust & Compliance",
    description:
      "Rigorous document verification, background checks, and automated document expiry monitoring protect every participant in the network.",
  },
] as const;

export const OBCREW_OPERATIONS_BENEFITS = [
  {
    title: "Intelligent Multi-Factor Dispatch",
    description:
      "Automated matching engine pairing requests with nearest available professionals based on skill certification, proximity, vehicle type, and ratings.",
  },
  {
    title: "End-to-End Operational Lifecycle",
    description:
      "Automated state machine tracking every milestone: Request, Matching, Assignment, Acceptance, Arrival, In-Service, Completion, and Sign-off.",
  },
  {
    title: "Operational Command Center",
    description:
      "Centralized administrative dashboard with live provider heatmaps, active booking monitors, dispute resolution tools, and cancellation handling.",
  },
  {
    title: "Direct Masked Communication",
    description:
      "In-app chat and privacy-masked calling enabling seamless customer and provider coordination without exposing personal contact details.",
  },
  {
    title: "Integrated Escrow & Digital Invoicing",
    description:
      "Secure payment capture upon job sign-off with automated tax invoices, platform commission deductions, and verifiable audit receipts.",
  },
  {
    title: "Event-Driven Multi-Channel Alerts",
    description:
      "Instant push notifications, SMS, email, and in-app alerts keeping all parties informed across every phase of the service workflow.",
  },
] as const;

export const OBCREW_MICRO_SERVICES_BENEFITS = [
  {
    title: "24/7 Roadside Breakdown Assistance",
    description:
      "Rapid on-demand dispatch for flat tyres, battery jumpstarts, mechanical breakdowns, and emergency vehicle towing.",
  },
  {
    title: "Smart Valet & Facility Parking Support",
    description:
      "Trained valet drivers seamlessly coordinated within commercial facilities, shopping malls, and event venues via OBPARK wayfinding.",
  },
  {
    title: "Doorstep Vehicle Servicing & Inspection",
    description:
      "Scheduled fluid top-ups, filter replacements, brake inspections, and preventive health checkups delivered at the vehicle's parked location.",
  },
  {
    title: "Battery Testing & EV Mobile Support",
    description:
      "High-rate battery health analysis, mobile jumpstarts, on-site replacement, and emergency EV mobile charging assistance.",
  },
  {
    title: "Tyre Repair, Balancing & Replacement",
    description:
      "On-demand puncture assistance, digital pressure monitoring, and mobile tyre replacement delivered at home or workplace.",
  },
  {
    title: "Eco-Friendly Mobile Detailing & Wash",
    description:
      "Waterless, sustainable car cleaning, interior sanitization, and premium detailing completed while customers shop, work, or travel.",
  },
] as const;

export const OBCREW_WHAT_MAKES_DIFFERENT = [
  {
    title: "Built for the OBPARK Ecosystem",
    description:
      "OBCREW is purpose-built to transform static parking facilities into active, on-demand automotive mobility service hubs.",
  },
  {
    title: "Strict Professional Verification",
    description:
      "Every technician, mechanic, and driver undergoes strict credential, identity, vehicle, and background verification before taking jobs.",
  },
  {
    title: "Modular Micro-Services Backend",
    description:
      "Independent micro-services for user, driver, mechanic, booking, dispatch, and billing ensure effortless scaling and zero platform downtime.",
  },
  {
    title: "Predictive Dispatch Intelligence",
    description:
      "Multi-factor routing identifies the ideal service professional based on real-time proximity, technical skills, and historical performance.",
  },
];

export const OBCREW_HOW_IT_WORK = [
  {
    title: "Provider Onboarding & Verification",
    description:
      "Service professionals and drivers register through the mobile portal, submitting licences, certificates, and vehicle details for validation.",
    step: "Step .01",
    image: OBPARK_IMAGES.OBPARK_STEP_1,
  },
  {
    title: "Service Request & Geolocation Matching",
    description:
      "A customer initiates a service request via OBPARK. OBCREW analyzes location, required service, and provider proximity in real time.",
    step: "Step .02",
    image: OBPARK_IMAGES.OBPARK_STEP_2,
  },
  {
    title: "Job Acceptance & Dispatch Coordination",
    description:
      "The designated provider receives request details, accepts the assignment, and initiates navigation toward the customer or vehicle.",
    step: "Step .03",
    image: OBPARK_IMAGES.OBPARK_STEP_3,
  },
  {
    title: "On-Site Execution & Status Progression",
    description:
      "Real-time status updates communicate provider arrival, service commencement, and completion with photographic proof.",
    step: "Step .04",
    image: OBPARK_IMAGES.OBPARK_STEP_4,
  },
  {
    title: "Digital Payment Settlement",
    description:
      "Secure payment processing handles invoice calculations, customer charging, provider wallet credit, and automated receipts.",
    step: "Step .05",
    image: OBPARK_IMAGES.OBPARK_STEP_5,
  },
  {
    title: "Quality Review & Performance Analytics",
    description:
      "Both customer and provider rate the interaction, feeding our quality model and administrative operational dashboards.",
    step: "Step .06",
    image: OBPARK_IMAGES.OBPARK_STEP_6,
  },
] as const;

export const OBCREW_KEY_BENEFITS = [
  {
    title: "Verified Workforce Network",
    description:
      "Deploy certified drivers and automotive mechanics with end-to-end credential verification.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Automated Dispatching",
    description:
      "Intelligent geo-matching matches jobs to nearby available providers with minimal latency.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Modular Micro-Services",
    description:
      "Scalable micro-services backend ensuring 99.99% operational reliability and fast feature rollout.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Multi-Service Extensibility",
    description:
      "Easily onboard new service categories from roadside assistance to EV mobile charging.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Complete Lifecycle Tracking",
    description:
      "Real-time visibility from initial service booking to completion, payment, and review.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
  {
    title: "Multi-Participant Value",
    description:
      "Simultaneously drives value for facility operators, drivers, automotive technicians, and vehicle owners.",
    src: ICONS.BOX_CHECK_ICON,
    srcMeta: ICONS_META.BOX_CHECK_ICON,
  },
] as const;

export const OBCREW_QUOTES = [
  {
    quote: `"Workforce enablement and real-time dispatch are the crucial pillars that turn smart mobility concepts into dependable everyday services. OBCREW bridges customer expectation with reliable field execution across the entire OBPARK ecosystem."`,
    author: "Automotive Mobility & Fleet Operations Specialist",
    authorImage: OBPARK_IMAGES.OBPARK_AUTHOR,
  },
] as const;
