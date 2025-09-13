import { sqliteTable, text, integer, real, blob } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Users table - stores wallet addresses and user preferences
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  walletAddress: text('wallet_address').notNull().unique(),
  isAdmin: integer('is_admin', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  lastActiveAt: text('last_active_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  
  // User preferences
  email: text('email'),
  telegramUsername: text('telegram_username'),
  notificationPreferences: text('notification_preferences', { mode: 'json' }).$type<{
    channels: string[];
    topics: string[];
    frequency: 'instant' | 'hourly' | 'daily';
  }>(),
});

// Apps table - stores information about Web3 apps in the ecosystem
export const apps = sqliteTable('apps', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  iconUrl: text('icon_url'),
  websiteUrl: text('website_url'),
  dappAddress: text('dapp_address').notNull().unique(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  
  // App metadata
  category: text('category').notNull(), // 'defi', 'nft', 'gaming', 'dao', etc.
  tags: text('tags', { mode: 'json' }).$type<string[]>(),
  subscriberCount: integer('subscriber_count').notNull().default(0),
});

// User subscriptions to apps
export const userSubscriptions = sqliteTable('user_subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  appId: integer('app_id').notNull().references(() => apps.id, { onDelete: 'cascade' }),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  subscribedAt: text('subscribed_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  unsubscribedAt: text('unsubscribed_at'),
  
  // Subscription preferences
  channels: text('channels', { mode: 'json' }).$type<string[]>().notNull().default('["IN_APP"]'),
  topics: text('topics', { mode: 'json' }).$type<string[]>().notNull().default('[]'),
  priority: text('priority').notNull().default('normal'), // 'low', 'normal', 'high', 'urgent'
});

// Notifications table - stores all notifications sent through the platform
export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  appId: integer('app_id').references(() => apps.id, { onDelete: 'set null' }),
  
  // Notification content
  title: text('title').notNull(),
  message: text('message').notNull(),
  topic: text('topic'),
  priority: text('priority').notNull().default('normal'),
  
  // Delivery information
  channels: text('channels', { mode: 'json' }).$type<string[]>().notNull(),
  sentAt: text('sent_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  deliveredAt: text('delivered_at'),
  readAt: text('read_at'),
  
  // Metadata
  metadata: text('metadata', { mode: 'json' }).$type<{
    actionUrl?: string;
    actionLabel?: string;
    imageUrl?: string;
    [key: string]: any;
  }>(),
  
  // Dialect integration
  dialectNotificationId: text('dialect_notification_id'),
  dialectMessageId: text('dialect_message_id'),
});

// Push notification tokens for mobile devices
export const pushTokens = sqliteTable('push_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  deviceId: text('device_id'),
  platform: text('platform').notNull(), // 'web', 'ios', 'android'
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  lastUsedAt: text('last_used_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// Admin actions log for audit trail
export const adminActions = sqliteTable('admin_actions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminUserId: integer('admin_user_id').notNull().references(() => users.id),
  action: text('action').notNull(), // 'send_notification', 'manage_user', 'update_app', etc.
  targetType: text('target_type'), // 'user', 'app', 'notification', etc.
  targetId: text('target_id'), // ID of the target resource
  details: text('details', { mode: 'json' }).$type<{
    [key: string]: any;
  }>(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// Platform analytics and metrics
export const platformMetrics = sqliteTable('platform_metrics', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(), // YYYY-MM-DD format
  metricType: text('metric_type').notNull(), // 'daily_active_users', 'notifications_sent', etc.
  value: real('value').notNull(),
  metadata: text('metadata', { mode: 'json' }).$type<{
    [key: string]: any;
  }>(),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// Export types for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type App = typeof apps.$inferSelect;
export type NewApp = typeof apps.$inferInsert;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type NewUserSubscription = typeof userSubscriptions.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type PushToken = typeof pushTokens.$inferSelect;
export type NewPushToken = typeof pushTokens.$inferInsert;
export type AdminAction = typeof adminActions.$inferSelect;
export type NewAdminAction = typeof adminActions.$inferInsert;
export type PlatformMetric = typeof platformMetrics.$inferSelect;
export type NewPlatformMetric = typeof platformMetrics.$inferInsert;
