# Dialect Quick Start Guide

> Get up and running with Dialect notifications in minutes

This guide will help you quickly set up and test the complete Dialect notification system.

## 🚀 Quick Setup (5 minutes)

### 1. Environment Configuration

Create a `.env.local` file in your project root:

```env
# Dialect Configuration
NEXT_PUBLIC_DIALECT_DAPP_ADDRESS=2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7
NEXT_PUBLIC_DIALECT_API_KEY=sk_caad9bfss69za9tf0vrdib3v
NEXT_PUBLIC_DIALECT_APP_ID=6a147b05-3092-4833-993b-ad7c8bdefbcb

# Optional: Custom API URL
# NEXT_PUBLIC_DIALECT_API_URL=https://alerts-api.dial.to

# Optional: Solana RPC URL
# NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### 2. Start the Development Server

```bash
bun run dev
```

### 3. Test the Integration

Visit these pages to test different features:

- **`/`** - Main app with notification bell
- **`/dialect-dashboard`** - Event triggers and testing interface
- **`/user-management`** - User subscription management

## 🔔 Basic Notification Setup

### 1. Connect Your Wallet

1. Click the wallet button in the header
2. Connect your Solana wallet
3. The notification bell will appear when connected

### 2. Send a Test Alert

1. Go to `/dialect-dashboard`
2. Click "Send Custom Alert"
3. Fill in the form:
   - **Recipient**: `2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7`
   - **Title**: `Test Alert`
   - **Message**: `This is a test notification` (minimum 5 characters)
   - **Topic**: Choose from dropdown
   - **Priority**: Normal
4. Click "Send Alert"

### 3. Check the Notification

1. Click the notification bell in the header
2. You should see your test notification

## 🎯 Event-Based Notifications

### 1. Test Event Triggers

1. Go to `/dialect-dashboard`
2. Scroll to "Event Triggers" section
3. Click any event trigger button:
   - **SOL Transfer** - Simulates a SOL transfer notification
   - **Airdrop** - Simulates an airdrop notification
   - **Price Alert** - Simulates a price alert
   - **Liquidation Warning** - Simulates a liquidation warning
   - **Governance Proposal** - Simulates a governance notification
   - **Staking Reward** - Simulates a staking reward
   - **NFT Drop** - Simulates an NFT drop
   - **Security Alert** - Simulates a security alert

### 2. Check Notifications

After triggering an event, check the notification bell to see the automated notification.

## 👥 User Management

### 1. View User Subscriptions

1. Go to `/user-management`
2. Click "User Subscriptions" tab
3. View your current subscription status
4. Toggle channels and topics on/off

### 2. View App Subscribers (Admin)

1. Go to `/user-management`
2. Click "App Subscribers" tab
3. View all subscribers to your app
4. Use search to find specific subscribers
5. Copy wallet addresses to clipboard

## 🛠️ Advanced Configuration

### 1. Custom Event Handlers

Create custom event handlers in your code:

```typescript
import { dialectEventManager } from '@/lib/dialect-events';

// Register custom event handler
dialectEventManager.registerEventHandler('custom_event', async (data) => {
  // Handle your custom event
  console.log('Custom event triggered:', data);
});

// Trigger custom event
await dialectEventManager.triggerEvent('custom_event', {
  customData: 'value'
});
```

### 2. Custom Notification Topics

Add new topics in `src/lib/dialect-topics.ts`:

```typescript
export const DIALECT_TOPICS: NotificationTopic[] = [
  // ... existing topics
  {
    id: 'custom-topic',
    name: 'Custom Notifications',
    description: 'Your custom notification category',
    defaultEnabled: false,
  },
];
```

### 3. Custom Alert Service

Extend the alert service for your needs:

```typescript
import { dialectAlertService } from '@/lib/dialect-alert-service';

// Send custom alert
const result = await dialectAlertService.sendAlert({
  recipientAddress: 'USER_WALLET_ADDRESS',
  title: 'Custom Alert',
  message: 'Your custom message',
  topic: 'custom-topic',
  priority: 'high',
  channels: ['IN_APP', 'EMAIL']
});
```

## 🔧 Troubleshooting

### Common Issues

#### 1. "Failed to fetch" Error
- Check your internet connection
- Verify the API endpoint URL in `.env.local`
- Ensure the API key is correct

#### 2. "API key not found" Error
- Verify `.env.local` file exists in project root
- Check that environment variables are properly set
- Restart the development server after changing `.env.local`

#### 3. "Message too short" Error
- Ensure message body is at least 5 characters
- Check the API validation requirements

#### 4. Notification Bell Not Appearing
- Connect your Solana wallet first
- Check browser console for errors
- Verify the dApp address is correct

#### 5. Mock Data Showing Instead of Real Data
- Check that API credentials are properly configured
- Verify the API endpoint is reachable
- Check browser console for API errors

### Debug Mode

Enable debug logging by checking the browser console. All API calls and responses are logged for debugging.

## 📚 Next Steps

### 1. Production Setup

1. **Get Real API Credentials**: Contact Dialect for production API keys
2. **Configure Production Environment**: Set up production environment variables
3. **Test with Real Users**: Test with actual wallet addresses
4. **Monitor Usage**: Set up monitoring for API usage and errors

### 2. Advanced Features

1. **Push Notifications**: Set up mobile push notifications
2. **Email Integration**: Configure email delivery
3. **Telegram Bot**: Set up Telegram notifications
4. **Analytics**: Add notification analytics and tracking
5. **Batch Operations**: Implement batch notification sending

### 3. Customization

1. **UI Themes**: Customize notification UI themes
2. **Custom Components**: Create custom notification components
3. **Integration**: Integrate with your existing user management system
4. **Automation**: Set up automated notification triggers

## 📖 Documentation

- **[User Management Guide](DIALECT_USER_MANAGEMENT.md)** - Complete user management documentation
- **[API Reference](DIALECT_API_REFERENCE.md)** - Complete API documentation
- **[Setup Guide](DIALECT_SETUP.md)** - Initial setup and configuration

## 🆘 Support

- **Discord**: Join the Dialect Discord community
- **GitHub**: Report issues on the Dialect GitHub repository
- **Documentation**: Check the official Dialect documentation

## 🎉 You're Ready!

Your Dialect integration is now fully functional with:

✅ **Notification Bell** - Users can receive and view notifications  
✅ **Event Triggers** - Automated notifications for various events  
✅ **User Management** - Complete subscription and preference management  
✅ **Admin Dashboard** - View and manage app subscribers  
✅ **API Integration** - Full REST API integration with error handling  
✅ **Testing Interface** - Comprehensive testing and debugging tools  

**Happy notifying!** 🚀
