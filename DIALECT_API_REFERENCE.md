# Dialect API Reference

> Complete API reference for Dialect integration including user management, notifications, and event handling.

This document provides a comprehensive reference for all Dialect API endpoints, methods, and services implemented in this project.

## Table of Contents

- [Authentication](#authentication)
- [User Management API](#user-management-api)
- [Notification API](#notification-api)
- [Event Management API](#event-management-api)
- [Topic Management API](#topic-management-api)
- [Error Handling](#error-handling)
- [Environment Variables](#environment-variables)

## Authentication

All API requests require proper authentication using your API key.

### Headers

```bash
x-dialect-api-key: YOUR_API_KEY
Content-Type: application/json
```

### Environment Variables

```env
NEXT_PUBLIC_DIALECT_API_KEY=sk_caad9bfss69za9tf0vrdib3v
NEXT_PUBLIC_DIALECT_APP_ID=6a147b05-3092-4833-993b-ad7c8bdefbcb
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7
NEXT_PUBLIC_DIALECT_API_URL=https://alerts-api.dial.to
```

## User Management API

### Get User Subscriptions

Retrieve all apps and subscription status for the current user.

```bash
GET https://alerts-api.dial.to/v2/apps
```

**Headers:**
```bash
x-dialect-api-key: YOUR_API_KEY
```

**Response:**
```json
{
  "apps": [
    {
      "id": "app-uuid",
      "name": "Your App Name",
      "subscribed": true,
      "channels": [
        { "channel": "IN_APP", "subscribed": true },
        { "channel": "EMAIL", "subscribed": false },
        { "channel": "TELEGRAM", "subscribed": true }
      ],
      "topics": [
        {
          "id": "topic-uuid",
          "name": "Price Alerts",
          "slug": "price-alerts",
          "subscribed": true
        }
      ]
    }
  ]
}
```

### Get App Subscribers

Get all subscribers for your app (app owner perspective).

```bash
GET https://alerts-api.dial.to/v2/{appId}/subscribers
```

**Parameters:**
- `appId` (required): Your application's unique identifier
- `offset` (optional): Pagination offset (default: 0)
- `limit` (optional): Pagination limit (default: 1000, max: 10000)

**Response:**
```json
{
  "subscribers": [
    { "walletAddress": "6CxnSjtasq5Tzwb4b93AhLofXtiDvMpQ2vTkWdSZqTH7" },
    { "walletAddress": "AnotherWalletAddress..." }
  ]
}
```

### Subscribe to Channels

Subscribe a user to specific channels.

```bash
POST https://alerts-api.dial.to/v2/subscribe
```

**Request Body:**
```json
{
  "appId": "YOUR_APP_ID",
  "channel": ["IN_APP", "EMAIL"]
}
```

**Response:**
```json
{}
```

### Unsubscribe from Channels

Unsubscribe from an app or specific channels.

```bash
POST https://alerts-api.dial.to/v2/unsubscribe
```

**Request Body:**
```json
{
  "appId": "YOUR_APP_ID",
  "channel": ["IN_APP", "EMAIL", "TELEGRAM"]
}
```

**Response:**
```json
{}
```

## Notification API

### Send Notification

Send a notification to a specific user.

```bash
POST https://alerts-api.dial.to/v2/{appId}/send
```

**Request Body:**
```json
{
  "recipient": {
    "type": "subscriber",
    "walletAddress": "2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7"
  },
  "channels": ["IN_APP"],
  "message": {
    "title": "Alert Title",
    "body": "Alert message content"
  },
  "topic": "transactions",
  "priority": "normal"
}
```

**Response:**
```json
{
  "id": "notification-uuid",
  "requestId": "req-123",
  "status": "sent"
}
```

### Send Batch Notifications

Send notifications to multiple users.

```bash
POST https://alerts-api.dial.to/v2/{appId}/send-batch
```

**Request Body:**
```json
{
  "recipients": [
    {
      "type": "subscriber",
      "walletAddress": "2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7"
    }
  ],
  "channels": ["IN_APP"],
  "message": {
    "title": "Batch Alert",
    "body": "Batch notification content"
  }
}
```

## Event Management API

### Event Types

The following event types are supported for automated notifications:

#### SOL Transfer Event
```typescript
{
  eventType: 'sol_transfer',
  data: {
    from: 'Sender123...',
    to: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
    amount: 0.5,
    signature: '5K7...ABC'
  }
}
```

#### Airdrop Event
```typescript
{
  eventType: 'airdrop',
  data: {
    recipient: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
    amount: 100,
    token: 'BONK',
    signature: '3M9...XYZ'
  }
}
```

#### Price Alert Event
```typescript
{
  eventType: 'price_alert',
  data: {
    token: 'SOL',
    currentPrice: 150.25,
    targetPrice: 150.00,
    direction: 'above'
  }
}
```

#### Liquidation Warning Event
```typescript
{
  eventType: 'liquidation_warning',
  data: {
    position: 'SOL/USDC',
    healthFactor: 1.15,
    liquidationPrice: 145.50
  }
}
```

#### Governance Proposal Event
```typescript
{
  eventType: 'governance_proposal',
  data: {
    proposalId: 'PROP-123',
    title: 'Increase Validator Rewards',
    description: 'Proposal to increase validator rewards by 10%',
    votingDeadline: '2024-01-15'
  }
}
```

#### Staking Reward Event
```typescript
{
  eventType: 'staking_reward',
  data: {
    validator: 'ValidatorABC...',
    reward: 0.025,
    epoch: 450
  }
}
```

#### NFT Drop Event
```typescript
{
  eventType: 'nft_drop',
  data: {
    collection: 'Solana Monkeys',
    name: 'Monkey #1234',
    price: 2.5,
    mintTime: '2024-01-10 15:00 UTC'
  }
}
```

#### Security Alert Event
```typescript
{
  eventType: 'security_alert',
  data: {
    type: 'Suspicious Activity',
    severity: 'high',
    description: 'Unusual transaction pattern detected',
    action: 'Review your account activity'
  }
}
```

## Topic Management API

### Get All Topics

Get all available topics for an app.

```bash
GET https://alerts-api.dial.to/v2/topics?appId=YOUR_APP_ID
```

**Response:**
```json
{
  "byApp": {
    "app-uuid": {
      "items": [
        {
          "id": "topic-uuid",
          "name": "Price Alerts",
          "description": "Receive alerts when prices drop",
          "slug": "price-alerts",
          "subscribed": true
        }
      ]
    }
  }
}
```

### Subscribe to Topic

Subscribe to a specific topic.

```bash
POST https://alerts-api.dial.to/v2/topics/subscribe
```

**Request Body:**
```json
{
  "topicId": "123e4567-e89b-12d3-a456-426614174000"
}
```

**Response:**
```json
{}
```

### Unsubscribe from Topic

Unsubscribe from a specific topic.

```bash
POST https://alerts-api.dial.to/v2/topics/unsubscribe
```

**Request Body:**
```json
{
  "topicId": "123e4567-e89b-12d3-a456-426614174000"
}
```

**Response:**
```json
{}
```

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "issues": [
      {
        "code": "too_small",
        "minimum": 5,
        "type": "string",
        "inclusive": true,
        "exact": false,
        "message": "String must contain at least 5 character(s)",
        "path": ["message", "body"]
      }
    ],
    "name": "ZodError"
  }
}
```

#### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "error": "Not Found"
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal Server Error"
}
```

### Error Handling Best Practices

1. **Always check response status codes**
2. **Implement proper retry logic for transient failures**
3. **Log authentication errors for debugging**
4. **Use fallback mechanisms for critical operations**
5. **Provide meaningful error messages to users**

## Environment Variables

### Required Variables

```env
# Dialect Configuration
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7
NEXT_PUBLIC_DIALECT_API_KEY=sk_caad9bfss69za9tf0vrdib3v
NEXT_PUBLIC_DIALECT_APP_ID=6a147b05-3092-4833-993b-ad7c8bdefbcb
```

### Optional Variables

```env
# Dialect API URL (optional - defaults to https://alerts-api.dial.to)
NEXT_PUBLIC_DIALECT_API_URL=https://alerts-api.dial.to

# Solana RPC Configuration (optional - defaults to mainnet-beta)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## Rate Limiting

Dialect API has rate limits to ensure fair usage:

- **Standard requests**: 100 requests per minute
- **Batch operations**: 10 requests per minute
- **High-volume operations**: Contact support for custom limits

### Rate Limit Headers

```bash
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## SDK Methods

### DialectUserManagement

```typescript
// Get user subscriptions
const subscriptions = await dialectUserManagement.getUserSubscriptions();

// Get app subscribers
const subscribers = await dialectUserManagement.getAppSubscribers();

// Subscribe to channels
const result = await dialectUserManagement.subscribeToChannels(appId, ['IN_APP']);

// Unsubscribe from channels
const result = await dialectUserManagement.unsubscribeFromChannels(appId, ['EMAIL']);

// Subscribe to topic
const result = await dialectUserManagement.subscribeToTopic(topicId);

// Unsubscribe from topic
const result = await dialectUserManagement.unsubscribeFromTopic(topicId);

// Get app topics
const topics = await dialectUserManagement.getAppTopics(appId);
```

### DialectAlertService

```typescript
// Send alert
const result = await dialectAlertService.sendAlert({
  recipientAddress: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
  title: 'Alert Title',
  message: 'Alert message content',
  topic: 'transactions',
  priority: 'normal',
  channels: ['IN_APP']
});
```

### DialectEventManager

```typescript
// Trigger event
await dialectEventManager.triggerEvent('sol_transfer', {
  from: 'Sender123...',
  to: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
  amount: 0.5,
  signature: '5K7...ABC'
});

// Register custom event handler
dialectEventManager.registerEventHandler('custom_event', async (data) => {
  // Handle custom event
});
```

## Testing

### Mock Data

All services include mock data fallbacks for development and testing:

- **User Subscriptions**: Mock subscription data with sample channels and topics
- **App Subscribers**: Mock subscriber list with sample wallet addresses
- **Topics**: Mock topic data with all notification categories
- **Notifications**: Mock notification responses for testing

### Test Endpoints

Use the following endpoints for testing:

- `/dialect-dashboard` - Event triggers and testing interface
- `/user-management` - User management testing interface

## Support

For additional support:

1. **Documentation**: Check the official Dialect documentation
2. **Discord**: Join the Dialect Discord community
3. **GitHub**: Report issues on the Dialect GitHub repository
4. **Email**: Contact support for enterprise inquiries

## Changelog

### Version 1.0.0
- Initial implementation of user management
- Complete API integration
- Event-based notification system
- Topic management
- Comprehensive error handling
- Mock data fallbacks
- Testing interfaces
