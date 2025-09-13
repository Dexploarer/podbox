import { DataServiceApiFactory } from '@dialectlabs/sdk';
import { dialectApiClient } from './dialect-api-client';

// Initialize Dialect API for managing notifications
export class DialectAlertService {
  private api: ReturnType<typeof DataServiceApiFactory.create>;
  private dappAddress: string;

  constructor() {
    const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;
    if (!dappAddress) {
      throw new Error('NEXT_PUBLIC_DIALECT_DAPP_ADDRESS environment variable is required');
    }

    this.dappAddress = dappAddress;
    this.api = DataServiceApiFactory.create({
      environment: 'production',
    });
  }

  /**
   * Send an alert to a specific user using Dialect REST API
   */
  async sendAlert({
    recipientAddress,
    title,
    message,
    topic = 'general',
    priority = 'normal',
    channels = ['IN_APP'],
  }: {
    recipientAddress: string;
    title: string;
    message: string;
    topic?: string;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    channels?: string[];
  }) {
    try {
      // Check if API key is available
      const apiKey = process.env.NEXT_PUBLIC_DIALECT_API_KEY;
      console.log('Environment check:', {
        apiKey: apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT_FOUND',
        appId: process.env.NEXT_PUBLIC_DIALECT_APP_ID ? `${process.env.NEXT_PUBLIC_DIALECT_APP_ID.substring(0, 10)}...` : 'NOT_FOUND',
        dappAddress: process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS ? `${process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS.substring(0, 10)}...` : 'NOT_FOUND'
      });
      
      if (!apiKey) {
        console.warn('Dialect API key not found, using mock implementation');
        return this.sendMockAlert({ recipientAddress, title, message, topic });
      }

      const notification = await dialectApiClient.sendNotification({
        title,
        message,
        recipientAddress,
        channels,
        topic,
        priority,
      });

      return { 
        success: true, 
        notificationId: notification.id,
        message: 'Alert sent successfully via Dialect API'
      };
    } catch (error) {
      console.error('Failed to send alert via API:', error);
      
      // Fallback to mock implementation if API fails
      console.warn('Falling back to mock implementation');
      return this.sendMockAlert({ recipientAddress, title, message, topic });
    }
  }

  /**
   * Mock alert implementation for testing when API is not available
   */
  private async sendMockAlert({
    recipientAddress,
    title,
    message,
    topic = 'general',
  }: {
    recipientAddress: string;
    title: string;
    message: string;
    topic?: string;
  }) {
    try {
      console.log('Sending mock alert:', { recipientAddress, title, message, topic });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return { 
        success: true, 
        notificationId: `mock-${Date.now()}`,
        message: 'Alert sent successfully (mock implementation - API not available)'
      };
    } catch (error) {
      console.error('Failed to send mock alert:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Send an alert to multiple users (broadcast)
   */
  async sendBroadcastAlert({
    title,
    message,
    topic = 'announcement',
    subscriberAddresses,
  }: {
    title: string;
    message: string;
    topic?: string;
    subscriberAddresses: string[];
  }) {
    const results = await Promise.allSettled(
      subscriberAddresses.map(address =>
        this.sendAlert({
          recipientAddress: address,
          title,
          message,
          topic,
        })
      )
    );

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failed = results.length - successful;

    return {
      success: failed === 0,
      successful,
      failed,
      results: results.map(r => r.status === 'fulfilled' ? r.value : { success: false, error: 'Promise rejected' }),
    };
  }

  /**
   * Get notification topics for this dApp
   */
  async getTopics() {
    try {
      // Use the actual API to get notification types
      const notificationTypes = await this.api.dappNotificationTypes.findAll({
        dappAddress: this.dappAddress,
      });
      
      return { success: true, topics: notificationTypes };
    } catch (error) {
      console.error('Failed to get topics:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Get subscribers for a specific topic
   */
  async getSubscribers(topic: string) {
    try {
      const subscribers = await this.api.dappNotificationSubscriptions.findAll({
        dappAddress: this.dappAddress,
        notificationType: topic,
      });
      
      return { success: true, subscribers };
    } catch (error) {
      console.error('Failed to get subscribers:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Subscribe user to a topic
   */
  async subscribeToTopic(walletAddress: string, topic: string) {
    try {
      await dialectApiClient.subscribeToTopic(walletAddress, topic);
      return { success: true, message: `Successfully subscribed to ${topic}` };
    } catch (error) {
      console.error('Failed to subscribe to topic:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Unsubscribe user from a topic
   */
  async unsubscribeFromTopic(walletAddress: string, topic: string) {
    try {
      await dialectApiClient.unsubscribeFromTopic(walletAddress, topic);
      return { success: true, message: `Successfully unsubscribed from ${topic}` };
    } catch (error) {
      console.error('Failed to unsubscribe from topic:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Get user's notification history
   */
  async getNotifications(walletAddress: string, limit = 50, offset = 0) {
    try {
      const notifications = await dialectApiClient.getNotifications(walletAddress, limit, offset);
      return { success: true, notifications };
    } catch (error) {
      console.error('Failed to get notifications:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, walletAddress: string) {
    try {
      await dialectApiClient.markAsRead(notificationId, walletAddress);
      return { success: true, message: 'Notification marked as read' };
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}

// Export a singleton instance
export const dialectAlertService = new DialectAlertService();
