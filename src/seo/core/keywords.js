/**
 * Generates semantic B2B keyword clusters strictly from verified product,
 * brand, protocol, and market attributes without keyword stuffing or hidden text.
 */
export function buildProductTopicCluster(product) {
  if (!product) return { primary: "", secondary: [], protocols: [] };
  const protocols = String(product.protocols || "")
    .split(/[·,/]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const brands = String(product.brandRefs || "")
    .split(/[·,]/)
    .map((s) => s.trim())
    .filter((b) => b && !/global|tier-1|oem/i.test(b));

  const primary = `${product.name} supplier Dubai UAE`;
  const secondary = [
    ...brands.map((b) => `${b} ${product.category} UAE`),
    ...protocols.slice(0, 3).map((pr) => `${pr} ${product.category} components Dubai`),
    `${product.name} BOQ RFQ`,
  ];

  return {
    primary,
    secondary: Array.from(new Set(secondary)),
    protocols,
    brands,
  };
}
