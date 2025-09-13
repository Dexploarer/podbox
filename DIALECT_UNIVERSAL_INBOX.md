# Universal Inbox 📥

> A shared, user-controlled, actionable communication layer across the entire Web3 ecosystem.

The Universal Inbox represents the next evolution of messaging, transforming isolated app notifications into a shared, user-controlled communication layer across the entire ecosystem.

## What is a Universal Inbox?

Traditionally, each application maintains its own dedicated inbox for users. When you use Drift, you receive Drift notifications. When you use Bonk, you get Bonk alerts. Each app operates in isolation, creating fragmented communication experiences.

The Universal Inbox breaks down these silos by creating a **shared notification feed** where users can opt-in to receive messages from multiple applications they care about. Instead of checking separate inboxes across different apps, users have one central place to see all their notifications.

## How It Works

The Universal Inbox builds directly on Dialect's existing notification infrastructure:

```
Subscribed Apps → Universal Inbox → User
     ↓                ↓              ↓
  🚀 Jito MEV      📥 Universal    👤 User
  🐕 Bonk          Inbox
  ⚡ Sanctum
  📊 Your App
```

### Core Concepts

**Cross-App Subscriptions**: Users can subscribe to notifications from any registered Dialect app, not just the one they're currently using. A user in your DeFi app could also receive liquidation alerts from Drift and governance updates from their favorite DAO.

**User-Controlled**: Users have complete control over which apps they want to hear from and through which channels (push, email, in-app).

**Shared Infrastructure**: All apps use the same Dialect messaging infrastructure, making cross-app communication seamless. The same APIs that power your app's notifications can deliver messages from any other registered app.

## Building on Existing Infrastructure

The Universal Inbox doesn't require new APIs or endpoints—it leverages the notification system you're already familiar with:

### App Discovery & Subscription

Users discover and subscribe to apps using the existing app management endpoints:

* **GET /v2/apps**: Lists all available apps users can subscribe to
* **POST /v2/subscribe**: Subscribe to notifications from specific apps
* **POST /v2/unsubscribe**: Unsubscribe from app notifications

For implementation details, see the [User Management](DIALECT_USER_MANAGEMENT.md) documentation.

### Unified Message History

The notification history endpoints automatically aggregate messages from all subscribed apps:

* **GET /v2/history**: Retrieves unified message history across all subscribed apps
* **GET /v2/history/summary**: Gets unread counts and latest messages
* **POST /v2/history/read**: Marks messages as read

### Cross-Channel Delivery

Messages from all subscribed apps are delivered through the user's preferred channels:

* **Push Notifications**: Mobile alerts from any subscribed app
* **Email**: Emails from any subscribed app
* **In-App**: Unified notification feed within your application

## User Experience Benefits

### For Users

* **Single Source of Truth**: One inbox for all notifications instead of scattered app-specific feeds
* **Reduced Context Switching**: No need to check multiple apps for important updates
* **Granular Control**: Choose exactly which apps to hear from and how
* **Consistent Experience**: Familiar notification patterns across all apps

### For Developers

* **Increased Engagement**: Users can discover and engage with your app through the unified feed
* **Network Effects**: Benefit from the broader Dialect ecosystem of apps and users
* **Reduced Development**: Leverage existing notification infrastructure instead of building from scratch
* **Cross-App Integration**: Enable users to stay connected with your app even when using others

## Implementation Status

✅ **Completed Features**:

* Universal Inbox interface with unified message feed
* App discovery and subscription management
* Cross-app notification aggregation
* Message history with read/unread status
* Search and filtering capabilities
* Real-time updates and notifications
* Mock data for development and testing

✅ **Available Pages**:

* `/universal-inbox` - Complete Universal Inbox interface
* `/user-management` - User subscription management
* `/dialect-dashboard` - Event triggers and testing

✅ **API Integration**:

* App discovery and subscription endpoints
* Unified message history endpoints
* Cross-app notification delivery
* Message read/unread management

## Implementation Strategy

To support the Universal Inbox in your application:

### 1. App Registration

Ensure your app is properly registered with Dialect so users can discover and subscribe to it. See the [App Registration guide](DIALECT_SETUP.md).

### 2. Request Universal Inbox Access

Universal Inbox requires manual activation for your project. **[Fill out this form](https://form.typeform.com/to/trDWvM5l)** to request access. Our team will review your request and activate the feature for your app.

### 3. User Authentication

Implement the authentication flow so users can manage their cross-app subscriptions. See the [Authentication documentation](DIALECT_API_REFERENCE.md).

### 4. Subscription Management

Build UI that allows users to:

* Browse available apps using the `/v2/apps` endpoint
* Subscribe/unsubscribe from apps they're interested in
* Manage notification preferences per app

### 5. Unified Inbox Display

Create a notification inbox that shows messages from all subscribed apps:

* Use `/v2/history` to fetch a unified message stream
* Display app branding/icons to show message sources
* Implement filtering options (by app, by type, etc.)

### 6. Cross-App Actions

Consider implementing actions that work across apps:

* "Subscribe to similar apps" recommendations
* Cross-app notification batching
* Unified notification settings

## API Reference

### Universal Inbox Service

```typescript
import { dialectUniversalInbox } from '@/lib/dialect-universal-inbox';

// Discover available apps
const apps = await dialectUniversalInbox.discoverApps();

// Get unified message history
const messages = await dialectUniversalInbox.getMessageHistory();

// Get message summary with unread counts
const summary = await dialectUniversalInbox.getMessageHistorySummary();

// Mark messages as read
const result = await dialectUniversalInbox.markMessagesAsRead(['msg-1', 'msg-2']);

// Subscribe to an app
const result = await dialectUniversalInbox.subscribeToApp('app-id', ['IN_APP']);

// Unsubscribe from an app
const result = await dialectUniversalInbox.unsubscribeFromApp('app-id');
```

### Data Types

```typescript
interface UniversalApp {
  id: string;
  name: string;
  description: string;
  icon?: string;
  website?: string;
  category: 'defi' | 'nft' | 'gaming' | 'dao' | 'staking' | 'trading' | 'other';
  verified: boolean;
  subscriberCount: number;
  topics: UniversalTopic[];
}

interface UniversalMessage {
  id: string;
  appId: string;
  appName: string;
  appIcon?: string;
  title: string;
  message: string;
  topic?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  channels: string[];
  read: boolean;
  createdAt: string;
  actions?: MessageAction[];
}

interface MessageHistorySummary {
  totalUnread: number;
  totalMessages: number;
  unreadByApp: Record<string, number>;
  latestMessages: UniversalMessage[];
}
```

## Ecosystem Apps

The Universal Inbox ecosystem includes popular Web3 applications:

### DeFi & Trading
- **Jito MEV** - MEV rewards and protection
- **Drift Protocol** - Perpetual trading platform
- **Jupiter** - DEX aggregator

### Staking & Rewards
- **Sanctum Staking** - Liquid staking and rewards
- **Marinade** - Solana staking protocol

### NFTs & Gaming
- **Magic Eden** - NFT marketplace
- **Tensor** - NFT trading platform

### Community & DAOs
- **Bonk Community** - Community updates and airdrops
- **Solana DAO** - Governance and proposals

### Custom Apps
- **Your App** - Custom notifications and features

## Getting Started

Ready to support the Universal Inbox? Start with these resources:

1. **[Quick Start Guide](DIALECT_QUICK_START.md)** - Get up and running in 5 minutes
2. **[User Management](DIALECT_USER_MANAGEMENT.md)** - Implement app discovery and subscription flows
3. **[API Reference](DIALECT_API_REFERENCE.md)** - Build the unified message feed
4. **[Setup Guide](DIALECT_SETUP.md)** - Initial setup and configuration

## Testing

### Mock Data

The Universal Inbox service includes comprehensive mock data for development:

- **Apps**: 6 popular Web3 apps with realistic data
- **Messages**: Sample notifications from different apps
- **Summary**: Mock unread counts and message statistics

### Test Interface

Use the Universal Inbox page at `/universal-inbox` to test all features:

- Browse available apps
- Subscribe/unsubscribe from apps
- View unified message feed
- Test search and filtering
- Mark messages as read

## Best Practices

### For Users

* Start with a few key apps and gradually expand your subscriptions
* Use the search and filter features to manage your inbox effectively
* Regularly review and update your subscription preferences
* Take advantage of cross-app actions and integrations

### For Developers

* Ensure your app is properly categorized and described
* Provide meaningful notification topics and categories
* Implement proper app branding and icons
* Consider cross-app integration opportunities
* Monitor and respond to user feedback

## Support

For additional support:

1. **Documentation**: Check the official Dialect documentation
2. **Discord**: Join the Dialect Discord community
3. **GitHub**: Report issues on the Dialect GitHub repository
4. **Email**: Contact support for enterprise inquiries

## Changelog

### Version 1.0.0
- Initial Universal Inbox implementation
- App discovery and subscription management
- Unified message history and aggregation
- Cross-app notification delivery
- Search and filtering capabilities
- Mock data for development and testing
- Complete UI interface and user experience

The Universal Inbox transforms Web3 from a collection of isolated apps into a connected ecosystem where users stay informed and engaged across their entire on-chain journey.
