/**
 * Dialect Universal Inbox Service
 * Handles cross-app subscriptions, unified message history, and app discovery
 */

import { dialectApiClient } from './dialect-api-client';

export interface UniversalApp {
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

export interface UniversalTopic {
  id: string;
  name: string;
  description: string;
  slug: string;
  category: string;
}

export interface UniversalMessage {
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

export interface MessageAction {
  id: string;
  label: string;
  type: 'link' | 'button' | 'dismiss';
  url?: string;
  data?: Record<string, any>;
}

export interface MessageHistorySummary {
  totalUnread: number;
  totalMessages: number;
  unreadByApp: Record<string, number>;
  latestMessages: UniversalMessage[];
}

export class DialectUniversalInbox {
  private apiKey: string;
  private appId: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY || '';
    this.appId = process.env.NEXT_PUBLIC_DIALECT_APP_ID || '';
  }

  /**
   * Discover all available apps in the Universal Inbox ecosystem
   */
  async discoverApps(): Promise<UniversalApp[]> {
    try {
      if (!this.apiKey) {
        console.warn('API key not found, returning mock apps');
        return this.getMockApps();
      }

      const response = await fetch('https://alerts-api.dial.to/v2/apps', {
        method: 'GET',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to discover apps: ${response.status}`);
      }

      const data = await response.json();
      return this.transformAppsToUniversal(data.apps || []);
    } catch (error) {
      console.error('Error discovering apps:', error);
      return this.getMockApps();
    }
  }

  /**
   * Get unified message history across all subscribed apps
   */
  async getMessageHistory(
    limit = 50,
    offset = 0,
    appId?: string,
    cursor?: string
  ): Promise<{ messages: UniversalMessage[]; hasMore: boolean; nextCursor?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('API key not found, returning mock messages');
        const mockMessages = this.getMockMessages();
        return {
          messages: mockMessages,
          hasMore: false,
          nextCursor: undefined
        };
      }

      let url = `https://alerts-api.dial.to/v2/history?limit=${limit}`;
      if (cursor) {
        url += `&cursor=${cursor}`;
      } else if (offset > 0) {
        url += `&offset=${offset}`;
      }
      if (appId) {
        url += `&appId=${appId}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch message history: ${response.status}`);
      }

      const data = await response.json();
      return {
        messages: this.transformMessagesToUniversal(data.notifications || []),
        hasMore: data.hasMore || false,
        nextCursor: data.nextCursor
      };
    } catch (error) {
      console.error('Error fetching message history:', error);
      const mockMessages = this.getMockMessages();
      return {
        messages: mockMessages,
        hasMore: false,
        nextCursor: undefined
      };
    }
  }

  /**
   * Get message history summary with unread counts
   */
  async getMessageHistorySummary(): Promise<MessageHistorySummary> {
    try {
      if (!this.apiKey) {
        console.warn('API key not found, returning mock summary');
        return this.getMockSummary();
      }

      const response = await fetch('https://alerts-api.dial.to/v2/history/summary', {
        method: 'GET',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch message summary: ${response.status}`);
      }

      const data = await response.json();
      return this.transformSummaryToUniversal(data);
    } catch (error) {
      console.error('Error fetching message summary:', error);
      return this.getMockSummary();
    }
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(messageIds?: string[], appId?: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const payload: any = {};
      if (messageIds && messageIds.length > 0) {
        payload.messageIds = messageIds;
      }
      if (appId) {
        payload.appId = appId;
      }

      const response = await fetch('https://alerts-api.dial.to/v2/history/read', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to mark messages as read: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Messages marked as read successfully',
      };
    } catch (error) {
      console.error('Error marking messages as read:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to mark messages as read',
      };
    }
  }

  /**
   * Clear notification history
   */
  async clearNotificationHistory(appId?: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const payload: any = {};
      if (appId) {
        payload.appId = appId;
      }

      const response = await fetch('https://alerts-api.dial.to/v2/history/clear', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to clear notification history: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: 'Notification history cleared successfully',
      };
    } catch (error) {
      console.error('Error clearing notification history:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to clear notification history',
      };
    }
  }

  /**
   * Subscribe to an app in the Universal Inbox
   */
  async subscribeToApp(appId: string, channels: string[] = ['IN_APP']): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.apiKey) {
        return {
          success: false,
          message: 'API key not configured',
        };
      }

      const response = await fetch('https://alerts-api.dial.to/v2/subscribe', {
        method: 'POST',
        headers: {
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appId,
          channel: channels,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to subscribe to app: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: `Successfully subscribed to app`,
      };
    } catch (error) {
      console.error('Error subscribing to app:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to subscribe to app',
      };
    }
  }

  /**
   * Unsubscribe from an app in the Universal Inbox
   */
  async unsubscribeFromApp(appId: string, channels?: string[]): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.apiKey) {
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
          'x-dialect-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to unsubscribe from app: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      return {
        success: true,
        message: `Successfully unsubscribed from app`,
      };
    } catch (error) {
      console.error('Error unsubscribing from app:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to unsubscribe from app',
      };
    }
  }

  // Helper methods for data transformation
  private transformAppsToUniversal(apps: any[]): UniversalApp[] {
    return apps.map((app) => ({
      id: app.id,
      name: app.name || 'Unknown App',
      description: app.description || 'No description available',
      icon: app.icon,
      website: app.website,
      category: this.categorizeApp(app.name || ''),
      verified: app.verified || false,
      subscriberCount: app.subscriberCount || 0,
      topics: app.topics || [],
    }));
  }

  private transformMessagesToUniversal(messages: any[]): UniversalMessage[] {
    return messages.map((msg) => ({
      id: msg.id,
      appId: msg.appId,
      appName: msg.appName || 'Unknown App',
      appIcon: msg.appIcon,
      title: msg.title,
      message: msg.message,
      topic: msg.topic,
      priority: msg.priority || 'normal',
      channels: msg.channels || ['IN_APP'],
      read: msg.read || false,
      createdAt: msg.createdAt,
      actions: msg.actions || [],
    }));
  }

  private transformSummaryToUniversal(summary: any): MessageHistorySummary {
    return {
      totalUnread: summary.totalUnread || 0,
      totalMessages: summary.totalMessages || 0,
      unreadByApp: summary.unreadByApp || {},
      latestMessages: this.transformMessagesToUniversal(summary.latestMessages || []),
    };
  }

  private categorizeApp(appName: string): UniversalApp['category'] {
    const name = appName.toLowerCase();
    if (name.includes('defi') || name.includes('swap') || name.includes('lending')) return 'defi';
    if (name.includes('nft') || name.includes('collectible')) return 'nft';
    if (name.includes('game') || name.includes('gaming')) return 'gaming';
    if (name.includes('dao') || name.includes('governance')) return 'dao';
    if (name.includes('stake') || name.includes('validator')) return 'staking';
    if (name.includes('trade') || name.includes('exchange')) return 'trading';
    return 'other';
  }

  // Mock data methods for development/testing
  private getMockApps(): UniversalApp[] {
    return [
      {
        id: 'jito-mev',
        name: 'Jito MEV',
        description: 'Maximal Extractable Value rewards and MEV protection',
        category: 'defi',
        verified: true,
        subscriberCount: 15420,
        topics: [
          { id: 'mev-rewards', name: 'MEV Rewards', description: 'MEV reward notifications', slug: 'mev-rewards', category: 'rewards' },
          { id: 'protection', name: 'MEV Protection', description: 'MEV protection alerts', slug: 'protection', category: 'security' },
        ],
      },
      {
        id: 'bonk-community',
        name: 'Bonk Community',
        description: 'Official Bonk token community updates and announcements',
        category: 'other',
        verified: true,
        subscriberCount: 8930,
        topics: [
          { id: 'announcements', name: 'Announcements', description: 'Community announcements', slug: 'announcements', category: 'general' },
          { id: 'airdrops', name: 'Airdrops', description: 'Airdrop notifications', slug: 'airdrops', category: 'rewards' },
        ],
      },
      {
        id: 'sanctum-staking',
        name: 'Sanctum Staking',
        description: 'Liquid staking and validator rewards',
        category: 'staking',
        verified: true,
        subscriberCount: 6720,
        topics: [
          { id: 'staking-rewards', name: 'Staking Rewards', description: 'Staking reward notifications', slug: 'staking-rewards', category: 'rewards' },
          { id: 'validator-updates', name: 'Validator Updates', description: 'Validator performance updates', slug: 'validator-updates', category: 'updates' },
        ],
      },
      {
        id: 'drift-protocol',
        name: 'Drift Protocol',
        description: 'Decentralized perpetual trading platform',
        category: 'trading',
        verified: true,
        subscriberCount: 12340,
        topics: [
          { id: 'liquidation-alerts', name: 'Liquidation Alerts', description: 'Position liquidation warnings', slug: 'liquidation-alerts', category: 'trading' },
          { id: 'price-alerts', name: 'Price Alerts', description: 'Price movement notifications', slug: 'price-alerts', category: 'trading' },
        ],
      },
      {
        id: 'magic-eden',
        name: 'Magic Eden',
        description: 'NFT marketplace and collection updates',
        category: 'nft',
        verified: true,
        subscriberCount: 9870,
        topics: [
          { id: 'collection-drops', name: 'Collection Drops', description: 'New NFT collection launches', slug: 'collection-drops', category: 'nft' },
          { id: 'marketplace-updates', name: 'Marketplace Updates', description: 'Marketplace feature updates', slug: 'marketplace-updates', category: 'updates' },
        ],
      },
    ];
  }

  private getMockMessages(): UniversalMessage[] {
    return [
      {
        id: 'msg-1',
        appId: 'jito-mev',
        appName: 'Jito MEV',
        title: 'MEV Reward Earned',
        message: 'You earned 0.025 SOL in MEV rewards from your recent transaction.',
        topic: 'mev-rewards',
        priority: 'normal',
        channels: ['IN_APP'],
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
        actions: [
          { id: 'view-rewards', label: 'View Rewards', type: 'link', url: 'https://jito.wtf/rewards' },
        ],
      },
      {
        id: 'msg-2',
        appId: 'bonk-community',
        appName: 'Bonk Community',
        title: 'Community Airdrop',
        message: 'New BONK airdrop is now live! Claim your tokens before the deadline.',
        topic: 'airdrops',
        priority: 'high',
        channels: ['IN_APP'],
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        actions: [
          { id: 'claim-airdrop', label: 'Claim Airdrop', type: 'link', url: 'https://bonk.com/airdrop' },
        ],
      },
      {
        id: 'msg-3',
        appId: 'drift-protocol',
        appName: 'Drift Protocol',
        title: 'Liquidation Warning',
        message: 'Your SOL/USDC position is at risk of liquidation. Health factor: 1.15',
        topic: 'liquidation-alerts',
        priority: 'urgent',
        channels: ['IN_APP'],
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
        actions: [
          { id: 'manage-position', label: 'Manage Position', type: 'link', url: 'https://app.drift.trade/positions' },
        ],
      },
    ];
  }

  private getMockSummary(): MessageHistorySummary {
    return {
      totalUnread: 2,
      totalMessages: 3,
      unreadByApp: {
        'jito-mev': 1,
        'bonk-community': 1,
        'drift-protocol': 0,
      },
      latestMessages: this.getMockMessages(),
    };
  }
}

// Export singleton instance
export const dialectUniversalInbox = new DialectUniversalInbox();
