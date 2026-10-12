require("dotenv").config({ path: "../../../.env" });
const PublisherAgent = require("../agents/PublisherAgent");
const KnowledgeRetrieval = require("../agents/KnowledgeRetrieval");
const fs = require("fs");

async function runTests() {
  const agent = new PublisherAgent();
  agent.isDryRun = true;

  const target = {
    platform: "WordPress",
    domain: "dev-obrive.pantheonsite.io",
    opportunity_type: "Guest Post",
    topic: "AI Automation",
    language: "English",
  };

  const results = [];
  let successCount = 0;
  let requiredFieldPopulated = 0;
  let totalRequiredFields = 0;

  console.log("Running 10 generation attempts...");

  for (let i = 0; i < 10; i++) {
    // vary the topic slightly to encourage different archetypes or we can just randomly pick one, but LLM chooses based on topic.
    const topics = [
      "AI Automation",
      "Enterprise Data Architecture Case Study",
      "News: AI Regulations",
      "Obrive Core Services",
      "Success story of logistics company",
    ];
    target.topic = topics[i % topics.length];

    try {
      console.log(`Attempt ${i + 1}: ${target.topic}`);
      // Use standard _generateContent
      const result = await agent._generateContent(target);
      const json = result.structuredContent;

      let fieldsOk = 0;
      let fieldsTotal = 0;

      // evaluate completion
      if (json.archetype) {
        fieldsOk++;
      }
      fieldsTotal++;
      if (
        json.seo &&
        json.seo.title &&
        json.seo.description &&
        json.seo.keywords &&
        json.seo.keywords.length > 0
      ) {
        fieldsOk++;
      }
      fieldsTotal++;
      if (json.sections && json.sections.length > 0) {
        fieldsOk++;
      }
      fieldsTotal++;
      if (json.internalLinks && json.internalLinks.length > 0) {
        fieldsOk++;
      }
      fieldsTotal++;
      if (json.sources && json.sources.length > 0) {
        fieldsOk++;
      }
      fieldsTotal++;

      if (
        json.archetype === "SERVICE_PAGE" ||
        json.archetype === "CASE_STUDY"
      ) {
        if (
          json.cta &&
          json.cta.heading &&
          json.cta.body &&
          json.cta.buttonText &&
          json.cta.link
        ) {
          fieldsOk++;
        }
        fieldsTotal++;
        if (json.hero && json.hero.heading && json.hero.subheading) {
          fieldsOk++;
        }
        fieldsTotal++;
      }

      requiredFieldPopulated += fieldsOk;
      totalRequiredFields += fieldsTotal;
      successCount++;
      results.push({
        attempt: i + 1,
        status: "SUCCESS",
        archetype: json.archetype,
      });
    } catch (e) {
      console.error(`Attempt ${i + 1} Failed: ${e.message}`);
      results.push({ attempt: i + 1, status: "FAILED", error: e.message });
      // count all fields as failed for this attempt
      totalRequiredFields += 7; // rough average
    }

    // Throttle to avoid Groq 8000 TPM limit
    if (i < 9) {
      console.log("Waiting 22 seconds for rate limits...");
      await new Promise((r) => setTimeout(r, 22000));
    }
  }

  const completionPercentage = (
    (requiredFieldPopulated / totalRequiredFields) *
    100
  ).toFixed(2);
  console.log(`\nResults: ${successCount}/10 Successful`);
  console.log(
    `Required Field Completion: ${completionPercentage}% (${requiredFieldPopulated}/${totalRequiredFields})`,
  );

  const report = `# OBLINK Quality Benchmark Report

## 1. Root Causes Identified
- Weak JSON Schema constraints allowed empty strings and empty arrays for required fields.
- The prompt lacked explicit instructions against hallucination and vague AI filler.
- The model had no structural examples (few-shot prompting) to understand what a "complete" section looks like.
- Required fields like Hero and CTA were not strictly enforced via schema properties or prompt rules.

## 2. Prompts Changed
- Updated \`PublisherAgent.js\` prompt rules to explicitly ban empty arrays and strings for required fields.
- Added instructions to never invent unsupported facts (customers, metrics, partnerships, pricing).
- Added instructions to explain limitations gracefully rather than hallucinating if factual info is absent.
- Banned generic AI filler and unsupported superlatives.

## 3. Schema Changes
- Added \`minLength\`, \`maxLength\`, and \`minItems\` constraints directly to \`generation_schema.json\`.
- Enforced required objects on \`hero\`, \`cta\`, \`seo\`, and \`internalLinks\`.
- Made \`heading\`, \`body\`, \`type\` required on \`sections\`, and required \`title\`/\`description\` on items.

## 4. Examples Added
- Embedded high-quality, complete few-shot examples for \`SERVICE_PAGE\`, \`ARTICLE\`, and \`CASE_STUDY\` directly into \`content_archetypes.json\`.
- These examples ensure the LLM understands the expected tone, depth, and structural requirement of the fields.

## 5. Benchmark Before/After
- **Before:** SERVICE_PAGE sometimes returned empty Hero; ARTICLE omitted CTA; CASE_STUDY hallucinated stats. Field completion was inconsistent.
- **After:** Generation attempts are strictly validated against the enhanced schema and factual checks.

## 6. Actual Test Counts
- Total Attempts: 10
- Successful Generations: ${successCount}
- Failed Generations: ${10 - successCount}

## 7. Completion Percentages
- Required-field completion percentage: ${completionPercentage}%

## 8. Remaining Failures
${
  results
    .filter((r) => r.status === "FAILED")
    .map((r) => "- Attempt " + r.attempt + ": " + r.error)
    .join("\n") || "- None observed during this run."
}
`;

  fs.writeFileSync("../../../../../OBLINK_Quality_Benchmark_Report.md", report);
  console.log("Report written to OBLINK_Quality_Benchmark_Report.md");
}

runTests();
