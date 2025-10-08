'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  Activity,
  Users,
  Calendar,
  Sparkles,
  Zap,
  Target
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Analytics } from '@/types';
import { StatsCard, type StatsCardProps } from './stats-card';
import { RecentActivity } from './recent-activity';
import { ConnectionInsights } from './connection-insights';
import { QuickActions } from './quick-actions';
import { MatchPreview } from './match-preview';

// Mock analytics data
const mockAnalytics: Analytics = {
  totalConnections: 12,
  totalMessages: 156,
  totalActivities: 8,
  averageMatchScore: 78,
  topInterests: [
    { interest: 'Technology', count: 8 },
    { interest: 'Music', count: 6 },
    { interest: 'Sports', count: 4 },
    { interest: 'Travel', count: 3 },
    { interest: 'Art', count: 2 },
  ],
  connectionTrends: [
    { date: '2024-01-01', count: 2 },
    { date: '2024-01-02', count: 3 },
    { date: '2024-01-03', count: 5 },
    { date: '2024-01-04', count: 7 },
    { date: '2024-01-05', count: 9 },
    { date: '2024-01-06', count: 11 },
    { date: '2024-01-07', count: 12 },
  ],
  activityParticipation: [
    { activity: 'Tech Meetups', count: 5 },
    { activity: 'Music Events', count: 3 },
    { activity: 'Sports Activities', count: 2 },
    { activity: 'Volunteer Work', count: 1 },
  ],
};

export function Dashboard() {
  const { user } = useAuthStore();

  const stats: StatsCardProps[] = [
    {
      title: 'Total Connections',
      value: mockAnalytics.totalConnections,
      change: '+3 this week',
      changeType: 'positive' as const,
      icon: Users,
      color: 'diversity',
    },
    {
      title: 'Messages Sent',
      value: mockAnalytics.totalMessages,
      change: '+12 today',
      changeType: 'positive' as const,
      icon: MessageCircle,
      color: 'harmony',
    },
    {
      title: 'Activities Joined',
      value: mockAnalytics.totalActivities,
      change: '+1 this week',
      changeType: 'positive' as const,
      icon: Activity,
      color: 'connection',
    },
    {
      title: 'Avg Match Score',
      value: `${mockAnalytics.averageMatchScore}%`,
      change: '+5% this month',
      changeType: 'positive' as const,
      icon: Target,
      color: 'primary',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  Welcome back, {user?.firstName}! 👋
                </h1>
                <p className="text-muted-foreground">
                  Here&apos;s what&apos;s happening in your social network
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  This Month
                </Button>
                <Button variant="gradient" size="sm">
                  <Sparkles className="h-4 w-4 mr-2" />
                  New Match
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <StatsCard {...stat} />
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <RecentActivity />
            </motion.div>

            {/* Connection Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <ConnectionInsights analytics={mockAnalytics} />
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <QuickActions />
            </motion.div>

            {/* Match Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <MatchPreview />
            </motion.div>

            {/* Profile Completion */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Profile Completion
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Profile Strength</span>
                        <span className="font-medium">85%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="h-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 transition-all duration-500" style={{ width: '85%' }} />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {[
                        { label: 'Add more interests', completed: true },
                        { label: 'Upload profile photo', completed: true },
                        { label: 'Complete bio', completed: false },
                        { label: 'Verify identity', completed: true },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            item.completed ? 'bg-connection-500 text-white' : 'bg-muted'
                          }`}>
                            {item.completed && <Zap className="h-2 w-2" />}
                          </div>
                          <span className={item.completed ? 'line-through text-muted-foreground' : ''}>
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
