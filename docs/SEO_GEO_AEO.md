# GEO & AEO Optimization Guide

## Entity Clarity & Grounding
Centralized entity configuration (`src/seo/config/site.config.js` -> `public/seo.config.json`) exposes consistent facts across `Organization`, `WebSite`, initial SSR HTML, and `/llms.txt`:
- Legal Name: `Plums and Pearls FZE LLC`
- Role: Engineering Component Supply & Custom Sourcing Desk (non-installing wholesale supplier)
- Address: Eternity Hub, Business Centre, Deira, Dubai, UAE
- Geographic Coverage: Dubai, Abu Dhabi, Sharjah (primary), Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, Jordan (secondary GCC/MENA markets — zero fabricated satellite offices).

## Answer Engine & Citation Architecture
- **Direct Answers & Tables:** All 14 guides in `/knowledge/:slug` lead with a direct factual summary block, structured sections, HTML comparison tables, FAQs, and `TechArticle` + `FAQPage` JSON-LD.
- **Crawler Differentiation:** `seo/robots.php` distinguishes retrieval/search bots (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`) from training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`).
- **Dynamic Directory:** `/llms.txt` (`seo/llms.php`) auto-updates active categories, OEM brands, sourcing hubs, and technical guides cleanly without treating `llms.txt` as a ranking factor.
