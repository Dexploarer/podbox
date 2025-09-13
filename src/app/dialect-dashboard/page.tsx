import { DialectEventTriggers } from '@/components/dialect-event-triggers';
import { EnhancedSendAlertModal } from '@/components/enhanced-send-alert-modal';
import { DialectNotificationComponent } from '@/components/DialectNotificationComponent';
import { DialectPushNotificationsManager } from '@/components/dialect-push-notifications-manager';
import { PODBoxPageHeader } from '@/components/pod-box-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Settings, Zap, Users, Activity, Smartphone } from 'lucide-react';

export default function PODBoxDashboard() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <PODBoxPageHeader
        title="P.O.D. Box Dashboard"
        subtitle="Your Personalized On-chain Dashboard for Web3 notifications"
        icon={<Bell className="h-6 w-6 text-white" />}
      />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Send Alert
            </CardTitle>
            <CardDescription>
              Send a custom notification to test the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EnhancedSendAlertModal 
              trigger={
                <Button className="w-full gap-2">
                  <Bell className="h-4 w-4" />
                  Send Custom Alert
                </Button>
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Event Triggers
            </CardTitle>
            <CardDescription>
              Test different types of automated notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full gap-2" asChild>
              <a href="#event-triggers">
                <Zap className="h-4 w-4" />
                View Event Triggers
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Notification Bell
            </CardTitle>
            <CardDescription>
              View and manage your notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <DialectNotificationComponent />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+20% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">567</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.5%</div>
            <p className="text-xs text-muted-foreground">+0.3% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Topics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">All categories active</p>
          </CardContent>
        </Card>
      </div>

      {/* Event Triggers Section */}
      <div id="event-triggers">
        <DialectEventTriggers />
      </div>

      {/* Push Notifications Manager */}
      <div>
        <DialectPushNotificationsManager />
      </div>

      {/* Integration Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Integration Status
          </CardTitle>
          <CardDescription>
            Current status of your Dialect integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">✅ P.O.D. Box Features</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Universal notification inbox</li>
                <li>• Multi-channel delivery (Push, Email, Telegram)</li>
                <li>• Wallet-based authentication</li>
                <li>• Topic-based subscriptions</li>
                <li>• Priority notification levels</li>
                <li>• Cross-app notification aggregation</li>
                <li>• Mobile push notifications ✅</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">🚀 Coming Soon</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Real-time price monitoring</li>
                <li>• Advanced on-chain event detection</li>
                <li>• AI-powered notification filtering</li>
                <li>• Analytics and insights dashboard</li>
                <li>• Custom notification templates</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
