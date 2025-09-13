"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Bell, 
  BellOff, 
  Mail, 
  MessageSquare, 
  Smartphone, 
  Settings,
  Users,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { dialectUserManagement, UserSubscription, ChannelSubscription, TopicSubscription } from '@/lib/dialect-user-management';

interface DialectUserSubscriptionsProps {
  className?: string;
}

export function DialectUserSubscriptions({ className }: DialectUserSubscriptionsProps) {
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dialectUserManagement.getUserSubscriptions();
      setSubscriptions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleChannelToggle = async (
    appId: string,
    channel: string,
    currentState: boolean
  ) => {
    try {
      setActionLoading(`${appId}-${channel}`);
      
      let result;
      if (currentState) {
        // Unsubscribe from specific channel
        result = await dialectUserManagement.unsubscribeFromChannels(appId, [channel]);
      } else {
        // Subscribe to specific channel
        result = await dialectUserManagement.subscribeToChannels(appId, [channel]);
      }

      if (result.success) {
        // Reload subscriptions to reflect changes
        await loadSubscriptions();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update channel subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleTopicToggle = async (
    topicId: string,
    currentState: boolean
  ) => {
    try {
      setActionLoading(`topic-${topicId}`);
      
      let result;
      if (currentState) {
        result = await dialectUserManagement.unsubscribeFromTopic(topicId);
      } else {
        result = await dialectUserManagement.subscribeToTopic(topicId);
      }

      if (result.success) {
        // Reload subscriptions to reflect changes
        await loadSubscriptions();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update topic subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAppToggle = async (appId: string, currentState: boolean) => {
    try {
      setActionLoading(`app-${appId}`);
      
      let result;
      if (currentState) {
        // Unsubscribe from entire app
        result = await dialectUserManagement.unsubscribeFromChannels(appId);
      } else {
        // Subscribe to app with default channels
        result = await dialectUserManagement.subscribeToChannels(appId, ['IN_APP']);
      }

      if (result.success) {
        await loadSubscriptions();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update app subscription');
    } finally {
      setActionLoading(null);
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'IN_APP':
        return <Bell className="h-4 w-4" />;
      case 'EMAIL':
        return <Mail className="h-4 w-4" />;
      case 'TELEGRAM':
        return <MessageSquare className="h-4 w-4" />;
      case 'PUSH':
        return <Smartphone className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const getChannelStatus = (channel: ChannelSubscription) => {
    if (!channel.subscribed) {
      return <Badge variant="outline" className="text-gray-500">Disabled</Badge>;
    }
    
    if (channel.verified === false) {
      return <Badge variant="destructive">Unverified</Badge>;
    }
    
    return <Badge variant="default" className="bg-green-500">Active</Badge>;
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Notification Subscriptions
          </CardTitle>
          <CardDescription>
            Manage your notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading subscriptions...</span>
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
            <Users className="h-5 w-5" />
            Notification Subscriptions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={loadSubscriptions} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Notification Subscriptions
          </CardTitle>
          <CardDescription>
            Manage your notification preferences and channels
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {subscriptions.length === 0 ? (
            <div className="text-center py-8">
              <BellOff className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                No Subscriptions
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                You haven't subscribed to any apps yet.
              </p>
            </div>
          ) : (
            subscriptions.map((subscription) => (
              <div key={subscription.id} className="border rounded-lg p-4 space-y-4">
                {/* App Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{subscription.appName}</h3>
                    <p className="text-sm text-gray-500">
                      App ID: {subscription.appId}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {subscription.subscribed ? (
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Subscribed
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <XCircle className="h-3 w-3 mr-1" />
                        Not Subscribed
                      </Badge>
                    )}
                    <Switch
                      checked={subscription.subscribed}
                      onCheckedChange={() => handleAppToggle(subscription.appId, subscription.subscribed)}
                      disabled={actionLoading === `app-${subscription.appId}`}
                    />
                  </div>
                </div>

                {/* Channels */}
                {subscription.subscribed && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300">
                      Notification Channels
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {subscription.channels.map((channel) => (
                        <div
                          key={channel.channel}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            {getChannelIcon(channel.channel)}
                            <div>
                              <p className="font-medium text-sm">{channel.channel}</p>
                              {channel.address && (
                                <p className="text-xs text-gray-500">{channel.address}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getChannelStatus(channel)}
                            <Switch
                              checked={channel.subscribed}
                              onCheckedChange={() => 
                                handleChannelToggle(subscription.appId, channel.channel, channel.subscribed)
                              }
                              disabled={actionLoading === `${subscription.appId}-${channel.channel}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Topics */}
                {subscription.subscribed && subscription.topics.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300">
                      Notification Topics
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {subscription.topics.map((topic) => (
                        <div
                          key={topic.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-sm">{topic.name}</p>
                            {topic.description && (
                              <p className="text-xs text-gray-500">{topic.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {topic.subscribed ? (
                              <Badge variant="default" className="bg-blue-500">Active</Badge>
                            ) : (
                              <Badge variant="outline">Inactive</Badge>
                            )}
                            <Switch
                              checked={topic.subscribed}
                              onCheckedChange={() => handleTopicToggle(topic.id, topic.subscribed)}
                              disabled={actionLoading === `topic-${topic.id}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Loading indicator for actions */}
                {actionLoading && actionLoading.startsWith(subscription.appId) && (
                  <div className="flex items-center justify-center py-2">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span className="text-sm text-gray-500">Updating...</span>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
