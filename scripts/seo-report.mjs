import { execFileSync } from "node:child_process";

console.log("=== SEO VALIDATION ===");
console.log(execFileSync("node", ["scripts/seo-validate.mjs"], { encoding: "utf8" }));
console.log("=== LINK & ASSET CHECK ===");
console.log(execFileSync("node", ["scripts/check-links.mjs"], { encoding: "utf8" }));
console.log("=== ARCHITECTURE AUDIT ===");
console.log(execFileSync("node", ["scripts/seo-audit.mjs"], { encoding: "utf8" }));
