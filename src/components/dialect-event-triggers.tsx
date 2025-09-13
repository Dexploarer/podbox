"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  Vote, 
  Coins, 
  Image, 
  Shield, 
  Activity,
  Send
} from 'lucide-react';
import { dialectEventManager } from '@/lib/dialect-events';

interface EventTriggerProps {
  eventType: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  onTrigger: () => Promise<void>;
}

function EventTrigger({ eventType, title, description, icon, color, onTrigger }: EventTriggerProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleTrigger = async () => {
    setIsLoading(true);
    try {
      await onTrigger();
    } catch (error) {
      console.error(`Error triggering ${eventType}:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color}`}>
            {icon}
          </div>
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={handleTrigger} 
          disabled={isLoading}
          className="w-full gap-2"
          variant="outline"
        >
          <Send className="h-4 w-4" />
          {isLoading ? 'Triggering...' : 'Trigger Event'}
        </Button>
      </CardContent>
    </Card>
  );
}

export function DialectEventTriggers() {
  const eventTriggers = [
    {
      eventType: 'sol_transfer',
      title: 'SOL Transfer',
      description: 'Simulate a SOL transfer notification',
      icon: <Zap className="h-5 w-5 text-white" />,
      color: 'bg-blue-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('sol_transfer', {
          from: 'Sender123...',
          to: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
          amount: 0.5,
          signature: '5K7...ABC',
        });
      },
    },
    {
      eventType: 'airdrop',
      title: 'Airdrop',
      description: 'Simulate an airdrop notification',
      icon: <Coins className="h-5 w-5 text-white" />,
      color: 'bg-green-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('airdrop', {
          recipient: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
          amount: 100,
          token: 'BONK',
          signature: '3M9...XYZ',
        });
      },
    },
    {
      eventType: 'price_alert',
      title: 'Price Alert',
      description: 'Simulate a price alert notification',
      icon: <TrendingUp className="h-5 w-5 text-white" />,
      color: 'bg-purple-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('price_alert', {
          token: 'SOL',
          currentPrice: 150.25,
          targetPrice: 150.00,
          direction: 'above',
        });
      },
    },
    {
      eventType: 'liquidation_warning',
      title: 'Liquidation Warning',
      description: 'Simulate a liquidation warning',
      icon: <AlertTriangle className="h-5 w-5 text-white" />,
      color: 'bg-red-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('liquidation_warning', {
          position: 'SOL/USDC',
          healthFactor: 1.15,
          liquidationPrice: 145.50,
        });
      },
    },
    {
      eventType: 'governance_proposal',
      title: 'Governance Proposal',
      description: 'Simulate a governance proposal notification',
      icon: <Vote className="h-5 w-5 text-white" />,
      color: 'bg-indigo-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('governance_proposal', {
          proposalId: 'PROP-123',
          title: 'Increase Validator Rewards',
          description: 'Proposal to increase validator rewards by 10%',
          votingDeadline: '2024-01-15',
        });
      },
    },
    {
      eventType: 'staking_reward',
      title: 'Staking Reward',
      description: 'Simulate a staking reward notification',
      icon: <Activity className="h-5 w-5 text-white" />,
      color: 'bg-yellow-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('staking_reward', {
          validator: 'ValidatorABC...',
          reward: 0.025,
          epoch: 450,
        });
      },
    },
    {
      eventType: 'nft_drop',
      title: 'NFT Drop',
      description: 'Simulate an NFT drop notification',
      icon: <Image className="h-5 w-5 text-white" />,
      color: 'bg-pink-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('nft_drop', {
          collection: 'Solana Monkeys',
          name: 'Monkey #1234',
          price: 2.5,
          mintTime: '2024-01-10 15:00 UTC',
        });
      },
    },
    {
      eventType: 'security_alert',
      title: 'Security Alert',
      description: 'Simulate a security alert notification',
      icon: <Shield className="h-5 w-5 text-white" />,
      color: 'bg-orange-500',
      onTrigger: async () => {
        await dialectEventManager.triggerEvent('security_alert', {
          type: 'Suspicious Activity',
          severity: 'high',
          description: 'Unusual transaction pattern detected',
          action: 'Review your account activity',
        });
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Dialect Event Triggers</h2>
        <p className="text-muted-foreground">
          Test different types of notifications by triggering events
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {eventTriggers.map((trigger) => (
          <EventTrigger
            key={trigger.eventType}
            eventType={trigger.eventType}
            title={trigger.title}
            description={trigger.description}
            icon={trigger.icon}
            color={trigger.color}
            onTrigger={trigger.onTrigger}
          />
        ))}
      </div>

      <div className="text-center">
        <Badge variant="outline" className="text-sm">
          💡 Connect your wallet to receive notifications
        </Badge>
      </div>
    </div>
  );
}
