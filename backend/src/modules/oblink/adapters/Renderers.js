const sanitizeHtml = require("sanitize-html");

function sanitize(text) {
  if (typeof text !== "string") return "";
  return sanitizeHtml(text, {
    allowedTags: [
      "b",
      "i",
      "em",
      "strong",
      "a",
      "p",
      "ul",
      "ol",
      "li",
      "br",
      "span",
      "code",
      "div",
      "h2",
      "h3",
      "h4",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel", "class"],
      span: ["class"],
      div: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  });
}

// ==========================================
// HERO VARIANTS
// ==========================================

function renderHeroCentered(data) {
  return `
    <section class="oblink-hero oblink-hero--centered">
      <div class="oblink-container">
        ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
        <h1 class="oblink-hero-title">${sanitize(data.heading || data.title)}</h1>
        ${data.subheading || data.subtitle ? `<p class="oblink-hero-subtitle">${sanitize(data.subheading || data.subtitle)}</p>` : ""}
        <div class="oblink-hero-actions">
          ${
            data.ctaPrimary || data.ctaText
              ? `
            <a href="${sanitize(data.ctaLink || "#")}" class="oblink-button oblink-button--primary">${sanitize(data.ctaPrimary || data.ctaText)}</a>
          `
              : ""
          }
          ${
            data.ctaSecondary
              ? `
            <a href="#details" class="oblink-button oblink-button--secondary">${sanitize(data.ctaSecondary)}</a>
          `
              : ""
          }
        </div>
      </div>
    </section>
  `;
}

function renderHeroSplit(data) {
  return `
    <section class="oblink-hero oblink-hero--split">
      <div class="oblink-container oblink-hero-grid">
        <div class="oblink-hero-content">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : '<span class="oblink-eyebrow">Obrive Solutions</span>'}
          <h1 class="oblink-hero-title">${sanitize(data.heading || data.title)}</h1>
          ${data.subheading || data.subtitle ? `<p class="oblink-hero-subtitle">${sanitize(data.subheading || data.subtitle)}</p>` : ""}
          <div class="oblink-hero-actions">
            <a href="${sanitize(data.ctaLink || "#")}" class="oblink-button oblink-button--primary">${sanitize(data.ctaPrimary || data.ctaText || "Explore Solutions")}</a>
            ${data.ctaSecondary ? `<a href="#details" class="oblink-button oblink-button--secondary">${sanitize(data.ctaSecondary)}</a>` : ""}
          </div>
        </div>
        <div class="oblink-hero-media">
          <div class="oblink-media-card">
            <div class="oblink-media-card-badge">Obrive Spatial Engine</div>
            <div class="oblink-media-card-graphic">
              <div class="oblink-graphic-ring"></div>
              <div class="oblink-graphic-core">
                <span class="oblink-graphic-pulse"></span>
                <span class="oblink-graphic-title">XR Architecture</span>
              </div>
            </div>
            <div class="oblink-media-card-footer">
              <span class="oblink-card-pill">Enterprise Grade</span>
              <span class="oblink-card-pill">Real-time Render</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderHeroEditorial(data) {
  return `
    <section class="oblink-hero oblink-hero--editorial">
      <div class="oblink-container">
        <div class="oblink-editorial-wrapper">
          <div class="oblink-editorial-meta">
            ${data.eyebrow ? `<span class="oblink-editorial-eyebrow">${sanitize(data.eyebrow)}</span>` : '<span class="oblink-editorial-eyebrow">OBRIVE INSIGHTS</span>'}
            <span class="oblink-editorial-date">Enterprise Briefing</span>
          </div>
          <h1 class="oblink-hero-title oblink-hero-title--editorial">${sanitize(data.heading || data.title)}</h1>
          <div class="oblink-editorial-divider"></div>
          ${data.subheading || data.subtitle ? `<p class="oblink-hero-subtitle oblink-hero-subtitle--editorial">${sanitize(data.subheading || data.subtitle)}</p>` : ""}
          <div class="oblink-hero-actions">
            <a href="${sanitize(data.ctaLink || "#")}" class="oblink-button oblink-button--primary">${sanitize(data.ctaPrimary || data.ctaText || "Read Technology Brief")}</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderHeroMediaLed(data) {
  return `
    <section class="oblink-hero oblink-hero--media-led">
      <div class="oblink-container oblink-hero-grid">
        <div class="oblink-hero-content">
          ${data.eyebrow ? `<span class="oblink-eyebrow oblink-eyebrow--dark">${sanitize(data.eyebrow)}</span>` : '<span class="oblink-eyebrow oblink-eyebrow--dark">Spatial Computing</span>'}
          <h1 class="oblink-hero-title oblink-hero-title--dark">${sanitize(data.heading || data.title)}</h1>
          ${data.subheading || data.subtitle ? `<p class="oblink-hero-subtitle oblink-hero-subtitle--dark">${sanitize(data.subheading || data.subtitle)}</p>` : ""}
          <div class="oblink-hero-actions">
            <a href="${sanitize(data.ctaLink || "#")}" class="oblink-button oblink-button--accent">${sanitize(data.ctaPrimary || data.ctaText || "Get Started")}</a>
          </div>
        </div>
        <div class="oblink-hero-media">
          <div class="oblink-glass-card">
            <div class="oblink-glass-header">
              <span class="oblink-glass-dot"></span>
              <span class="oblink-glass-dot"></span>
              <span class="oblink-glass-dot"></span>
            </div>
            <div class="oblink-glass-body">
              <h4 class="oblink-glass-title">Immersive Simulation Active</h4>
              <p class="oblink-glass-desc">Ultra-low latency rendering pipeline with multi-user synchronization.</p>
              <div class="oblink-glass-stat">
                <span class="oblink-stat-label">Performance Index</span>
                <span class="oblink-stat-val">Enterprise Grade</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderHero(data) {
  const variant = (data.variant || "centered").toLowerCase();
  switch (variant) {
    case "split":
      return renderHeroSplit(data);
    case "editorial":
      return renderHeroEditorial(data);
    case "media-led":
    case "media_led":
      return renderHeroMediaLed(data);
    case "centered":
    default:
      return renderHeroCentered(data);
  }
}

// ==========================================
// CONTENT SECTION VARIANTS
// ==========================================

function renderTwoColumn(data) {
  return `
    <section class="oblink-section oblink-section--two-column">
      <div class="oblink-container oblink-two-column-grid">
        <div class="oblink-column-lead">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          <div class="oblink-highlight-box">
            <p class="oblink-highlight-text">Directing strategic transformation with Obrive spatial engineering.</p>
          </div>
        </div>
        <div class="oblink-column-body">
          <div class="oblink-prose">${sanitize(data.content || data.body)}</div>
          ${
            data.items && data.items.length
              ? `
            <ul class="oblink-feature-list">
              ${data.items
                .map(
                  (item) => `
                <li class="oblink-feature-item">
                  <strong>${sanitize(item.title)}:</strong> ${sanitize(item.description)}
                </li>
              `,
                )
                .join("")}
            </ul>
          `
              : ""
          }
        </div>
      </div>
    </section>
  `;
}

function renderFeatureSplit(data) {
  const items = data.items || data.cards || [];
  return `
    <section class="oblink-section oblink-section--feature-split">
      <div class="oblink-container oblink-feature-split-grid">
        <div class="oblink-feature-split-header">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          <div class="oblink-prose">${sanitize(data.content || data.body)}</div>
        </div>
        <div class="oblink-feature-split-cards">
          ${items
            .map(
              (item) => `
            <div class="oblink-feature-mini-card">
              <div class="oblink-mini-card-icon"></div>
              <h3 class="oblink-mini-card-title">${sanitize(item.title)}</h3>
              <p class="oblink-mini-card-desc">${sanitize(item.description || item.content || "")}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderCardGrid(data) {
  const cards = data.items || data.cards || data.cases || [];
  return `
    <section class="oblink-section oblink-section--card-grid">
      <div class="oblink-container">
        <div class="oblink-section-header oblink-text-center">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          ${data.content || data.body ? `<div class="oblink-section-desc">${sanitize(data.content || data.body)}</div>` : ""}
        </div>
        <div class="oblink-cards-grid">
          ${cards
            .map(
              (card) => `
            <div class="oblink-card">
              <div class="oblink-card-accent-bar"></div>
              <h3 class="oblink-card-title">${sanitize(card.title)}</h3>
              <div class="oblink-card-content">${sanitize(card.description || card.content || "")}</div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderLargeStatement(data) {
  return `
    <section class="oblink-section oblink-section--large-statement">
      <div class="oblink-container">
        <div class="oblink-statement-banner">
          <div class="oblink-statement-quote-mark">“</div>
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-statement-title">${sanitize(data.title || data.heading)}</h2>
          <div class="oblink-statement-body">${sanitize(data.content || data.body)}</div>
        </div>
      </div>
    </section>
  `;
}

function renderNumberedWorkflow(data) {
  const steps = data.steps || data.items || [];
  return `
    <section class="oblink-section oblink-section--workflow">
      <div class="oblink-container">
        <div class="oblink-section-header">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          ${data.content || data.body ? `<div class="oblink-section-desc">${sanitize(data.content || data.body)}</div>` : ""}
        </div>
        <ol class="oblink-workflow-list">
          ${steps
            .map(
              (step, idx) => `
            <li class="oblink-workflow-step">
              <div class="oblink-workflow-step-badge">${String(idx + 1).padStart(2, "0")}</div>
              <div class="oblink-workflow-step-content">
                <h3 class="oblink-workflow-step-title">${sanitize(step.title)}</h3>
                <p class="oblink-workflow-step-desc">${sanitize(step.description || step.content || "")}</p>
              </div>
            </li>
          `,
            )
            .join("")}
        </ol>
      </div>
    </section>
  `;
}

function renderTimeline(data) {
  const items = data.items || data.steps || data.cards || [];
  return `
    <section class="oblink-section oblink-section--timeline">
      <div class="oblink-container">
        <div class="oblink-section-header">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          ${data.content || data.body ? `<div class="oblink-section-desc">${sanitize(data.content || data.body)}</div>` : ""}
        </div>
        <div class="oblink-timeline-track">
          ${items
            .map(
              (item, idx) => `
            <div class="oblink-timeline-node">
              <div class="oblink-timeline-marker"></div>
              <div class="oblink-timeline-card">
                <span class="oblink-timeline-phase">Phase ${idx + 1}</span>
                <h3 class="oblink-timeline-title">${sanitize(item.title)}</h3>
                <p class="oblink-timeline-desc">${sanitize(item.description || item.content || "")}</p>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderAlternating(data) {
  const items = data.items || data.cards || data.cases || [];
  return `
    <section class="oblink-section oblink-section--alternating">
      <div class="oblink-container">
        <div class="oblink-section-header oblink-text-center">
          ${data.eyebrow ? `<span class="oblink-eyebrow">${sanitize(data.eyebrow)}</span>` : ""}
          <h2 class="oblink-section-title">${sanitize(data.title || data.heading)}</h2>
          ${data.content || data.body ? `<div class="oblink-section-desc">${sanitize(data.content || data.body)}</div>` : ""}
        </div>
        <div class="oblink-alternating-rows">
          ${items
            .map(
              (item, idx) => `
            <div class="oblink-alternating-row ${idx % 2 === 1 ? "oblink-alternating-row--reverse" : ""}">
              <div class="oblink-alternating-text">
                <span class="oblink-alternating-num">0${idx + 1}</span>
                <h3 class="oblink-alternating-title">${sanitize(item.title)}</h3>
                <p class="oblink-alternating-desc">${sanitize(item.description || item.content || "")}</p>
              </div>
              <div class="oblink-alternating-visual">
                <div class="oblink-visual-box">
                  <div class="oblink-visual-accent-line"></div>
                  <span class="oblink-visual-tag">Obrive System Module</span>
                </div>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

// ==========================================
// CTA VARIANTS
// ==========================================

function renderCTACentered(data) {
  return `
    <section class="oblink-section oblink-section--cta oblink-cta--centered">
      <div class="oblink-container">
        <div class="oblink-cta-box oblink-text-center">
          <h2 class="oblink-cta-title">${sanitize(data.heading || data.title || "Ready to start?")}</h2>
          ${data.body || data.description ? `<p class="oblink-cta-desc">${sanitize(data.body || data.description)}</p>` : ""}
          <a href="${sanitize(data.link || "#")}" class="oblink-button oblink-button--primary">${sanitize(data.buttonText || "Contact Us")}</a>
        </div>
      </div>
    </section>
  `;
}

function renderCTASplit(data) {
  return `
    <section class="oblink-section oblink-section--cta oblink-cta--split">
      <div class="oblink-container oblink-cta-split-grid">
        <div class="oblink-cta-split-info">
          <span class="oblink-eyebrow">ENTERPRISE ENGAGEMENT</span>
          <h2 class="oblink-cta-title">${sanitize(data.heading || data.title || "Transform Your Business Architecture")}</h2>
          ${data.body || data.description ? `<p class="oblink-cta-desc">${sanitize(data.body || data.description)}</p>` : ""}
          <ul class="oblink-cta-benefits">
            <li>✔ Validated Spatial Precision & Scalability</li>
            <li>✔ Enterprise Dedicated Support & SLA</li>
            <li>✔ Seamless Integration with Existing Stack</li>
          </ul>
        </div>
        <div class="oblink-cta-split-action">
          <div class="oblink-action-card">
            <h3 class="oblink-action-card-title">Connect with Obrive Specialists</h3>
            <p class="oblink-action-card-desc">Schedule a private demonstration or consultation.</p>
            <a href="${sanitize(data.link || "#")}" class="oblink-button oblink-button--primary oblink-button--full">${sanitize(data.buttonText || "Schedule Consultation")}</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderCTAFullWidth(data) {
  return `
    <section class="oblink-section oblink-section--cta oblink-cta--full-width">
      <div class="oblink-container oblink-text-center">
        <span class="oblink-eyebrow oblink-eyebrow--dark">EXECUTE WITH OBRIVE</span>
        <h2 class="oblink-cta-title oblink-cta-title--dark">${sanitize(data.heading || data.title || "Accelerate Your Immersive Roadmap")}</h2>
        ${data.body || data.description ? `<p class="oblink-cta-desc oblink-cta-desc--dark">${sanitize(data.body || data.description)}</p>` : ""}
        <div class="oblink-cta-actions">
          <a href="${sanitize(data.link || "#")}" class="oblink-button oblink-button--accent">${sanitize(data.buttonText || "Deploy Enterprise Solution")}</a>
        </div>
      </div>
    </section>
  `;
}

function renderCTA(data) {
  const variant = (data.variant || "centered").toLowerCase();
  switch (variant) {
    case "split":
      return renderCTASplit(data);
    case "full-width":
    case "full_width":
      return renderCTAFullWidth(data);
    case "centered":
    default:
      return renderCTACentered(data);
  }
}

// Section dispatcher
function renderSection(section) {
  const type = section.type;
  const data = section.data || {};
  const variant = (data.variant || "").toLowerCase();

  if (type === "hero") {
    return renderHero(data);
  }
  if (type === "cta") {
    return renderCTA(data);
  }

  // Variant-based dispatching for content sections
  if (variant === "two-column" || variant === "two_column") {
    return renderTwoColumn(data);
  }
  if (variant === "feature-split" || variant === "feature_split") {
    return renderFeatureSplit(data);
  }
  if (variant === "card-grid" || variant === "card_grid") {
    return renderCardGrid(data);
  }
  if (variant === "large-statement" || variant === "large_statement") {
    return renderLargeStatement(data);
  }
  if (variant === "numbered-workflow" || variant === "numbered_workflow") {
    return renderNumberedWorkflow(data);
  }
  if (variant === "timeline") {
    return renderTimeline(data);
  }
  if (variant === "alternating") {
    return renderAlternating(data);
  }

  // Type-based default fallbacks
  switch (type) {
    case "problem":
    case "introduction":
    case "challenge":
      return renderTwoColumn(data);
    case "solution":
    case "approach":
    case "results":
    case "outcome":
      return renderFeatureSplit(data);
    case "capabilities":
    case "useCases":
    case "use-cases":
    case "cards":
    case "evidence":
      return renderCardGrid(data);
    case "workflow":
      return renderNumberedWorkflow(data);
    case "timeline":
      return renderTimeline(data);
    case "article":
    case "bodyContent":
    case "conclusion":
      return renderTwoColumn(data);
    case "callout":
    case "insight":
      return renderLargeStatement(data);
    default:
      return renderCardGrid(data);
  }
}

function getStyles() {
  return `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Michroma&display=swap');

      /* Base Scoped Styles & Reset */
      .oblink-page {
        font-family: 'Michroma', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #073933;
        background-color: #ffffff;
        line-height: 1.6;
        -webkit-font-smoothing: antialiased;
      }
      
      .oblink-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 24px;
      }

      .oblink-section {
        padding: 80px 0;
        position: relative;
      }

      .oblink-text-center {
        text-align: center;
      }

      .oblink-prose {
        font-size: 1rem;
        color: #334155;
        line-height: 1.7;
      }
      .oblink-prose p {
        margin-bottom: 16px;
      }

      /* Eyebrow Badge */
      .oblink-eyebrow {
        display: inline-block;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: #073933;
        background: #eef7ff;
        padding: 6px 14px;
        border-radius: 9999px;
        margin-bottom: 16px;
        border: 1px solid rgba(7, 57, 51, 0.12);
      }

      .oblink-eyebrow--dark {
        background: rgba(165, 241, 223, 0.15);
        color: #a5f1df;
        border-color: rgba(165, 241, 223, 0.3);
      }

      /* Typography & Headings */
      .oblink-hero-title {
        font-size: 3rem;
        font-weight: 700;
        line-height: 1.25;
        margin-bottom: 24px;
        color: #073933;
        background: linear-gradient(135deg, #073933 0%, #1a7a6c 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .oblink-hero-title--editorial {
        font-size: 3.25rem;
        letter-spacing: -0.02em;
      }

      .oblink-hero-title--dark {
        color: #ffffff;
        background: none;
        -webkit-text-fill-color: #ffffff;
      }
      
      .oblink-hero-subtitle {
        font-size: 1.25rem;
        margin-bottom: 40px;
        max-width: 760px;
        color: #475569;
        line-height: 1.6;
      }

      .oblink-hero-subtitle--dark {
        color: #cbd5e1;
      }

      .oblink-section-title {
        font-size: 2.25rem;
        font-weight: 600;
        line-height: 1.3;
        margin-bottom: 24px;
        color: #073933;
      }

      .oblink-section-desc {
        font-size: 1.1rem;
        color: #64748b;
        max-width: 720px;
        margin: 0 auto 40px auto;
      }

      /* Buttons */
      .oblink-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 14px 32px;
        border-radius: 0.825rem;
        font-weight: 600;
        font-size: 0.95rem;
        text-decoration: none;
        transition: all 0.25s cubic-bezier(0.19, 1, 0.22, 1);
        cursor: pointer;
        font-family: 'Michroma', sans-serif;
        box-shadow: 0 2px 4px rgba(7, 57, 51, 0.08);
      }

      .oblink-button--primary {
        background: #073933;
        color: #ffffff;
        border: 2px solid #073933;
      }
      .oblink-button--primary:hover {
        background: #0a4f47;
        border-color: #0a4f47;
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(7, 57, 51, 0.18);
      }

      .oblink-button--secondary {
        background: #f4f9fd;
        color: #073933;
        border: 2px solid #e2e8f0;
        margin-left: 16px;
      }
      .oblink-button--secondary:hover {
        border-color: #073933;
        background: #ffffff;
      }

      .oblink-button--accent {
        background: linear-gradient(to right, #caede5, #beeee3, #b2f0e1, #a5f1df, #98f2dd);
        color: #073933;
        border: none;
        font-weight: 700;
      }
      .oblink-button--accent:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(165, 241, 223, 0.4);
      }

      .oblink-button--full {
        width: 100%;
      }

      /* Hero Grids & Media Cards */
      .oblink-hero-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 48px;
        align-items: center;
      }

      .oblink-media-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        padding: 32px;
        box-shadow: 0 20px 40px -10px rgba(7, 57, 51, 0.1);
        position: relative;
        overflow: hidden;
      }

      .oblink-media-card-badge {
        font-size: 0.75rem;
        font-weight: 700;
        color: #1a7a6c;
        text-transform: uppercase;
        margin-bottom: 24px;
      }

      .oblink-media-card-graphic {
        height: 200px;
        background: linear-gradient(135deg, #073933 0%, #1a7a6c 100%);
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        margin-bottom: 24px;
      }

      .oblink-graphic-core {
        color: #ffffff;
        font-weight: 700;
        font-size: 1.1rem;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .oblink-graphic-pulse {
        width: 12px;
        height: 12px;
        background: #a5f1df;
        border-radius: 50%;
        box-shadow: 0 0 12px #a5f1df;
      }

      .oblink-media-card-footer {
        display: flex;
        gap: 12px;
      }

      .oblink-card-pill {
        font-size: 0.75rem;
        background: #f4f9fd;
        color: #073933;
        padding: 6px 12px;
        border-radius: 6px;
        border: 1px solid #e2e8f0;
      }

      /* Editorial Hero */
      .oblink-hero--editorial {
        background: #f4f9fd;
        border-bottom: 1px solid #eef7ff;
      }
      .oblink-editorial-wrapper {
        border-left: 4px solid #073933;
        padding-left: 32px;
      }
      .oblink-editorial-eyebrow {
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.15em;
        color: #1a7a6c;
        margin-right: 16px;
      }
      .oblink-editorial-date {
        font-size: 0.8rem;
        color: #64748b;
      }
      .oblink-editorial-divider {
        height: 1px;
        background: #cbd5e1;
        width: 120px;
        margin: 20px 0;
      }

      /* Media Led Dark Hero */
      .oblink-hero--media-led {
        background: linear-gradient(135deg, #073933 0%, #0c4d44 50%, #15665a 100%);
        padding: 100px 0;
      }
      .oblink-glass-card {
        background: rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(165, 241, 223, 0.25);
        border-radius: 1rem;
        padding: 32px;
        color: #ffffff;
      }
      .oblink-glass-header {
        display: flex;
        gap: 8px;
        margin-bottom: 24px;
      }
      .oblink-glass-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
      }
      .oblink-glass-title {
        font-size: 1.2rem;
        font-weight: 600;
        margin-bottom: 12px;
        color: #a5f1df;
      }
      .oblink-glass-desc {
        font-size: 0.95rem;
        color: #cbd5e1;
        margin-bottom: 24px;
      }
      .oblink-glass-stat {
        display: flex;
        justify-content: space-between;
        padding-top: 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        font-size: 0.85rem;
      }
      .oblink-stat-val {
        color: #a5f1df;
        font-weight: 700;
      }

      /* Two Column Layout */
      .oblink-two-column-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 56px;
        align-items: start;
      }
      .oblink-highlight-box {
        background: #f4f9fd;
        border-left: 4px solid #073933;
        padding: 24px;
        border-radius: 0 0.825rem 0.825rem 0;
        margin-top: 24px;
      }
      .oblink-highlight-text {
        font-weight: 600;
        color: #073933;
        font-size: 1.05rem;
      }
      .oblink-feature-list {
        list-style: none;
        padding: 0;
        margin-top: 24px;
      }
      .oblink-feature-item {
        padding: 12px 0;
        border-bottom: 1px solid #e2e8f0;
        color: #334155;
      }

      /* Feature Split Layout */
      .oblink-feature-split-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 56px;
      }
      .oblink-feature-split-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 24px;
      }
      .oblink-feature-mini-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 0.825rem;
        padding: 24px;
        transition: transform 0.2s ease, border-color 0.2s ease;
      }
      .oblink-feature-mini-card:hover {
        transform: translateY(-3px);
        border-color: #073933;
      }
      .oblink-mini-card-icon {
        width: 32px;
        height: 32px;
        background: #eef7ff;
        border-radius: 8px;
        margin-bottom: 16px;
        border: 1px solid #073933;
      }
      .oblink-mini-card-title {
        font-size: 1.1rem;
        font-weight: 600;
        color: #073933;
        margin-bottom: 8px;
      }

      /* Cards Grid Layout */
      .oblink-cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
        gap: 32px;
      }

      .oblink-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 0.825rem;
        padding: 32px;
        box-shadow: 0 4px 6px -1px rgba(7, 57, 51, 0.04);
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        position: relative;
        overflow: hidden;
      }

      .oblink-card-accent-bar {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(to right, #073933, #1a7a6c);
        opacity: 0;
        transition: opacity 0.25s ease;
      }

      .oblink-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px -6px rgba(7, 57, 51, 0.12);
        border-color: rgba(7, 57, 51, 0.2);
      }

      .oblink-card:hover .oblink-card-accent-bar {
        opacity: 1;
      }

      .oblink-card-title {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 16px;
        color: #073933;
      }

      /* Large Statement Layout */
      .oblink-statement-banner {
        background: linear-gradient(135deg, #f4f9fd 0%, #eef7ff 100%);
        border-left: 5px solid #073933;
        border-radius: 0 0.825rem 0.825rem 0;
        padding: 48px;
        position: relative;
      }
      .oblink-statement-quote-mark {
        font-size: 5rem;
        color: rgba(7, 57, 51, 0.15);
        position: absolute;
        top: 12px;
        right: 32px;
        line-height: 1;
        font-family: serif;
      }
      .oblink-statement-title {
        font-size: 1.85rem;
        font-weight: 700;
        color: #073933;
        margin-bottom: 16px;
        line-height: 1.4;
      }
      .oblink-statement-body {
        font-size: 1.1rem;
        color: #334155;
      }

      /* Numbered Workflow Layout */
      .oblink-workflow-list {
        list-style: none;
        padding: 0;
        margin: 40px 0 0 0;
      }

      .oblink-workflow-step {
        display: flex;
        align-items: flex-start;
        margin-bottom: 36px;
        position: relative;
      }

      .oblink-workflow-step-badge {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: linear-gradient(135deg, #073933 0%, #1a7a6c 100%);
        color: #ffffff;
        font-size: 1.1rem;
        font-weight: 700;
        margin-right: 24px;
        flex-shrink: 0;
        box-shadow: 0 4px 10px rgba(7, 57, 51, 0.2);
      }

      .oblink-workflow-step-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #073933;
        margin-bottom: 8px;
      }

      /* Timeline Layout */
      .oblink-timeline-track {
        border-left: 2px solid #1a7a6c;
        margin-left: 24px;
        padding-left: 36px;
        position: relative;
      }
      .oblink-timeline-node {
        position: relative;
        margin-bottom: 40px;
      }
      .oblink-timeline-marker {
        position: absolute;
        left: -44px;
        top: 4px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #073933;
        border: 3px solid #a5f1df;
        box-shadow: 0 0 8px rgba(7, 57, 51, 0.3);
      }
      .oblink-timeline-card {
        background: #f4f9fd;
        border: 1px solid #e2e8f0;
        border-radius: 0.825rem;
        padding: 24px;
      }
      .oblink-timeline-phase {
        font-size: 0.75rem;
        font-weight: 700;
        color: #1a7a6c;
        text-transform: uppercase;
      }
      .oblink-timeline-title {
        font-size: 1.2rem;
        font-weight: 600;
        color: #073933;
        margin: 6px 0 8px 0;
      }

      /* Alternating Sections Layout */
      .oblink-alternating-rows {
        display: flex;
        flex-direction: column;
        gap: 48px;
        margin-top: 40px;
      }
      .oblink-alternating-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 48px;
        align-items: center;
      }
      .oblink-alternating-row--reverse {
        direction: rtl;
      }
      .oblink-alternating-row--reverse > * {
        direction: ltr;
      }
      .oblink-alternating-num {
        font-size: 2.5rem;
        font-weight: 700;
        color: rgba(7, 57, 51, 0.15);
        display: block;
        line-height: 1;
      }
      .oblink-alternating-title {
        font-size: 1.35rem;
        font-weight: 600;
        color: #073933;
        margin: 8px 0 12px 0;
      }
      .oblink-visual-box {
        background: linear-gradient(135deg, #073933 0%, #1a7a6c 100%);
        border-radius: 0.825rem;
        height: 200px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 24px;
        color: #ffffff;
      }
      .oblink-visual-accent-line {
        height: 3px;
        width: 40px;
        background: #a5f1df;
      }
      .oblink-visual-tag {
        font-size: 0.8rem;
        color: #a5f1df;
        font-weight: 600;
      }

      /* CTA Sections */
      .oblink-section--cta {
        background: #f4f9fd;
      }
      .oblink-cta-box {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        padding: 56px 40px;
        box-shadow: 0 10px 25px -5px rgba(7, 57, 51, 0.06);
      }
      .oblink-cta-title {
        font-size: 2.25rem;
        font-weight: 700;
        margin-bottom: 16px;
        color: #073933;
      }
      .oblink-cta-desc {
        font-size: 1.1rem;
        color: #475569;
        margin-bottom: 32px;
        max-width: 640px;
        margin-left: auto;
        margin-right: auto;
      }

      /* CTA Split */
      .oblink-cta-split-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 48px;
        align-items: center;
      }
      .oblink-cta-benefits {
        list-style: none;
        padding: 0;
        margin-top: 24px;
      }
      .oblink-cta-benefits li {
        margin-bottom: 12px;
        font-weight: 600;
        color: #073933;
      }
      .oblink-action-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        padding: 36px;
        box-shadow: 0 10px 30px rgba(7, 57, 51, 0.08);
      }
      .oblink-action-card-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #073933;
        margin-bottom: 8px;
      }
      .oblink-action-card-desc {
        font-size: 0.95rem;
        color: #64748b;
        margin-bottom: 24px;
      }

      /* CTA Full Width */
      .oblink-cta--full-width {
        background: linear-gradient(135deg, #073933 0%, #0a4f47 50%, #15665a 100%);
        padding: 88px 0;
      }
      .oblink-cta-title--dark {
        color: #ffffff;
      }
      .oblink-cta-desc--dark {
        color: #cbd5e1;
      }

      /* Responsive Breakpoints */
      @media (max-width: 992px) {
        .oblink-hero-grid,
        .oblink-two-column-grid,
        .oblink-feature-split-grid,
        .oblink-alternating-row,
        .oblink-cta-split-grid {
          grid-template-columns: 1fr;
          gap: 36px;
        }
        .oblink-alternating-row--reverse {
          direction: ltr;
        }
      }

      @media (max-width: 768px) {
        .oblink-section {
          padding: 56px 0;
        }
        .oblink-hero-title {
          font-size: 2.25rem;
        }
        .oblink-hero-title--editorial {
          font-size: 2.25rem;
        }
        .oblink-section-title {
          font-size: 1.75rem;
        }
        .oblink-cta-title {
          font-size: 1.75rem;
        }
        .oblink-hero-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .oblink-button--secondary {
          margin-left: 0;
        }
        .oblink-workflow-step {
          flex-direction: column;
        }
        .oblink-workflow-step-badge {
          margin-bottom: 16px;
        }
      }
    </style>
  `;
}

function renderContent(sectionsData, seoData = null) {
  if (!Array.isArray(sectionsData)) {
    return "";
  }

  const hasHero = sectionsData.some((s) => s.type === "hero");
  let firstSectionProcessed = false;

  const renderedSections = sectionsData
    .map((section) => {
      let html = renderSection(section);
      if (!html) return "";

      // If there is no hero section, elevate the first section's h2 title to h1
      if (!hasHero && !firstSectionProcessed) {
        firstSectionProcessed = true;
        html = html
          .replace(
            /<h2 class="oblink-section-title">/i,
            '<h1 class="oblink-section-title">',
          )
          .replace(/<\/h2>/i, "</h1>");
      }

      // Convert any stray h1 tags inside section body/content to h2 to preserve single H1 rule
      html = html.replace(/<h1(\s|>)/gi, (match, p1) => {
        // If this is not the main hero title or elevated section title, downgrade to h2
        if (
          match.includes("oblink-hero-title") ||
          (match.includes("oblink-section-title") && !hasHero)
        ) {
          return match;
        }
        return `<h2${p1}`;
      });
      html = html.replace(/<\/h1>/gi, (match, p1) => {
        return `</h2>`;
      });

      return html;
    })
    .filter(Boolean)
    .join("\n");

  let seoBlock = "";
  if (seoData) {
    const title = sanitize(seoData.title || "");
    const description = sanitize(seoData.description || "");
    const keywords = Array.isArray(seoData.keywords)
      ? sanitize(seoData.keywords.join(", "))
      : "";
    const canonicalUrl = sanitize(seoData.canonicalUrl || "");

    seoBlock = `
      <!-- SEO METADATA HEADER -->
      <head>
        ${title ? `<title>${title}</title>` : ""}
        ${description ? `<meta name="description" content="${description}" />` : ""}
        ${keywords ? `<meta name="keywords" content="${keywords}" />` : ""}
        ${canonicalUrl ? `<link rel="canonical" href="${canonicalUrl}" />` : ""}
        ${title ? `<meta property="og:title" content="${title}" />` : ""}
        ${description ? `<meta property="og:description" content="${description}" />` : ""}
        ${canonicalUrl ? `<meta property="og:url" content="${canonicalUrl}" />` : ""}
        <meta name="twitter:card" content="summary_large_image" />
        ${title ? `<meta name="twitter:title" content="${title}" />` : ""}
        ${description ? `<meta name="twitter:description" content="${description}" />` : ""}
      </head>
    `;
  }

  return `
    <div class="oblink-page">
      ${seoBlock}
      ${getStyles()}
      ${renderedSections}
    </div>
  `;
}

module.exports = {
  renderContent,
  renderSection,
  renderHero,
  renderCTA,
  sanitize,
};
