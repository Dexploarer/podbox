"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, Loader2, Bell, Settings } from 'lucide-react';
import { dialectAlertService } from '@/lib/dialect-alert-service';
import { DIALECT_TOPICS } from '@/lib/dialect-topics';

interface SendAlertModalProps {
  trigger?: React.ReactNode;
}

export function EnhancedSendAlertModal({ trigger }: SendAlertModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  
  const [formData, setFormData] = useState({
    recipientAddress: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
    title: '',
    message: '',
    topic: 'transactions',
    priority: 'normal' as 'low' | 'normal' | 'high' | 'urgent',
    channels: ['IN_APP'] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    try {
      const result = await dialectAlertService.sendAlert({
        recipientAddress: formData.recipientAddress,
        title: formData.title,
        message: formData.message,
        topic: formData.topic,
        priority: formData.priority,
        channels: formData.channels,
      });

      setResult({
        success: result.success,
        message: result.message || 'Alert sent successfully!',
      });

      // Reset form on success
      if (result.success) {
        setFormData({
          recipientAddress: '2V7ZZ96oJX6DLQZHj83hsevJw2uLsrfMQZ5GUWRdRuj7',
          title: '',
          message: '',
          topic: 'transactions',
          priority: 'normal',
          channels: ['IN_APP'],
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send alert',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const getTopicDescription = (topicId: string) => {
    const topic = DIALECT_TOPICS.find(t => t.id === topicId);
    return topic?.description || '';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'normal': return 'text-blue-600';
      case 'low': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Bell className="h-4 w-4" />
            Send Alert
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Send Dialect Alert
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Recipient Address */}
          <div className="space-y-2">
            <Label htmlFor="recipientAddress">Recipient Address</Label>
            <Input
              id="recipientAddress"
              value={formData.recipientAddress}
              onChange={(e) => handleInputChange('recipientAddress', e.target.value)}
              placeholder="Enter Solana wallet address"
              required
            />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Alert Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter alert title"
              required
            />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Alert Message</Label>
            <Input
              id="message"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              placeholder="Enter alert message (minimum 5 characters)"
              required
              minLength={5}
            />
            <p className="text-sm text-muted-foreground">
              Minimum 5 characters required by Dialect API
            </p>
          </div>

          {/* Topic Selection */}
          <div className="space-y-2">
            <Label htmlFor="topic">Notification Topic</Label>
            <select
              id="topic"
              value={formData.topic}
              onChange={(e) => handleInputChange('topic', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {DIALECT_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
            <p className="text-sm text-muted-foreground">
              {getTopicDescription(formData.topic)}
            </p>
          </div>

          {/* Priority Selection */}
          <div className="space-y-2">
            <Label htmlFor="priority">Priority Level</Label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => handleInputChange('priority', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <p className={`text-sm ${getPriorityColor(formData.priority)}`}>
              Priority: {formData.priority.charAt(0).toUpperCase() + formData.priority.slice(1)}
            </p>
          </div>

          {/* Channels */}
          <div className="space-y-2">
            <Label>Notification Channels</Label>
            <div className="space-y-2">
              {['IN_APP', 'EMAIL', 'TELEGRAM', 'PUSH'].map((channel) => (
                <label key={channel} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.channels.includes(channel)}
                    onChange={(e) => {
                      const newChannels = e.target.checked
                        ? [...formData.channels, channel]
                        : formData.channels.filter(c => c !== channel);
                      handleInputChange('channels', newChannels);
                    }}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">{channel}</span>
                </label>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Select which channels to send the notification through
            </p>
          </div>

          {/* Result Display */}
          {result && (
            <Alert className={result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              <AlertDescription className={result.success ? 'text-green-800' : 'text-red-800'}>
                {result.message}
              </AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="gap-2">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Alert
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
