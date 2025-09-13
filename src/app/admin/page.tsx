"use client";

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { SimpleUserService } from '@/lib/db/simple-services';
import { SimpleAppService } from '@/lib/db/simple-services';
import { SimpleNotificationService } from '@/lib/db/simple-services';
import { PODBoxPageHeader } from '@/components/pod-box-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Users, 
  Bell, 
  BarChart3, 
  Settings, 
  Send,
  Home,
  Inbox,
  UserCog,
  Lock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import Link from 'next/link';
import { EnhancedSendAlertModal } from '@/components/enhanced-send-alert-modal';
import { DialectAppSubscribers } from '@/components/dialect-app-subscribers';

export default function AdminDashboard() {
  const { publicKey, connected } = useWallet();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminWallets, setAdminWallets] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalApps: 0,
    totalNotifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get admin wallets from environment variables
    // Support both NEXT_PUBLIC_ADMIN_WALLET (singular) and NEXT_PUBLIC_ADMIN_WALLETS (plural)
    const adminWalletsEnv = process.env.NEXT_PUBLIC_ADMIN_WALLETS || process.env.NEXT_PUBLIC_ADMIN_WALLET;
    if (adminWalletsEnv) {
      const wallets = adminWalletsEnv.split(',').map(w => w.trim());
      setAdminWallets(wallets);
    }
  }, []);

  useEffect(() => {
    if (connected && publicKey && adminWallets.length > 0) {
      const walletAddress = publicKey.toBase58();
      setIsAdmin(adminWallets.includes(walletAddress));
      
      // Load admin stats if user is admin
      if (adminWallets.includes(walletAddress)) {
        loadAdminStats();
      }
    } else {
      setIsAdmin(false);
    }
  }, [connected, publicKey, adminWallets]);

  const loadAdminStats = async () => {
    try {
      setLoading(true);
      const [userStats, platformStats, notificationStats] = await Promise.all([
        SimpleUserService.getUserStats(),
        SimpleAppService.getPlatformStats(),
        SimpleNotificationService.getNotificationStats(),
      ]);

      setStats({
        totalUsers: userStats.totalUsers,
        activeUsers: userStats.activeUsers,
        totalApps: platformStats.totalApps,
        totalNotifications: notificationStats.totalSent,
      });
    } catch (error) {
      console.error('Error loading admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!connected) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-xl text-muted-foreground">
            Connect your wallet to access admin features
          </p>
          <Alert variant="destructive" className="max-w-md mx-auto">
            <Lock className="h-4 w-4" />
            <AlertTitle>Wallet Required</AlertTitle>
            <AlertDescription>
              Please connect your wallet to access the admin dashboard.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-xl text-muted-foreground">
            Access denied - Admin privileges required
          </p>
          <Alert variant="destructive" className="max-w-md mx-auto">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Access Denied</AlertTitle>
            <AlertDescription>
              Your wallet address is not authorized to access admin features.
            </AlertDescription>
          </Alert>
          <div className="flex justify-center gap-4 pt-4">
            <Link href="/">
              <Button variant="outline">
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Button>
            </Link>
            <Link href="/dialect-dashboard">
              <Button>
                <Bell className="h-4 w-4 mr-2" />
                User Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <PODBoxPageHeader
        title="P.O.D. Box Admin"
        subtitle="Manage P.O.D. Box platform, users, and send notifications across the ecosystem"
        icon={<Shield className="h-6 w-6 text-white" />}
        adminOnly={true}
      />
      
      {/* Admin Status */}
      <div className="flex justify-center">
        <Badge variant="default" className="bg-green-500 gap-2">
          <CheckCircle className="h-3 w-3" />
          Admin Access Granted
        </Badge>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : stats.totalUsers.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Loading...' : `${stats.activeUsers} active`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : stats.totalNotifications.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Loading...' : 'All time'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Active Apps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : stats.totalApps}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Loading...' : 'In ecosystem'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Database
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">SQLite</div>
            <p className="text-xs text-muted-foreground">Local development</p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Send Notifications
            </CardTitle>
            <CardDescription>
              Send alerts and notifications to users across the platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EnhancedSendAlertModal
              trigger={
                <Button className="w-full gap-2">
                  <Send className="h-4 w-4" />
                  Send Platform Alert
                </Button>
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Management
            </CardTitle>
            <CardDescription>
              View and manage all platform users and their subscriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/user-management">
              <Button variant="outline" className="w-full gap-2">
                <Users className="h-4 w-4" />
                Manage Users
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Platform Subscribers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Platform Subscribers
          </CardTitle>
          <CardDescription>
            All users subscribed to P.O.D. Box notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DialectAppSubscribers />
        </CardContent>
      </Card>

      {/* Admin Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Admin Tools
          </CardTitle>
          <CardDescription>
            Platform management and configuration tools
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <BarChart3 className="h-6 w-6" />
              <span>Analytics</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <Settings className="h-6 w-6" />
              <span>Platform Config</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <Shield className="h-6 w-6" />
              <span>Security</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Admin Info */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertTitle>Admin Access</AlertTitle>
        <AlertDescription>
          You have full administrative access to the P.O.D. Box platform. 
          Use these tools responsibly to manage users, send notifications, and maintain platform health.
        </AlertDescription>
      </Alert>
    </div>
  );
}
