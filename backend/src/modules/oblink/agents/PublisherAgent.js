const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getBoss } = require("../workers/queue");
const crypto = require("crypto");
const ObriveSecurity = require("../utils/security");

const aiFallback = require("../utils/aiFallback");

/**
 * Publisher Agent
 * Enforces the Deterministic Safety Gate, selects the adapter, and handles DRY_RUN.
 */
class PublisherAgent {
  constructor() {
    this.isDryRun = process.env.DRY_RUN !== "false"; // DRY_RUN=true by default
  }

  async execute(targetId) {
    const target = await prisma.oblink_targets.findUnique({
      where: { id: targetId },
      include: { account: true },
    });

    if (!target) return;

    // STATE MACHINE: Enforce truthful states.
    const validStates = [
      "READY_TO_PUBLISH",
      "PUBLISHING",
      "PUBLISH_FAILED",
      "VERIFICATION_FAILED",
    ];
    if (!validStates.includes(target.target_status)) {
      console.log(
        `[PublisherAgent] Invalid state transition from ${target.target_status}. Aborting.`,
      );
      return;
    }

    try {
      // ---------------------------------------------------------
      // DETERMINISTIC SAFETY GATE
      // ---------------------------------------------------------

      // 1. GLOBAL PAUSE CHECK
      if (process.env.GLOBAL_PAUSE === "true") {
        console.warn(
          `[PublisherAgent] GLOBAL_PAUSE is active. Aborting publish for target ${targetId}.`,
        );
        await this._logEvent(
          targetId,
          "PUBLISH_BLOCKED",
          "GLOBAL_PAUSE is active",
        );
        return; // Retain in queue/fail safely
      }

      // 2. SPAM SCORE CHECK
      if (target.spam_score > 30) {
        throw new Error(`Spam score ${target.spam_score} exceeds threshold.`);
      }

      // 2.5. TARGET AUTHORIZATION & DOMAIN BLOCKLIST CHECK
      if (!target.authorization_status) {
        throw new Error(
          `AUTH_FAILED: Target ${targetId} authorization_status is false.`,
        );
      }
      if (target.domain && target.domain.includes("dev-obrive-knowledge")) {
        throw new Error(
          `AUTH_FAILED: Target ${targetId} domain is permanently invalid/blocked.`,
        );
      }
      if (
        !target.account ||
        !target.account.authorization_status ||
        target.account.status !== "ACTIVE"
      ) {
        throw new Error(
          `AUTH_FAILED: Associated publishing account for target ${targetId} is missing, unauthorized, or inactive.`,
        );
      }

      // 3. AUTHORIZATION CHECK
      if (
        target.publishing_method === "BROWSER" ||
        target.publishing_method === "API"
      ) {
        const capability =
          await prisma.oblink_publisher_capabilities.findUnique({
            where: { platform: target.platform },
          });
        if (
          !capability ||
          !capability.authorization_verified ||
          !capability.automation_allowed
        ) {
          throw new Error(
            `Platform ${target.platform} is not fully authorized for automation.`,
          );
        }
      }

      // 4. DUPLICATE CHECK & RECONCILIATION
      const existingLink = await prisma.oblink_links.findFirst({
        where: { target_id: targetId },
        orderBy: { created_at: "desc" },
      });

      if (existingLink) {
        if (existingLink.status === "PUBLISHED") {
          throw new Error(
            "Duplicate prevention: Link already published for this target.",
          );
        }

        if (
          existingLink.status === "VERIFICATION_FAILED" ||
          existingLink.status === "PUBLISHING"
        ) {
          if (!this.isDryRun && existingLink.external_post_id) {
            const adapter = this._getAdapter(target);
            console.log(
              `[PublisherAgent] [RECONCILE] Reconciling existing post ${existingLink.external_post_id}`,
            );

            try {
              const reconciledPost = await adapter.reconcile(
                existingLink.external_post_id,
              );

              if (reconciledPost) {
                console.log(
                  `[PublisherAgent] [RECONCILE] Verifying live URL ${reconciledPost.externalUrl}...`,
                );
                try {
                  await adapter.verifyPublication(reconciledPost, {
                    title: reconciledPost.title,
                  });

                  await prisma.oblink_links.update({
                    where: { id: existingLink.id },
                    data: {
                      status: "PUBLISHED",
                      publisher_url: reconciledPost.externalUrl,
                    },
                  });

                  await prisma.oblink_targets.update({
                    where: { id: targetId },
                    data: { target_status: "PUBLISHED" },
                  });

                  await this._logEvent(
                    targetId,
                    "PUBLISH_SUCCESS",
                    `Reconciled and verified live at ${reconciledPost.externalUrl}`,
                  );
                  return;
                } catch (verifyErr) {
                  throw new Error(
                    `VERIFICATION_FAILED: Reconciled post exists, but public URL check failed again. ${verifyErr.message}`,
                  );
                }
              } else {
                console.log(
                  `[PublisherAgent] [RECONCILE] Post ${existingLink.external_post_id} is absent on external server. Proceeding to new publish.`,
                );
                await prisma.oblink_links.delete({
                  where: { id: existingLink.id },
                });
              }
            } catch (reconErr) {
              if (reconErr.code === "RECONCILIATION_INCONCLUSIVE") {
                console.log(`[PublisherAgent] [RECONCILE] ${reconErr.message}`);
                // Preserve local record and abort execution (do not republish)
                throw new Error(reconErr.message);
              } else {
                throw reconErr;
              }
            }
          }
        }
      }

      // ---------------------------------------------------------
      // DRY RUN MODE
      // ---------------------------------------------------------
      if (this.isDryRun) {
        console.log(
          `[PublisherAgent] [DRY_RUN] Simulating publish for target ${targetId}`,
        );
        await this._logEvent(
          targetId,
          "PUBLISH_SIMULATED",
          "DRY_RUN mode active. Skipped actual publishing.",
        );

        await prisma.oblink_targets.update({
          where: { id: targetId },
          data: { target_status: "SIMULATED" }, // Simulated success
        });

        return;
      }

      const { title, body, structuredContent } =
        await this._generateContent(target);

      const rawSlug = structuredContent?.seo?.slug || title;
      const cleanSlug = rawSlug
        .toLowerCase()
        .replace(/https?:\/\/[^\s]+/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/-(svg|jpg|png|gif|pdf)$/i, "");

      const contentPayload = {
        title: title,
        body: body,
        slug: cleanSlug,
        structuredContent: structuredContent,
        isDraft: false, // Real publish
      };

      // Ensure content is not empty/malformed
      if (!title || !body || body.length < 50) {
        throw new Error(
          "VALIDATION_FAILED: Generated content is missing or too short.",
        );
      }
      if (!body.toLowerCase().includes("obrive.com")) {
        throw new Error(
          "VALIDATION_FAILED: Generated content does not contain the required backlink.",
        );
      }

      await this._logEvent(
        targetId,
        "CONTENT_GENERATED",
        `Successfully generated content: "${title}"`,
      );
      await prisma.oblink_targets.update({
        where: { id: targetId },
        data: { target_status: "PUBLISHING" },
      });

      // Adapter Integration
      const adapter = this._getAdapter(target);

      console.log(`[PublisherAgent] [LIVE] Validating target ${targetId}...`);
      await adapter.validateTarget(target);

      console.log(
        `[PublisherAgent] [LIVE] Publishing for target ${targetId}...`,
      );
      let publishResult;
      try {
        publishResult = await adapter.publish(contentPayload);
      } catch (pubErr) {
        if (
          pubErr.message.includes("DUPLICATE_DETECTED") &&
          pubErr.duplicateId
        ) {
          console.log(
            `[PublisherAgent] [LIVE] Recovered from crash: Post already exists (ID: ${pubErr.duplicateId}). Reconciling.`,
          );
          publishResult = {
            externalPostId: pubErr.duplicateId,
            externalUrl: pubErr.duplicateUrl,
          };
        } else {
          throw pubErr;
        }
      }

      const targetObriveUrl =
        target.target_page && !target.target_page.includes("pantheonsite.io")
          ? target.target_page
          : contentPayload.structuredContent?.seo?.canonicalUrl ||
            "https://obrive.com";

      // Create Link Record BEFORE Verification
      const link = await prisma.oblink_links.create({
        data: {
          target_id: target.id,
          publisher_url: publishResult.externalUrl,
          obrive_url: targetObriveUrl,
          anchor: contentPayload.structuredContent?.cta?.buttonText || "Obrive",
          status: "PUBLISHING",
          external_post_id: publishResult.externalPostId,
          context: contentPayload.structuredContent
            ? JSON.stringify(contentPayload.structuredContent)
            : null,
        },
      });

      console.log(
        `[PublisherAgent] [LIVE] Verifying live URL ${publishResult.externalUrl}...`,
      );

      try {
        await adapter.verifyPublication(publishResult, contentPayload);

        await prisma.oblink_links.update({
          where: { id: link.id },
          data: { status: "PUBLISHED" },
        });

        await prisma.oblink_targets.update({
          where: { id: targetId },
          data: { target_status: "PUBLISHED" },
        });

        await this._logEvent(
          targetId,
          "PUBLISH_SUCCESS",
          `Verified live at ${publishResult.externalUrl}`,
        );
      } catch (verifyErr) {
        // Publish succeeded via API, but verification failed
        await prisma.oblink_links.update({
          where: { id: link.id },
          data: { status: "VERIFICATION_FAILED" },
        });
        throw verifyErr;
      }

      // Note: VerificationAgent isn't required when PublisherAgent handles verification
      // But we can trigger it anyway if needed. For now, Publisher verifies.
    } catch (err) {
      console.error(`Publisher failed for target ${targetId}:`, err);

      // Categorize Errors
      let errorCategory = "PUBLISH_FAILED";
      if (err.message.includes("AUTH_FAILED")) errorCategory = "AUTH_FAILED";
      else if (err.message.includes("REST_API_UNAVAILABLE"))
        errorCategory = "REST_API_UNAVAILABLE";
      else if (err.message.includes("PERMISSION_DENIED"))
        errorCategory = "PERMISSION_DENIED";
      else if (err.message.includes("PUBLISH_TIMEOUT"))
        errorCategory = "PUBLISH_TIMEOUT";
      else if (err.message.includes("VERIFICATION_FAILED"))
        errorCategory = "VERIFICATION_FAILED";
      else if (err.message.includes("VALIDATION_FAILED"))
        errorCategory = "VALIDATION_FAILED";
      else if (err.message.includes("DUPLICATE_DETECTED"))
        errorCategory = "DUPLICATE_DETECTED";
      else if (err.message.includes("CONTENT_CONTEXT_UNAVAILABLE"))
        errorCategory = "CONTENT_CONTEXT_UNAVAILABLE";
      else if (
        err.message.includes("MODEL_UNAVAILABLE") ||
        err.message.includes("GROQ_ERROR")
      )
        errorCategory = "AI_PROVIDER_ERROR";

      await this._logEvent(targetId, errorCategory, err.message);
      await prisma.oblink_targets.update({
        where: { id: targetId },
        data: { target_status: errorCategory },
      });

      // Retry logic: Rethrow transient errors so pg-boss will retry (bounded by retryLimit)
      const transientErrors = [
        "PUBLISH_TIMEOUT",
        "REST_API_UNAVAILABLE",
        "AI_PROVIDER_ERROR",
      ];
      if (
        transientErrors.includes(errorCategory) ||
        err.message.includes("HTTP_5") ||
        err.message.includes("NETWORK_ERROR") ||
        err.message.includes("ECONNREFUSED")
      ) {
        throw err; // Rethrow to let pg-boss retry
      }
    }
  }

  _planLayoutComposition(target, json) {
    const fs = require("fs");
    const path = require("path");
    let compositionRules = {};
    try {
      compositionRules = JSON.parse(
        fs.readFileSync(
          path.join(__dirname, "brain", "layout_composition.json"),
          "utf8",
        ),
      );
    } catch (e) {
      console.error(
        "[PublisherAgent] Error reading layout_composition.json",
        e,
      );
    }

    const topicStr = (
      (target.topic || "") +
      " " +
      (target.opportunity_type || "")
    ).toLowerCase();
    const archetypeName = json.archetype || "SERVICE_PAGE";

    // 1. Try matching target topic keywords
    let matchedComposition = null;
    if (compositionRules.compositions) {
      for (const [key, comp] of Object.entries(compositionRules.compositions)) {
        if (
          comp.matchKeywords &&
          comp.matchKeywords.some((kw) => topicStr.includes(kw))
        ) {
          matchedComposition = comp;
          break;
        }
      }
    }

    // 2. Fall back to archetype defaults if no keyword match
    if (!matchedComposition && compositionRules.archetypeDefaults) {
      matchedComposition =
        compositionRules.archetypeDefaults[archetypeName] ||
        compositionRules.archetypeDefaults["SERVICE_PAGE"];
    }

    const heroVariant =
      json.hero?.variant || matchedComposition?.heroVariant || "split";
    const ctaVariant =
      json.cta?.variant || matchedComposition?.ctaVariant || "split";
    const sectionVariantMap = matchedComposition?.sectionVariants || {};

    return { heroVariant, ctaVariant, sectionVariantMap };
  }

  async _generateContent(target, groqOverride = null) {
    const knowledgeRetrieval = require("./KnowledgeRetrieval");
    const knowledgeContext =
      await knowledgeRetrieval.getKnowledgeContext(target);

    const fs = require("fs");
    const path = require("path");
    const brainDir = path.join(__dirname, "brain");

    let designSystem = {};
    let archetypes = {};
    let voiceRules = {};
    let genSchema = {};
    let layoutComposition = {};
    try {
      designSystem = JSON.parse(
        fs.readFileSync(path.join(brainDir, "design_system.json"), "utf8"),
      );
      archetypes = JSON.parse(
        fs.readFileSync(path.join(brainDir, "content_archetypes.json"), "utf8"),
      );
      voiceRules = JSON.parse(
        fs.readFileSync(path.join(brainDir, "voice_rules.json"), "utf8"),
      );
      genSchema = JSON.parse(
        fs.readFileSync(path.join(brainDir, "generation_schema.json"), "utf8"),
      );
      layoutComposition = JSON.parse(
        fs.readFileSync(path.join(brainDir, "layout_composition.json"), "utf8"),
      );
    } catch (e) {
      console.error(
        "[PublisherAgent] Missing Brain files, proceeding without them if possible",
        e,
      );
    }

    const targetObriveUrl =
      target.target_page && !target.target_page.includes("pantheonsite.io")
        ? target.target_page
        : knowledgeContext.approvedUrls?.[0] || "https://obrive.com";

    const prompt = `You are an expert SEO Content Writer for Obrive.
Target Platform: ${target.platform}
Target Domain: ${target.domain}
Opportunity Type: ${target.opportunity_type}
Topic/Subject: ${target.topic || "General"}
Target Language: ${target.language || "English"}
Target Obrive Canonical Backlink URL: ${targetObriveUrl}

**CANONICAL KNOWLEDGE CONTEXT:**
${JSON.stringify(knowledgeContext.contextualServices, null, 2)}

**RULES & STRICT FACTUAL GROUNDING ("NO SOURCE = NO CLAIM"):**
${knowledgeContext.rules.join("\n")}
- CLEARLY DISTINGUISH: FACT, INFERENCE, and CREATIVE COPY.
- "NO SOURCE = NO CLAIM": ONLY facts explicitly stated in the Canonical Knowledge Context may be referenced.
- ABSOLUTELY NO percentage numbers (%), monetary symbols ($), unsupported pricing, unverified awards, fabricated customer logos, or fake statistics unless they appear verbatim in Knowledge Context.
- MANDATORY BACKLINK INSTRUCTION: All hero buttons, CTA links, and contextual links MUST use real Obrive URLs starting with "${targetObriveUrl}" or approved obrive.com URLs. NEVER output "#" or blank links.
- If the Knowledge Context does not contain enough evidence (especially for Case Studies), DO NOT invent an outcome. Instead, output exactly: {"error": "insufficient evidence", "reason": "<brief explanation>"}
- EVERY required field according to the GENERATION SCHEMA MUST be populated with high information density.
- NEVER return empty arrays or empty strings for required fields.

**HEADLINE QUALITY REQUIREMENTS:**
- All headlines (h1, h2, h3) MUST be specific, problem-first, and action-oriented.
- ABSOLUTELY FORBIDDEN HEADLINES: "Introduction", "Overview", "Conclusion", "Solutions", "Services", "Capabilities", "Welcome", "Cutting-edge AI", "Revolutionize Your Business", "Transforming Operations", "Why Choose Us", "Use Case Overview".

**BANNED GENERIC AI AGENCY COPY:**
- DO NOT use generic AI filler, vague marketing fluff, or unsupported superlatives.
- FORBIDDEN PHRASES: "In today's rapidly evolving world", "In today's fast-paced landscape", "in today's digital age", "cutting-edge", "seamless solutions", "revolutionize", "unlock possibilities", "game-changer", "harness the power of", "delve into", "tapestry", "beacon", "testament".

**DESIGN BRAIN CONSTRAINTS:**
${JSON.stringify(designSystem.layout, null, 2)}
${JSON.stringify(designSystem.typography, null, 2)}

**LAYOUT COMPOSITION REGISTRY:**
Hero variants: ${JSON.stringify(layoutComposition.rules?.heroVariants || ["centered", "split", "editorial", "media-led"])}
Content section variants: ${JSON.stringify(layoutComposition.rules?.contentVariants || ["two-column", "feature-split", "card-grid", "large-statement", "numbered-workflow", "timeline", "alternating"])}
CTA variants: ${JSON.stringify(layoutComposition.rules?.ctaVariants || ["centered", "split", "full-width"])}

**CONTENT ARCHETYPES:**
${JSON.stringify(archetypes.archetypes, null, 2)}
Choose an appropriate archetype based on target opportunity and topic:
- SERVICE_PAGE requires: hero, problem, solution, capabilities (minItems>=3), cta.
- ARTICLE requires: hero, introduction, bodyContent, conclusion, cta.
- CASE_STUDY requires: hero, challenge, approach, outcome, evidence, cta.
- USE_CASE requires: hero, problem, solution, useCases (minItems>=2), cta.

**BRAND VOICE:**
Prefer: ${voiceRules.guidelines?.prefer?.join(", ")}
Reject: ${voiceRules.guidelines?.reject?.join(", ")}

**GENERATION SCHEMA:**
You MUST output valid JSON matching this schema exactly. Ensure all constraints (like minLength and minItems) are satisfied. Include a "sources" array citing the canonical knowledge source.
${JSON.stringify(genSchema, null, 2)}
`;

    let json = {};
    let attempt = 0;
    const MAX_ATTEMPTS = 3;
    let valid = false;
    let validationErrors = [];
    let repairAttempts = 0;

    while (attempt < MAX_ATTEMPTS && !valid) {
      let currentPrompt = "";
      if (attempt === 0) {
        currentPrompt = prompt;
      } else {
        repairAttempts++;
        currentPrompt = `You are an expert SEO Content Writer fixing incomplete or invalid JSON output.
The previous output had the following validation errors:
${validationErrors.map((e) => "- " + e).join("\n")}

**RULES FOR REPAIR:**
- Generate ONLY the missing or invalid fields specified in the errors, in JSON format.
- DO NOT regenerate the entire page. For example, if hero.title is missing, generate ONLY {"hero": {"title": "..."}}. If capabilities are missing, generate ONLY {"sections": [{"type": "capabilities", ...}]}.
- We will merge your output into the existing JSON.
- If fixing a section in the 'sections' array, output the 'sections' array containing ONLY the corrected section(s). Make sure to include the 'type' field so we know which section to replace.
- If the error states 'insufficient evidence', DO NOT hallucinate. Output {"error": "insufficient evidence"}.

**CANONICAL KNOWLEDGE CONTEXT:**
${JSON.stringify(knowledgeContext.contextualServices, null, 2)}

**VOICE RULES:**
Prefer: ${voiceRules.guidelines?.prefer?.join(", ")}
Reject: ${voiceRules.guidelines?.reject?.join(", ")}

**ARCHETYPE (${json.archetype || "Unknown"}):**
Follow its section rules.
`;
      }

      let resText = "{}";
      try {
        resText = await aiFallback.generateContentWithFallback(
          currentPrompt,
          { type: "json_object" },
          groqOverride,
        );
        let parsed = JSON.parse(resText);

        if (parsed.error === "insufficient evidence") {
          throw new Error(
            `INSUFFICIENT_EVIDENCE: ${parsed.reason || "Not enough context facts provided"}`,
          );
        }

        if (attempt === 0) {
          json = parsed;
        } else {
          json = this._mergeRepair(json, parsed);
        }

        validationErrors = this._validateContent(
          json,
          archetypes,
          knowledgeContext,
        );

        if (validationErrors.length === 0) {
          valid = true;
        }
      } catch (err) {
        if (err.message.includes("INSUFFICIENT_EVIDENCE")) {
          throw err;
        }
        validationErrors = [
          `Completely malformed JSON or AI error: ${err.message}`,
        ];
        if (attempt === 0) {
          json = {};
        }
      }

      attempt++;
    }

    const metrics = {
      firstPassSuccess: valid && repairAttempts === 0,
      repairSuccess: valid && repairAttempts > 0,
      finalFailureRate: valid ? 0 : 1,
      repairAttempts: repairAttempts,
    };
    console.log(
      `[PublisherAgent] Generation Metrics for Target ${target.id || "N/A"}:`,
      metrics,
    );

    if (!valid) {
      throw new Error(
        `CONTENT_GENERATION_FAILED: Failed after ${repairAttempts} repair attempts. Errors: ${validationErrors.join(" | ")}`,
      );
    }

    // Run Intelligent Page Composition Planner
    const layoutPlan = this._planLayoutComposition(target, json);

    // Integrate Renderers.js to build actual HTML
    const { renderContent } = require("../adapters/Renderers");
    const sectionsData = [];

    if (json.hero) {
      sectionsData.push({
        type: "hero",
        data: {
          ...json.hero,
          variant: json.hero.variant || layoutPlan.heroVariant,
          eyebrow: json.hero.eyebrow,
          heading: json.hero.heading,
          subheading: json.hero.subheading,
          ctaPrimary: json.hero.ctaPrimary,
          ctaSecondary: json.hero.ctaSecondary,
          ctaLink:
            json.hero.ctaLink && json.hero.ctaLink !== "#"
              ? json.hero.ctaLink
              : targetObriveUrl,
        },
      });
    }

    for (const s of json.sections || []) {
      const defaultVariant =
        layoutPlan.sectionVariantMap[s.type] ||
        layoutPlan.sectionVariantMap.default ||
        "card-grid";
      const chosenVariant = s.variant || defaultVariant;

      sectionsData.push({
        type: s.type,
        data: {
          variant: chosenVariant,
          eyebrow: s.eyebrow,
          title: s.heading,
          content: s.body,
          items: s.items,
          cards: s.cards,
          cases: s.cases,
          steps: s.steps,
          links: s.links,
        },
      });
    }

    if (json.cta) {
      sectionsData.push({
        type: "cta",
        data: {
          ...json.cta,
          variant: json.cta.variant || layoutPlan.ctaVariant,
          heading: json.cta.heading,
          body: json.cta.body,
          buttonText: json.cta.buttonText,
          link:
            json.cta.link && json.cta.link !== "#"
              ? json.cta.link
              : targetObriveUrl,
        },
      });
    }

    const renderedHtml = renderContent(sectionsData);
    const finalHtmlBody = renderedHtml;

    return {
      title: json.seo?.title || "Generated Title",
      body: finalHtmlBody,
      structuredContent: json,
      metrics,
      layoutPlan,
    };
  }

  _mergeRepair(original, repair) {
    const merged = { ...original };
    for (const key of Object.keys(repair)) {
      if (
        key === "sections" &&
        Array.isArray(repair.sections) &&
        Array.isArray(merged.sections)
      ) {
        for (const rSec of repair.sections) {
          const idx = merged.sections.findIndex((s) => s.type === rSec.type);
          if (idx !== -1) {
            merged.sections[idx] = { ...merged.sections[idx], ...rSec };
          } else {
            merged.sections.push(rSec);
          }
        }
      } else if (
        typeof repair[key] === "object" &&
        repair[key] !== null &&
        !Array.isArray(repair[key])
      ) {
        merged[key] = { ...(merged[key] || {}), ...repair[key] };
      } else {
        merged[key] = repair[key];
      }
    }
    return merged;
  }

  _validateContent(json, archetypes, knowledgeContext) {
    const errors = [];

    if (!json.archetype) {
      errors.push("Missing 'archetype' field at root.");
    } else if (archetypes.archetypes && archetypes.archetypes[json.archetype]) {
      const arch = archetypes.archetypes[json.archetype];
      const requiredSections = arch.sections?.required || [];
      const foundTypes = json.sections ? json.sections.map((s) => s.type) : [];
      for (const req of requiredSections) {
        if (!foundTypes.includes(req) && !json[req]) {
          errors.push(
            `Missing required section/field: '${req}' for archetype ${json.archetype}`,
          );
        }
      }
      if (arch.ctaRequirements && !json.cta) {
        errors.push(`Missing 'cta' object`);
      }
    } else {
      errors.push("Missing or invalid archetype.");
    }

    if (!json.sections || !Array.isArray(json.sections)) {
      errors.push("Missing or invalid 'sections' array.");
    } else {
      json.sections.forEach((section, index) => {
        if (!section.type || !section.heading || !section.body) {
          errors.push(
            `Section at index ${index} missing type, heading, or body.`,
          );
        } else if (section.body.length < 60) {
          errors.push(
            `Section '${section.type}' body is too short/shallow (min 60 chars required).`,
          );
        }
      });
    }

    if (json.hero) {
      if (!json.hero.heading || json.hero.heading.trim().length < 8) {
        errors.push(
          "Hero section missing or has weak 'heading' (min 8 chars).",
        );
      }
      if (!json.hero.subheading || json.hero.subheading.trim().length < 15) {
        errors.push(
          "Hero section missing or has weak 'subheading' (min 15 chars).",
        );
      }
    } else {
      errors.push("Missing 'hero' object.");
    }

    // Strict Archetype Dependencies Checking
    if (json.archetype === "SERVICE_PAGE") {
      const capabilities = json.sections?.find(
        (s) => s.type === "capabilities",
      );
      if (!capabilities) {
        errors.push("SERVICE_PAGE requires 'capabilities' section.");
      } else if (!capabilities.items || capabilities.items.length < 3) {
        errors.push(
          "SERVICE_PAGE 'capabilities' section requires at least 3 items.",
        );
      }
    } else if (json.archetype === "USE_CASE") {
      const useCasesSec = json.sections?.find((s) => s.type === "useCases");
      if (!useCasesSec) {
        errors.push("USE_CASE requires 'useCases' section.");
      } else if (!useCasesSec.items || useCasesSec.items.length < 2) {
        errors.push(
          "USE_CASE 'useCases' section requires at least 2 items/scenarios.",
        );
      }
    } else if (json.archetype === "CASE_STUDY") {
      const requiredCaseSections = [
        "challenge",
        "approach",
        "outcome",
        "evidence",
      ];
      const foundSections = json.sections
        ? json.sections.map((s) => s.type)
        : [];
      for (const req of requiredCaseSections) {
        if (!foundSections.includes(req)) {
          errors.push(`CASE_STUDY requires '${req}' section.`);
        }
      }
    } else if (json.archetype === "ARTICLE") {
      const requiredArticleSections = [
        "introduction",
        "bodyContent",
        "conclusion",
      ];
      const foundSections = json.sections
        ? json.sections.map((s) => s.type)
        : [];
      for (const req of requiredArticleSections) {
        if (!foundSections.includes(req)) {
          errors.push(`ARTICLE requires '${req}' section.`);
        }
      }
    }

    // Sources validation: "NO SOURCE = NO CLAIM"
    if (
      !json.sources ||
      !Array.isArray(json.sources) ||
      json.sources.length === 0
    ) {
      errors.push(
        "Missing 'sources' array: Grounding citations required for all generated content.",
      );
    }

    let fullText = json.seo?.title || "";
    fullText += " " + (json.seo?.description || "");
    if (json.hero) {
      fullText += " " + Object.values(json.hero).join(" ");
    }
    if (json.sections && Array.isArray(json.sections)) {
      for (const s of json.sections) {
        fullText += " " + (s.heading || "") + " " + (s.body || "");
        if (s.items) {
          fullText +=
            " " +
            s.items
              .map((i) => (i.title || "") + " " + (i.description || ""))
              .join(" ");
        }
      }
    }
    if (json.cta) {
      fullText += " " + Object.values(json.cta).join(" ");
    }

    // Banned Generic AI Filler Check
    const bannedFillerPatterns = [
      /in today'?s (rapidly evolving|fast-paced|digital|competitive) (world|landscape|age)/i,
      /cutting-edge/i,
      /seamless solutions?/i,
      /seamless integration/i,
      /revolutioniz(e|ing)/i,
      /unlock (possibilities|potential)/i,
      /game-changer/i,
      /transformative journey/i,
      /harness the power of/i,
      /empower (your team|organizations)/i,
      /next-level/i,
      /delve into/i,
      /\btapestry\b/i,
      /\bbeacon\b/i,
      /\btestament\b/i,
    ];

    for (const pattern of bannedFillerPatterns) {
      const match = fullText.match(pattern);
      if (match) {
        errors.push(
          `GENERATION_REJECTED: Contains forbidden generic AI filler: "${match[0]}"`,
        );
      }
    }

    // Generic / Weak Headline Check
    const headingsToCheck = [];
    if (json.hero?.heading) headingsToCheck.push(json.hero.heading);
    if (json.cta?.heading) headingsToCheck.push(json.cta.heading);
    if (json.sections && Array.isArray(json.sections)) {
      json.sections.forEach((s) => {
        if (s.heading) headingsToCheck.push(s.heading);
      });
    }

    const forbiddenGenericHeadlines = [
      /^intro(duction)?$/i,
      /^overview$/i,
      /^conclusion$/i,
      /^solutions?$/i,
      /^services?$/i,
      /^capabilities$/i,
      /^welcome$/i,
      /^why choose us$/i,
      /^getting started$/i,
      /^cutting-edge ai$/i,
      /^revolutionize your business$/i,
      /^use case overview$/i,
    ];

    for (const h of headingsToCheck) {
      const trimmed = h.trim();
      if (trimmed.length < 8) {
        errors.push(
          `GENERATION_REJECTED: Headline too short/vague: "${trimmed}"`,
        );
      }
      for (const genRegex of forbiddenGenericHeadlines) {
        if (genRegex.test(trimmed)) {
          errors.push(
            `GENERATION_REJECTED: Generic/empty headline detected: "${trimmed}"`,
          );
        }
      }
    }

    const urlRegex = /(https?:\/\/[^\s"'<]+)/g;
    let allUrls = fullText.match(urlRegex) || [];
    if (json.internalLinks) {
      allUrls = allUrls.concat(json.internalLinks.map((l) => l.url));
    }
    for (const foundUrl of allUrls) {
      const cleanUrl = foundUrl.replace(/[\.,\)]$/, "");
      if (!cleanUrl.startsWith("https://obrive.com")) {
        errors.push(`Unapproved external domain found: ${cleanUrl}`);
      } else if (
        !knowledgeContext.approvedUrls.includes(cleanUrl) &&
        cleanUrl !== "https://obrive.com"
      ) {
        errors.push(`Unapproved Obrive URL found: ${cleanUrl}`);
      }
    }

    const combinedContext = (knowledgeContext.contextualServices || [])
      .map((s) => `${s.name} ${s.description}`)
      .join(" ")
      .toLowerCase();

    const unsupportedClaimPatterns = [
      {
        regex: /\b(customer|client|partner|partnership)s?\b/i,
        type: "Customer/Partner",
      },
      {
        regex: /\b(award|awarded|certified|certification|accreditation)s?\b/i,
        type: "Certification/Award",
      },
      { regex: /\b(price|pricing|cost|\$|€|£|¥|usd)\b/i, type: "Pricing" },
      { regex: /\b\d{1,3}%/i, type: "Statistic/Percentage" },
    ];

    const bodyLower = fullText.toLowerCase();

    for (const pattern of unsupportedClaimPatterns) {
      if (
        pattern.regex.test(bodyLower) &&
        !pattern.regex.test(combinedContext)
      ) {
        errors.push(`Unsupported claim detected relating to: ${pattern.type}`);
      }
    }

    return errors;
  }

  async _logEvent(targetId, eventType, details) {
    await prisma.oblink_publishing_events.create({
      data: {
        target_id: targetId,
        event_type: eventType,
        details: details,
      },
    });
  }

  _getAdapter(target) {
    let adapterCredentials = {};
    if (target.url && target.account && target.account.encrypted_credentials) {
      const ObriveSecurity = require("../utils/security");
      let decryptedStr = null;
      try {
        decryptedStr = ObriveSecurity.decryptCredential(
          target.account.encrypted_credentials,
        );
      } catch (err) {
        throw new Error(
          `CREDENTIAL_DECRYPTION_FAILED: Unable to decrypt target credentials. ${err.message}`,
        );
      }
      if (decryptedStr) {
        try {
          const creds = JSON.parse(decryptedStr);
          let baseUrl = target.url;
          try {
            baseUrl = new URL(target.url).origin;
          } catch (_) {}
          adapterCredentials = {
            baseUrl: baseUrl,
            username: creds.username,
            appPassword: creds.application_password || creds.appPassword,
          };
        } catch (e) {
          throw new Error(
            "AUTH_FAILED: Malformed encrypted credentials format.",
          );
        }
      } else {
        throw new Error(
          "CREDENTIAL_DECRYPTION_FAILED: Decryption returned empty result.",
        );
      }
    }

    if (
      !adapterCredentials.baseUrl ||
      !adapterCredentials.appPassword ||
      !adapterCredentials.username
    ) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "AUTH_FAILED: Target URL or credentials missing for production publish. Falling back to dev defaults is strictly prohibited in production.",
        );
      }
      console.warn(
        "[PublisherAgent] Missing credentials. Falling back to dev defaults.",
      );
    }

    const WordpressRestAdapter = require("../adapters/WordpressRestAdapter");
    return new WordpressRestAdapter(adapterCredentials);
  }
}

module.exports = PublisherAgent;
