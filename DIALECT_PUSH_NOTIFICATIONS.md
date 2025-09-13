# Push Notifications 📱

> Enable mobile push notifications to reach users instantly on their devices, even when your app isn't open

Push notifications allow your app to reach users instantly on their mobile devices, even when your app isn't open. For inbox integration, push notifications work alongside in-app notifications to provide a complete notification experience.

## How Push Notifications Work with Dialect

1. **Users subscribe** to push notifications via your app or notification components
2. **Firebase Cloud Messaging (FCM)** handles device token management and delivery
3. **Dialect routes notifications** to subscribed users across all their configured channels
4. **Your mobile app receives** push notifications and can handle them with custom actions

## Prerequisites

Before implementing push notifications with Dialect:

1. **App Registration**: Your app must be registered with Dialect ([registration guide](DIALECT_SETUP.md))
2. **User Authentication**: Users must be authenticated with JWT tokens ([authentication guide](DIALECT_API_REFERENCE.md))
3. **Set up Firebase Cloud Messaging** in your application
   * Follow [Firebase's documentation](https://firebase.google.com/docs/cloud-messaging) to add the Firebase SDK to your app
   * Implement the necessary code to request and receive an FCM token
4. **Implement wallet integration** for Solana signature verification
   * Your app must be able to request message signing from the user's wallet

Once these prerequisites are in place, you can proceed with the subscription and notification flows.

## Push Subscription Flow

Once a user is authenticated, you can register their device to receive push notifications. This involves obtaining an FCM token and associating it with the user's wallet address.

```
Your App → Firebase SDK → Dialect API
    ↓           ↓            ↓
1. Request   2. FCM Token  3. Subscription
   FCM Token                confirmed
```

## Get FCM Token

Before you can subscribe to push notifications, you need to obtain an FCM token from Firebase:

### React Native

```typescript
import messaging from '@react-native-firebase/messaging';

async function getFCMToken() {
  try {
    // Request permission (iOS)
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      // Get FCM token
      const fcmToken = await messaging().getToken();
      console.log('FCM Token:', fcmToken);
      return fcmToken;
    }
  } catch (error) {
    console.error('Failed to get FCM token:', error);
  }
}
```

### iOS (Swift)

```swift
import Firebase

func getFCMToken() {
  Messaging.messaging().token { token, error in
    if let error = error {
      print("Error fetching FCM registration token: \(error)")
    } else if let token = token {
      print("FCM registration token: \(token)")
      // Use this token to subscribe to Dialect push notifications
    }
  }
}
```

### Android (Kotlin)

```kotlin
import com.google.firebase.messaging.FirebaseMessaging

fun getFCMToken() {
  FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
    if (!task.isSuccessful) {
      Log.w(TAG, "Fetching FCM registration token failed", task.exception)
      return@addOnCompleteListener
    }

    // Get new FCM registration token
    val token = task.result
    Log.d(TAG, "FCM Token: $token")
    // Use this token to subscribe to Dialect push notifications
  }
}
```

### Web

```javascript
import { getMessaging, getToken } from 'firebase/messaging';

async function getFCMToken() {
  const messaging = getMessaging();
  try {
    const currentToken = await getToken(messaging, {
      vapidKey: 'YOUR_VAPID_KEY'
    });
    if (currentToken) {
      console.log('FCM Token:', currentToken);
      return currentToken;
    } else {
      console.log('No registration token available.');
    }
  } catch (err) {
    console.log('An error occurred while retrieving token. ', err);
  }
}
```

For more detailed implementation instructions, visit the Firebase Cloud Messaging documentation for [iOS](https://firebase.google.com/docs/cloud-messaging/ios/client), [Android](https://firebase.google.com/docs/cloud-messaging/android/client), and [Web](https://firebase.google.com/docs/cloud-messaging/js/client).

## Push Subscription Management

### Subscribe to Push Notifications

Once you have an FCM token, subscribe the user to push notifications:

```typescript
async function subscribeToDialectPush(fcmToken: string, jwtToken: string, clientKey: string) {
  try {
    const response = await fetch('https://alerts-api.dial.to/v2/push/subscribe', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'X-Dialect-Client-Key': clientKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fcmToken: fcmToken,
        deviceId: 'unique-device-identifier', // Optional but recommended
        appId: 'YOUR_APP_ID' // Optional - for app-specific subscriptions
      })
    });

    if (response.ok) {
      console.log('Successfully subscribed to push notifications');
    } else {
      console.error('Failed to subscribe to push notifications');
    }
  } catch (error) {
    console.error('Push subscription error:', error);
  }
}
```

**Parameters:**

* `fcmToken`: Firebase Cloud Messaging token from your mobile app
* `deviceId`: (Optional) Unique device identifier for managing devices
* `appId`: (Optional) Subscribe to pushes for specific app only

### Unsubscribe from Push Notifications

```typescript
async function unsubscribeFromDialectPush(fcmToken: string, jwtToken: string, clientKey: string) {
  try {
    const response = await fetch('https://alerts-api.dial.to/v2/push/unsubscribe', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'X-Dialect-Client-Key': clientKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fcmToken: fcmToken,
        deviceId: 'unique-device-identifier', // Should match subscription
        appId: 'YOUR_APP_ID' // Optional
      })
    });

    if (response.ok) {
      console.log('Successfully unsubscribed from push notifications');
    }
  } catch (error) {
    console.error('Push unsubscription error:', error);
  }
}
```

## Handling Push Notifications

### Processing Received Notifications

### React Native

```typescript
import messaging from '@react-native-firebase/messaging';
import { useEffect } from 'react';

export function usePushNotifications() {
  useEffect(() => {
    // Handle notifications when app is in foreground
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('Foreground notification:', remoteMessage);
      
      // Show in-app notification or update notification list
      handleDialectNotification(remoteMessage);
    });

    // Handle notifications when app is opened from background
    const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Background notification opened:', remoteMessage);
      
      // Navigate to specific screen or perform action
      handleNotificationAction(remoteMessage);
    });

    // Handle notifications when app is opened from quit state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('App opened from quit state:', remoteMessage);
          handleNotificationAction(remoteMessage);
        }
      });

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  }, []);
}

function handleDialectNotification(remoteMessage: any) {
  const { notification, data } = remoteMessage;
  
  // Dialect notifications include:
  // - notification.title
  // - notification.body  
  // - notification.image (optional)
  // - data.* (custom data from sender)
  
  console.log('Notification title:', notification?.title);
  console.log('Notification body:', notification?.body);
  console.log('Custom data:', data);
  
  // Update your notification state/context
  // addNotificationToInbox(remoteMessage);
}

function handleNotificationAction(remoteMessage: any) {
  const { data } = remoteMessage;
  
  // Handle deep linking based on notification data
  if (data?.action === 'open_trade') {
    // Navigate to trade screen
    navigateToTrade(data.tradeId);
  } else if (data?.action === 'open_profile') {
    // Navigate to profile screen
    navigateToProfile(data.userId);
  }
}
```

### iOS (Swift)

```swift
import UserNotifications

class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
  
  // Handle notifications when app is in foreground
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              willPresent notification: UNNotification,
                              withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
    
    let userInfo = notification.request.content.userInfo
    handleDialectNotification(userInfo: userInfo)
    
    // Show notification banner
    completionHandler([.banner, .sound, .badge])
  }
  
  // Handle notification taps
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              didReceive response: UNNotificationResponse,
                              withCompletionHandler completionHandler: @escaping () -> Void) {
    
    let userInfo = response.notification.request.content.userInfo
    handleNotificationAction(userInfo: userInfo)
    
    completionHandler()
  }
  
  func handleDialectNotification(userInfo: [AnyHashable: Any]) {
    // Extract notification data
    let title = userInfo["gcm.notification.title"] as? String
    let body = userInfo["gcm.notification.body"] as? String
    
    print("Notification: \(title ?? "") - \(body ?? "")")
    
    // Update your app state
    // NotificationManager.shared.addNotification(userInfo)
  }
  
  func handleNotificationAction(userInfo: [AnyHashable: Any]) {
    // Handle deep linking
    if let action = userInfo["action"] as? String {
      switch action {
      case "open_trade":
        if let tradeId = userInfo["tradeId"] as? String {
          navigateToTrade(tradeId: tradeId)
        }
      case "open_profile":
        if let userId = userInfo["userId"] as? String {
          navigateToProfile(userId: userId)
        }
      default:
        break
      }
    }
  }
}
```

### Android (Kotlin)

```kotlin
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class MyFirebaseMessagingService : FirebaseMessagingService() {
    
    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)
        
        // Handle Dialect notification
        handleDialectNotification(remoteMessage)
    }
    
    private fun handleDialectNotification(remoteMessage: RemoteMessage) {
        val notification = remoteMessage.notification
        val data = remoteMessage.data
        
        Log.d(TAG, "Notification title: ${notification?.title}")
        Log.d(TAG, "Notification body: ${notification?.body}")
        Log.d(TAG, "Notification data: $data")
        
        // Create and show notification
        createNotification(
            title = notification?.title ?: "New Notification",
            body = notification?.body ?: "",
            data = data
        )
    }
    
    private fun createNotification(title: String, body: String, data: Map<String, String>) {
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            
            // Add notification data for deep linking
            data.forEach { (key, value) ->
                putExtra(key, value)
            }
        }
        
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent, PendingIntent.FLAG_IMMUTABLE
        )
        
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()
        
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.notify(System.currentTimeMillis().toInt(), notification)
    }
}
```

## Push Notification Data Structure

Dialect push notifications include standard notification content plus custom data:

```json
{
  "notification": {
    "title": "Trade Executed! 📈",
    "body": "Your buy order for 10 SOL has been executed at $142.50",
    "image": "https://example.com/notification-image.png"
  },
  "data": {
    "action": "open_trade",
    "tradeId": "123",
    "amount": "10",
    "price": "142.50",
    "appId": "your-app-id",
    "notificationId": "notification-uuid"
  }
}
```

## Implementation Status

✅ **Completed Features**:

* Push notification subscription management
* FCM token handling and updates
* Local notification testing
* Cross-platform notification handling
* Deep linking and action handling
* Permission management
* Device ID generation and management

✅ **Available Components**:

* `DialectPushNotificationsManager` - Complete push notification setup and testing
* `DialectPushNotifications` - Core push notification service
* Enhanced dashboard with push notification controls

✅ **API Integration**:

* `/v2/push/subscribe` - Subscribe to push notifications
* `/v2/push/unsubscribe` - Unsubscribe from push notifications
* FCM token management and updates

## Usage Examples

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

// Update FCM token
const result = await dialectPushNotifications.updateFCMToken(newToken);
console.log('Token updated:', result.success);
```

### Push Notification Handlers

```typescript
const handlers: PushNotificationHandler = {
  onForegroundNotification: (notification: PushNotificationData) => {
    console.log('Foreground notification:', notification);
    // Add to messages list
    const newMessage: UniversalMessage = {
      id: `push_${Date.now()}`,
      appId: notification.data.appId || 'unknown',
      appName: 'Push Notification',
      title: notification.notification.title,
      message: notification.notification.body,
      priority: 'normal',
      channels: ['PUSH'],
      read: false,
      createdAt: new Date().toISOString(),
      actions: notification.data.action ? [{
        id: 'action',
        label: 'View',
        type: 'button',
        data: notification.data
      }] : []
    };
    setMessages(prev => [newMessage, ...prev]);
  },
  onBackgroundNotification: (notification: PushNotificationData) => {
    console.log('Background notification:', notification);
    // Reload data when app comes to foreground
    loadData();
  },
  onNotificationAction: (notification: PushNotificationData) => {
    console.log('Notification action:', notification);
    // Handle deep linking or navigation
    if (notification.data.action === 'open_trade') {
      // Navigate to trade screen
      console.log('Opening trade:', notification.data.tradeId);
    }
  }
};
```

## Advanced Configuration

### App-Specific Push Subscriptions

Subscribe to push notifications for specific apps only:

```typescript
// Subscribe to pushes for all apps (default)
await dialectPushNotifications.subscribeToPush();

// Subscribe to pushes for specific app only
await dialectPushNotifications.subscribeToPush('specific-app-id');
```

### Notification Categories and Topics

Push notifications respect user subscription preferences:

* **Channel subscriptions**: Users must be subscribed to apps via channels (IN_APP, EMAIL, etc.)
* **Topic subscriptions**: If your app uses topics, push notifications will only be sent for subscribed topics
* **Push preference**: Users must specifically enable push notifications

### Custom Push Behavior

Configure push notification behavior:

```typescript
// Send push notification with custom configuration
const notificationData = {
  recipient: {
    type: 'subscriber',
    walletAddress: 'USER_WALLET_ADDRESS'
  },
  channels: ['PUSH', 'IN_APP'],
  message: {
    title: 'Custom Push Notification',
    body: 'This includes custom data and actions'
  },
  push: {
    playNotificationSound: true,    // Play sound (default: true)
    showNotification: true          // Show UI notification (default: true)
  },
  data: {
    action: 'custom_action',
    deepLink: '/custom-path',
    customField: 'custom-value'
  }
};
```

## Testing

### Mock Data

The push notifications service includes comprehensive mock data for development:

- **FCM Tokens**: Mock token generation for testing
- **Device IDs**: Unique device identifier generation
- **Local Notifications**: Browser notification API for testing

### Test Interface

Use the dashboard at `/dialect-dashboard` to test all features:

- Request notification permissions
- Initialize push notifications
- Test local notifications with different types
- View push notification status and device information

## Troubleshooting

### Common Issues

**Push notifications not received:**

* Verify FCM token is valid and current
* Check if user is subscribed to push notifications via Dialect
* Ensure app has notification permissions
* Verify Firebase project configuration

**Authentication errors:**

* Ensure JWT token is valid and not expired
* Verify client key is correct
* Check if user has proper permissions

**iOS-specific issues:**

* Verify APNs certificate is properly configured in Firebase
* Check iOS notification permissions
* Ensure app is properly signed for push notifications

## Best Practices

### User Experience

* Request push permission at the right moment (not immediately on app launch)
* Clearly explain the value of push notifications to users
* Provide easy opt-out options and handle permission denials gracefully

### Technical Implementation

* Keep FCM tokens updated when they change
* Handle token refresh properly
* Implement proper error handling for network failures
* Use unique device IDs for better device management

## Next Steps

With push notifications integrated, you have a complete notification system:

1. **[User Management](DIALECT_USER_MANAGEMENT.md)** - Manage user subscriptions and preferences
2. **[Notification History](DIALECT_NOTIFICATIONS_API.md)** - Retrieve and display notification history
3. **[Authentication](DIALECT_API_REFERENCE.md)** - Handle user authentication flows

Your users can now receive notifications via in-app messages, email, and push notifications across all their devices!

## Changelog

### Version 1.0.0
- Initial push notifications implementation
- FCM token management and updates
- Push subscription and unsubscription
- Cross-platform notification handling
- Local notification testing
- Deep linking and action handling
- Permission management
- Device ID generation
- Comprehensive testing interface

Your push notification system is now complete with full cross-platform support! 🎉
