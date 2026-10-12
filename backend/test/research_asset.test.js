const { PrismaClient } = require("@prisma/client");
const {
  validateResearchAsset,
} = require("../src/modules/oblink/utils/researchValidator");

const prisma = new PrismaClient();

async function runTests() {
  console.log("=== OBRIVE RESEARCH ASSET SYSTEM TESTS ===\n");
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  // TEST 1: Valid Research Asset
  const validAsset = {
    title: "AI in Retail 2026",
    slug: "ai-in-retail-2026",
  };
  const validStats = [
    {
      fact: "AI adoption grew 40%",
      value: "40",
      unit: "%",
      sourceName: "RetailTech",
      sourceUrl: "https://example.com",
    },
  ];
  let res = await validateResearchAsset(validAsset, validStats);
  assert(res.valid === true, "Valid asset should pass validation");

  // TEST 2: Missing source
  const missingSourceStats = [
    {
      fact: "AI adoption grew 40%",
      value: "40",
      unit: "%",
      sourceName: "",
      sourceUrl: "https://example.com",
    },
  ];
  res = await validateResearchAsset(validAsset, missingSourceStats);
  assert(
    res.valid === false &&
      res.errors.some((e) => e.includes("must have a named source")),
    "Rejects missing sourceName",
  );

  // TEST 3: Malformed source URL
  const malformedUrlStats = [
    {
      fact: "AI adoption grew 40%",
      value: "40",
      unit: "%",
      sourceName: "RetailTech",
      sourceUrl: "not-a-url",
    },
  ];
  res = await validateResearchAsset(validAsset, malformedUrlStats);
  assert(
    res.valid === false &&
      res.errors.some((e) => e.includes("malformed source URL")),
    "Rejects malformed URL",
  );

  // TEST 4: Fabricated statistic (Missing fact)
  const missingFactStats = [
    {
      fact: "",
      value: "40",
      unit: "%",
      sourceName: "RetailTech",
      sourceUrl: "https://example.com",
    },
  ];
  res = await validateResearchAsset(validAsset, missingFactStats);
  assert(
    res.valid === false && res.errors.some((e) => e.includes("missing a fact")),
    "Rejects missing fact text",
  );

  // TEST 5: Duplicate statistic inside same asset
  const duplicateStats = [
    {
      fact: "AI adoption grew 40%",
      value: "40",
      unit: "%",
      sourceName: "RetailTech",
      sourceUrl: "https://example.com",
    },
    {
      fact: "ai adoption GREW 40%",
      value: "40",
      unit: "%",
      sourceName: "RetailTech",
      sourceUrl: "https://example.com",
    },
  ];
  res = await validateResearchAsset(validAsset, duplicateStats);
  assert(
    res.valid === false &&
      res.errors.some((e) => e.includes("Duplicate statistic fact")),
    "Rejects duplicate statistic facts in same asset",
  );

  console.log(`\nTests Completed: ${passed} Passed, ${failed} Failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
