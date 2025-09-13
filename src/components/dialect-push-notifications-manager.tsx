"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Bell, 
  BellOff, 
  Smartphone, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Settings,
  TestTube,
  Shield,
  Wifi,
  WifiOff
} from 'lucide-react';
import { 
  dialectPushNotifications, 
  PushNotificationData,
  PushNotificationHandler 
} from '@/lib/dialect-push-notifications';

interface DialectPushNotificationsManagerProps {
  className?: string;
}

export function DialectPushNotificationsManager({ className }: DialectPushNotificationsManagerProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testNotifications, setTestNotifications] = useState<PushNotificationData[]>([]);

  useEffect(() => {
    checkInitialStatus();
  }, []);

  const checkInitialStatus = async () => {
    try {
      const status = dialectPushNotifications.getSubscriptionStatus();
      setDeviceId(status.deviceId);
      setIsInitialized(status.isInitialized);
      
      // Check notification permission
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPermissionGranted(Notification.permission === 'granted');
      }
    } catch (error) {
      console.error('Failed to check initial status:', error);
    }
  };

  const requestPermission = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await dialectPushNotifications.requestNotificationPermission();
      setPermissionGranted(result.granted);
      
      if (result.granted) {
        await initializePushNotifications();
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to request permission');
    } finally {
      setLoading(false);
    }
  };

  const initializePushNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get FCM token
      const token = await dialectPushNotifications.getFCMToken();
      if (!token) {
        throw new Error('Failed to get FCM token');
      }
      
      setFcmToken(token);
      
      // Mock JWT token for demo (in real app, this would come from authentication)
      const mockJwtToken = 'mock_jwt_token_for_demo';
      
      // Set up push notification handlers
      const handlers: PushNotificationHandler = {
        onForegroundNotification: (notification: PushNotificationData) => {
          console.log('Foreground notification received:', notification);
          setTestNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
        },
        onBackgroundNotification: (notification: PushNotificationData) => {
          console.log('Background notification received:', notification);
          setTestNotifications(prev => [notification, ...prev.slice(0, 9)]);
        },
        onNotificationAction: (notification: PushNotificationData) => {
          console.log('Notification action triggered:', notification);
          // Handle deep linking or navigation
          if (notification.data.action === 'open_trade') {
            console.log('Opening trade:', notification.data.tradeId);
          }
        }
      };

      // Initialize push notifications
      const result = await dialectPushNotifications.initialize(token, mockJwtToken, handlers);
      
      if (result.success) {
        setIsInitialized(true);
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to initialize push notifications');
    } finally {
      setLoading(false);
    }
  };

  const testLocalNotification = () => {
    dialectPushNotifications.showLocalNotification(
      'Test Push Notification',
      'This is a test push notification from Dialect Push Manager',
      {
        action: 'test',
        appId: 'test-app',
        notificationId: 'test-notification',
        timestamp: new Date().toISOString()
      }
    );
  };

  const testTradeNotification = () => {
    dialectPushNotifications.showLocalNotification(
      'Trade Executed! 📈',
      'Your buy order for 10 SOL has been executed at $142.50',
      {
        action: 'open_trade',
        tradeId: '123',
        amount: '10',
        price: '142.50',
        appId: 'trading-app',
        notificationId: 'trade-notification'
      }
    );
  };

  const testPriceAlert = () => {
    dialectPushNotifications.showLocalNotification(
      'Price Alert! 🚨',
      'SOL reached your target price of $150',
      {
        action: 'view_price',
        symbol: 'SOL',
        price: '150',
        appId: 'price-tracker',
        notificationId: 'price-alert'
      }
    );
  };

  const clearTestNotifications = () => {
    setTestNotifications([]);
  };

  const getPermissionStatus = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { status: 'unsupported', message: 'Notifications not supported' };
    }
    
    switch (Notification.permission) {
      case 'granted':
        return { status: 'granted', message: 'Notifications enabled' };
      case 'denied':
        return { status: 'denied', message: 'Notifications blocked' };
      case 'default':
        return { status: 'default', message: 'Permission not requested' };
      default:
        return { status: 'unknown', message: 'Unknown status' };
    }
  };

  const permissionStatus = getPermissionStatus();

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Push Notifications Manager
        </CardTitle>
        <CardDescription>
          Manage push notification settings and test notification delivery
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className={`w-3 h-3 rounded-full ${
              permissionStatus.status === 'granted' ? 'bg-green-500' : 
              permissionStatus.status === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
            }`}></div>
            <div>
              <p className="font-medium text-sm">Permission</p>
              <p className="text-xs text-gray-600">{permissionStatus.message}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className={`w-3 h-3 rounded-full ${isInitialized ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <div>
              <p className="font-medium text-sm">Initialized</p>
              <p className="text-xs text-gray-600">
                {isInitialized ? 'Push notifications ready' : 'Not initialized'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className={`w-3 h-3 rounded-full ${fcmToken ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <div>
              <p className="font-medium text-sm">FCM Token</p>
              <p className="text-xs text-gray-600">
                {fcmToken ? 'Token available' : 'No token'}
              </p>
            </div>
          </div>
        </div>

        {/* Device Information */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Device Information</h4>
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Device ID:</p>
            <p className="text-sm font-mono break-all">{deviceId}</p>
            {fcmToken && (
              <>
                <p className="text-xs text-gray-600 mb-1 mt-2">FCM Token:</p>
                <p className="text-sm font-mono break-all">{fcmToken}</p>
              </>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {!permissionGranted ? (
            <Button
              onClick={requestPermission}
              disabled={loading}
              className="w-full gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
              Request Notification Permission
            </Button>
          ) : !isInitialized ? (
            <Button
              onClick={initializePushNotifications}
              disabled={loading}
              className="w-full gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Settings className="h-4 w-4" />
              )}
              Initialize Push Notifications
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Push notifications are ready!</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testLocalNotification}
                  className="gap-2"
                >
                  <TestTube className="h-4 w-4" />
                  Test Basic
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testTradeNotification}
                  className="gap-2"
                >
                  <TestTube className="h-4 w-4" />
                  Test Trade
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testPriceAlert}
                  className="gap-2"
                >
                  <TestTube className="h-4 w-4" />
                  Test Alert
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Test Notifications */}
        {testNotifications.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Recent Test Notifications</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearTestNotifications}
                className="text-xs"
              >
                Clear
              </Button>
            </div>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {testNotifications.map((notification, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-lg bg-gray-50 dark:bg-gray-800"
                >
                  <div className="flex items-start gap-2">
                    <Bell className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{notification.notification.title}</p>
                      <p className="text-xs text-gray-600 mb-2">{notification.notification.body}</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(notification.data).map(([key, value]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            {key}: {String(value)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Best Practices */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Best Practices</h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-green-600 mt-0.5" />
              <p>Request permission at the right moment, not immediately on app launch</p>
            </div>
            <div className="flex items-start gap-2">
              <Bell className="h-4 w-4 text-blue-600 mt-0.5" />
              <p>Clearly explain the value of push notifications to users</p>
            </div>
            <div className="flex items-start gap-2">
              <Settings className="h-4 w-4 text-purple-600 mt-0.5" />
              <p>Provide easy opt-out options and handle permission denials gracefully</p>
            </div>
            <div className="flex items-start gap-2">
              <Wifi className="h-4 w-4 text-orange-600 mt-0.5" />
              <p>Keep FCM tokens updated and handle token refresh properly</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
