import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { db, notifications, users, apps, type NewNotification } from '../index';

export class NotificationService {
  // Create new notification
  static async createNotification(notificationData: Omit<NewNotification, 'id' | 'sentAt'>): Promise<number> {
    try {
      const newNotification: NewNotification = {
        ...notificationData,
        sentAt: new Date().toISOString(),
      };

      const result = await db.insert(notifications).values(newNotification).returning();
      return result[0].id;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Send notification to user
  static async sendNotificationToUser(
    walletAddress: string,
    title: string,
    message: string,
    options: {
      appId?: number;
      topic?: string;
      priority?: string;
      channels?: string[];
      metadata?: any;
      dialectNotificationId?: string;
      dialectMessageId?: string;
    } = {}
  ) {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      if (!user) {
        throw new Error('User not found');
      }

      const notificationId = await this.createNotification({
        userId: user.id,
        appId: options.appId || null,
        title,
        message,
        topic: options.topic || null,
        priority: options.priority || 'normal',
        channels: JSON.stringify(options.channels || ['IN_APP']),
        metadata: options.metadata ? JSON.stringify(options.metadata) : null,
        dialectNotificationId: options.dialectNotificationId || null,
        dialectMessageId: options.dialectMessageId || null,
      });

      return notificationId;
    } catch (error) {
      console.error('Error sending notification to user:', error);
      throw error;
    }
  }

  // Send notification to multiple users
  static async sendNotificationToUsers(
    walletAddresses: string[],
    title: string,
    message: string,
    options: {
      appId?: number;
      topic?: string;
      priority?: string;
      channels?: string[];
      metadata?: any;
    } = {}
  ) {
    try {
      const results = [];
      
      for (const walletAddress of walletAddresses) {
        try {
          const notificationId = await this.sendNotificationToUser(
            walletAddress,
            title,
            message,
            options
          );
          results.push({ walletAddress, notificationId, success: true });
        } catch (error) {
          results.push({ walletAddress, error: error.message, success: false });
        }
      }

      return results;
    } catch (error) {
      console.error('Error sending notifications to users:', error);
      throw error;
    }
  }

  // Send notification to all app subscribers
  static async sendNotificationToAppSubscribers(
    appId: number,
    title: string,
    message: string,
    options: {
      topic?: string;
      priority?: string;
      channels?: string[];
      metadata?: any;
    } = {}
  ) {
    try {
      // Get all active subscribers for the app
      const subscribers = await db.run(`
        SELECT u.wallet_address 
        FROM users u
        INNER JOIN user_subscriptions us ON u.id = us.user_id
        WHERE us.app_id = ? AND us.is_active = 1
      `, [appId]);

      if (!subscribers || subscribers.length === 0) {
        return { sent: 0, failed: 0, results: [] };
      }

      const walletAddresses = subscribers.map((sub: any) => sub.wallet_address);
      const results = await this.sendNotificationToUsers(walletAddresses, title, message, {
        ...options,
        appId,
      });

      const sent = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      return { sent, failed, results };
    } catch (error) {
      console.error('Error sending notification to app subscribers:', error);
      throw error;
    }
  }

  // Get notification by ID
  static async getNotificationById(notificationId: number) {
    try {
      const notification = await db
        .select({
          notification: notifications,
          user: users,
          app: apps,
        })
        .from(notifications)
        .leftJoin(users, eq(notifications.userId, users.id))
        .leftJoin(apps, eq(notifications.appId, apps.id))
        .where(eq(notifications.id, notificationId))
        .get();

      return notification;
    } catch (error) {
      console.error('Error getting notification by ID:', error);
      throw error;
    }
  }

  // Get notifications for user
  static async getUserNotifications(
    walletAddress: string,
    options: {
      limit?: number;
      offset?: number;
      unreadOnly?: boolean;
      appId?: number;
      startDate?: string;
      endDate?: string;
    } = {}
  ) {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      if (!user) {
        throw new Error('User not found');
      }

      let query = db
        .select({
          notification: notifications,
          app: apps,
        })
        .from(notifications)
        .leftJoin(apps, eq(notifications.appId, apps.id))
        .where(eq(notifications.userId, user.id));

      if (options.unreadOnly) {
        query = query.where(and(eq(notifications.userId, user.id), eq(notifications.readAt, null)));
      }

      if (options.appId) {
        query = query.where(and(eq(notifications.userId, user.id), eq(notifications.appId, options.appId)));
      }

      if (options.startDate) {
        query = query.where(and(eq(notifications.userId, user.id), gte(notifications.sentAt, options.startDate)));
      }

      if (options.endDate) {
        query = query.where(and(eq(notifications.userId, user.id), lte(notifications.sentAt, options.endDate)));
      }

      const userNotifications = await query
        .orderBy(desc(notifications.sentAt))
        .limit(options.limit || 50)
        .offset(options.offset || 0);

      return userNotifications;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  static async markAsRead(notificationId: number, walletAddress: string) {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      if (!user) {
        throw new Error('User not found');
      }

      await db.update(notifications)
        .set({ readAt: new Date().toISOString() })
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.userId, user.id)
          )
        );

      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark multiple notifications as read
  static async markMultipleAsRead(notificationIds: number[], walletAddress: string) {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      if (!user) {
        throw new Error('User not found');
      }

      for (const notificationId of notificationIds) {
        await db.update(notifications)
          .set({ readAt: new Date().toISOString() })
          .where(
            and(
              eq(notifications.id, notificationId),
              eq(notifications.userId, user.id)
            )
          );
      }

      return true;
    } catch (error) {
      console.error('Error marking multiple notifications as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read for user
  static async markAllAsRead(walletAddress: string, appId?: number) {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      if (!user) {
        throw new Error('User not found');
      }

      let whereCondition = and(
        eq(notifications.userId, user.id),
        eq(notifications.readAt, null)
      );

      if (appId) {
        whereCondition = and(whereCondition, eq(notifications.appId, appId));
      }

      await db.update(notifications)
        .set({ readAt: new Date().toISOString() })
        .where(whereCondition);

      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Get notification statistics
  static async getNotificationStats(options: {
    startDate?: string;
    endDate?: string;
    appId?: number;
  } = {}) {
    try {
      let query = 'SELECT COUNT(*) as count FROM notifications WHERE 1=1';
      const params: any[] = [];

      if (options.startDate) {
        query += ' AND sent_at >= ?';
        params.push(options.startDate);
      }

      if (options.endDate) {
        query += ' AND sent_at <= ?';
        params.push(options.endDate);
      }

      if (options.appId) {
        query += ' AND app_id = ?';
        params.push(options.appId);
      }

      const totalSent = await db.run(query, params);

      // Get read notifications
      query += ' AND read_at IS NOT NULL';
      const totalRead = await db.run(query, params);

      // Get unread notifications
      query = query.replace('AND read_at IS NOT NULL', 'AND read_at IS NULL');
      const totalUnread = await db.run(query, params);

      return {
        totalSent: totalSent?.count || 0,
        totalRead: totalRead?.count || 0,
        totalUnread: totalUnread?.count || 0,
        readRate: totalSent?.count > 0 ? ((totalRead?.count || 0) / totalSent.count * 100).toFixed(2) : '0',
      };
    } catch (error) {
      console.error('Error getting notification stats:', error);
      throw error;
    }
  }

  // Get recent notifications (for admin dashboard)
  static async getRecentNotifications(limit: number = 20) {
    try {
      const recentNotifications = await db
        .select({
          notification: notifications,
          user: users,
          app: apps,
        })
        .from(notifications)
        .leftJoin(users, eq(notifications.userId, users.id))
        .leftJoin(apps, eq(notifications.appId, apps.id))
        .orderBy(desc(notifications.sentAt))
        .limit(limit);

      return recentNotifications;
    } catch (error) {
      console.error('Error getting recent notifications:', error);
      throw error;
    }
  }
}
