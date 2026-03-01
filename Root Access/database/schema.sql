-- ============================================================
-- AI Waste Segregation & Carbon Footprint Analyzer
-- MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS waste_segregation;
USE waste_segregation;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(100)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  role          ENUM('user','admin') DEFAULT 'user',
  points        INT DEFAULT 0,
  city          VARCHAR(100),
  lat           DECIMAL(10,7),
  lng           DECIMAL(10,7),
  is_blocked    BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Waste Records
CREATE TABLE IF NOT EXISTS waste_records (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  waste_type    ENUM('biodegradable','recyclable','hazardous') NOT NULL,
  weight        FLOAT NOT NULL,
  carbon_saved  FLOAT NOT NULL,
  confidence    FLOAT,
  image_url     VARCHAR(255),
  lat           DECIMAL(10,7),
  lng           DECIMAL(10,7),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Badges
CREATE TABLE IF NOT EXISTS badges (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100)  NOT NULL,
  description     TEXT,
  icon            VARCHAR(255),
  points_required INT DEFAULT 0
);

-- User Badges (junction)
CREATE TABLE IF NOT EXISTS user_badges (
  user_id   INT NOT NULL,
  badge_id  INT NOT NULL,
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, badge_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
);

-- ============================================================
-- Seed Data
-- ============================================================

-- Default Admin  (password: Admin@123)
-- Hash generated with bcrypt rounds=10
INSERT INTO users (name, email, password, role, points, city)
VALUES ('Admin', 'admin@ecoscan.ai', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 9999, 'Mumbai')
ON DUPLICATE KEY UPDATE id=id;

-- Badges
INSERT INTO badges (name, description, icon, points_required) VALUES
  ('Eco Starter',        'First waste upload completed',                    '🌱', 10),
  ('Green Warrior',      'Saved over 10 kg CO₂',                            '♻️', 100),
  ('Climate Champion',   'Saved over 50 kg CO₂',                            '🌍', 500),
  ('Sustainability Hero', 'Saved over 100 kg CO₂ — Top contributor',        '🏆', 1000)
ON DUPLICATE KEY UPDATE id=id;
