import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const basePath = process.env.VITE_BASE_PATH || "/plumsnpearls/";
const normalizedBase = basePath.startsWith("/") ? basePath : `/${basePath}`;
const finalBase = normalizedBase.endsWith("/") ? normalizedBase : `${normalizedBase}/`;
const pathSegmentsToKeep = finalBase === "/" ? 0 : finalBase.split("/").filter(Boolean).length;

console.log(`Building GitHub Pages bundle with base=${finalBase} (pathSegmentsToKeep=${pathSegmentsToKeep})...`);

execFileSync(process.execPath, [path.join("scripts", "build-catalog.mjs")], { stdio: "inherit" });
execFileSync(process.execPath, [path.join("node_modules", "vite", "bin", "vite.js"), "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_BASE_PATH: finalBase,
    VITE_STATIC_ONLY: "1",
  },
});

const distDir = path.join(process.cwd(), "dist");
fs.writeFileSync(path.join(distDir, ".nojekyll"), "", "utf8");

// Remove Hostinger Apache .htaccess from static GitHub Pages output
const htaccessOut = path.join(distDir, ".htaccess");
if (fs.existsSync(htaccessOut)) {
  fs.unlinkSync(htaccessOut);
}

// SPA 404 redirect shim for direct route navigation on GitHub Pages
const spa404 = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <title>Plums &amp; Pearls Dubai</title>
    <script>
      (function () {
        var pathSegmentsToKeep = ${pathSegmentsToKeep};
        var l = window.location;
        l.replace(
          l.protocol +
            "//" +
            l.hostname +
            (l.port ? ":" + l.port : "") +
            l.pathname.split("/").slice(0, 1 + pathSegmentsToKeep).join("/") +
            "/?/" +
            l.pathname.slice(1).split("/").slice(pathSegmentsToKeep).join("/").replace(/&/g, "~and~") +
            (l.search ? "&" + l.search.slice(1).replace(/&/g, "~and~") : "") +
            l.hash
        );
      })();
    </script>
  </head>
  <body></body>
</html>
`;

fs.writeFileSync(path.join(distDir, "404.html"), spa404, "utf8");
console.log("Generated dist/404.html and dist/.nojekyll for GitHub Pages.");
