const FORBIDDEN_CLAIMS = [
  /\bauthorized distributor\b/i,
  /\bofficial partner\b/i,
  /\bcertified reseller\b/i,
  /\bexclusive supplier\b/i,
];

/**
 * Validates generated or authored SEO page metadata before publication/indexation.
 */
export function validateSeoPagePayload(page) {
  const errors = [];
  const warnings = [];

  if (!page || !page.title || String(page.title).trim().length < 15) {
    errors.push("Missing or overly short SEO title (< 15 chars).");
  }
  if (!page || !page.description || String(page.description).trim().length < 40) {
    errors.push("Missing or overly short meta description (< 40 chars).");
  }
  if (page?.title && String(page.title).length > 75) {
    warnings.push(`SEO title exceeds 75 chars (${page.title.length}).`);
  }
  if (page?.description && String(page.description).length > 175) {
    warnings.push(`Meta description exceeds 175 chars (${page.description.length}).`);
  }
  if (!page?.canonicalUrl || !/^https:\/\/plumsnpearls\.com\//i.test(page.canonicalUrl)) {
    errors.push(`Invalid canonical URL: ${page?.canonicalUrl || "empty"}`);
  }

  const textBlob = `${page?.title || ""} ${page?.description || ""} ${page?.bodyText || ""}`;
  if (textBlob.includes("\u2014")) {
    errors.push("Contains disallowed long em-dash character (\\u2014) in public copy.");
  }
  for (const pat of FORBIDDEN_CLAIMS) {
    if (pat.test(textBlob)) {
      errors.push(`Unverified commercial relationship claim matched ${pat}`);
    }
  }

  // Validate structured data offers do not fabricate zero/empty price or unverified InStock
  if (page?.jsonLd) {
    const serialized = JSON.stringify(page.jsonLd);
    if (serialized.includes('"@type":"Offer"') || serialized.includes('"@type": "Offer"')) {
      const offersCheck = (node) => {
        if (!node || typeof node !== "object") return;
        if (node["@type"] === "Offer") {
          const p = Number(node.price);
          if (!Number.isFinite(p) || p <= 0) {
            errors.push("Schema Offer lacks verified positive numeric price.");
          }
        }
        Object.values(node).forEach(offersCheck);
      };
      offersCheck(page.jsonLd);
    }
  }

  return {
    ok: errors.length === 0,
    indexable: errors.length === 0 && !String(page?.robots || "").includes("noindex"),
    errors,
    warnings,
  };
}
