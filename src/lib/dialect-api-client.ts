/**
 * Dialect REST API Client
 * Handles authentication and notification sending via Dialect's REST API
 */

interface DialectConfig {
  apiKey: string;
  appId: string;
  environment: 'production' | 'development';
  baseUrl?: string;
}

interface JWTPayload {
  sub: string; // wallet address
  iat: number; // issued at
  exp: number; // expiration
  iss: string; // issuer (your dApp address)
}

interface NotificationRequest {
  title: string;
  message: string;
  recipientAddress: string;
  channels?: string[];
  topic?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

interface NotificationResponse {
  id: string;
  title: string;
  message: string;
  recipient: string;
  topic: string;
  channels: string[];
  createdAt: string;
  status: string;
}

export class DialectApiClient {
  private config: DialectConfig;
  private baseUrl: string;

  constructor(config: DialectConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl || this.getBaseUrl(config.environment);
  }

  private getBaseUrl(environment: string): string {
    // Official Dialect API endpoint from documentation
    return environment === 'production' 
      ? 'https://alerts-api.dial.to'
      : 'https://alerts-api-dev.dial.to';
  }

  /**
   * Generate JWT token for wallet authentication
   * Note: In a real implementation, this should be done server-side for security
   */
  private generateJWT(walletAddress: string, dappAddress: string): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: JWTPayload = {
      sub: walletAddress,
      iat: now,
      exp: now + (60 * 60), // 1 hour expiration
      iss: dappAddress,
    };

    // This is a simplified JWT generation for demo purposes
    // In production, use a proper JWT library with your private key
    const header = {
      alg: 'HS256',
      typ: 'JWT',
    };

    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));
    const signature = btoa(`${encodedHeader}.${encodedPayload}.${this.config.clientKey}`);

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  /**
   * Test API connectivity
   */
  async testConnectivity(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v2/${this.config.appId}/subscribers?limit=1`, {
        method: 'GET',
        headers: {
          'x-dialect-api-key': this.config.apiKey,
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch (error) {
      console.error('API connectivity test failed:', error);
      return false;
    }
  }

  /**
   * Send notification via REST API
   */
  async sendNotification(request: NotificationRequest): Promise<NotificationResponse> {
    if (!this.config.apiKey) {
      throw new Error('NEXT_PUBLIC_DIALECT_API_KEY environment variable is required');
    }

    if (!this.config.appId) {
      throw new Error('NEXT_PUBLIC_DIALECT_APP_ID environment variable is required');
    }

    // Test connectivity first
    const isConnected = await this.testConnectivity();
    if (!isConnected) {
      throw new Error(`Cannot reach Dialect API at ${this.baseUrl}. Please check the API endpoint URL.`);
    }

    const url = `${this.baseUrl}/v2/${this.config.appId}/send`;
    
    const payload = {
      recipient: {
        type: 'subscriber',
        walletAddress: request.recipientAddress,
      },
      channels: request.channels || ['IN_APP'],
      message: {
        title: request.title,
        body: request.message,
      },
      ...(request.topic && { topic: request.topic }),
      ...(request.priority && { priority: request.priority }),
    };
    
    console.log('Sending notification to:', url);
    console.log('Request payload:', payload);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-dialect-api-key': this.config.apiKey,
        },
        body: JSON.stringify(payload),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        throw new Error(`Failed to send notification: ${response.status} ${errorText}`);
      }

      const result = await response.json();
      console.log('Notification sent successfully:', result);
      return {
        id: result.id || `alert-${Date.now()}`,
        title: request.title,
        message: request.message,
        recipient: request.recipientAddress,
        topic: 'general',
        channels: request.channels || ['IN_APP'],
        createdAt: new Date().toISOString(),
        status: 'sent',
      };
    } catch (error) {
      console.error('Fetch error:', error);
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error(`Network error: Unable to reach Dialect API at ${url}. Please check your internet connection and API endpoint.`);
      }
      throw error;
    }
  }

  /**
   * Get user's notification history
   */
  async getNotifications(walletAddress: string, limit = 50, offset = 0): Promise<NotificationResponse[]> {
    const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;
    if (!dappAddress) {
      throw new Error('NEXT_PUBLIC_DIALECT_DAPP_ADDRESS environment variable is required');
    }

    const jwt = this.generateJWT(walletAddress, dappAddress);

    const response = await fetch(
      `${this.baseUrl}/v1/notifications?limit=${limit}&offset=${offset}&dappAddress=${dappAddress}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Client-Key': this.config.clientKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get notifications: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.notifications || [];
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, walletAddress: string): Promise<void> {
    const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;
    if (!dappAddress) {
      throw new Error('NEXT_PUBLIC_DIALECT_DAPP_ADDRESS environment variable is required');
    }

    const jwt = this.generateJWT(walletAddress, dappAddress);

    const response = await fetch(`${this.baseUrl}/v1/notifications/${notificationId}/read`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwt}`,
        'X-Client-Key': this.config.clientKey,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to mark notification as read: ${response.status} ${errorText}`);
    }
  }

  /**
   * Subscribe user to a topic
   */
  async subscribeToTopic(walletAddress: string, topic: string): Promise<void> {
    const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;
    if (!dappAddress) {
      throw new Error('NEXT_PUBLIC_DIALECT_DAPP_ADDRESS environment variable is required');
    }

    const jwt = this.generateJWT(walletAddress, dappAddress);

    const response = await fetch(`${this.baseUrl}/v1/subscriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwt}`,
        'X-Client-Key': this.config.clientKey,
      },
      body: JSON.stringify({
        dappAddress,
        topic,
        channels: ['IN_APP'],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to subscribe to topic: ${response.status} ${errorText}`);
    }
  }

  /**
   * Unsubscribe user from a topic
   */
  async unsubscribeFromTopic(walletAddress: string, topic: string): Promise<void> {
    const dappAddress = process.env.NEXT_PUBLIC_DIALECT_DAPP_ADDRESS;
    if (!dappAddress) {
      throw new Error('NEXT_PUBLIC_DIALECT_DAPP_ADDRESS environment variable is required');
    }

    const jwt = this.generateJWT(walletAddress, dappAddress);

    const response = await fetch(`${this.baseUrl}/v1/subscriptions`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwt}`,
        'X-Client-Key': this.config.clientKey,
      },
      body: JSON.stringify({
        dappAddress,
        topic,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to unsubscribe from topic: ${response.status} ${errorText}`);
    }
  }
}

// Create a singleton instance
export const dialectApiClient = new DialectApiClient({
  apiKey: process.env.NEXT_PUBLIC_DIALECT_API_KEY || '',
  appId: process.env.NEXT_PUBLIC_DIALECT_APP_ID || '',
  environment: 'production',
  baseUrl: process.env.NEXT_PUBLIC_DIALECT_API_URL, // Allow override of API URL
});
