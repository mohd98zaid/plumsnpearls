-- ============================================================
-- Plums and Pearls — Full Schema (Fresh Install)
-- Run this once in Hostinger phpMyAdmin, or apply db/migrations/001_seo_upgrade.sql
-- on existing deployments.
-- ============================================================

CREATE TABLE IF NOT EXISTS products (
    id                       INT AUTO_INCREMENT PRIMARY KEY,
    name                     VARCHAR(255) NOT NULL,
    slug                     VARCHAR(255) NULL,
    static_id                VARCHAR(64) NULL,
    category                 VARCHAR(100) NOT NULL,
    manufacturer_name        VARCHAR(150) NULL,
    manufacturer_part_number VARCHAR(120) NULL,
    sku                      VARCHAR(100) NULL,
    gtin                     VARCHAR(64) NULL,
    description              TEXT,
    short_description        VARCHAR(500) NULL,
    technical_description    MEDIUMTEXT NULL,
    specifications           TEXT NULL,
    protocols                VARCHAR(255) NULL,
    applications             VARCHAR(255) NULL,
    compatible_products      TEXT NULL,
    datasheet_url            VARCHAR(500) NULL,
    image_path               VARCHAR(255) NOT NULL,
    availability_status      ENUM('in_stock','limited','preorder','on_request','out_of_stock') NULL,
    quote_only               TINYINT(1) NOT NULL DEFAULT 1,
    price                    DECIMAL(12,2) NULL,
    currency                 CHAR(3) NULL DEFAULT 'AED',
    lead_time                VARCHAR(120) NULL,
    seo_title                VARCHAR(255) NULL,
    seo_description          VARCHAR(500) NULL,
    seo_image                VARCHAR(500) NULL,
    canonical_url            VARCHAR(500) NULL,
    indexable                TINYINT(1) NOT NULL DEFAULT 1,
    publication_status       ENUM('published','draft','archived','deleted') NOT NULL DEFAULT 'published',
    content_hash             VARCHAR(64) NULL,
    created_at               TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at               TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    published_at             TIMESTAMP NULL,
    deleted_at               TIMESTAMP NULL,
    INDEX idx_products_slug (slug),
    INDEX idx_products_static_id (static_id),
    INDEX idx_products_status_indexable (publication_status, indexable, deleted_at),
    INDEX idx_products_category (category)
);

CREATE TABLE IF NOT EXISTS brands (
    id                   INT AUTO_INCREMENT PRIMARY KEY,
    name                 VARCHAR(255) NOT NULL,
    slug                 VARCHAR(255) NULL,
    logo_path            VARCHAR(255) NOT NULL,
    description          TEXT NULL,
    domain               VARCHAR(120) NULL,
    origin               VARCHAR(120) NULL,
    specialty            VARCHAR(500) NULL,
    website_url          VARCHAR(500) NULL,
    manufacturer_country VARCHAR(120) NULL,
    relationship_type    VARCHAR(60) NOT NULL DEFAULT 'supplier',
    seo_title            VARCHAR(255) NULL,
    seo_description      VARCHAR(500) NULL,
    publication_status   ENUM('published','draft','archived','deleted') NOT NULL DEFAULT 'published',
    content_hash         VARCHAR(64) NULL,
    created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_brands_slug (slug),
    INDEX idx_brands_status (publication_status)
);

CREATE TABLE IF NOT EXISTS admin_users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS catalog_suppressions (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    entity_type     ENUM('product','brand') NOT NULL,
    static_id       VARCHAR(64) NOT NULL,
    reason          VARCHAR(64) NOT NULL DEFAULT 'deleted',
    replacement_url VARCHAR(500) NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_suppression (entity_type, static_id)
);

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

CREATE TABLE IF NOT EXISTS seo_redirects (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    source_path VARCHAR(255) NOT NULL UNIQUE,
    target_url  VARCHAR(500) NOT NULL,
    status_code SMALLINT NOT NULL DEFAULT 301,
    active      TINYINT(1) NOT NULL DEFAULT 1,
    hits        INT NOT NULL DEFAULT 0,
    notes       VARCHAR(255) NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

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

CREATE TABLE IF NOT EXISTS seo_indexnow_queue (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    url            VARCHAR(500) NOT NULL,
    action_type    ENUM('upsert','delete') NOT NULL DEFAULT 'upsert',
    payload_hash   VARCHAR(64) NOT NULL,
    status         ENUM('pending','submitted','failed') NOT NULL DEFAULT 'pending',
    attempts       TINYINT NOT NULL DEFAULT 0,
    last_error     VARCHAR(500) NULL,
    last_http_code SMALLINT NULL,
    next_retry_at  TIMESTAMP NULL,
    submitted_at   TIMESTAMP NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_indexnow_status (status, next_retry_at),
    INDEX idx_indexnow_hash (payload_hash)
);

CREATE TABLE IF NOT EXISTS seo_settings (
    setting_key   VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NULL,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS seo_conversion_events (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(60) NOT NULL,
    route_path VARCHAR(255) NOT NULL,
    lang       VARCHAR(10) NOT NULL DEFAULT 'en',
    meta_json  TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_conv_event_time (event_name, created_at),
    INDEX idx_conv_path (route_path)
);

CREATE TABLE IF NOT EXISTS seo_analytics_snapshots (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    source       VARCHAR(40) NOT NULL,
    metric_date  DATE NOT NULL,
    query_text   VARCHAR(255) NULL,
    page_path    VARCHAR(255) NULL,
    impressions  INT NOT NULL DEFAULT 0,
    clicks       INT NOT NULL DEFAULT 0,
    ctr          DECIMAL(6,4) NULL,
    avg_position DECIMAL(6,2) NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_analytics_date (source, metric_date)
);

CREATE TABLE IF NOT EXISTS seo_ai_drafts (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    entity_type     VARCHAR(40) NOT NULL,
    entity_id       VARCHAR(80) NOT NULL,
    provider        VARCHAR(40) NOT NULL DEFAULT 'deterministic',
    draft_type      VARCHAR(60) NOT NULL,
    suggested_title VARCHAR(255) NULL,
    suggested_desc  VARCHAR(500) NULL,
    suggested_body  MEDIUMTEXT NULL,
    status          ENUM('pending_review','approved','rejected','applied') NOT NULL DEFAULT 'pending_review',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at     TIMESTAMP NULL,
    INDEX idx_drafts_status (status, entity_type)
);
