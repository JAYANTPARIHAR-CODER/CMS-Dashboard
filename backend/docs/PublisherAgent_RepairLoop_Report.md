# PublisherAgent Deterministic Completion + Repair Loop

## 1. Architecture
We modified the `PublisherAgent.js` generation phase by removing immediate throw clauses for schema/content errors and replacing them with a deterministic **bounded repair loop**. 
1. **Validation Extraction**: We decoupled validation from generation by creating `_validateContent(json, archetypes, knowledgeContext)` which returns an array of specific error messages (e.g. "Section 'capabilities' body is practically empty.").
2. **Loop Iteration**: The `_generateContent` method now wraps generation in a `while` loop bound by `MAX_ATTEMPTS`.
3. **Targeted Merging**: If an error is detected, the LLM is prompted ONLY with the failed constraint and asked to generate the missing/invalid JSON fields. A specialized `_mergeRepair(original, repair)` function carefully applies the delta, replacing modified elements in the `sections` array by `type`, or deep-merging root objects (like `hero` or `cta`).
4. **Strict Re-Validation**: The completely merged JSON state is submitted to `_validateContent()` again. This guarantees that repairing one section doesn't silently invalidate another (e.g. introducing an invalid internal URL during a repair).

## 2. Files Changed
- `backend/src/modules/oblink/agents/PublisherAgent.js`: Added the `_validateContent`, `_mergeRepair` functions, and the while-loop in `_generateContent`.
- `backend/test/publisher_repair.test.js`: Created exhaustive unit tests validating error detection and merge resolution.

## 3. Repair Logic & Attempt Limits
- **Attempt Limit**: Hardcoded to `MAX_ATTEMPTS = 3` to keep compute boundaries tight.
- **Repair Prompt**: 
  - Iteration 0: Original generation.
  - Iteration N: "The previous output had the following validation errors: [...] Generate ONLY the missing or invalid fields in JSON format."
- **Fallback State**: If valid output is not achieved after 3 iterations, it throws `CONTENT_GENERATION_FAILED` containing the unresolved errors. It NEVER publishes incomplete objects.

## 4. Tests Added
Comprehensive tests were implemented in `backend/test/publisher_repair.test.js` covering exactly the requirements:
- **A. Empty hero title**: Rejects `title: "   "`.
- **B. Empty capabilities**: Rejects `body` length < 10 characters.
- **C. Missing CTA**: Rejects output lacking the `cta` root object when `ctaRequirements: true`.
- **D. Hallucinated statistic**: Successfully catches invented numbers/percentages (e.g., "99%") not present in the Knowledge Context.
- **E. Invalid internal URL**: Rejects "https://obrive.com/unapproved" when it is not in the `approvedUrls` array.
- **F. Completely malformed JSON**: Handles standard `JSON.parse` exceptions gracefully without crashing the loop, flagging it for full repair.
- **Merge Operation Test**: Successfully proves that a targeted array repair (like generating a new body for the "capabilities" type) correctly overwrites the existing array element rather than duplicating it.

## 5. Before/After Completion Rate (Expected)
- **Before**: Generative attempts faced an "all-or-nothing" threshold. A single missed CTA field out of a 2,000-word payload required full regeneration, often leading to secondary errors (like hallucinating a customer while trying to fix the CTA).
- **After**: By restricting the LLM context and generation size purely to the missing delta (e.g. "Generate only the CTA"), the repair accuracy drastically increases. We log First-Pass Success vs. Repair Success to measure this directly.

## 6. Safety Concerns & Mitigations
- **Double-Hallucination Risk**: When repairing, what if the LLM adds a banned term? 
  - *Mitigation*: We completely re-evaluate the full text of the merged JSON with the original deterministic RegExp/URL checks. 
- **Context Bleed**:
  - *Mitigation*: The repair prompt strictly re-injects the same `knowledgeContext`, `designSystem`, and `voiceRules`, meaning the AI is still fully bounded by canonical constraints during repair attempts.
- **Data Loss During Merge**: Arrays are traditionally dangerous to merge. 
  - *Mitigation*: We resolve `sections` merges explicitly by the `type` key (e.g., matching the `capabilities` section index) rather than blind appending.
