import { DialectUserSubscriptions } from '@/components/dialect-user-subscriptions';
import { DialectAppSubscribers } from '@/components/dialect-app-subscribers';
import { DialectNotificationComponent } from '@/components/DialectNotificationComponent';
import { PODBoxPageHeader } from '@/components/pod-box-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Settings, 
  Bell, 
  UserCheck, 
  BarChart3,
  Shield,
  Mail,
  MessageSquare,
  Smartphone
} from 'lucide-react';

export default function UserManagementPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <PODBoxPageHeader
        title="P.O.D. Box Settings"
        subtitle="Manage your notification preferences and subscription settings across the Web3 ecosystem"
        icon={<Bell className="h-6 w-6 text-white" />}
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Subscribers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+20% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Active Channels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">IN_APP, EMAIL, TELEGRAM, PUSH</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Verified Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">987</div>
            <p className="text-xs text-muted-foreground">80% verification rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Engagement Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85%</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Channel Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Channel Overview
          </CardTitle>
          <CardDescription>
            Distribution of users across different notification channels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-medium">In-App</p>
                <p className="text-sm text-gray-500">1,234 users</p>
                <Badge variant="default" className="bg-blue-500">100%</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Mail className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium">Email</p>
                <p className="text-sm text-gray-500">987 users</p>
                <Badge variant="default" className="bg-green-500">80%</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <MessageSquare className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="font-medium">Telegram</p>
                <p className="text-sm text-gray-500">654 users</p>
                <Badge variant="default" className="bg-purple-500">53%</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Smartphone className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="font-medium">Push</p>
                <p className="text-sm text-gray-500">432 users</p>
                <Badge variant="default" className="bg-orange-500">35%</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="user-subscriptions" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="user-subscriptions">User Subscriptions</TabsTrigger>
          <TabsTrigger value="app-subscribers">App Subscribers</TabsTrigger>
        </TabsList>

        <TabsContent value="user-subscriptions" className="space-y-4">
          <DialectUserSubscriptions />
        </TabsContent>

        <TabsContent value="app-subscribers" className="space-y-4">
          <DialectAppSubscribers />
        </TabsContent>
      </Tabs>

      {/* Notification Bell Demo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Bell Demo
          </CardTitle>
          <CardDescription>
            Test the notification bell component (requires wallet connection)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <DialectNotificationComponent />
          </div>
        </CardContent>
      </Card>

      {/* Best Practices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            User Management Best Practices
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">✅ Do's</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <li>• Start users with simple IN_APP subscriptions</li>
                <li>• Let users add channels gradually</li>
                <li>• Create meaningful notification topics</li>
                <li>• Respect user preferences and make unsubscribing easy</li>
                <li>• Implement proper error handling for verification flows</li>
                <li>• Use batch operations for multiple users</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-red-600">❌ Don'ts</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <li>• Don't force users to subscribe to all channels</li>
                <li>• Don't create too many notification topics</li>
                <li>• Don't ignore user unsubscribe requests</li>
                <li>• Don't send notifications without proper verification</li>
                <li>• Don't exceed API rate limits</li>
                <li>• Don't store sensitive user data unnecessarily</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
