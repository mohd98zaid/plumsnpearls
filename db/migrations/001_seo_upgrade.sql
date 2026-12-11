-- ============================================================
-- Plums and Pearls — Migration 001: Dynamic SEO, GEO, AEO & Sync
-- Backward-compatible MySQL 8+ / MariaDB migration.
-- Safe to run on existing databases with existing products & brands.
-- ============================================================

-- ── Extend products table safely ─────────────────────────────
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS slug VARCHAR(255) NULL AFTER name,
  ADD COLUMN IF NOT EXISTS static_id VARCHAR(64) NULL AFTER slug,
  ADD COLUMN IF NOT EXISTS manufacturer_name VARCHAR(150) NULL AFTER category,
  ADD COLUMN IF NOT EXISTS manufacturer_part_number VARCHAR(120) NULL AFTER manufacturer_name,
  ADD COLUMN IF NOT EXISTS sku VARCHAR(100) NULL AFTER manufacturer_part_number,
  ADD COLUMN IF NOT EXISTS gtin VARCHAR(64) NULL AFTER sku,
  ADD COLUMN IF NOT EXISTS short_description VARCHAR(500) NULL AFTER description,
  ADD COLUMN IF NOT EXISTS technical_description MEDIUMTEXT NULL AFTER short_description,
  ADD COLUMN IF NOT EXISTS specifications TEXT NULL AFTER technical_description,
  ADD COLUMN IF NOT EXISTS protocols VARCHAR(255) NULL AFTER specifications,
  ADD COLUMN IF NOT EXISTS applications VARCHAR(255) NULL AFTER protocols,
  ADD COLUMN IF NOT EXISTS compatible_products TEXT NULL AFTER applications,
  ADD COLUMN IF NOT EXISTS datasheet_url VARCHAR(500) NULL AFTER compatible_products,
  ADD COLUMN IF NOT EXISTS availability_status ENUM('in_stock','limited','preorder','on_request','out_of_stock') NULL AFTER image_path,
  ADD COLUMN IF NOT EXISTS quote_only TINYINT(1) NOT NULL DEFAULT 1 AFTER availability_status,
  ADD COLUMN IF NOT EXISTS price DECIMAL(12,2) NULL AFTER quote_only,
  ADD COLUMN IF NOT EXISTS currency CHAR(3) NULL DEFAULT 'AED' AFTER price,
  ADD COLUMN IF NOT EXISTS lead_time VARCHAR(120) NULL AFTER currency,
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(255) NULL AFTER lead_time,
  ADD COLUMN IF NOT EXISTS seo_description VARCHAR(500) NULL AFTER seo_title,
  ADD COLUMN IF NOT EXISTS seo_image VARCHAR(500) NULL AFTER seo_description,
  ADD COLUMN IF NOT EXISTS canonical_url VARCHAR(500) NULL AFTER seo_image,
  ADD COLUMN IF NOT EXISTS indexable TINYINT(1) NOT NULL DEFAULT 1 AFTER canonical_url,
  ADD COLUMN IF NOT EXISTS publication_status ENUM('published','draft','archived','deleted') NOT NULL DEFAULT 'published' AFTER indexable,
  ADD COLUMN IF NOT EXISTS content_hash VARCHAR(64) NULL AFTER publication_status,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMP NULL AFTER updated_at,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL AFTER published_at;

CREATE INDEX IF NOT EXISTS idx_products_slug ON products (slug);
CREATE INDEX IF NOT EXISTS idx_products_static_id ON products (static_id);
CREATE INDEX IF NOT EXISTS idx_products_status_indexable ON products (publication_status, indexable, deleted_at);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);

-- Backfill initial timestamps safely without inventing product data
UPDATE products
SET published_at = created_at
WHERE published_at IS NULL AND publication_status = 'published';

-- ── Extend brands table safely ───────────────────────────────
ALTER TABLE brands
  ADD COLUMN IF NOT EXISTS slug VARCHAR(255) NULL AFTER name,
  ADD COLUMN IF NOT EXISTS description TEXT NULL AFTER logo_path,
  ADD COLUMN IF NOT EXISTS domain VARCHAR(120) NULL AFTER description,
  ADD COLUMN IF NOT EXISTS origin VARCHAR(120) NULL AFTER domain,
  ADD COLUMN IF NOT EXISTS specialty VARCHAR(500) NULL AFTER origin,
  ADD COLUMN IF NOT EXISTS website_url VARCHAR(500) NULL AFTER specialty,
  ADD COLUMN IF NOT EXISTS manufacturer_country VARCHAR(120) NULL AFTER website_url,
  ADD COLUMN IF NOT EXISTS relationship_type VARCHAR(60) NOT NULL DEFAULT 'supplier' AFTER manufacturer_country,
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(255) NULL AFTER relationship_type,
  ADD COLUMN IF NOT EXISTS seo_description VARCHAR(500) NULL AFTER seo_title,
  ADD COLUMN IF NOT EXISTS publication_status ENUM('published','draft','archived','deleted') NOT NULL DEFAULT 'published' AFTER seo_description,
  ADD COLUMN IF NOT EXISTS content_hash VARCHAR(64) NULL AFTER publication_status,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

CREATE INDEX IF NOT EXISTS idx_brands_slug ON brands (slug);
CREATE INDEX IF NOT EXISTS idx_brands_status ON brands (publication_status);

-- ── Static Catalogue Suppressions (prevents deleted item resurrection) ──
CREATE TABLE IF NOT EXISTS catalog_suppressions (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  entity_type  ENUM('product','brand') NOT NULL,
  static_id    VARCHAR(64) NOT NULL,
  reason       VARCHAR(64) NOT NULL DEFAULT 'deleted',
  replacement_url VARCHAR(500) NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_suppression (entity_type, static_id)
);

-- ── Page-Level Custom SEO Metadata Overrides ─────────────────
CREATE TABLE IF NOT EXISTS seo_page_metadata (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  route_path      VARCHAR(255) NOT NULL UNIQUE,
  seo_title       VARCHAR(255) NULL,
  seo_description VARCHAR(500) NULL,
  canonical_url   VARCHAR(500) NULL,
  robots          VARCHAR(120) NULL,
  og_image        VARCHAR(500) NULL,
  is_auto         TINYINT(1) NOT NULL DEFAULT 0,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Redirect Manager ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS seo_redirects (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  source_path  VARCHAR(255) NOT NULL UNIQUE,
  target_url   VARCHAR(500) NOT NULL,
  status_code  SMALLINT NOT NULL DEFAULT 301,
  active       TINYINT(1) NOT NULL DEFAULT 1,
  hits         INT NOT NULL DEFAULT 0,
  notes        VARCHAR(255) NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── SEO Activity & Audit Events ──────────────────────────────
CREATE TABLE IF NOT EXISTS seo_events (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_type   VARCHAR(80) NOT NULL,
  entity_type  VARCHAR(40) NULL,
  entity_id    VARCHAR(80) NULL,
  route_path   VARCHAR(255) NULL,
  status       ENUM('verified','warning','failed','pending','info') NOT NULL DEFAULT 'info',
  details_json TEXT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_seo_events_created (created_at),
  INDEX idx_seo_events_type (event_type)
);

-- ── IndexNow Persistent Submission Queue ─────────────────────
CREATE TABLE IF NOT EXISTS seo_indexnow_queue (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  url           VARCHAR(500) NOT NULL,
  action_type   ENUM('upsert','delete') NOT NULL DEFAULT 'upsert',
  payload_hash  VARCHAR(64) NOT NULL,
  status        ENUM('pending','submitted','failed') NOT NULL DEFAULT 'pending',
  attempts      TINYINT NOT NULL DEFAULT 0,
  last_error    VARCHAR(500) NULL,
  last_http_code SMALLINT NULL,
  next_retry_at TIMESTAMP NULL,
  submitted_at  TIMESTAMP NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_indexnow_status (status, next_retry_at),
  INDEX idx_indexnow_hash (payload_hash)
);

-- ── SEO Key-Value Settings (AI training toggle, IndexNow key, API config flags) ──
CREATE TABLE IF NOT EXISTS seo_settings (
  setting_key   VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NULL,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Conversion & Analytics Events (Privacy-Safe) ─────────────
CREATE TABLE IF NOT EXISTS seo_conversion_events (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_name  VARCHAR(60) NOT NULL,
  route_path  VARCHAR(255) NOT NULL,
  lang        VARCHAR(10) NOT NULL DEFAULT 'en',
  meta_json   TEXT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_conv_event_time (event_name, created_at),
  INDEX idx_conv_path (route_path)
);

-- ── Search Analytics / GSC / Bing Snapshots ──────────────────
CREATE TABLE IF NOT EXISTS seo_analytics_snapshots (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  source        VARCHAR(40) NOT NULL,
  metric_date   DATE NOT NULL,
  query_text    VARCHAR(255) NULL,
  page_path     VARCHAR(255) NULL,
  impressions   INT NOT NULL DEFAULT 0,
  clicks        INT NOT NULL DEFAULT 0,
  ctr           DECIMAL(6,4) NULL,
  avg_position  DECIMAL(6,2) NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_analytics_date (source, metric_date)
);

-- ── AI Content Drafts (Approval-Gated) ───────────────────────
CREATE TABLE IF NOT EXISTS seo_ai_drafts (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  entity_type    VARCHAR(40) NOT NULL,
  entity_id      VARCHAR(80) NOT NULL,
  provider       VARCHAR(40) NOT NULL DEFAULT 'deterministic',
  draft_type     VARCHAR(60) NOT NULL,
  suggested_title VARCHAR(255) NULL,
  suggested_desc  VARCHAR(500) NULL,
  suggested_body  MEDIUMTEXT NULL,
  status         ENUM('pending_review','approved','rejected','applied') NOT NULL DEFAULT 'pending_review',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at    TIMESTAMP NULL,
  INDEX idx_drafts_status (status, entity_type)
);
