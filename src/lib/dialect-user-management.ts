/**
 * Dialect User Management Service
 * Handles user subscriptions, channel management, and topic preferences
 */

import { DataServiceApiFactory } from '@dialectlabs/sdk';
import { dialectApiClient } from './dialect-api-client';

export interface UserSubscription {
  id: string;
  appId: string;
  appName: string;
  subscribed: boolean;
  channels: ChannelSubscription[];
  topics: TopicSubscription[];
}

export interface ChannelSubscription {
  channel: 'IN_APP' | 'EMAIL' | 'TELEGRAM' | 'PUSH';
  subscribed: boolean;
  verified?: boolean;
  address?: string;
}

export interface TopicSubscription {
  id: string;
  name: string;
  slug: string;
  subscribed: boolean;
  description?: string;
}

export interface UserAddress {
  id: string;
  type: 'EMAIL' | 'TELEGRAM';
  value: string;
  verified: boolean;
  createdAt: string;
}

export interface SubscriberInfo {
  walletAddress: string;
  subscribedAt?: string;
  lastActive?: string;
}

export class DialectUserManagement {
  private api: any;

  constructor() {
    this.api = DataServiceApiFactory.create({
      environment: 'production',
    });
  }

  /**
   * Get all apps and subscription status for the current user
   */
  async getUserSubscriptions(): Promise<UserSubscription[]> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        console.warn('API key not found, returning mock data');
        return this.getMockUserSubscriptions();
      }

      // This would typically use JWT authentication for user-specific data
      // For now, we'll use the API key approach for app-level data
      const response = await fetch('https://alerts-api.dial.to/v2/apps', {
        method: 'GET',
        headers: {
          'x-dialect-api-key': apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user subscriptions: ${response.status}`);
      }

      const data = await response.json();
      return this.transformAppsResponse(data);
    } catch (error) {
      console.error('Error fetching user subscriptions:', error);
      return this.getMockUserSubscriptions();
    }
  }

  /**
   * Get all subscribers for the current app (app owner perspective)
   */
  async getAppSubscribers(offset = 0, limit = 100): Promise<SubscriberInfo[]> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      const appId = process.env.NEXT_PUBLIC_DIALECT_APP_ID;
      
      if (!apiKey || !appId) {
        console.warn('API credentials not found, returning mock data');
        return this.getMockSubscribers();
      }

      const response = await fetch(
        `https://alerts-api.dial.to/v2/${appId}/subscribers?offset=${offset}&limit=${limit}`,
        {
          method: 'GET',
          headers: {
            'x-dialect-api-key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch subscribers: ${response.status}`);
      }

      const data = await response.json();
      return data.subscribers || [];
    } catch (error) {
      console.error('Error fetching subscribers:', error);
      return this.getMockSubscribers();
    }
  }

  /**
   * Subscribe user to specific channels
   */
  async subscribeToChannels(
    appId: string,
    channels: string[] = ['IN_APP']
  ): Promise<{ success: boolean; message: string }> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const response = await fetch('https://alerts-api.dial.to/v2/subscribe', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appId,
          channel: channels,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Subscription failed: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: `Successfully subscribed to ${channels.join(', ')}`,
      };
    } catch (error) {
      console.error('Error subscribing to channels:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Subscription failed',
      };
    }
  }

  /**
   * Unsubscribe user from specific channels or app
   */
  async unsubscribeFromChannels(
    appId: string,
    channels?: string[]
  ): Promise<{ success: boolean; message: string }> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const payload: any = { appId };
      if (channels) {
        payload.channel = channels;
      }

      const response = await fetch('https://alerts-api.dial.to/v2/unsubscribe', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Unsubscription failed: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const action = channels ? `channels ${channels.join(', ')}` : 'app';
      return {
        success: true,
        message: `Successfully unsubscribed from ${action}`,
      };
    } catch (error) {
      console.error('Error unsubscribing from channels:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unsubscription failed',
      };
    }
  }

  /**
   * Subscribe to a specific topic
   */
  async subscribeToTopic(topicId: string): Promise<{ success: boolean; message: string }> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const response = await fetch('https://alerts-api.dial.to/v2/topics/subscribe', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topicId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Topic subscription failed: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Successfully subscribed to topic',
      };
    } catch (error) {
      console.error('Error subscribing to topic:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Topic subscription failed',
      };
    }
  }

  /**
   * Unsubscribe from a specific topic
   */
  async unsubscribeFromTopic(topicId: string): Promise<{ success: boolean; message: string }> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const response = await fetch('https://alerts-api.dial.to/v2/topics/unsubscribe', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topicId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Topic unsubscription failed: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Successfully unsubscribed from topic',
      };
    } catch (error) {
      console.error('Error unsubscribing from topic:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Topic unsubscription failed',
      };
    }
  }

  /**
   * Get all available topics for an app
   */
  async getAppTopics(appId: string): Promise<TopicSubscription[]> {
    try {
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      if (!apiKey) {
        console.warn('API key not found, returning mock topics');
        return this.getMockTopics();
      }

      const response = await fetch(
        `https://alerts-api.dial.to/v2/topics?appId=${appId}`,
        {
          method: 'GET',
          headers: {
            'x-dialect-api-key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch topics: ${response.status}`);
      }

      const data = await response.json();
      return this.transformTopicsResponse(data, appId);
    } catch (error) {
      console.error('Error fetching topics:', error);
      return this.getMockTopics();
    }
  }

  // Helper methods for data transformation
  private transformAppsResponse(data: any): UserSubscription[] {
    if (!data.apps || !Array.isArray(data.apps)) {
      return [];
    }

    return data.apps.map((app: any) => ({
      id: app.id,
      appId: app.id,
      appName: app.name || 'Unknown App',
      subscribed: app.subscribed || false,
      channels: app.channels || [],
      topics: app.topics || [],
    }));
  }

  private transformTopicsResponse(data: any, appId: string): TopicSubscription[] {
    if (!data.byApp || !data.byApp[appId] || !data.byApp[appId].items) {
      return [];
    }

    return data.byApp[appId].items.map((topic: any) => ({
      id: topic.id,
      name: topic.name,
      slug: topic.slug,
      subscribed: topic.subscribed || false,
      description: topic.description,
    }));
  }

  // Mock data methods for development/testing
  private getMockUserSubscriptions(): UserSubscription[] {
    return [
      {
        id: 'mock-app-1',
        appId: 'mock-app-1',
        appName: 'Alerts Tutorial App',
        subscribed: true,
        channels: [
          { channel: 'IN_APP', subscribed: true, verified: true },
          { channel: 'EMAIL', subscribed: false, verified: false },
          { channel: 'TELEGRAM', subscribed: false, verified: false },
          { channel: 'PUSH', subscribed: false, verified: false },
        ],
        topics: [
          { id: 'transactions', name: 'Transaction Alerts', slug: 'transactions', subscribed: true },
          { id: 'price-alerts', name: 'Price Alerts', slug: 'price-alerts', subscribed: false },
          { id: 'governance', name: 'Governance Updates', slug: 'governance', subscribed: false },
        ],
      },
    ];
  }

  private getMockSubscribers(): SubscriberInfo[] {
    return [
      { walletAddress: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7' },
      { walletAddress: '6CxnSjtasq5Tzwb4b93AhLofXtiDvMpQ2vTkWdSZqTH7' },
      { walletAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM' },
    ];
  }

  private getMockTopics(): TopicSubscription[] {
    return [
      { id: 'transactions', name: 'Transaction Alerts', slug: 'transactions', subscribed: true },
      { id: 'price-alerts', name: 'Price Alerts', slug: 'price-alerts', subscribed: false },
      { id: 'liquidation-warnings', name: 'Liquidation Warnings', slug: 'liquidation-warnings', subscribed: true },
      { id: 'governance', name: 'Governance Updates', slug: 'governance', subscribed: false },
      { id: 'staking-rewards', name: 'Staking Rewards', slug: 'staking-rewards', subscribed: false },
      { id: 'nft-drops', name: 'NFT Drops', slug: 'nft-drops', subscribed: false },
      { id: 'defi-opportunities', name: 'DeFi Opportunities', slug: 'defi-opportunities', subscribed: false },
      { id: 'security-alerts', name: 'Security Alerts', slug: 'security-alerts', subscribed: true },
    ];
  }
}

// Export singleton instance
export const dialectUserManagement = new DialectUserManagement();
