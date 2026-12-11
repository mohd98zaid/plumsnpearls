# Hostinger Deployment & Rollback Runbook

## 1. Pre-Deployment Backup
1. Export full MySQL dump from Hostinger phpMyAdmin (`Export -> Quick / SQL`).
2. Copy existing `public_html/api/config.php`, `public_html/prd/`, and `public_html/bnd/` outside upload staging so credentials and uploaded customer media are never overwritten.

## 2. Database Migration
Run `db/migrations/001_seo_upgrade.sql` once in Hostinger phpMyAdmin (all new columns are nullable/defaulted; existing `products` & `brands` rows remain intact).

## 3. Build Frontend & Manifests
```bash
npm run build
```
(`prebuild` runs `node scripts/build-catalog.mjs` to emit fresh `public/catalog.manifest.json` & `public/seo.config.json`, which Vite copies into `dist/`.)

## 4. Upload Structure to Hostinger `public_html/`
- Upload contents of `dist/` to `public_html/` (includes `.htaccess`, `index.html`, `assets/`, `prd/`, `bnd/`, `img/`, `catalog.manifest.json`, `seo.config.json`, `robots.txt`, `sitemap.xml`, `llms.txt`). **Merge carefully into `prd/` & `bnd/` so admin-uploaded images already on Hostinger are preserved!**
- Upload `seo/`, `api/` (NEVER overwrite live `api/config.php`!), `admin/`.
- Create writable cache folder `public_html/storage/cache/` (`chmod 0755`).

## 5. External Webmaster Setup (Manual Configuration)
1. **IndexNow Key:** Generate a 32-char hex string, save it as `https://plumsnpearls.com/<KEY>.txt` containing `<KEY>`, and enter the same key in Admin -> `SEO Engine` (or `INDEXNOW_KEY` env var).
2. **Google Search Console & Bing Webmaster Tools:** Submit `https://plumsnpearls.com/sitemap.xml` (which references modular sub-sitemaps).
3. **Hostinger Cron Job (every 15 minutes):**
   `/usr/bin/php /home/YOUR_USER/domains/plumsnpearls.com/public_html/seo/worker.php`

## 6. Post-Deploy Verification Commands (from workstation)
Check initial HTTP responses without JS execution:
- `curl -sI https://plumsnpearls.com/products` -> `HTTP/2 200` + unique `<title>` / canonical
- `curl -sI https://plumsnpearls.com/nonexistent-check-404` -> `HTTP/2 404`
- `curl -s https://plumsnpearls.com/sitemap.xml` -> `<sitemapindex>`
- `curl -s https://plumsnpearls.com/robots.txt` -> protected `/admin/` & `/api/` rules present in every crawler section.

## 7. Safe Rollback
Restore previous `public_html/` zip backup & `.htaccess` while keeping MySQL database intact (new nullable columns are backward-compatible with old PHP queries).
