import { Database } from 'bun:sqlite';

// Create a simple database connection
const db = new Database('./podbox.db');

export class SimpleUserService {
  static async getUserStats() {
    try {
      const totalUsers = db.query('SELECT COUNT(*) as count FROM users').get() as { count: number };
      const activeUsers = db.query(`
        SELECT COUNT(*) as count 
        FROM users 
        WHERE last_active_at > datetime('now', '-7 days')
      `).get() as { count: number };
      const adminUsers = db.query('SELECT COUNT(*) as count FROM users WHERE is_admin = 1').get() as { count: number };

      return {
        totalUsers: totalUsers?.count || 0,
        activeUsers: activeUsers?.count || 0,
        adminUsers: adminUsers?.count || 0,
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      return { totalUsers: 0, activeUsers: 0, adminUsers: 0 };
    }
  }
}

export class SimpleAppService {
  static async getPlatformStats() {
    try {
      const totalApps = db.query('SELECT COUNT(*) as count FROM apps WHERE is_active = 1').get() as { count: number };
      const totalSubscriptions = db.query(`
        SELECT COUNT(*) as count 
        FROM user_subscriptions 
        WHERE is_active = 1
      `).get() as { count: number };

      return {
        totalApps: totalApps?.count || 0,
        totalSubscriptions: totalSubscriptions?.count || 0,
        categories: [],
      };
    } catch (error) {
      console.error('Error getting platform stats:', error);
      return { totalApps: 0, totalSubscriptions: 0, categories: [] };
    }
  }
}

export class SimpleNotificationService {
  static async getNotificationStats() {
    try {
      const totalSent = db.query('SELECT COUNT(*) as count FROM notifications').get() as { count: number };
      const totalRead = db.query('SELECT COUNT(*) as count FROM notifications WHERE read_at IS NOT NULL').get() as { count: number };
      const totalUnread = db.query('SELECT COUNT(*) as count FROM notifications WHERE read_at IS NULL').get() as { count: number };

      return {
        totalSent: totalSent?.count || 0,
        totalRead: totalRead?.count || 0,
        totalUnread: totalUnread?.count || 0,
        readRate: totalSent?.count > 0 ? ((totalRead?.count || 0) / totalSent.count * 100).toFixed(2) : '0',
      };
    } catch (error) {
      console.error('Error getting notification stats:', error);
      return { totalSent: 0, totalRead: 0, totalUnread: 0, readRate: '0' };
    }
  }
}
