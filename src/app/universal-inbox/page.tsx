import { DialectUniversalInbox } from '@/components/dialect-universal-inbox';
import { DialectNotificationComponent } from '@/components/DialectNotificationComponent';
import { PODBoxPageHeader } from '@/components/pod-box-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Inbox, 
  Globe, 
  Users, 
  MessageSquare, 
  Bell, 
  Shield,
  Zap,
  TrendingUp,
  Star,
  Activity
} from 'lucide-react';

export default function UniversalInboxPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <PODBoxPageHeader
        title="Universal Inbox"
        subtitle="Your unified notification center across the entire Web3 ecosystem. Stay connected with one inbox for all your apps."
        icon={<Bell className="h-6 w-6 text-white" />}
        badges={[
          { icon: <Globe className="h-3 w-3" />, text: "Cross-App" },
          { icon: <Shield className="h-3 w-3" />, text: "User-Controlled" },
          { icon: <Zap className="h-3 w-3" />, text: "Real-Time" }
        ]}
      />

      {/* What is Universal Inbox */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Inbox className="h-5 w-5" />
            What is Universal Inbox?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            The Universal Inbox transforms isolated app notifications into a shared, user-controlled 
            communication layer across the entire Web3 ecosystem. Instead of checking separate inboxes 
            across different apps, you have one central place to see all your notifications.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Globe className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <h3 className="font-semibold mb-1">Cross-App</h3>
              <p className="text-sm text-gray-600">Subscribe to notifications from any registered Dialect app</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Shield className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <h3 className="font-semibold mb-1">User-Controlled</h3>
              <p className="text-sm text-gray-600">Complete control over which apps and channels you want to hear from</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Zap className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <h3 className="font-semibold mb-1">Shared Infrastructure</h3>
              <p className="text-sm text-gray-600">All apps use the same Dialect messaging infrastructure</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ecosystem Apps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Web3 Ecosystem Apps
          </CardTitle>
          <CardDescription>
            Popular apps already integrated with Universal Inbox
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">⚡</div>
              <div>
                <h4 className="font-semibold">Jito MEV</h4>
                <p className="text-sm text-gray-600">MEV rewards and protection</p>
                <Badge variant="outline" className="text-xs mt-1">DeFi</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">🐕</div>
              <div>
                <h4 className="font-semibold">Bonk Community</h4>
                <p className="text-sm text-gray-600">Community updates and airdrops</p>
                <Badge variant="outline" className="text-xs mt-1">Community</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">🏛️</div>
              <div>
                <h4 className="font-semibold">Sanctum Staking</h4>
                <p className="text-sm text-gray-600">Liquid staking and rewards</p>
                <Badge variant="outline" className="text-xs mt-1">Staking</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">🌊</div>
              <div>
                <h4 className="font-semibold">Drift Protocol</h4>
                <p className="text-sm text-gray-600">Perpetual trading platform</p>
                <Badge variant="outline" className="text-xs mt-1">Trading</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">🎩</div>
              <div>
                <h4 className="font-semibold">Magic Eden</h4>
                <p className="text-sm text-gray-600">NFT marketplace</p>
                <Badge variant="outline" className="text-xs mt-1">NFT</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="text-2xl">📱</div>
              <div>
                <h4 className="font-semibold">Your App</h4>
                <p className="text-sm text-gray-600">Custom notifications</p>
                <Badge variant="outline" className="text-xs mt-1">Custom</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Universal Inbox Component */}
      <DialectUniversalInbox />

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              For Users
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Single Source of Truth</h4>
                <p className="text-sm text-gray-600">One inbox for all notifications instead of scattered app-specific feeds</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Reduced Context Switching</h4>
                <p className="text-sm text-gray-600">No need to check multiple apps for important updates</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Granular Control</h4>
                <p className="text-sm text-gray-600">Choose exactly which apps to hear from and how</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Consistent Experience</h4>
                <p className="text-sm text-gray-600">Familiar notification patterns across all apps</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              For Developers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Increased Engagement</h4>
                <p className="text-sm text-gray-600">Users can discover and engage with your app through the unified feed</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Network Effects</h4>
                <p className="text-sm text-gray-600">Benefit from the broader Dialect ecosystem of apps and users</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Reduced Development</h4>
                <p className="text-sm text-gray-600">Leverage existing notification infrastructure instead of building from scratch</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium">Cross-App Integration</h4>
                <p className="text-sm text-gray-600">Enable users to stay connected with your app even when using others</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-semibold mb-2">Discover Apps</h3>
              <p className="text-sm text-gray-600">Browse and discover Web3 apps in the Universal Inbox ecosystem</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-green-600">2</span>
              </div>
              <h3 className="font-semibold mb-2">Subscribe</h3>
              <p className="text-sm text-gray-600">Subscribe to apps you care about with granular channel control</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="font-semibold mb-2">Receive Notifications</h3>
              <p className="text-sm text-gray-600">Get unified notifications from all your subscribed apps</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-orange-600">4</span>
              </div>
              <h3 className="font-semibold mb-2">Take Action</h3>
              <p className="text-sm text-gray-600">Interact with notifications and take actions across different apps</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Bell Demo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Try It Now
          </CardTitle>
          <CardDescription>
            Connect your wallet to start using the Universal Inbox
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <DialectNotificationComponent />
          </div>
        </CardContent>
      </Card>

      {/* Getting Started */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Getting Started
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">✅ Ready to Use</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <li>• Universal Inbox interface</li>
                <li>• App discovery and subscription</li>
                <li>• Unified message history</li>
                <li>• Cross-app notification management</li>
                <li>• Real-time updates</li>
                <li>• Search and filtering</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-blue-600">🚀 Next Steps</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <li>• Connect your wallet</li>
                <li>• Browse available apps</li>
                <li>• Subscribe to apps you care about</li>
                <li>• Customize notification preferences</li>
                <li>• Start receiving unified notifications</li>
                <li>• Take actions across different apps</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
