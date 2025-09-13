/**
 * Dialect Event-Based Alert System
 * Automatically trigger notifications based on on-chain and off-chain events
 */

import { dialectAlertService } from './dialect-alert-service';
import { DIALECT_TOPICS } from './dialect-topics';

export interface AlertEvent {
  id: string;
  type: 'transaction' | 'price' | 'liquidation' | 'governance' | 'staking' | 'nft' | 'defi' | 'security';
  title: string;
  message: string;
  topic: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  channels: string[];
  conditions?: Record<string, any>;
}

export class DialectEventManager {
  private eventHandlers: Map<string, (data: any) => Promise<void>> = new Map();

  constructor() {
    this.setupDefaultEventHandlers();
  }

  /**
   * Set up default event handlers for common Solana events
   */
  private setupDefaultEventHandlers() {
    // SOL Transfer Events
    this.registerEventHandler('sol_transfer', async (data) => {
      const { from, to, amount, signature } = data;
      await this.sendTransactionAlert({
        type: 'transfer',
        from,
        to,
        amount,
        signature,
        token: 'SOL',
      });
    });

    // Airdrop Events
    this.registerEventHandler('airdrop', async (data) => {
      const { recipient, amount, token, signature } = data;
      await this.sendAirdropAlert({
        recipient,
        amount,
        token,
        signature,
      });
    });

    // Price Alert Events
    this.registerEventHandler('price_alert', async (data) => {
      const { token, currentPrice, targetPrice, direction } = data;
      await this.sendPriceAlert({
        token,
        currentPrice,
        targetPrice,
        direction,
      });
    });

    // Liquidation Warning Events
    this.registerEventHandler('liquidation_warning', async (data) => {
      const { position, healthFactor, liquidationPrice } = data;
      await this.sendLiquidationAlert({
        position,
        healthFactor,
        liquidationPrice,
      });
    });

    // Governance Events
    this.registerEventHandler('governance_proposal', async (data) => {
      const { proposalId, title, description, votingDeadline } = data;
      await this.sendGovernanceAlert({
        proposalId,
        title,
        description,
        votingDeadline,
      });
    });

    // Staking Events
    this.registerEventHandler('staking_reward', async (data) => {
      const { validator, reward, epoch } = data;
      await this.sendStakingAlert({
        validator,
        reward,
        epoch,
      });
    });

    // NFT Events
    this.registerEventHandler('nft_drop', async (data) => {
      const { collection, name, price, mintTime } = data;
      await this.sendNFTAlert({
        collection,
        name,
        price,
        mintTime,
      });
    });

    // DeFi Events
    this.registerEventHandler('defi_opportunity', async (data) => {
      const { protocol, apy, pool, risk } = data;
      await this.sendDeFiAlert({
        protocol,
        apy,
        pool,
        risk,
      });
    });

    // Security Events
    this.registerEventHandler('security_alert', async (data) => {
      const { type, severity, description, action } = data;
      await this.sendSecurityAlert({
        type,
        severity,
        description,
        action,
      });
    });
  }

  /**
   * Register a custom event handler
   */
  registerEventHandler(eventType: string, handler: (data: any) => Promise<void>) {
    this.eventHandlers.set(eventType, handler);
  }

  /**
   * Trigger an event
   */
  async triggerEvent(eventType: string, data: any) {
    const handler = this.eventHandlers.get(eventType);
    if (handler) {
      try {
        await handler(data);
        console.log(`Event triggered: ${eventType}`, data);
      } catch (error) {
        console.error(`Error handling event ${eventType}:`, error);
      }
    } else {
      console.warn(`No handler registered for event type: ${eventType}`);
    }
  }

  // Transaction Alert Methods
  private async sendTransactionAlert(data: {
    type: string;
    from: string;
    to: string;
    amount: number;
    signature: string;
    token: string;
  }) {
    const { type, from, to, amount, signature, token } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: to,
      title: `${token} ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      message: `You received ${amount} ${token} from ${from.slice(0, 8)}...${from.slice(-8)}. Transaction: ${signature.slice(0, 8)}...`,
      topic: 'transactions',
      priority: 'normal',
      channels: ['IN_APP'],
    });
  }

  private async sendAirdropAlert(data: {
    recipient: string;
    amount: number;
    token: string;
    signature: string;
  }) {
    const { recipient, amount, token, signature } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: recipient,
      title: '🎁 Airdrop Received!',
      message: `Congratulations! You received ${amount} ${token} in an airdrop. Transaction: ${signature.slice(0, 8)}...`,
      topic: 'transactions',
      priority: 'high',
      channels: ['IN_APP'],
    });
  }

  private async sendPriceAlert(data: {
    token: string;
    currentPrice: number;
    targetPrice: number;
    direction: 'above' | 'below';
  }) {
    const { token, currentPrice, targetPrice, direction } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: `📈 ${token} Price Alert`,
      message: `${token} is now $${currentPrice} (${direction} your target of $${targetPrice})`,
      topic: 'price-alerts',
      priority: 'normal',
      channels: ['IN_APP'],
    });
  }

  private async sendLiquidationAlert(data: {
    position: string;
    healthFactor: number;
    liquidationPrice: number;
  }) {
    const { position, healthFactor, liquidationPrice } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: '⚠️ Liquidation Warning',
      message: `Your ${position} position is at risk! Health factor: ${healthFactor}, Liquidation price: $${liquidationPrice}`,
      topic: 'liquidation-warnings',
      priority: 'urgent',
      channels: ['IN_APP'],
    });
  }

  private async sendGovernanceAlert(data: {
    proposalId: string;
    title: string;
    description: string;
    votingDeadline: string;
  }) {
    const { proposalId, title, description, votingDeadline } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: '🗳️ New Governance Proposal',
      message: `${title}: ${description.slice(0, 100)}... Voting deadline: ${votingDeadline}`,
      topic: 'governance',
      priority: 'normal',
      channels: ['IN_APP'],
    });
  }

  private async sendStakingAlert(data: {
    validator: string;
    reward: number;
    epoch: number;
  }) {
    const { validator, reward, epoch } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: '💰 Staking Reward Earned',
      message: `You earned ${reward} SOL from validator ${validator.slice(0, 8)}... in epoch ${epoch}`,
      topic: 'staking-rewards',
      priority: 'normal',
      channels: ['IN_APP'],
    });
  }

  private async sendNFTAlert(data: {
    collection: string;
    name: string;
    price: number;
    mintTime: string;
  }) {
    const { collection, name, price, mintTime } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: '🎨 New NFT Drop',
      message: `${name} from ${collection} is now available for ${price} SOL. Mint starts: ${mintTime}`,
      topic: 'nft-drops',
      priority: 'high',
      channels: ['IN_APP'],
    });
  }

  private async sendDeFiAlert(data: {
    protocol: string;
    apy: number;
    pool: string;
    risk: string;
  }) {
    const { protocol, apy, pool, risk } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: '🌾 New DeFi Opportunity',
      message: `${protocol} ${pool} pool offers ${apy}% APY. Risk level: ${risk}`,
      topic: 'defi-opportunities',
      priority: 'normal',
      channels: ['IN_APP'],
    });
  }

  private async sendSecurityAlert(data: {
    type: string;
    severity: string;
    description: string;
    action: string;
  }) {
    const { type, severity, description, action } = data;
    
    await dialectAlertService.sendAlert({
      recipientAddress: 'USER_ADDRESS', // This should be dynamic
      title: `🔒 Security Alert: ${type}`,
      message: `${description} Action required: ${action}`,
      topic: 'security-alerts',
      priority: severity === 'critical' ? 'urgent' : 'high',
      channels: ['IN_APP'],
    });
  }
}

// Export singleton instance
export const dialectEventManager = new DialectEventManager();
