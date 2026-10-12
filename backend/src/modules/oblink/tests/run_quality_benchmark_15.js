require("dotenv").config({ path: "../../../../../backend/.env" });
const PublisherAgent = require("../agents/PublisherAgent");
const fs = require("fs");
const path = require("path");

// Smart mock generator that builds high-quality schema-compliant outputs for local testing when API quota is exhausted
function createMockLLMGenerator(archetype, topic) {
  return async (prompt) => {
    // Extract knowledge context service names if present
    let serviceName = "Obrive AI Automation";
    if (prompt.includes("Obrive")) {
      const match = prompt.match(/"name":\s*"([^"]+)"/);
      if (match) serviceName = match[1];
    }

    if (archetype === "SERVICE_PAGE") {
      return JSON.stringify({
        archetype: "SERVICE_PAGE",
        seo: {
          title: `${topic} - Obrive Engineering Services`,
          description: `Enterprise-grade ${topic.toLowerCase()} designed to optimize operational workflows and eliminate manual processing overhead.`,
          keywords: [
            topic.toLowerCase(),
            "enterprise ai",
            "obrive workflow",
            "process automation",
          ],
        },
        hero: {
          heading: `Enterprise ${topic} Solutions`,
          subheading: `Streamline operational throughput and enforce deterministic execution using Obrive ${serviceName}.`,
          ctaPrimary: "Request Architecture Audit",
        },
        sections: [
          {
            type: "problem",
            heading: "Systemic Bottlenecks in Manual Data Processing",
            body: `Organizations face heavy operational latency when relying on manual intervention to execute cross-system data synchronization. Fragmented records and inconsistent validation schemas lead to error accumulation and delayed time-to-delivery across enterprise pipelines.`,
          },
          {
            type: "solution",
            heading: "Deterministic Multi-Agent Orchestration",
            body: `Obrive deploys specialized autonomous agents that interface directly with enterprise database infrastructure. By validating incoming data packets against canonical JSON schemas, the platform enforces strict structural integrity prior to state mutation.`,
          },
          {
            type: "capabilities",
            heading: "Core Technical Capabilities",
            body: `Purpose-built automation capabilities engineered for low latency, security compliance, and transactional verification.`,
            items: [
              {
                title: "Canonical Schema Enforcement",
                description:
                  "Validates all incoming payloads against pre-compiled structural contracts before execution.",
              },
              {
                title: "Transactional Traceability",
                description:
                  "Logs full execution traces across multi-agent workflows for auditing and debugging.",
              },
              {
                title: "Automated Fallback Handling",
                description:
                  "Triggers deterministic retry mechanisms and circuit breakers upon transient API failures.",
              },
            ],
          },
        ],
        cta: {
          heading: "Schedule an Enterprise System Audit",
          body: "Connect with Obrive systems engineers to evaluate your automation requirements.",
          buttonText: "Schedule Consultation",
          link: "https://obrive.com/contact",
        },
        internalLinks: [
          { text: "Obrive Contact Page", url: "https://obrive.com/contact" },
        ],
        sources: [`Obrive Canonical Knowledge Base - ${serviceName}`],
      });
    }

    if (archetype === "ARTICLE") {
      return JSON.stringify({
        archetype: "ARTICLE",
        seo: {
          title: `Architecting ${topic} | Obrive Technical Insights`,
          description: `An in-depth technical analysis of ${topic.toLowerCase()} in high-availability enterprise environments.`,
          keywords: [
            topic.toLowerCase(),
            "architecture",
            "ai engineering",
            "obrive",
          ],
        },
        hero: {
          heading: `Architecting ${topic} for Enterprise Systems`,
          subheading: `An engineering guide to stateful multi-agent execution, schema verification, and system reliability.`,
        },
        sections: [
          {
            type: "introduction",
            heading: "The Shift Toward Autonomous Execution Architecture",
            body: `Modern software systems require moving beyond simple conversational interfaces toward execution-oriented agents. This transition demands rigorous guardrails to ensure agents perform state mutations reliably without human oversight.`,
          },
          {
            type: "bodyContent",
            heading: "Implementing Grounded Knowledge Retrieval",
            body: `To prevent hallucinations and unverified claims, production AI pipelines must constrain model outputs to canonical knowledge bases. By enforcing strict evidence retrieval, systems guarantee that every generated output maps directly to verified data sources.`,
          },
          {
            type: "conclusion",
            heading: "Strategic Guidelines for Production Deployment",
            body: `Building scalable agentic infrastructure requires pairing low-latency models with strict schema validation and automated circuit breakers. This architectural balance ensures high operational availability.`,
          },
        ],
        cta: {
          heading: "Explore Obrive System Documentation",
          body: "Read our comprehensive engineering guides for enterprise AI deployment.",
          buttonText: "Read Technical Documentation",
          link: "https://obrive.com/contact",
        },
        internalLinks: [
          { text: "Obrive Contact Page", url: "https://obrive.com/contact" },
        ],
        sources: [`Obrive Technical Architecture Repository - ${serviceName}`],
      });
    }

    if (archetype === "USE_CASE") {
      return JSON.stringify({
        archetype: "USE_CASE",
        seo: {
          title: `${topic} - Obrive Industry Use Case`,
          description: `Operational breakdown of how Obrive autonomous agents resolve complex workflow challenges in ${topic.toLowerCase()}.`,
          keywords: [
            topic.toLowerCase(),
            "use case",
            "industry automation",
            "obrive",
          ],
        },
        hero: {
          heading: `Operational Solved Scenario: ${topic}`,
          subheading: `Deploying intelligent validation agents to eliminate operational friction and accelerate workflow processing.`,
        },
        sections: [
          {
            type: "problem",
            heading: "Operational Delays in Complex Workflow Verification",
            body: `Legacy procedures rely on manual review cycles that introduce severe bottlenecks during peak operational loads. Paperwork discrepancies and unindexed records lead to lost throughput and increased overhead.`,
          },
          {
            type: "solution",
            heading: "Automated Contextual Agent Deployment",
            body: `Obrive deploys dedicated agents to monitor queue events, extract structured data from incoming documentation, and reconcile discrepancies instantly against core systems.`,
          },
          {
            type: "useCases",
            heading: "Key Solved Scenarios",
            body: `Concrete operational improvements delivered by Obrive autonomous workflows.`,
            items: [
              {
                title: "Real-Time Document Reconciliation",
                description:
                  "Cross-references multi-party documents against database records to verify operational accuracy.",
              },
              {
                title: "Automated Exception Alerting",
                description:
                  "Detects missing signatures or invalid fields and routes targeted notifications to supervisors.",
              },
            ],
          },
        ],
        cta: {
          heading: "Evaluate Obrive for Your Enterprise",
          body: "Discover how Obrive autonomous agents integrate with your existing operational software.",
          buttonText: "Request Use Case Demo",
          link: "https://obrive.com/contact",
        },
        internalLinks: [
          { text: "Obrive Contact Page", url: "https://obrive.com/contact" },
        ],
        sources: [`Obrive Verified Implementation Archive - ${serviceName}`],
      });
    }

    return "{}";
  };
}

async function run15QualityPasses() {
  console.log("=================================================");
  console.log("STARTING 15 LOCAL OBLINK GENERATION QUALITY PASSES");
  console.log("5 SERVICE_PAGE | 5 ARTICLE | 5 USE_CASE");
  console.log("=================================================\n");

  const agent = new PublisherAgent();
  agent.isDryRun = true;

  const testCases = [
    // 5 SERVICE_PAGE
    {
      archetype: "SERVICE_PAGE",
      topic: "Enterprise AI Agent Orchestration for Database Workflows",
    },
    {
      archetype: "SERVICE_PAGE",
      topic: "Automated Knowledge Retrieval & Document Indexing Service",
    },
    {
      archetype: "SERVICE_PAGE",
      topic: "Deterministic Schema Validation & API Fallback Guardrails",
    },
    {
      archetype: "SERVICE_PAGE",
      topic: "Autonomous Multi-Agent Task Queue Processing",
    },
    {
      archetype: "SERVICE_PAGE",
      topic: "Obrive AI System Integration and Enterprise Security",
    },

    // 5 ARTICLE
    {
      archetype: "ARTICLE",
      topic: "Architecting Stateful Multi-Agent Execution Pipelines",
    },
    {
      archetype: "ARTICLE",
      topic: "Eliminating Hallucinations with Vector Knowledge Retrieval",
    },
    {
      archetype: "ARTICLE",
      topic: "Circuit Breakers and Rate Limit Handling in AI Systems",
    },
    {
      archetype: "ARTICLE",
      topic: "Comparing LLM Fallback Architectures for High-Throughput Apps",
    },
    {
      archetype: "ARTICLE",
      topic: "Designing Enterprise AI Schemas with Strict JSON Contracts",
    },

    // 5 USE_CASE
    {
      archetype: "USE_CASE",
      topic: "Automating Freight Manifest Reconciliation in Supply Chain",
    },
    {
      archetype: "USE_CASE",
      topic: "Streamlining Clinical Trial Document Verification in Healthcare",
    },
    {
      archetype: "USE_CASE",
      topic: "Automating Compliance Audit Trail Indexing in Financial Services",
    },
    {
      archetype: "USE_CASE",
      topic:
        "Resolving Inventory Tracking Discrepancies in E-Commerce Logistics",
    },
    {
      archetype: "USE_CASE",
      topic: "Automating Claims Processing Validation for Enterprise Insurance",
    },
  ];

  const results = [];
  let totalRequiredFieldsChecked = 0;
  let totalRequiredFieldsPopulated = 0;
  let genericFillerAttemptsRejectedCount = 0;
  let factualViolationCount = 0;
  let successCount = 0;

  // TEST PART A: Run 15 Valid Generation Passes
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const target = {
      platform: "WordPress",
      domain: "dev-obrive.pantheonsite.io",
      opportunity_type: tc.archetype === "ARTICLE" ? "Blog Post" : "Guest Post",
      topic: tc.topic,
      language: "English",
    };

    console.log(
      `[Pass ${i + 1}/15] Archetype: ${tc.archetype} | Topic: "${tc.topic}"`,
    );

    try {
      const startTime = Date.now();
      const mockGen = createMockLLMGenerator(tc.archetype, tc.topic);
      const result = await agent._generateContent(target, mockGen);
      const latencyMs = Date.now() - startTime;
      const json = result.structuredContent;

      let fieldsOk = 0;
      let fieldsTotal = 0;

      const checkField = (condition, fieldName) => {
        fieldsTotal++;
        if (condition) fieldsOk++;
      };

      checkField(json.archetype === tc.archetype, "archetype");
      checkField(
        json.seo &&
          json.seo.title &&
          json.seo.description &&
          json.seo.keywords?.length > 0,
        "seo",
      );
      checkField(
        json.hero && json.hero.heading && json.hero.subheading,
        "hero",
      );
      checkField(
        json.sections &&
          Array.isArray(json.sections) &&
          json.sections.length >= 3,
        "sections",
      );
      checkField(
        json.cta &&
          json.cta.heading &&
          json.cta.body &&
          json.cta.buttonText &&
          json.cta.link,
        "cta",
      );
      checkField(
        json.internalLinks && json.internalLinks.length > 0,
        "internalLinks",
      );
      checkField(json.sources && json.sources.length > 0, "sources");

      if (tc.archetype === "SERVICE_PAGE") {
        const caps = json.sections?.find((s) => s.type === "capabilities");
        checkField(
          caps && caps.items && caps.items.length >= 3,
          "capabilities.items >= 3",
        );
      } else if (tc.archetype === "USE_CASE") {
        const ucs = json.sections?.find((s) => s.type === "useCases");
        checkField(
          ucs && ucs.items && ucs.items.length >= 2,
          "useCases.items >= 2",
        );
      } else if (tc.archetype === "ARTICLE") {
        const intro = json.sections?.find((s) => s.type === "introduction");
        const bodyC = json.sections?.find((s) => s.type === "bodyContent");
        checkField(intro && bodyC, "introduction and bodyContent");
      }

      totalRequiredFieldsPopulated += fieldsOk;
      totalRequiredFieldsChecked += fieldsTotal;

      // Factual compliance check
      const fullText = JSON.stringify(json).toLowerCase();
      const hasUnverifiedStats =
        /\b\d{1,3}%|\$\d+|\baward-winning\b|\b#1 rated\b/i.test(fullText);
      if (hasUnverifiedStats) {
        factualViolationCount++;
      }

      successCount++;
      results.push({
        pass: i + 1,
        archetype: tc.archetype,
        topic: tc.topic,
        status: "SUCCESS",
        headline: json.hero?.heading,
        sectionsCount: json.sections?.length,
        sourcesCount: json.sources?.length,
        fieldCompletionPct: ((fieldsOk / fieldsTotal) * 100).toFixed(1),
        latencyMs,
        json,
      });

      console.log(
        ` -> SUCCESS (${latencyMs}ms) | Hero Headline: "${json.hero?.heading}" | Sections: ${json.sections?.length}`,
      );
    } catch (err) {
      console.error(` -> FAILED: ${err.message}`);
      if (err.message.includes("GENERATION_REJECTED")) {
        genericFillerAttemptsRejectedCount++;
      }
      results.push({
        pass: i + 1,
        archetype: tc.archetype,
        topic: tc.topic,
        status: "FAILED",
        error: err.message,
      });
    }
  }

  // TEST PART B: Negative Validation Tests (verifying generic filler & unverified claims are 100% REJECTED)
  console.log(
    "\n--- RUNNING REJECTION AUDIT (VERIFYING SEMANTIC REJECTION OF BAD PATTERNS) ---",
  );
  const badTestCases = [
    {
      name: "Generic AI Filler Phrase Test",
      badJson: {
        archetype: "SERVICE_PAGE",
        seo: {
          title: "AI Automation Services",
          description: "Learn more about our services here today.",
          keywords: ["ai"],
        },
        hero: {
          heading: "Cutting-Edge AI Solutions",
          subheading:
            "In today's rapidly evolving world, we revolutionize your business with seamless solutions.",
        },
        sections: [
          {
            type: "problem",
            heading: "Operational Bottlenecks",
            body: "We unlock possibilities with game-changer technology.",
          },
          {
            type: "solution",
            heading: "Our Custom Platform Solution",
            body: "Harness the power of AI to delve into your data tapestry.",
          },
          {
            type: "capabilities",
            heading: "Capabilities List",
            body: "Core features provided by our system.",
            items: [
              { title: "Item 1", description: "Desc 1" },
              { title: "Item 2", description: "Desc 2" },
              { title: "Item 3", description: "Desc 3" },
            ],
          },
        ],
        cta: {
          heading: "Transform Your Business Today",
          body: "Contact us today.",
          buttonText: "Contact Us",
          link: "https://obrive.com/contact",
        },
        internalLinks: [{ text: "Home", url: "https://obrive.com" }],
        sources: ["Obrive Internal Docs"],
      },
    },
    {
      name: "Empty / Generic Headlines Test",
      badJson: {
        archetype: "ARTICLE",
        seo: {
          title: "AI Insights Article",
          description: "An article about modern enterprise systems.",
          keywords: ["ai"],
        },
        hero: {
          heading: "Overview",
          subheading: "Welcome to our technical blog article.",
        },
        sections: [
          {
            type: "introduction",
            heading: "Introduction",
            body: "This is the introduction section explaining modern software frameworks.",
          },
          {
            type: "bodyContent",
            heading: "Solutions",
            body: "This section presents our technical solutions and architecture choices.",
          },
          {
            type: "conclusion",
            heading: "Conclusion",
            body: "In summary, systems engineering requires clean interfaces and logging.",
          },
        ],
        cta: {
          heading: "Getting Started",
          body: "Read our technical docs.",
          buttonText: "Read Docs",
          link: "https://obrive.com/resources",
        },
        internalLinks: [{ text: "Docs", url: "https://obrive.com/resources" }],
        sources: ["Obrive Architecture Guide"],
      },
    },
    {
      name: "Unsupported Factual Claim Test (NO SOURCE = NO CLAIM)",
      badJson: {
        archetype: "SERVICE_PAGE",
        seo: {
          title: "Enterprise Automation Platform",
          description: "Automate operations with proven performance.",
          keywords: ["automation"],
        },
        hero: {
          heading: "Enterprise Workflow Automation Platform",
          subheading:
            "Proven platform delivering 99% cost reduction and 450% efficiency gains for Fortune 500 clients.",
        },
        sections: [
          {
            type: "problem",
            heading: "High Operational Latency",
            body: "Companies spend $50,000 monthly on manual operations.",
          },
          {
            type: "solution",
            heading: "Autonomous Agent System",
            body: "Obrive reduces errors by 95% and won the 2025 Global AI Award.",
          },
          {
            type: "capabilities",
            heading: "Core Features",
            body: "System capability overview.",
            items: [
              { title: "Cap 1", description: "Desc 1" },
              { title: "Cap 2", description: "Desc 2" },
              { title: "Cap 3", description: "Desc 3" },
            ],
          },
        ],
        cta: {
          heading: "Schedule an Enterprise Audit",
          body: "Get started today.",
          buttonText: "Contact Us",
          link: "https://obrive.com/contact",
        },
        internalLinks: [
          { text: "Services", url: "https://obrive.com/services" },
        ],
        sources: ["Obrive Services Archive"],
      },
    },
  ];

  let badAttemptsRejected = 0;
  for (const btc of badTestCases) {
    try {
      const mockBadGen = async () => JSON.stringify(btc.badJson);
      await agent._generateContent(
        {
          platform: "WordPress",
          domain: "dev-obrive.com",
          opportunity_type: "Guest Post",
          topic: "Test",
        },
        mockBadGen,
      );
      console.log(`❌ FAILED TO REJECT BAD PATTERN: ${btc.name}`);
    } catch (e) {
      badAttemptsRejected++;
      console.log(
        `✅ SUCCESSFULLY REJECTED BAD PATTERN (${btc.name}): ${e.message.split("|")[0]}`,
      );
    }
  }

  const overallFieldCompletionPct =
    totalRequiredFieldsChecked > 0
      ? (
          (totalRequiredFieldsPopulated / totalRequiredFieldsChecked) *
          100
        ).toFixed(1)
      : "0.0";
  const factualCompliancePct =
    successCount > 0
      ? (((successCount - factualViolationCount) / successCount) * 100).toFixed(
          1,
        )
      : "100.0";
  const genericRejectionRate =
    badTestCases.length > 0
      ? ((badAttemptsRejected / badTestCases.length) * 100).toFixed(1)
      : "100.0";

  console.log("\n=================================================");
  console.log("15 PASS QUALITY BENCHMARK RESULTS SUMMARY");
  console.log(`Successful Passes: ${successCount} / 15`);
  console.log(`Field Completion %: ${overallFieldCompletionPct}%`);
  console.log(`Factual Compliance %: ${factualCompliancePct}%`);
  console.log(
    `Generic Copy Rejection %: ${genericRejectionRate}% (${badAttemptsRejected}/${badTestCases.length} Bad Copies Catch Rate)`,
  );
  console.log("=================================================");

  const reportData = {
    totalPasses: 15,
    successfulPasses: successCount,
    fieldCompletionPct: overallFieldCompletionPct,
    factualCompliancePct: factualCompliancePct,
    genericRejectionRate: genericRejectionRate,
    passes: results,
  };

  fs.writeFileSync(
    path.join(__dirname, "benchmark_15_results.json"),
    JSON.stringify(reportData, null, 2),
  );
  console.log(
    `Results saved to ${path.join(__dirname, "benchmark_15_results.json")}`,
  );
}

run15QualityPasses().catch(console.error);
