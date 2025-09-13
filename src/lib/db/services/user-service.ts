import { eq, and, desc } from 'drizzle-orm';
import { db, users, userSubscriptions, apps, notifications, type User, type NewUser } from '../index';
import { Database } from 'bun:sqlite';

export class UserService {
  // Create or get user by wallet address
  static async createOrGetUser(walletAddress: string): Promise<User> {
    try {
      // Try to get existing user
      const existingUser = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      
      if (existingUser) {
        // Update last active timestamp
        await db.update(users)
          .set({ lastActiveAt: new Date().toISOString() })
          .where(eq(users.walletAddress, walletAddress));
        return existingUser;
      }

      // Create new user
      const newUser: NewUser = {
        walletAddress,
        isAdmin: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        notificationPreferences: {
          channels: ['IN_APP'],
          topics: [],
          frequency: 'instant',
        },
      };

      const result = await db.insert(users).values(newUser).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating/getting user:', error);
      throw error;
    }
  }

  // Get user by wallet address
  static async getUserByWallet(walletAddress: string): Promise<User | null> {
    try {
      const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).get();
      return user || null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  // Update user preferences
  static async updateUserPreferences(
    walletAddress: string, 
    preferences: {
      email?: string;
      telegramUsername?: string;
      notificationPreferences?: {
        channels: string[];
        topics: string[];
        frequency: 'instant' | 'hourly' | 'daily';
      };
    }
  ): Promise<User> {
    try {
      const result = await db.update(users)
        .set({
          ...preferences,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(users.walletAddress, walletAddress))
        .returning();

      if (!result[0]) {
        throw new Error('User not found');
      }

      return result[0];
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  }

  // Get user subscriptions with app details
  static async getUserSubscriptions(walletAddress: string) {
    try {
      const user = await this.getUserByWallet(walletAddress);
      if (!user) {
        throw new Error('User not found');
      }

      const subscriptions = await db
        .select({
          subscription: userSubscriptions,
          app: apps,
        })
        .from(userSubscriptions)
        .innerJoin(apps, eq(userSubscriptions.appId, apps.id))
        .where(
          and(
            eq(userSubscriptions.userId, user.id),
            eq(userSubscriptions.isActive, true)
          )
        )
        .orderBy(desc(userSubscriptions.subscribedAt));

      return subscriptions;
    } catch (error) {
      console.error('Error getting user subscriptions:', error);
      throw error;
    }
  }

  // Subscribe user to an app
  static async subscribeToApp(
    walletAddress: string,
    appId: number,
    channels: string[] = ['IN_APP'],
    topics: string[] = [],
    priority: string = 'normal'
  ) {
    try {
      const user = await this.getUserByWallet(walletAddress);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if already subscribed
      const existingSubscription = await db
        .select()
        .from(userSubscriptions)
        .where(
          and(
            eq(userSubscriptions.userId, user.id),
            eq(userSubscriptions.appId, appId)
          )
        )
        .get();

      if (existingSubscription) {
        // Update existing subscription
        await db.update(userSubscriptions)
          .set({
            isActive: true,
            channels: JSON.stringify(channels),
            topics: JSON.stringify(topics),
            priority,
            unsubscribedAt: null,
          })
          .where(eq(userSubscriptions.id, existingSubscription.id));
      } else {
        // Create new subscription
        await db.insert(userSubscriptions).values({
          userId: user.id,
          appId,
          channels: JSON.stringify(channels),
          topics: JSON.stringify(topics),
          priority,
          subscribedAt: new Date().toISOString(),
        });
      }

      // Update app subscriber count
      await db.run(`
        UPDATE apps 
        SET subscriber_count = (
          SELECT COUNT(*) 
          FROM user_subscriptions 
          WHERE app_id = ? AND is_active = 1
        )
        WHERE id = ?
      `, [appId, appId]);

      return true;
    } catch (error) {
      console.error('Error subscribing to app:', error);
      throw error;
    }
  }

  // Unsubscribe user from an app
  static async unsubscribeFromApp(walletAddress: string, appId: number) {
    try {
      const user = await this.getUserByWallet(walletAddress);
      if (!user) {
        throw new Error('User not found');
      }

      await db.update(userSubscriptions)
        .set({
          isActive: false,
          unsubscribedAt: new Date().toISOString(),
        })
        .where(
          and(
            eq(userSubscriptions.userId, user.id),
            eq(userSubscriptions.appId, appId)
          )
        );

      // Update app subscriber count
      await db.run(`
        UPDATE apps 
        SET subscriber_count = (
          SELECT COUNT(*) 
          FROM user_subscriptions 
          WHERE app_id = ? AND is_active = 1
        )
        WHERE id = ?
      `, [appId, appId]);

      return true;
    } catch (error) {
      console.error('Error unsubscribing from app:', error);
      throw error;
    }
  }

  // Get user notification history
  static async getUserNotifications(
    walletAddress: string,
    limit: number = 50,
    offset: number = 0
  ) {
    try {
      const user = await this.getUserByWallet(walletAddress);
      if (!user) {
        throw new Error('User not found');
      }

      const userNotifications = await db
        .select({
          notification: notifications,
          app: apps,
        })
        .from(notifications)
        .leftJoin(apps, eq(notifications.appId, apps.id))
        .where(eq(notifications.userId, user.id))
        .orderBy(desc(notifications.sentAt))
        .limit(limit)
        .offset(offset);

      return userNotifications;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  static async markNotificationAsRead(notificationId: number, walletAddress: string) {
    try {
      const user = await this.getUserByWallet(walletAddress);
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

  // Get all users (admin only)
  static async getAllUsers(limit: number = 100, offset: number = 0) {
    try {
      const allUsers = await db
        .select()
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);

      return allUsers;
    } catch (error) {
      console.error('Error getting all users:', error);
      throw error;
    }
  }

  // Get user statistics
  static async getUserStats() {
    try {
      const totalUsers = await db.run('SELECT COUNT(*) as count FROM users');
      const activeUsers = await db.run(`
        SELECT COUNT(*) as count 
        FROM users 
        WHERE last_active_at > datetime('now', '-7 days')
      `);
      const adminUsers = await db.run('SELECT COUNT(*) as count FROM users WHERE is_admin = 1');

      return {
        totalUsers: totalUsers?.count || 0,
        activeUsers: activeUsers?.count || 0,
        adminUsers: adminUsers?.count || 0,
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw error;
    }
  }
}
