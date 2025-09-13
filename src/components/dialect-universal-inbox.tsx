"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Inbox, 
  Search, 
  Loader2, 
  AlertCircle,
  Bell,
  BellOff,
  ExternalLink,
  Check,
  X,
  Filter,
  Star,
  Users,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { 
  dialectUniversalInbox, 
  UniversalApp, 
  UniversalMessage, 
  MessageHistorySummary 
} from '@/lib/dialect-universal-inbox';
import { 
  dialectPushNotifications, 
  PushNotificationData,
  PushNotificationHandler 
} from '@/lib/dialect-push-notifications';

interface DialectUniversalInboxProps {
  className?: string;
}

export function DialectUniversalInbox({ className }: DialectUniversalInboxProps) {
  const [activeTab, setActiveTab] = useState<'inbox' | 'discover'>('inbox');
  const [messages, setMessages] = useState<UniversalMessage[]>([]);
  const [apps, setApps] = useState<UniversalApp[]>([]);
  const [summary, setSummary] = useState<MessageHistorySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterApp, setFilterApp] = useState<string>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  useEffect(() => {
    loadData();
    initializePushNotifications();
  }, []);

  const initializePushNotifications = async () => {
    try {
      // Request notification permission
      const permissionResult = await dialectPushNotifications.requestNotificationPermission();
      if (permissionResult.granted) {
        // Get FCM token
        const fcmToken = await dialectPushNotifications.getFCMToken();
        if (fcmToken) {
          // Mock JWT token for demo (in real app, this would come from authentication)
          const mockJwtToken = 'mock_jwt_token_for_demo';
          
          // Set up push notification handlers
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

          // Initialize push notifications
          const result = await dialectPushNotifications.initialize(fcmToken, mockJwtToken, handlers);
          setPushEnabled(result.success);
        }
      }
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
    }
  };

  const loadData = async (cursor?: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const [messagesResult, appsData, summaryData] = await Promise.all([
        dialectUniversalInbox.getMessageHistory(25, 0, undefined, cursor),
        dialectUniversalInbox.discoverApps(),
        dialectUniversalInbox.getMessageHistorySummary(),
      ]);
      
      if (cursor) {
        // Append to existing messages for pagination
        setMessages(prev => [...prev, ...messagesResult.messages]);
      } else {
        // Replace messages for initial load
        setMessages(messagesResult.messages);
      }
      
      setApps(appsData);
      setSummary(summaryData);
      setHasMore(messagesResult.hasMore);
      setNextCursor(messagesResult.nextCursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadMoreMessages = () => {
    if (hasMore && nextCursor && !loading) {
      loadData(nextCursor);
    }
  };

  const handleMarkAsRead = async (messageIds?: string[], appId?: string) => {
    try {
      setActionLoading('mark-read');
      const result = await dialectUniversalInbox.markMessagesAsRead(messageIds, appId);
      
      if (result.success) {
        if (messageIds && messageIds.length > 0) {
          // Update specific messages
          setMessages(prev => prev.map(msg => 
            messageIds.includes(msg.id) ? { ...msg, read: true } : msg
          ));
        } else {
          // Mark all messages as read
          setMessages(prev => prev.map(msg => ({ ...msg, read: true })));
        }
        
        // Reload summary
        const newSummary = await dialectUniversalInbox.getMessageHistorySummary();
        setSummary(newSummary);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark messages as read');
    } finally {
      setActionLoading(null);
    }
  };

  const handleClearHistory = async (appId?: string) => {
    try {
      setActionLoading('clear-history');
      const result = await dialectUniversalInbox.clearNotificationHistory(appId);
      
      if (result.success) {
        // Clear messages from state
        if (appId) {
          setMessages(prev => prev.filter(msg => msg.appId !== appId));
        } else {
          setMessages([]);
        }
        
        // Reload summary
        const newSummary = await dialectUniversalInbox.getMessageHistorySummary();
        setSummary(newSummary);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear notification history');
    } finally {
      setActionLoading(null);
    }
  };

  const handleTestPushNotification = () => {
    dialectPushNotifications.showLocalNotification(
      'Test Push Notification',
      'This is a test push notification from Dialect Universal Inbox',
      {
        action: 'test',
        appId: 'test-app',
        notificationId: 'test-notification'
      }
    );
  };

  const handleAppSubscription = async (appId: string, subscribed: boolean) => {
    try {
      setActionLoading(`app-${appId}`);
      
      let result;
      if (subscribed) {
        result = await dialectUniversalInbox.unsubscribeFromApp(appId);
      } else {
        result = await dialectUniversalInbox.subscribeToApp(appId);
      }
      
      if (result.success) {
        // Reload data
        await loadData();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const getAppIcon = (appName: string) => {
    const name = appName.toLowerCase();
    if (name.includes('jito')) return '⚡';
    if (name.includes('bonk')) return '🐕';
    if (name.includes('sanctum')) return '🏛️';
    if (name.includes('drift')) return '🌊';
    if (name.includes('magic')) return '🎩';
    return '📱';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'normal': return 'bg-blue-500';
      case 'low': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'defi': return <TrendingUp className="h-4 w-4" />;
      case 'nft': return <Star className="h-4 w-4" />;
      case 'staking': return <Users className="h-4 w-4" />;
      case 'trading': return <TrendingUp className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         msg.appName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterApp === 'all' || msg.appId === filterApp;
    return matchesSearch && matchesFilter;
  });

  const unreadMessages = filteredMessages.filter(msg => !msg.read);

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Inbox className="h-5 w-5" />
            Universal Inbox
          </CardTitle>
          <CardDescription>
            Your unified notification center across Web3
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading Universal Inbox...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Inbox className="h-5 w-5" />
            Universal Inbox
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={loadData} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-5 w-5" />
          Universal Inbox
        </CardTitle>
        <CardDescription>
          Your unified notification center across Web3
          {summary && (
            <span className="ml-2">
              • {summary.totalUnread} unread • {summary.totalMessages} total
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'inbox' | 'discover')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="inbox" className="flex items-center gap-2">
              <Inbox className="h-4 w-4" />
              Inbox
              {summary && summary.totalUnread > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {summary.totalUnread}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="discover" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Discover Apps
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inbox" className="space-y-4">
            {/* Search and Filter */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={filterApp}
                onChange={(e) => setFilterApp(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Apps</option>
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Messages */}
            {filteredMessages.length === 0 ? (
              <div className="text-center py-8">
                <Inbox className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                  {searchTerm || filterApp !== 'all' ? 'No matching messages' : 'No messages yet'}
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  {searchTerm || filterApp !== 'all' 
                    ? 'Try adjusting your search or filter'
                    : 'Subscribe to apps to start receiving notifications'
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Action buttons */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {pushEnabled && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleTestPushNotification}
                        className="gap-2"
                      >
                        <Bell className="h-4 w-4" />
                        Test Push
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClearHistory()}
                      disabled={actionLoading === 'clear-history'}
                      className="gap-2"
                    >
                      {actionLoading === 'clear-history' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                      Clear All
                    </Button>
                  </div>
                  
                  {unreadMessages.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkAsRead()}
                      disabled={actionLoading === 'mark-read'}
                      className="gap-2"
                    >
                      {actionLoading === 'mark-read' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Mark All as Read
                    </Button>
                  )}
                </div>

                {filteredMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      message.read 
                        ? 'bg-gray-50 dark:bg-gray-800' 
                        : 'bg-white dark:bg-gray-900 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-lg">
                          {getAppIcon(message.appName)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm truncate">{message.appName}</h4>
                          <Badge 
                            variant="default" 
                            className={`${getPriorityColor(message.priority)} text-white text-xs`}
                          >
                            {message.priority}
                          </Badge>
                          {!message.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                        <h3 className="font-semibold text-sm mb-1">{message.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {message.message}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>{new Date(message.createdAt).toLocaleString()}</span>
                          {message.topic && (
                            <Badge variant="outline" className="text-xs">
                              {message.topic}
                            </Badge>
                          )}
                        </div>
                        {message.actions && message.actions.length > 0 && (
                          <div className="flex gap-2 mt-3">
                            {message.actions.map((action) => (
                              <Button
                                key={action.id}
                                variant="outline"
                                size="sm"
                                className="gap-1"
                                onClick={() => {
                                  if (action.type === 'link' && action.url) {
                                    window.open(action.url, '_blank');
                                  }
                                }}
                              >
                                {action.label}
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead([message.id])}
                          disabled={actionLoading === `mark-read`}
                        >
                          {message.read ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <X className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Load more button */}
                {hasMore && (
                  <div className="flex justify-center pt-4">
                    <Button
                      variant="outline"
                      onClick={loadMoreMessages}
                      disabled={loading}
                      className="gap-2"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Inbox className="h-4 w-4" />
                      )}
                      Load More Messages
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="discover" className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Discover Web3 Apps</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Subscribe to apps you care about and get notifications in your Universal Inbox
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {apps.map((app) => (
                <Card key={app.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{getAppIcon(app.name)}</div>
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {app.name}
                          {app.verified && (
                            <Badge variant="default" className="bg-green-500 text-xs">
                              Verified
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {app.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {getCategoryIcon(app.category)}
                      <span className="capitalize">{app.category}</span>
                      <span>•</span>
                      <Users className="h-4 w-4" />
                      <span>{app.subscriberCount.toLocaleString()} subscribers</span>
                    </div>
                    
                    {app.topics.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-gray-700">Topics:</p>
                        <div className="flex flex-wrap gap-1">
                          {app.topics.slice(0, 3).map((topic) => (
                            <Badge key={topic.id} variant="outline" className="text-xs">
                              {topic.name}
                            </Badge>
                          ))}
                          {app.topics.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{app.topics.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    <Button
                      className="w-full gap-2"
                      variant="outline"
                      onClick={() => handleAppSubscription(app.id, false)}
                      disabled={actionLoading === `app-${app.id}`}
                    >
                      {actionLoading === `app-${app.id}` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Bell className="h-4 w-4" />
                      )}
                      Subscribe
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
