# P.O.D. Box Database Setup

## Overview

P.O.D. Box uses **SQLite** with **Bun's built-in database** for local development, providing a lightweight, fast, and reliable data storage solution. The database is managed using **Drizzle ORM** for type-safe database operations.

## Architecture

### Database Technology Stack
- **SQLite**: Lightweight, serverless database
- **Bun SQLite**: Bun's native SQLite implementation (faster than Node.js alternatives)
- **Drizzle ORM**: Type-safe, performant ORM with excellent TypeScript support
- **WAL Mode**: Write-Ahead Logging for better performance and concurrency

### Database Schema

#### Core Tables

1. **`users`** - User accounts and preferences
   - `id` (INTEGER PRIMARY KEY)
   - `wallet_address` (TEXT UNIQUE) - Solana wallet address
   - `is_admin` (BOOLEAN) - Admin privileges
   - `email`, `telegram_username` - Contact information
   - `notification_preferences` (JSON) - User notification settings
   - Timestamps: `created_at`, `updated_at`, `last_active_at`

2. **`apps`** - Web3 applications in the ecosystem
   - `id` (INTEGER PRIMARY KEY)
   - `name`, `description` - App information
   - `dapp_address` (TEXT UNIQUE) - Solana dApp address
   - `category` - App category (defi, nft, gaming, etc.)
   - `tags` (JSON) - App tags for filtering
   - `subscriber_count` - Number of active subscribers
   - `is_active` (BOOLEAN) - App status

3. **`user_subscriptions`** - User app subscriptions
   - `id` (INTEGER PRIMARY KEY)
   - `user_id` (FOREIGN KEY → users.id)
   - `app_id` (FOREIGN KEY → apps.id)
   - `channels` (JSON) - Notification channels (IN_APP, EMAIL, etc.)
   - `topics` (JSON) - Subscribed topics
   - `priority` - Notification priority level
   - `is_active` (BOOLEAN) - Subscription status

4. **`notifications`** - All sent notifications
   - `id` (INTEGER PRIMARY KEY)
   - `user_id` (FOREIGN KEY → users.id)
   - `app_id` (FOREIGN KEY → apps.id)
   - `title`, `message` - Notification content
   - `topic`, `priority` - Categorization
   - `channels` (JSON) - Delivery channels used
   - `metadata` (JSON) - Additional data
   - `dialect_notification_id` - Dialect API reference
   - Timestamps: `sent_at`, `delivered_at`, `read_at`

5. **`push_tokens`** - Mobile push notification tokens
   - `id` (INTEGER PRIMARY KEY)
   - `user_id` (FOREIGN KEY → users.id)
   - `token` (TEXT UNIQUE) - FCM token
   - `platform` - Device platform (web, ios, android)
   - `is_active` (BOOLEAN) - Token status

6. **`admin_actions`** - Admin operation audit trail
   - `id` (INTEGER PRIMARY KEY)
   - `admin_user_id` (FOREIGN KEY → users.id)
   - `action` - Action performed
   - `target_type`, `target_id` - Target resource
   - `details` (JSON) - Action details
   - `ip_address`, `user_agent` - Request metadata

7. **`platform_metrics`** - Analytics and usage statistics
   - `id` (INTEGER PRIMARY KEY)
   - `date` - Metric date (YYYY-MM-DD)
   - `metric_type` - Metric name
   - `value` (REAL) - Metric value
   - `metadata` (JSON) - Additional context

## Setup Instructions

### 1. Initialize Database

```bash
# Seed the database with initial data
bun run db:seed
```

This command will:
- Create the SQLite database file (`./podbox.db`)
- Create all tables with proper indexes
- Insert default Web3 apps (Jito, Bonk, Sanctum, Drift, Magic Eden)
- Set up foreign key constraints and relationships

### 2. Database Commands

```bash
# Generate Drizzle migrations
bun run db:generate

# Run migrations
bun run db:migrate

# Open Drizzle Studio (database GUI)
bun run db:studio

# Re-seed database (if needed)
bun run db:seed
```

### 3. Database File Location

- **File**: `./podbox.db`
- **Location**: Project root directory
- **Backup**: Include in `.gitignore` (contains user data)
- **Size**: Typically 1-10MB for development

## Service Layer

### UserService
- `createOrGetUser(walletAddress)` - Create or retrieve user
- `updateUserPreferences()` - Update user settings
- `getUserSubscriptions()` - Get user's app subscriptions
- `subscribeToApp()` / `unsubscribeFromApp()` - Manage subscriptions
- `getUserNotifications()` - Get notification history
- `markNotificationAsRead()` - Mark notifications as read

### AppService
- `getAllApps()` - Get all active apps
- `getAppById()` / `getAppByDappAddress()` - Find apps
- `createApp()` / `updateApp()` / `deleteApp()` - Manage apps
- `searchApps()` - Search by name/description
- `getAppsByCategory()` - Filter by category
- `getAppSubscribers()` - Get app subscriber list
- `getPlatformStats()` - Get platform statistics

### NotificationService
- `sendNotificationToUser()` - Send to specific user
- `sendNotificationToUsers()` - Send to multiple users
- `sendNotificationToAppSubscribers()` - Broadcast to app subscribers
- `getUserNotifications()` - Get user's notifications
- `markAsRead()` / `markAllAsRead()` - Manage read status
- `getNotificationStats()` - Get delivery statistics

## Performance Optimizations

### Indexes
- `idx_users_wallet_address` - Fast user lookups
- `idx_users_is_admin` - Admin user queries
- `idx_apps_dapp_address` - App lookups by dApp address
- `idx_apps_category` - Category-based filtering
- `idx_user_subscriptions_user_id` - User subscription queries
- `idx_user_subscriptions_app_id` - App subscriber queries
- `idx_notifications_user_id` - User notification queries
- `idx_notifications_sent_at` - Time-based notification queries

### WAL Mode
- **Write-Ahead Logging** enabled for better concurrency
- **Multiple readers** can access database simultaneously
- **Better performance** for read-heavy workloads
- **Crash recovery** with automatic rollback

## Data Relationships

```
users (1) ←→ (many) user_subscriptions (many) ←→ (1) apps
users (1) ←→ (many) notifications (many) ←→ (1) apps
users (1) ←→ (many) push_tokens
users (1) ←→ (many) admin_actions
```

## Default Data

The database is seeded with popular Web3 applications:

1. **Jito MEV** (DeFi) - MEV rewards and protection
2. **Bonk Community** (Community) - Community updates and airdrops
3. **Sanctum Staking** (Staking) - Liquid staking and rewards
4. **Drift Protocol** (Trading) - Perpetual trading platform
5. **Magic Eden** (NFT) - NFT marketplace

## Security Considerations

### Admin Access
- Admin status stored in database (`users.is_admin`)
- Environment variable backup for initial setup
- Audit trail for all admin actions
- Wallet-based authentication

### Data Protection
- Foreign key constraints prevent orphaned records
- CASCADE deletes for user data cleanup
- JSON validation for structured data
- Input sanitization in service layer

## Development vs Production

### Development (Current)
- **SQLite** with Bun's native implementation
- **Local file** storage (`./podbox.db`)
- **WAL mode** for better performance
- **Automatic migrations** on startup

### Production (Future)
- **PostgreSQL** or **MySQL** for scalability
- **Connection pooling** for high concurrency
- **Read replicas** for analytics queries
- **Automated backups** and monitoring

## Troubleshooting

### Common Issues

1. **Database locked error**
   ```bash
   # Kill any processes using the database
   # Restart the development server
   bun dev
   ```

2. **Migration errors**
   ```bash
   # Delete database and re-seed
   rm podbox.db
   bun run db:seed
   ```

3. **Performance issues**
   ```bash
   # Check database size
   ls -la podbox.db
   
   # Analyze query performance
   bun run db:studio
   ```

### Database Inspection

```bash
# Open Drizzle Studio for GUI
bun run db:studio

# Or use SQLite CLI
sqlite3 podbox.db
.tables
.schema users
SELECT * FROM users LIMIT 5;
```

## Next Steps

1. **User Registration**: Implement automatic user creation on wallet connection
2. **Real-time Updates**: Add WebSocket support for live notifications
3. **Analytics Dashboard**: Build comprehensive usage analytics
4. **Data Export**: Add user data export functionality
5. **Backup System**: Implement automated database backups

The database is now ready for P.O.D. Box development with full type safety, performance optimization, and comprehensive data management! 🚀
