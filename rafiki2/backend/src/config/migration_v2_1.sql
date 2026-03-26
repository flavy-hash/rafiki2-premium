-- ============================================================
-- RAFIKI v2.1 — Schema additions & migrations
-- Run this AFTER the original schema.sql
-- ============================================================
USE rafiki2_db;

-- -----------------------------------------------
-- PACKAGES
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS packages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  duration    INT NOT NULL DEFAULT 30 COMMENT 'Duration in days',
  description TEXT,
  status      ENUM('active','inactive') DEFAULT 'active',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- -----------------------------------------------
-- SUB-LOCATIONS (streets/areas)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS sub_locations (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  location_id INT NOT NULL,
  name        VARCHAR(120) NOT NULL,
  status      ENUM('active','inactive') DEFAULT 'active',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sub_loc (location_id, name),
  FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE
);

-- -----------------------------------------------
-- ALTER USERS — add sub_location_id, package_id
-- -----------------------------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS sub_location_id INT DEFAULT NULL AFTER location_id,
  ADD COLUMN IF NOT EXISTS package_id INT DEFAULT NULL AFTER sub_location_id,
  ADD COLUMN IF NOT EXISTS package_expires_at DATETIME DEFAULT NULL AFTER package_id,
  ADD CONSTRAINT fk_user_subloc FOREIGN KEY (sub_location_id) REFERENCES sub_locations(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_user_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL;

-- -----------------------------------------------
-- ALTER PAYMENTS — add package_id, remove free-form amount
-- -----------------------------------------------
ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS package_id INT DEFAULT NULL AFTER user_id,
  ADD CONSTRAINT fk_pay_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL;

-- -----------------------------------------------
-- INDEXES
-- -----------------------------------------------
CREATE INDEX IF NOT EXISTS idx_subloc_location ON sub_locations(location_id);
CREATE INDEX IF NOT EXISTS idx_users_subloc ON users(sub_location_id);