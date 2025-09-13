import { eq, and, desc, like } from 'drizzle-orm';
import { db, apps, userSubscriptions, type App, type NewApp } from '../index';

export class AppService {
  // Get all active apps
  static async getAllApps(limit: number = 100, offset: number = 0) {
    try {
      const allApps = await db
        .select()
        .from(apps)
        .where(eq(apps.isActive, true))
        .orderBy(desc(apps.subscriberCount))
        .limit(limit)
        .offset(offset);

      return allApps;
    } catch (error) {
      console.error('Error getting all apps:', error);
      throw error;
    }
  }

  // Get app by ID
  static async getAppById(appId: number): Promise<App | null> {
    try {
      const app = await db.select().from(apps).where(eq(apps.id, appId)).get();
      return app || null;
    } catch (error) {
      console.error('Error getting app by ID:', error);
      throw error;
    }
  }

  // Get app by dApp address
  static async getAppByDappAddress(dappAddress: string): Promise<App | null> {
    try {
      const app = await db.select().from(apps).where(eq(apps.dappAddress, dappAddress)).get();
      return app || null;
    } catch (error) {
      console.error('Error getting app by dApp address:', error);
      throw error;
    }
  }

  // Create new app
  static async createApp(appData: Omit<NewApp, 'id' | 'createdAt' | 'updatedAt' | 'subscriberCount'>): Promise<App> {
    try {
      const newApp: NewApp = {
        ...appData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        subscriberCount: 0,
      };

      const result = await db.insert(apps).values(newApp).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating app:', error);
      throw error;
    }
  }

  // Update app
  static async updateApp(appId: number, updateData: Partial<NewApp>): Promise<App> {
    try {
      const result = await db.update(apps)
        .set({
          ...updateData,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(apps.id, appId))
        .returning();

      if (!result[0]) {
        throw new Error('App not found');
      }

      return result[0];
    } catch (error) {
      console.error('Error updating app:', error);
      throw error;
    }
  }

  // Delete app (soft delete)
  static async deleteApp(appId: number): Promise<boolean> {
    try {
      await db.update(apps)
        .set({
          isActive: false,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(apps.id, appId));

      return true;
    } catch (error) {
      console.error('Error deleting app:', error);
      throw error;
    }
  }

  // Search apps by name or description
  static async searchApps(query: string, limit: number = 20) {
    try {
      const searchResults = await db
        .select()
        .from(apps)
        .where(
          and(
            eq(apps.isActive, true),
            like(apps.name, `%${query}%`)
          )
        )
        .orderBy(desc(apps.subscriberCount))
        .limit(limit);

      return searchResults;
    } catch (error) {
      console.error('Error searching apps:', error);
      throw error;
    }
  }

  // Get apps by category
  static async getAppsByCategory(category: string, limit: number = 50) {
    try {
      const categoryApps = await db
        .select()
        .from(apps)
        .where(
          and(
            eq(apps.isActive, true),
            eq(apps.category, category)
          )
        )
        .orderBy(desc(apps.subscriberCount))
        .limit(limit);

      return categoryApps;
    } catch (error) {
      console.error('Error getting apps by category:', error);
      throw error;
    }
  }

  // Get app subscribers
  static async getAppSubscribers(appId: number, limit: number = 100, offset: number = 0) {
    try {
      const subscribers = await db
        .select({
          subscription: userSubscriptions,
        })
        .from(userSubscriptions)
        .where(
          and(
            eq(userSubscriptions.appId, appId),
            eq(userSubscriptions.isActive, true)
          )
        )
        .orderBy(desc(userSubscriptions.subscribedAt))
        .limit(limit)
        .offset(offset);

      return subscribers;
    } catch (error) {
      console.error('Error getting app subscribers:', error);
      throw error;
    }
  }

  // Get app statistics
  static async getAppStats(appId: number) {
    try {
      const app = await this.getAppById(appId);
      if (!app) {
        throw new Error('App not found');
      }

      const totalSubscribers = await db.run(`
        SELECT COUNT(*) as count 
        FROM user_subscriptions 
        WHERE app_id = ? AND is_active = 1
      `, [appId]);

      const recentSubscribers = await db.run(`
        SELECT COUNT(*) as count 
        FROM user_subscriptions 
        WHERE app_id = ? AND is_active = 1 
        AND subscribed_at > datetime('now', '-7 days')
      `, [appId]);

      return {
        app,
        totalSubscribers: totalSubscribers?.count || 0,
        recentSubscribers: recentSubscribers?.count || 0,
      };
    } catch (error) {
      console.error('Error getting app stats:', error);
      throw error;
    }
  }

  // Get platform statistics
  static async getPlatformStats() {
    try {
      const totalApps = await db.run('SELECT COUNT(*) as count FROM apps WHERE is_active = 1');
      const totalSubscriptions = await db.run(`
        SELECT COUNT(*) as count 
        FROM user_subscriptions 
        WHERE is_active = 1
      `);
      const categories = await db.run(`
        SELECT category, COUNT(*) as count 
        FROM apps 
        WHERE is_active = 1 
        GROUP BY category
      `);

      return {
        totalApps: totalApps?.count || 0,
        totalSubscriptions: totalSubscriptions?.count || 0,
        categories: categories || [],
      };
    } catch (error) {
      console.error('Error getting platform stats:', error);
      throw error;
    }
  }

  // Get trending apps (most subscribed in last 7 days)
  static async getTrendingApps(limit: number = 10) {
    try {
      const trendingApps = await db
        .select()
        .from(apps)
        .where(eq(apps.isActive, true))
        .orderBy(desc(apps.subscriberCount))
        .limit(limit);

      return trendingApps;
    } catch (error) {
      console.error('Error getting trending apps:', error);
      throw error;
    }
  }
}
