const mysql = require('mysql2/promise');
require('dotenv').config();

// Step 1: Pool WITHOUT database — used for DB creation
const rootPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 3,
});

// Step 2: Pool WITH database — used by all routes
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'waste_segregation',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const DB_NAME = process.env.DB_NAME || 'waste_segregation';

async function initDatabase() {
  let conn;
  try {
    conn = await rootPool.getConnection();

    // Create database if not exists
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await conn.query(`USE \`${DB_NAME}\``);

    // Users table
    await conn.query(`
            CREATE TABLE IF NOT EXISTS users (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                name       VARCHAR(100) NOT NULL,
                email      VARCHAR(100) NOT NULL UNIQUE,
                password   VARCHAR(255) NOT NULL,
                role       ENUM('user','admin') DEFAULT 'user',
                points     INT DEFAULT 0,
                city       VARCHAR(100),
                lat        DECIMAL(10,7),
                lng        DECIMAL(10,7),
                is_blocked BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Waste records table
    await conn.query(`
            CREATE TABLE IF NOT EXISTS waste_records (
                id           INT AUTO_INCREMENT PRIMARY KEY,
                user_id      INT NOT NULL,
                waste_type   ENUM('biodegradable','recyclable','hazardous') NOT NULL,
                weight       FLOAT NOT NULL,
                carbon_saved FLOAT NOT NULL,
                confidence   FLOAT,
                image_url    VARCHAR(255),
                product_name VARCHAR(255),
                disposal_tip TEXT,
                reasoning    TEXT,
                model        VARCHAR(100),
                lat          DECIMAL(10,7),
                lng          DECIMAL(10,7),
                created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

    // Upgrade existing tables — add new columns if missing (safe to run every time)
    for (const [col, def] of [
      ['product_name', 'VARCHAR(255)'],
      ['disposal_tip', 'TEXT'],
      ['reasoning', 'TEXT'],
      ['model', 'VARCHAR(100)'],
    ]) {
      try { await conn.query(`ALTER TABLE waste_records ADD COLUMN \`${col}\` ${def}`); } catch (_) { /* already exists */ }
    }


    // Badges table
    await conn.query(`
            CREATE TABLE IF NOT EXISTS badges (
                id              INT AUTO_INCREMENT PRIMARY KEY,
                name            VARCHAR(100) NOT NULL,
                description     TEXT,
                icon            VARCHAR(255),
                points_required INT DEFAULT 0
            )
        `);

    // User badges junction table
    await conn.query(`
            CREATE TABLE IF NOT EXISTS user_badges (
                user_id   INT NOT NULL,
                badge_id  INT NOT NULL,
                earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, badge_id),
                FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
                FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
            )
        `);

    // Points log — every earn/spend event with reason
    await conn.query(`
            CREATE TABLE IF NOT EXISTS points_log (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                user_id    INT NOT NULL,
                points     INT NOT NULL,
                reason     VARCHAR(120) NOT NULL,
                record_id  INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

    // Rewards catalog
    await conn.query(`
            CREATE TABLE IF NOT EXISTS rewards_catalog (
                id           INT AUTO_INCREMENT PRIMARY KEY,
                title        VARCHAR(120) NOT NULL,
                description  TEXT,
                category     ENUM('discount','service','badge','donation') DEFAULT 'discount',
                icon         VARCHAR(10) DEFAULT '🎁',
                points_cost  INT NOT NULL,
                stock        INT DEFAULT NULL,
                is_active    TINYINT(1) DEFAULT 1,
                created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // Seed rewards catalog (safe to run repeatedly)
    await conn.query(`
            INSERT IGNORE INTO rewards_catalog (id, title, description, category, icon, points_cost, stock) VALUES
            (1,  '₹50 Off Swiggy Order',          'Use at checkout on Swiggy — eco-friendly restaurants only',         'discount',  '🍔', 100,  50),
            (2,  '₹100 Off Zepto Groceries',       'Valid on fresh produce and eco-labelled products',                  'discount',  '🛒', 180,  30),
            (3,  'Free Recycler Pick-Up',           'Get a doorstep recycling pick-up scheduled via EcoLens network',   'service',   '♻️', 250,  20),
            (4,  'Plant a Real Tree 🌳',            'We partner with SankalpTaru to plant a tree in your name',         'donation',  '🌳', 300,  NULL),
            (5,  '1 kg CO₂ Carbon Offset',         'Certified carbon offset credit added to your account',             'service',   '💨', 150,  NULL),
            (6,  'EcoChampion Digital Badge',       'Exclusive NFT-style badge visible on your public profile',         'badge',     '🏆', 500,  100),
            (7,  '₹200 Off Boat/Noise Earbuds',    'Partner discount on refurbished eco-packaged electronics',          'discount',  '🎧', 350,  15),
            (8,  'Municipal Composting Kit',        'Free composting starter kit delivered by your municipality',       'service',   '🌱', 400,  10)
        `);

    // Reward redemptions
    await conn.query(`
            CREATE TABLE IF NOT EXISTS reward_redemptions (
                id           INT AUTO_INCREMENT PRIMARY KEY,
                user_id      INT NOT NULL,
                reward_id    INT NOT NULL,
                points_spent INT NOT NULL,
                coupon_code  VARCHAR(40),
                status       ENUM('active','used','expired') DEFAULT 'active',
                redeemed_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)   REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (reward_id) REFERENCES rewards_catalog(id)
            )
        `);

    // Seed admin user  (password: Admin@123)
    await conn.query(`
            INSERT INTO users (name, email, password, role, points, city)
            VALUES ('Admin', 'admin@ecoscan.ai',
                '$2b$10$U4OPAGQjsJ.2GVnedet64ep/H8a8Tp/ROItAhmJLP4tlbINb0XRMe',
                'admin', 9999, 'Mumbai')
            ON DUPLICATE KEY UPDATE
                password = '$2b$10$U4OPAGQjsJ.2GVnedet64ep/H8a8Tp/ROItAhmJLP4tlbINb0XRMe',
                role = 'admin'
        `);

    // Seed badges
    await conn.query(`
            INSERT INTO badges (name, description, icon, points_required) VALUES
                ('Eco Starter',         'First waste upload completed',               '🌱', 10),
                ('Green Warrior',       'Saved over 10 kg CO₂',                      '♻️', 100),
                ('Climate Champion',    'Saved over 50 kg CO₂',                      '🌍', 500),
                ('Sustainability Hero', 'Saved over 100 kg CO₂ — Top contributor',   '🏆', 1000)
            ON DUPLICATE KEY UPDATE id=id
        `);

    console.log(`✅ Database "${DB_NAME}" ready — all tables created`);
  } catch (err) {
    console.error('❌ Database init error:', err.message);
    console.error('   Make sure MySQL is running and DB_PASSWORD in .env is correct');
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { pool, initDatabase };
