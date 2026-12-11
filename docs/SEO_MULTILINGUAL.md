# Multilingual SEO Architecture

## Supported Languages vs Indexable URLs
- **Indexable Bilingual Routes:** English (`en` at `/...`) and Arabic (`ar` at `/ar/...`).
- **Interactive UI Languages (`fr`, `de`, `es`, `hi`):** Available cleanly through the header Language Switcher (`src/data/translations.js`) without generating thin near-English duplicate URLs in search sitemaps.

## Canonical, Hreflang & Layout Stability
- Both `SeoHead.jsx` (client) and `SeoService.php` (SSR) emit self-referencing `<link rel="canonical">` and reciprocal `<link rel="alternate" hreflang="en">`, `hreflang="ar"`, and `hreflang="x-default"` tags on indexable bilingual pages, while stripping `hreflang` on `noindex` routes (404s, filtered search queries).
- `<html lang="ar" dir="ltr">` with `unicode-bidi: plaintext` in `src/index.css` guarantees crisp Arabic punctuation and inline LTR OEM model numbers while strictly preserving LTR component placement across desktop and mobile docks.
