'use client';

import { Bell, Home, Inbox, UserCog, Shield } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PODBoxPageHeaderProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badges?: Array<{
    icon: React.ReactNode;
    text: string;
  }>;
  showNavigation?: boolean;
  adminOnly?: boolean;
}

export function PODBoxPageHeader({ 
  title, 
  subtitle, 
  icon, 
  badges = [],
  showNavigation = true,
  adminOnly = false
}: PODBoxPageHeaderProps) {
  return (
    <div className="text-center space-y-4">
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
          {icon}
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {title}
        </h1>
      </div>
      
      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        {subtitle}
      </p>
      
      {badges.length > 0 && (
        <div className="flex justify-center gap-2">
          {badges.map((badge, index) => (
            <Badge key={index} variant="outline" className="gap-1">
              {badge.icon}
              {badge.text}
            </Badge>
          ))}
        </div>
      )}
      
      {showNavigation && (
        <div className="flex justify-center gap-4 pt-4">
          <Link href="/">
            <Button variant="outline" size="sm">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Button>
          </Link>
          <Link href="/dialect-dashboard">
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          <Link href="/universal-inbox">
            <Button variant="outline" size="sm">
              <Inbox className="h-4 w-4 mr-2" />
              Universal Inbox
            </Button>
          </Link>
          <Link href="/user-management">
            <Button variant="outline" size="sm">
              <UserCog className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </Link>
          {adminOnly && (
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <Shield className="h-4 w-4 mr-2" />
                Admin
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
