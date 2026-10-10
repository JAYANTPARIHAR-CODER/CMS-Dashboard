const sanitizeHtml = require("sanitize-html");

/**
 * Utility for generating clean, SEO-compliant slugs and canonical URLs for Obrive.
 *
 * Rules:
 * - lowercase, hyphen-separated, readable, topic-specific
 * - NO trailing /svg or svg
 * - NO file extensions (.svg, .png, .jpg, .html)
 * - NO MIME tokens (svg, mime, image, xml, html, php)
 * - NO random timestamps (e.g. 10+ digit numbers)
 * - NO duplicate brand words (e.g. obrive-obrive)
 */
function sanitizeSlug(input, fallbackTopic = "") {
  if (!input || typeof input !== "string") {
    input = fallbackTopic || "obrive-article";
  }

  let slug = input;

  // 1. Remove trailing /svg, \svg, /html, /png, etc.
  slug = slug.replace(
    /[\/\\](svg|png|jpg|jpeg|gif|webp|html|htm|php|xml)\b/gi,
    "",
  );

  // 2. Remove file extensions like .svg, .html, .png, .jpg, .webp
  slug = slug.replace(/\.(svg|png|jpg|jpeg|gif|webp|html|htm|php|xml)\b/gi, "");

  // 3. Remove brackets & contents like [LIVE TEST], [TEST DRAFT]
  slug = slug.replace(/\[.*?\]/g, "");

  // 4. Remove 10+ digit numbers (timestamps like Date.now())
  slug = slug.replace(/\b\d{10,}\b/g, "");

  // 5. Replace special characters, punctuation, underscores, slash with space
  slug = slug.replace(/[^a-zA-Z0-9\s-]/g, " ");

  // 6. Convert to lowercase
  slug = slug.toLowerCase().trim();

  // 7. Replace whitespace and underscores with hyphens
  slug = slug.replace(/[\s_]+/g, "-");

  // 8. Remove isolated MIME/extension tokens like -svg-, -svg$, ^svg-
  const mimeTokens = [
    "svg",
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "html",
    "htm",
    "php",
    "xml",
    "mime",
  ];
  for (const token of mimeTokens) {
    const regexMiddle = new RegExp(`-${token}-`, "g");
    const regexEnd = new RegExp(`-${token}$`, "g");
    const regexStart = new RegExp(`^${token}-`, "g");
    slug = slug
      .replace(regexMiddle, "-")
      .replace(regexEnd, "")
      .replace(regexStart, "");
  }

  // 9. Deduplicate consecutive hyphens
  slug = slug.replace(/-+/g, "-");

  // 10. Deduplicate brand words: "obrive-obrive" -> "obrive", "oblink-oblink" -> "oblink"
  slug = slug.replace(/(obrive-)+obrive/g, "obrive");
  slug = slug.replace(/(oblink-)+oblink/g, "oblink");

  // 11. Trim leading and trailing hyphens
  slug = slug.replace(/^-+|-+$/g, "");

  // Fallback if slug became empty
  if (!slug || slug.length < 3) {
    if (fallbackTopic && fallbackTopic !== input) {
      return sanitizeSlug(fallbackTopic);
    }
    slug = "obrive-solution";
  }

  return slug;
}

/**
 * Generate a topic-specific SEO slug.
 */
function generateSlug(topic, title, rawSlug) {
  if (rawSlug) {
    const cleaned = sanitizeSlug(rawSlug, topic || title);
    if (cleaned && cleaned.length >= 3) return cleaned;
  }

  if (title) {
    const cleanedTitle = sanitizeSlug(title, topic);
    if (cleanedTitle && cleanedTitle.length >= 3) return cleanedTitle;
  }

  return sanitizeSlug(topic || "obrive-services");
}

/**
 * Generate canonical URL using Obrive rules.
 */
function generateCanonicalUrl(slug, obriveUrl) {
  if (
    obriveUrl &&
    typeof obriveUrl === "string" &&
    obriveUrl.startsWith("https://obrive.com")
  ) {
    let clean = obriveUrl.trim();
    // Remove trailing /svg if present
    clean = clean.replace(/\/svg\/?$/i, "");
    if (clean.endsWith("/") && clean !== "https://obrive.com/") {
      clean = clean.slice(0, -1);
    }
    return clean;
  }

  const cleanSlug = sanitizeSlug(slug);
  return `https://obrive.com/services/${cleanSlug}`;
}

module.exports = {
  sanitizeSlug,
  generateSlug,
  generateCanonicalUrl,
};
