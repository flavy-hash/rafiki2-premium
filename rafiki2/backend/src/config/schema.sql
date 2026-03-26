-- ============================================================
-- RAFIKI v2.1 — Full Database Schema (fresh install)
-- ============================================================
CREATE DATABASE IF NOT EXISTS rafiki2_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rafiki2_db;

CREATE TABLE IF NOT EXISTS locations (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  status     ENUM('active','inactive') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_location_name (name)
);

CREATE TABLE IF NOT EXISTS sub_locations (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  location_id INT NOT NULL,
  name        VARCHAR(120) NOT NULL,
  status      ENUM('active','inactive') DEFAULT 'active',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sub_loc (location_id, name),
  FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  email      VARCHAR(191) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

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

CREATE TABLE IF NOT EXISTS users (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  name                VARCHAR(150) NOT NULL,
  email               VARCHAR(191) NOT NULL UNIQUE,
  password            VARCHAR(255) NOT NULL,
  phone               VARCHAR(25),
  whatsapp            VARCHAR(25),
  location_id         INT,
  sub_location_id     INT DEFAULT NULL,
  package_id          INT DEFAULT NULL,
  package_expires_at  DATETIME DEFAULT NULL,
  bio                 TEXT,
  profile_photo       VARCHAR(255),
  profile_status      ENUM('pending','approved','rejected') DEFAULT 'pending',
  payment_status      ENUM('pending','approved','rejected') DEFAULT 'pending',
  is_featured         TINYINT(1) DEFAULT 0,
  is_reported         INT DEFAULT 0,
  created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
  FOREIGN KEY (sub_location_id) REFERENCES sub_locations(id) ON DELETE SET NULL,
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS media (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  type       ENUM('photo','video') NOT NULL,
  url        VARCHAR(500) NOT NULL,
  is_cover   TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  package_id  INT DEFAULT NULL,
  amount      DECIMAL(10,2) NOT NULL DEFAULT 0,
  status      ENUM('pending','approved','rejected') DEFAULT 'pending',
  reference   VARCHAR(150),
  notes       TEXT,
  reviewed_by INT DEFAULT NULL,
  reviewed_at DATETIME DEFAULT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS social_links (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id  INT NOT NULL,
  platform ENUM('instagram','facebook','tiktok','twitter','youtube','other') NOT NULL,
  url      VARCHAR(500) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reports (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  reporter_ip  VARCHAR(60),
  profile_id   INT NOT NULL,
  reason       VARCHAR(255),
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profile_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_status ON users(profile_status, payment_status);
CREATE INDEX idx_users_location ON users(location_id);
CREATE INDEX idx_subloc_location ON sub_locations(location_id);
CREATE INDEX idx_users_subloc ON users(sub_location_id);
CREATE INDEX idx_media_user ON media(user_id);
CREATE INDEX idx_payments_user ON payments(user_id);