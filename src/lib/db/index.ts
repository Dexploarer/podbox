import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import * as schema from './schema';

// Create SQLite database connection using Bun's built-in SQLite
const sqlite = new Database('./podbox.db');

// Enable WAL mode for better performance
sqlite.exec('PRAGMA journal_mode = WAL');

// Create Drizzle instance
export const db = drizzle(sqlite, { schema });

// Export schema for use in other files
export * from './schema';

// Database utility functions
export class DatabaseService {
  // Initialize database with tables
  static async initialize() {
    try {
      // Create tables if they don't exist
      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          wallet_address TEXT NOT NULL UNIQUE,
          is_admin INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          last_active_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          email TEXT,
          telegram_username TEXT,
          notification_preferences TEXT
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS apps (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          icon_url TEXT,
          website_url TEXT,
          dapp_address TEXT NOT NULL UNIQUE,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          category TEXT NOT NULL,
          tags TEXT,
          subscriber_count INTEGER NOT NULL DEFAULT 0
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS user_subscriptions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          app_id INTEGER NOT NULL,
          is_active INTEGER NOT NULL DEFAULT 1,
          subscribed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          unsubscribed_at TEXT,
          channels TEXT NOT NULL DEFAULT '["IN_APP"]',
          topics TEXT NOT NULL DEFAULT '[]',
          priority TEXT NOT NULL DEFAULT 'normal',
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
          FOREIGN KEY (app_id) REFERENCES apps (id) ON DELETE CASCADE
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          app_id INTEGER,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          topic TEXT,
          priority TEXT NOT NULL DEFAULT 'normal',
          channels TEXT NOT NULL,
          sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          delivered_at TEXT,
          read_at TEXT,
          metadata TEXT,
          dialect_notification_id TEXT,
          dialect_message_id TEXT,
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
          FOREIGN KEY (app_id) REFERENCES apps (id) ON DELETE SET NULL
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS push_tokens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token TEXT NOT NULL UNIQUE,
          device_id TEXT,
          platform TEXT NOT NULL,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          last_used_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS admin_actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          admin_user_id INTEGER NOT NULL,
          action TEXT NOT NULL,
          target_type TEXT,
          target_id TEXT,
          details TEXT,
          ip_address TEXT,
          user_agent TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (admin_user_id) REFERENCES users (id)
        )
      `);

      sqlite.exec(`
        CREATE TABLE IF NOT EXISTS platform_metrics (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          metric_type TEXT NOT NULL,
          value REAL NOT NULL,
          metadata TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create indexes for better performance
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_users_wallet_address ON users (wallet_address)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_users_is_admin ON users (is_admin)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_apps_dapp_address ON apps (dapp_address)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_apps_category ON apps (category)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions (user_id)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_user_subscriptions_app_id ON user_subscriptions (app_id)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_sent_at ON notifications (sent_at)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON push_tokens (user_id)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_admin_actions_admin_user_id ON admin_actions (admin_user_id)`);
      sqlite.exec(`CREATE INDEX IF NOT EXISTS idx_platform_metrics_date ON platform_metrics (date)`);

      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  // Seed initial data
  static async seed() {
    try {
      // Check if we already have data
      const userCount = sqlite.query('SELECT COUNT(*) as count FROM users').get() as { count: number };
      if (userCount && userCount.count > 0) {
        console.log('📊 Database already seeded');
        return;
      }

      // Insert default apps
      const defaultApps = [
        {
          name: 'Jito MEV',
          description: 'MEV rewards and protection',
          dappAddress: 'jito_mev_app_address',
          category: 'defi',
          tags: JSON.stringify(['mev', 'defi', 'trading']),
        },
        {
          name: 'Bonk Community',
          description: 'Community updates and airdrops',
          dappAddress: 'bonk_community_app_address',
          category: 'community',
          tags: JSON.stringify(['community', 'meme', 'airdrop']),
        },
        {
          name: 'Sanctum Staking',
          description: 'Liquid staking and rewards',
          dappAddress: 'sanctum_staking_app_address',
          category: 'staking',
          tags: JSON.stringify(['staking', 'defi', 'rewards']),
        },
        {
          name: 'Drift Protocol',
          description: 'Perpetual trading platform',
          dappAddress: 'drift_protocol_app_address',
          category: 'trading',
          tags: JSON.stringify(['trading', 'perpetuals', 'defi']),
        },
        {
          name: 'Magic Eden',
          description: 'NFT marketplace',
          dappAddress: 'magic_eden_app_address',
          category: 'nft',
          tags: JSON.stringify(['nft', 'marketplace', 'trading']),
        },
      ];

      const insertApp = sqlite.prepare(`
        INSERT INTO apps (name, description, dapp_address, category, tags)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const app of defaultApps) {
        insertApp.run(app.name, app.description, app.dappAddress, app.category, app.tags);
      }

      console.log('🌱 Database seeded with default apps');
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
      throw error;
    }
  }

  // Close database connection
  static close() {
    sqlite.close();
  }
}

// Initialize database on import
DatabaseService.initialize().catch(console.error);
