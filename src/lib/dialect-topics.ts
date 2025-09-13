/**
 * Dialect Notification Topics Configuration
 * Define different categories of notifications users can subscribe to
 */

export interface NotificationTopic {
  id: string;
  name: string;
  description: string;
  defaultEnabled: boolean;
}

export const DIALECT_TOPICS: NotificationTopic[] = [
  {
    id: 'transactions',
    name: 'Transaction Alerts',
    description: 'Get notified about SOL transfers, airdrops, and other transactions',
    defaultEnabled: true,
  },
  {
    id: 'price-alerts',
    name: 'Price Alerts',
    description: 'Receive notifications when token prices reach your target',
    defaultEnabled: false,
  },
  {
    id: 'liquidation-warnings',
    name: 'Liquidation Warnings',
    description: 'Critical alerts when your positions are at risk of liquidation',
    defaultEnabled: true,
  },
  {
    id: 'governance',
    name: 'Governance Updates',
    description: 'Stay informed about DAO proposals and voting opportunities',
    defaultEnabled: false,
  },
  {
    id: 'staking-rewards',
    name: 'Staking Rewards',
    description: 'Notifications about staking rewards and validator updates',
    defaultEnabled: false,
  },
  {
    id: 'nft-drops',
    name: 'NFT Drops',
    description: 'Be the first to know about new NFT collections and drops',
    defaultEnabled: false,
  },
  {
    id: 'defi-opportunities',
    name: 'DeFi Opportunities',
    description: 'Discover new yield farming and liquidity opportunities',
    defaultEnabled: false,
  },
  {
    id: 'security-alerts',
    name: 'Security Alerts',
    description: 'Important security updates and suspicious activity warnings',
    defaultEnabled: true,
  },
];

/**
 * Get topic by ID
 */
export function getTopicById(id: string): NotificationTopic | undefined {
  return DIALECT_TOPICS.find(topic => topic.id === id);
}

/**
 * Get all enabled topics by default
 */
export function getDefaultEnabledTopics(): NotificationTopic[] {
  return DIALECT_TOPICS.filter(topic => topic.defaultEnabled);
}
