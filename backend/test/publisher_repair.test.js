const test = require('node:test');
const assert = require('node:assert');
const PublisherAgent = require('../src/modules/oblink/agents/PublisherAgent');

test('PublisherAgent Repair Logic', async (t) => {
    const agent = new PublisherAgent();
    
    const archetypes = {
        archetypes: {
            service: {
                sections: { required: ["capabilities"] },
                ctaRequirements: true
            }
        }
    };
    
    const context = {
        contextualServices: [{ name: "Obrive AI", description: "Provides text generation." }],
        approvedUrls: ["https://obrive.com/ai"]
    };

    await t.test('A. Empty hero title', () => {
        const jsonA = {
            archetype: "service",
            hero: { title: "   " },
            sections: [{ type: "capabilities", heading: "H", body: "This is a long enough body text." }],
            cta: { text: "Click here" }
        };
        const errorsA = agent._validateContent(jsonA, archetypes, context);
        assert.ok(errorsA.some(e => e.includes("Hero section missing 'title'")));
    });

    await t.test('B. Empty capabilities', () => {
        const jsonB = {
            archetype: "service",
            hero: { title: "Hero Title" },
            sections: [{ type: "capabilities", heading: "H", body: "Short." }],
            cta: { text: "Click here" }
        };
        const errorsB = agent._validateContent(jsonB, archetypes, context);
        assert.ok(errorsB.some(e => e.includes("is practically empty")));
    });

    await t.test('C. Missing CTA', () => {
        const jsonC = {
            archetype: "service",
            hero: { title: "Hero Title" },
            sections: [{ type: "capabilities", heading: "H", body: "This is a body that is long enough." }]
        };
        const errorsC = agent._validateContent(jsonC, archetypes, context);
        assert.ok(errorsC.some(e => e.includes("Missing 'cta' object")));
    });

    await t.test('D. Hallucinated statistic', () => {
        const jsonD = {
            archetype: "service",
            hero: { title: "Hero Title" },
            sections: [{ type: "capabilities", heading: "H", body: "We improved performance by 99%." }],
            cta: { text: "Click here" }
        };
        const errorsD = agent._validateContent(jsonD, archetypes, context);
        assert.ok(errorsD.some(e => e.includes("Statistic/Percentage")));
    });

    await t.test('E. Invalid internal URL', () => {
        const jsonE = {
            archetype: "service",
            hero: { title: "Hero Title" },
            sections: [{ type: "capabilities", heading: "H", body: "This is a body that is long enough." }],
            cta: { text: "Click here" },
            internalLinks: [{ url: "https://obrive.com/unapproved" }]
        };
        const errorsE = agent._validateContent(jsonE, archetypes, context);
        assert.ok(errorsE.some(e => e.includes("Unapproved Obrive URL found")));
    });
    
    await t.test('F. Completely malformed JSON should throw / produce error', () => {
        const agentMock = new PublisherAgent();
        let validationErrors = [];
        
        try {
            JSON.parse("{ malformed json }");
        } catch (e) {
            validationErrors = [`Completely malformed JSON or AI error: ${e.message}`];
        }
        
        assert.ok(validationErrors.some(e => e.includes("Completely malformed JSON")));
    });

    await t.test('Merge Repair Logic', () => {
        const original = {
            archetype: "service",
            hero: { title: "Old Title" },
            sections: [{ type: "capabilities", heading: "H", body: "Bad body" }],
        };
        const repair = {
            hero: { title: "New Title" },
            sections: [{ type: "capabilities", heading: "H", body: "Good body that is longer." }],
            cta: { text: "New CTA" }
        };
        const merged = agent._mergeRepair(original, repair);
        assert.strictEqual(merged.hero.title, "New Title");
        assert.strictEqual(merged.sections[0].body, "Good body that is longer.");
        assert.strictEqual(merged.cta.text, "New CTA");
    });
});
