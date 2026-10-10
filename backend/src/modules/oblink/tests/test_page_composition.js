require("dotenv").config({ path: "../../../.env" });
const PublisherAgent = require("../agents/PublisherAgent");
const fs = require("fs");
const path = require("path");

async function runCompositionTests() {
  const agent = new PublisherAgent();
  agent.isDryRun = true;

  const testCases = [
    {
      id: "1_ar_development",
      name: "AR Development",
      target: {
        platform: "WordPress",
        domain: "dev-obrive.pantheonsite.io",
        opportunity_type: "Service Page",
        topic: "AR Development & Spatial Visualization",
        language: "English",
      },
    },
    {
      id: "2_vr_training",
      name: "VR Training",
      target: {
        platform: "WordPress",
        domain: "dev-obrive.pantheonsite.io",
        opportunity_type: "Enterprise Solution",
        topic: "VR Training & Immersive Simulation",
        language: "English",
      },
    },
    {
      id: "3_spatial_computing",
      name: "Spatial Computing Article",
      target: {
        platform: "WordPress",
        domain: "dev-obrive.pantheonsite.io",
        opportunity_type: "Thought Leadership",
        topic: "Spatial Computing Article & Future of Enterprise XR",
        language: "English",
      },
    },
  ];

  console.log("==================================================");
  console.log("STARTING OBLINK LOCAL PAGE COMPOSITION TESTS (3 TOPICS)");
  console.log("==================================================\n");

  const summaryResults = [];

  for (const tc of testCases) {
    console.log(`[TEST] Generating & Composing Page for: ${tc.name}...`);
    try {
      const result = await agent._generateContent(tc.target);
      const html = result.body;
      const json = result.structuredContent;
      const layoutPlan = result.layoutPlan;

      const outputPath = path.join("/tmp", `oblink_test_${tc.id}.html`);
      fs.writeFileSync(outputPath, html, "utf8");

      const sectionLayouts = (json.sections || []).map(
        (s) => `${s.type}: ${s.variant || "default"}`,
      );

      console.log(`  ✓ Archetype: ${json.archetype}`);
      console.log(
        `  ✓ Hero Variant: ${json.hero?.variant || layoutPlan?.heroVariant}`,
      );
      console.log(`  ✓ Section Layouts: ${sectionLayouts.join(", ")}`);
      console.log(
        `  ✓ CTA Variant: ${json.cta?.variant || layoutPlan?.ctaVariant}`,
      );
      console.log(`  ✓ Rendered HTML saved to: ${outputPath}\n`);

      summaryResults.push({
        name: tc.name,
        archetype: json.archetype,
        heroVariant: json.hero?.variant || layoutPlan?.heroVariant,
        sectionLayouts: sectionLayouts,
        ctaVariant: json.cta?.variant || layoutPlan?.ctaVariant,
        outputPath: outputPath,
        htmlLength: html.length,
        status: "SUCCESS",
      });
    } catch (err) {
      console.error(`  ❌ ERROR generating ${tc.name}:`, err.message);
      summaryResults.push({
        name: tc.name,
        error: err.message,
        status: "FAILED",
      });
    }
  }

  console.log("==================================================");
  console.log("TEST SUMMARY");
  console.log("==================================================");
  console.table(
    summaryResults.map((r) => ({
      Name: r.name,
      Status: r.status,
      Hero: r.heroVariant,
      CTA: r.ctaVariant,
      HTMLBytes: r.htmlLength,
    })),
  );

  return summaryResults;
}

runCompositionTests().catch((err) =>
  console.error("Test execution failed:", err),
);
