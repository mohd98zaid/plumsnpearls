# Plums and Pearls FZE LLC — Web, PHP API & Mobile Platform

Dubai-based wholesale engineering supply platform for KNX building automation, industrial PLCs, modular switchgear, presence sensors, DIN-rail power supplies, and enterprise IT hardware on request across the UAE & MENA region.

## Architecture

- **Public Web App (`src/`):** React 19 + Vite 7 + Tailwind CSS v4 + React Router v7 with 118+ automation SKUs, 28 OEM brand partners, interactive BOQ quote basket, Products on Request sourcing, and 6-language switcher (`EN`, `AR`, `FR`, `DE`, `ES`, `HI`).
- **Backend & Admin (`api/`, `admin/`, `db/`):** PHP 8 REST API + PDO MySQL admin dashboard with CSRF protection, Bearer-token authentication, login throttling, and safe image upload validation.
- **Mobile Admin (`mobile/`):** Expo React Native app connecting to `/api/*.php`.

## Setup & Commands

1. **Web Frontend (`dist/`):**
   ```bash
   npm install
   npm test
   npm run build
   ```
2. **Backend (Hostinger):**
   - Upload the contents of `dist/` (including `.htaccess`, `img/`, `bnd/`, `prd/`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`) into `public_html/`.
   - Upload `api/`, `admin/`, and `google*.html` alongside `dist/` contents.
   - Import `db/schema.sql` in Hostinger phpMyAdmin, create your admin user bcrypt hash, copy `api/config.example.php` to `api/config.php`, and set your real DB credentials and a random `AUTH_SECRET`.
