-- ============================================================
-- Plums and Pearls — Admin Portal Database Schema
-- Run this once in Hostinger phpMyAdmin
-- ============================================================


-- ── Products ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    category    VARCHAR(100) NOT NULL,
    description TEXT,
    image_path  VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Brands ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS brands (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    logo_path   VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Admin Users ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Default Admin Account ───────────────────────────────────
-- Username: admin  |  Password: Admin@1234  (CHANGE THIS after first login!)
INSERT INTO admin_users (username, password_hash)
VALUES ('admin', '$2y$12$7QwAZ9bvIvnEqkqHbGBNxeehhsBSgJiNvGXA9dv8fxzJR8SWQX1Mm');
