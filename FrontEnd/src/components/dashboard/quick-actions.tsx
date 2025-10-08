'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Heart, 
  MessageCircle, 
  Activity,
  Users,
  Search,
  Settings,
  Zap
} from 'lucide-react';
import Link from 'next/link';

const quickActions = [
  {
    title: 'Find Matches',
    description: 'Discover new people to connect with',
    icon: Heart,
    color: 'diversity',
    href: '/matches',
    badge: '3 new',
  },
  {
    title: 'Start Chat',
    description: 'Message your connections',
    icon: MessageCircle,
    color: 'harmony',
    href: '/messages',
    badge: '2 unread',
  },
  {
    title: 'Join Activity',
    description: 'Find activities to participate in',
    icon: Activity,
    color: 'connection',
    href: '/activities',
    badge: null,
  },
  {
    title: 'Create Activity',
    description: 'Organize your own activity',
    icon: Plus,
    color: 'primary',
    href: '/activities/create',
    badge: null,
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Button
                asChild
                variant="ghost"
                className="h-auto p-4 flex flex-col items-start gap-2 hover:bg-muted/50 transition-colors"
              >
                <Link href={action.href}>
                  <div className="flex items-center gap-2 w-full">
                    <div className={`
                      p-2 rounded-lg
                      ${action.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400'}
                      ${action.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400'}
                      ${action.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                      ${action.color === 'primary' && 'bg-gradient-to-r from-primary to-primary/80'}
                    `}>
                      <action.icon className="h-4 w-4 text-white" />
                    </div>
                    {action.badge && (
                      <Badge variant="destructive" className="text-xs ml-auto">
                        {action.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium text-sm">{action.title}</h4>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                </Link>
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Additional Actions */}
        <div className="mt-4 pt-4 border-t space-y-2">
          <Button variant="outline" size="sm" className="w-full justify-start" asChild>
            <Link href="/search">
              <Search className="h-4 w-4 mr-2" />
              Search People
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start" asChild>
            <Link href="/settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
