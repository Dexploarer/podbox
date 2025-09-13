# Notifications API 📱

> Retrieve and manage user notification history, read states, and notification data via API for building custom inbox experiences

## Prerequisites

Before managing notifications, ensure you have:

* **App Registration**: Your app must be registered with Dialect ([registration guide](DIALECT_SETUP.md))
* **User Authentication**: Users must be authenticated with JWT tokens ([authentication guide](DIALECT_API_REFERENCE.md))

## Best Practices

### Performance
Use pagination (25-50 per page), cache data, and implement virtual scrolling for large lists.

### User Experience
Show unread counts, "mark all read" buttons, and relative timestamps with graceful empty states.

### Real-time Updates
Poll summary endpoint periodically and update local state optimistically when marking as read.

## Notification History

### Get Full Notification History

Retrieve paginated notification history for the authenticated user:

```typescript
const response = await fetch('https://alerts-api.dial.to/v2/history?limit=25', {
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'X-Dialect-Client-Key': 'YOUR_CLIENT_KEY'
  }
});

const data = await response.json();
```

**Query Parameters:**

* `appId` (optional): Filter notifications for a specific app
* `limit` (optional): Number of notifications to return (default: 25, max: 50)
* `cursor` (optional): Base64-encoded cursor for pagination

**Response:**

```json
{
  "notifications": [
    {
      "id": "notification-uuid",
      "title": "Trade Executed! 📈",
      "body": "Your buy order for 10 SOL has been executed at $142.50",
      "image": "https://example.com/notification-image.png",
      "timestamp": "2024-01-15T10:30:00Z",
      "readAt": null,
      "app": {
        "id": "app-uuid",
        "name": "SolTrader",
        "image": "https://example.com/app-logo.png"
      },
      "actions": [
        {
          "type": "link",
          "label": "View Trade",
          "url": "https://soltrader.com/trades/123"
        }
      ],
      "data": {
        "tradeId": "123",
        "amount": "10",
        "price": "142.50"
      }
    }
  ],
  "hasMore": true,
  "nextCursor": "eyJpZCI6ImFsZXJ0XzEyMyIsInRpbWVzdGFtcCI6MTcwNTMwNzQwMH0="
}
```

### Pagination Example

```typescript
async function getAllNotifications() {
  const notifications = [];
  let cursor = null;
  let hasMore = true;

  while (hasMore) {
    const url = cursor 
      ? `https://alerts-api.dial.to/v2/history?cursor=${cursor}&limit=50`
      : 'https://alerts-api.dial.to/v2/history?limit=50';

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'X-Dialect-Client-Key': 'YOUR_CLIENT_KEY'
      }
    });

    const data = await response.json();
    notifications.push(...data.notifications);
    
    hasMore = data.hasMore;
    cursor = data.nextCursor;
  }

  return notifications;
}
```

### Get Notification Summary

Get unread count and summary information without full notification data:

```typescript
const response = await fetch('https://alerts-api.dial.to/v2/history/summary', {
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'X-Dialect-Client-Key': 'YOUR_CLIENT_KEY'
  }
});

const summary = await response.json();
```

**Query Parameters:**

* `appId` (optional): Filter summary for a specific app

**Response:**

```json
{
  "unreadCount": 5,
  "lastUnreadNotification": {
    "id": "notification-uuid",
    "title": "Price Alert! 🚨",
    "body": "SOL reached your target price of $150",
    "timestamp": "2024-01-15T14:20:00Z",
    "app": {
      "id": "app-uuid",
      "name": "PriceTracker"
    }
  }
}
```

### Mark Notifications as Read

Mark all notifications as read for the authenticated user:

```typescript
const response = await fetch('https://alerts-api.dial.to/v2/history/read', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'X-Dialect-Client-Key': 'YOUR_CLIENT_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    appId: 'YOUR_APP_ID' // Optional: mark as read for specific app only
  })
});
```

**Request Body:**

* `appId` (optional): If provided, only marks notifications from this app as read

**Response:**

```json
{}
```

### Clear Notification History

Clear all notifications for the authenticated user. This is a global action that applies across all clients:

```typescript
const response = await fetch('https://alerts-api.dial.to/v2/history/clear', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'X-Dialect-Client-Key': 'YOUR_CLIENT_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    appId: 'YOUR_APP_ID' // Optional: clear notifications for specific app only
  })
});
```

**Request Body:**

* `appId` (optional): Single app ID, array of app IDs, or omitted to clear notifications from all apps

**Response:**

```json
{}
```

## Implementation Status

✅ **Completed Features**:

* Full notification history with pagination
* Notification summary with unread counts
* Mark notifications as read (individual and bulk)
* Clear notification history
* Universal Inbox integration
* Real-time updates and state management
* Search and filtering capabilities
* Cross-app notification aggregation

✅ **Available Components**:

* `DialectUniversalInbox` - Complete notification management interface
* `DialectPushNotificationsManager` - Push notification setup and testing
* Enhanced dashboard with notification controls

✅ **API Integration**:

* `/v2/history` - Get paginated notification history
* `/v2/history/summary` - Get unread counts and summary
* `/v2/history/read` - Mark notifications as read
* `/v2/history/clear` - Clear notification history

## Usage Examples

### Universal Inbox Service

```typescript
import { dialectUniversalInbox } from '@/lib/dialect-universal-inbox';

// Get paginated message history
const result = await dialectUniversalInbox.getMessageHistory(25, 0, undefined, cursor);
console.log('Messages:', result.messages);
console.log('Has more:', result.hasMore);
console.log('Next cursor:', result.nextCursor);

// Get message summary
const summary = await dialectUniversalInbox.getMessageHistorySummary();
console.log('Unread count:', summary.totalUnread);
console.log('Latest messages:', summary.latestMessages);

// Mark messages as read
const result = await dialectUniversalInbox.markMessagesAsRead(['msg-1', 'msg-2']);
console.log('Success:', result.success);

// Clear notification history
const result = await dialectUniversalInbox.clearNotificationHistory('app-id');
console.log('Success:', result.success);
```

### Push Notifications Service

```typescript
import { dialectPushNotifications } from '@/lib/dialect-push-notifications';

// Request notification permission
const permission = await dialectPushNotifications.requestNotificationPermission();
if (permission.granted) {
  // Get FCM token
  const fcmToken = await dialectPushNotifications.getFCMToken();
  
  // Initialize push notifications
  const result = await dialectPushNotifications.initialize(fcmToken, jwtToken, handlers);
  console.log('Push notifications ready:', result.success);
}

// Show local notification
dialectPushNotifications.showLocalNotification(
  'Test Notification',
  'This is a test push notification',
  { action: 'test', appId: 'test-app' }
);
```

## Data Types

### UniversalMessage

```typescript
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
```

### MessageHistorySummary

```typescript
interface MessageHistorySummary {
  totalUnread: number;
  totalMessages: number;
  unreadByApp: Record<string, number>;
  latestMessages: UniversalMessage[];
}
```

### PushNotificationData

```typescript
interface PushNotificationData {
  notification: {
    title: string;
    body: string;
    image?: string;
  };
  data: {
    action?: string;
    appId?: string;
    notificationId?: string;
    [key: string]: any;
  };
}
```

## Testing

### Mock Data

The services include comprehensive mock data for development:

- **Messages**: Sample notifications from different apps with realistic content
- **Summary**: Mock unread counts and message statistics
- **Apps**: Popular Web3 apps with subscription data

### Test Interface

Use the dashboard at `/dialect-dashboard` to test all features:

- Send custom alerts with different topics and priorities
- Trigger predefined events (SOL transfers, airdrops, etc.)
- Test push notifications with local notifications
- View notification history and manage read states

## Best Practices

### Performance Optimization

* Use pagination to limit initial load time
* Implement virtual scrolling for large message lists
* Cache notification data and summary
* Use optimistic updates for read/unread states

### User Experience

* Show unread counts prominently
* Provide "mark all as read" functionality
* Use relative timestamps (e.g., "2 hours ago")
* Implement search and filtering
* Handle empty states gracefully

### Real-time Updates

* Poll summary endpoint periodically (every 30-60 seconds)
* Update local state optimistically when marking as read
* Implement proper error handling and retry logic
* Use WebSocket connections for real-time updates when available

## Error Handling

### Common Errors

**401 Unauthorized**: Invalid or expired JWT token
```json
{
  "error": "Unauthorized"
}
```

**403 Forbidden**: Valid token but insufficient permissions
```json
{
  "error": "Forbidden"
}
```

**429 Too Many Requests**: Rate limit exceeded
```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 60
}
```

### Error Handling Example

```typescript
async function handleNotificationError(error: any) {
  if (error.status === 401) {
    // Redirect to login or refresh token
    console.log('Authentication required');
  } else if (error.status === 429) {
    // Implement exponential backoff
    const retryAfter = error.retryAfter || 60;
    setTimeout(() => {
      // Retry the request
    }, retryAfter * 1000);
  } else {
    // Show user-friendly error message
    console.error('Notification error:', error.message);
  }
}
```

## Next Steps

With notification management in place, you can:

1. **[Setup Push Notifications](DIALECT_PUSH_NOTIFICATIONS.md)** - Enable mobile push notifications for your inbox
2. **[Explore User Management](DIALECT_USER_MANAGEMENT.md)** - Manage user subscriptions and preferences
3. **[Universal Inbox](DIALECT_UNIVERSAL_INBOX.md)** - Cross-app notification aggregation

## Changelog

### Version 1.0.0
- Initial Notifications API implementation
- Full notification history with pagination
- Notification summary and unread counts
- Mark as read and clear history functionality
- Universal Inbox integration
- Push notifications support
- Comprehensive testing interface
- Mock data for development

Your notification system is now complete with full history management, real-time updates, and cross-app integration! 🎉
