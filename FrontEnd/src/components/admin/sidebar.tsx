'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Users,
  Shield,
  BarChart3,
  DollarSign,
  Mail,
  HelpCircle,
  Settings,
  Brain,
  FileText,
  Activity,
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Clock,
  Home,
  LogOut,
} from 'lucide-react';

const navigation = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: Home,
  },
  {
    name: 'Users',
    href: '/admin/users',
    icon: Users,
    children: [
      { name: 'All Users', href: '/admin/users' },
      { name: 'User Analytics', href: '/admin/users/analytics' },
      { name: 'Bulk Actions', href: '/admin/users/bulk' },
    ],
  },
  {
    name: 'Content',
    href: '/admin/content',
    icon: Shield,
    children: [
      { name: 'Moderation Queue', href: '/admin/content/moderation' },
      { name: 'Reports', href: '/admin/content/reports' },
      { name: 'AI Moderation', href: '/admin/content/ai' },
    ],
  },
  {
    name: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
    children: [
      { name: 'Overview', href: '/admin/analytics' },
      { name: 'User Growth', href: '/admin/analytics/growth' },
      { name: 'Engagement', href: '/admin/analytics/engagement' },
      { name: 'Diversity', href: '/admin/analytics/diversity' },
    ],
  },
  {
    name: 'Financial',
    href: '/admin/financial',
    icon: DollarSign,
    children: [
      { name: 'Revenue', href: '/admin/financial/revenue' },
      { name: 'Subscriptions', href: '/admin/financial/subscriptions' },
      { name: 'Marketplace', href: '/admin/financial/marketplace' },
    ],
  },
  {
    name: 'Communication',
    href: '/admin/communication',
    icon: Mail,
    children: [
      { name: 'Email Campaigns', href: '/admin/communication/email' },
      { name: 'Notifications', href: '/admin/communication/notifications' },
      { name: 'Templates', href: '/admin/communication/templates' },
    ],
  },
  {
    name: 'Support',
    href: '/admin/support',
    icon: HelpCircle,
    children: [
      { name: 'Tickets', href: '/admin/support/tickets' },
      { name: 'Knowledge Base', href: '/admin/support/kb' },
      { name: 'Live Chat', href: '/admin/support/chat' },
    ],
  },
  {
    name: 'Security',
    href: '/admin/security',
    icon: Shield,
    children: [
      { name: 'Audit Logs', href: '/admin/security/audit' },
      { name: 'Alerts', href: '/admin/security/alerts' },
      { name: 'Compliance', href: '/admin/security/compliance' },
    ],
  },
  {
    name: 'System',
    href: '/admin/system',
    icon: Settings,
    children: [
      { name: 'Configuration', href: '/admin/system/config' },
      { name: 'Feature Flags', href: '/admin/system/features' },
      { name: 'Team Management', href: '/admin/system/team' },
      { name: 'AI Management', href: '/admin/system/ai' },
    ],
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className={cn('flex h-screen w-64 flex-col border-r bg-background', className)}>
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/admin" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">C</span>
          </div>
          <span className="font-bold text-lg">Contrast Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const hasChildren = item.children && item.children.length > 0;

            return (
              <div key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>

                {/* Children */}
                {hasChildren && isActive && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children!.map((child) => {
                      const isChildActive = pathname === child.href;
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={cn(
                            'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm transition-colors',
                            isChildActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          )}
                        >
                          <span>{child.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>System Healthy</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
        
        <Separator className="my-3" />
        
        <Button variant="ghost" className="w-full justify-start">
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
