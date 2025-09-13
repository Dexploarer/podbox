/**
 * Dialect Push Notifications Service
 * Handles FCM token management, push subscriptions, and notification handling
 */

export interface PushNotificationData {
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

export interface PushSubscriptionRequest {
  fcmToken: string;
  deviceId?: string;
  appId?: string;
}

export interface PushNotificationHandler {
  onForegroundNotification: (notification: PushNotificationData) => void;
  onBackgroundNotification: (notification: PushNotificationData) => void;
  onNotificationAction: (notification: PushNotificationData) => void;
}

export class DialectPushNotifications {
  private apiKey: string;
  private clientKey: string;
  private jwtToken: string | null = null;
  private fcmToken: string | null = null;
  private deviceId: string;
  private handlers: PushNotificationHandler | null = null;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY || '';
    this.clientKey = process.env.NEXT_PUBLIC_DIALECT_CLIENT_KEY || '';
    this.deviceId = this.generateDeviceId();
  }

  /**
   * Initialize push notifications with FCM token and JWT
   */
  async initialize(fcmToken: string, jwtToken: string, handlers: PushNotificationHandler): Promise<{ success: boolean; message: string }> {
    try {
      this.fcmToken = fcmToken;
      this.jwtToken = jwtToken;
      this.handlers = handlers;

      // Subscribe to push notifications
      const result = await this.subscribeToPush();
      return result;
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to initialize push notifications',
      };
    }
  }

  /**
   * Subscribe to push notifications
   */
  async subscribeToPush(appId?: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.fcmToken || !this.jwtToken) {
        return {
          success: false,
          message: 'FCM token and JWT token are required',
        };
      }

      const payload: PushSubscriptionRequest = {
        fcmToken: this.fcmToken,
        deviceId: this.deviceId,
      };

      if (appId) {
        payload.appId = appId;
      }

      const response = await fetch('https://alerts-api.dial.to/v2/push/subscribe', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.jwtToken}`,
          'X-Dialect-Client-Key': this.clientKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to subscribe to push notifications: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Successfully subscribed to push notifications',
      };
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to subscribe to push notifications',
      };
    }
  }

  /**
   * Unsubscribe from push notifications
   */
  async unsubscribeFromPush(appId?: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.fcmToken || !this.jwtToken) {
        return {
          success: false,
          message: 'FCM token and JWT token are required',
        };
      }

      const payload: PushSubscriptionRequest = {
        fcmToken: this.fcmToken,
        deviceId: this.deviceId,
      };

      if (appId) {
        payload.appId = appId;
      }

      const response = await fetch('https://alerts-api.dial.to/v2/push/unsubscribe', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.jwtToken}`,
          'X-Dialect-Client-Key': this.clientKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to unsubscribe from push notifications: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Successfully unsubscribed from push notifications',
      };
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to unsubscribe from push notifications',
      };
    }
  }

  /**
   * Handle incoming push notification (foreground)
   */
  handleForegroundNotification(notification: PushNotificationData): void {
    console.log('Foreground notification received:', notification);
    
    if (this.handlers?.onForegroundNotification) {
      this.handlers.onForegroundNotification(notification);
    }
  }

  /**
   * Handle incoming push notification (background)
   */
  handleBackgroundNotification(notification: PushNotificationData): void {
    console.log('Background notification received:', notification);
    
    if (this.handlers?.onBackgroundNotification) {
      this.handlers.onBackgroundNotification(notification);
    }
  }

  /**
   * Handle notification action/tap
   */
  handleNotificationAction(notification: PushNotificationData): void {
    console.log('Notification action triggered:', notification);
    
    if (this.handlers?.onNotificationAction) {
      this.handlers.onNotificationAction(notification);
    }
  }

  /**
   * Get FCM token (mock implementation for web)
   */
  async getFCMToken(): Promise<string | null> {
    try {
      // In a real implementation, this would use Firebase SDK
      // For now, we'll return a mock token
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        // Check if we have a stored token
        const storedToken = localStorage.getItem('dialect_fcm_token');
        if (storedToken) {
          return storedToken;
        }

        // Generate a mock FCM token
        const mockToken = `mock_fcm_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('dialect_fcm_token', mockToken);
        return mockToken;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to get FCM token:', error);
      return null;
    }
  }

  /**
   * Request notification permissions
   */
  async requestNotificationPermission(): Promise<{ granted: boolean; message: string }> {
    try {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        return {
          granted: false,
          message: 'Notifications are not supported in this browser',
        };
      }

      if (Notification.permission === 'granted') {
        return {
          granted: true,
          message: 'Notification permission already granted',
        };
      }

      if (Notification.permission === 'denied') {
        return {
          granted: false,
          message: 'Notification permission denied',
        };
      }

      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        return {
          granted: true,
          message: 'Notification permission granted',
        };
      } else {
        return {
          granted: false,
          message: 'Notification permission denied',
        };
      }
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return {
        granted: false,
        message: error instanceof Error ? error.message : 'Failed to request notification permission',
      };
    }
  }

  /**
   * Show local notification (for testing)
   */
  showLocalNotification(title: string, body: string, data?: any): void {
    try {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        console.warn('Notifications are not supported in this browser');
        return;
      }

      if (Notification.permission !== 'granted') {
        console.warn('Notification permission not granted');
        return;
      }

      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        data,
        tag: 'dialect-notification',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
        
        // Handle notification action
        if (data) {
          this.handleNotificationAction({
            notification: { title, body },
            data,
          });
        }
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
    } catch (error) {
      console.error('Failed to show local notification:', error);
    }
  }

  /**
   * Generate unique device ID
   */
  private generateDeviceId(): string {
    try {
      // Try to get existing device ID from localStorage
      let deviceId = localStorage.getItem('dialect_device_id');
      
      if (!deviceId) {
        // Generate new device ID
        deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('dialect_device_id', deviceId);
      }
      
      return deviceId;
    } catch (error) {
      // Fallback to session-based ID
      return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
  }

  /**
   * Update FCM token
   */
  async updateFCMToken(newToken: string): Promise<{ success: boolean; message: string }> {
    try {
      const oldToken = this.fcmToken;
      this.fcmToken = newToken;

      // Unsubscribe with old token
      if (oldToken && this.jwtToken) {
        await this.unsubscribeFromPush();
      }

      // Subscribe with new token
      if (this.jwtToken) {
        const result = await this.subscribeToPush();
        return result;
      }

      return {
        success: true,
        message: 'FCM token updated successfully',
      };
    } catch (error) {
      console.error('Failed to update FCM token:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update FCM token',
      };
    }
  }

  /**
   * Get current subscription status
   */
  getSubscriptionStatus(): {
    hasFCMToken: boolean;
    hasJWTToken: boolean;
    deviceId: string;
    isInitialized: boolean;
  } {
    return {
      hasFCMToken: !!this.fcmToken,
      hasJWTToken: !!this.jwtToken,
      deviceId: this.deviceId,
      isInitialized: !!(this.fcmToken && this.jwtToken && this.handlers),
    };
  }
}

// Export singleton instance
export const dialectPushNotifications = new DialectPushNotifications();
