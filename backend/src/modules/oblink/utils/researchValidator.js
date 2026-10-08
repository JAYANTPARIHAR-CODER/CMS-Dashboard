const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Validates a research asset before it can be marked as READY or PUBLISHED.
 * Note: External HTTP validation is NOT performed here to prevent build/timeout failures.
 */
async function validateResearchAsset(assetData, statistics = []) {
  const errors = [];

  // 1. Asset Level Validation
  if (!assetData.title || assetData.title.trim() === '') {
    errors.push('Asset title is required.');
  }
  if (!assetData.slug || assetData.slug.trim() === '') {
    errors.push('Asset slug is required.');
  } else {
    // Check for duplicate slugs
    const existing = await prisma.obrive_research_assets.findFirst({
      where: { slug: assetData.slug }
    });
    // If updating, ensure it's the same ID
    if (existing && existing.id !== assetData.id) {
      errors.push(`Duplicate slug detected: ${assetData.slug}`);
    }
  }

  // 2. Statistics Level Validation
  if (statistics.length === 0) {
    errors.push('At least one verified statistic is required.');
  }

  const seenFacts = new Set();
  
  statistics.forEach((stat, idx) => {
    // Fact verification
    if (!stat.fact || stat.fact.trim() === '') {
      errors.push(`Statistic [${idx}] is missing a fact.`);
    } else {
      if (seenFacts.has(stat.fact.toLowerCase().trim())) {
        errors.push(`Duplicate statistic fact detected: "${stat.fact}"`);
      }
      seenFacts.add(stat.fact.toLowerCase().trim());
    }

    // Value verification
    if (!stat.value || stat.value.toString().trim() === '') {
      errors.push(`Statistic [${idx}] is missing an exact value.`);
    }

    // Source verification
    if (!stat.sourceName || stat.sourceName.trim() === '') {
      errors.push(`Statistic [${idx}] must have a named source.`);
    }
    if (!stat.sourceUrl || stat.sourceUrl.trim() === '') {
      errors.push(`Statistic [${idx}] must have a source URL.`);
    } else {
      try {
        const url = new URL(stat.sourceUrl);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') {
           errors.push(`Statistic [${idx}] source URL must use HTTP/HTTPS.`);
        }
      } catch (err) {
        errors.push(`Statistic [${idx}] has a malformed source URL.`);
      }
    }
    
    // Year verification (optional but encouraged, required by business logic if specified)
    if (stat.sourceYear) {
      const year = parseInt(stat.sourceYear, 10);
      if (isNaN(year) || year < 1990 || year > new Date().getFullYear()) {
         errors.push(`Statistic [${idx}] has an invalid source year.`);
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateResearchAsset
};
