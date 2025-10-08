'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  Heart,
  Target,
  Globe,
  Zap
} from 'lucide-react';
import { Analytics } from '@/types';

interface ConnectionInsightsProps {
  analytics: Analytics;
}

export function ConnectionInsights({ analytics }: ConnectionInsightsProps) {
  const insights = [
    {
      title: 'Diversity Score',
      value: '92%',
      description: 'You connect with people from diverse backgrounds',
      icon: Globe,
      color: 'diversity',
      trend: '+5%',
    },
    {
      title: 'Engagement Rate',
      value: '78%',
      description: 'High response rate to your messages',
      icon: Heart,
      color: 'harmony',
      trend: '+12%',
    },
    {
      title: 'Activity Participation',
      value: '85%',
      description: 'Active participation in group activities',
      icon: Target,
      color: 'connection',
      trend: '+8%',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Connection Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Top Interests */}
          <div>
            <h4 className="font-semibold mb-3">Your Top Interests</h4>
            <div className="space-y-2">
              {analytics.topInterests.slice(0, 5).map((interest, index) => (
                <motion.div
                  key={interest.interest}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm">{interest.interest}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-muted rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 transition-all duration-500"
                        style={{ width: `${(interest.count / analytics.topInterests[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {interest.count}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Insights */}
          <div>
            <h4 className="font-semibold mb-3">Your Performance</h4>
            <div className="grid grid-cols-1 gap-4">
              {insights.map((insight, index) => (
                <motion.div
                  key={insight.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="p-4 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`
                        p-1 rounded
                        ${insight.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400'}
                        ${insight.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400'}
                        ${insight.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                      `}>
                        <insight.icon className="h-3 w-3 text-white" />
                      </div>
                      <span className="font-medium text-sm">{insight.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">{insight.value}</span>
                      <Badge variant="success" className="text-xs">
                        <TrendingUp className="h-2 w-2 mr-1" />
                        {insight.trend}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {insight.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Activity Participation */}
          <div>
            <h4 className="font-semibold mb-3">Activity Participation</h4>
            <div className="space-y-2">
              {analytics.activityParticipation.map((activity, index) => (
                <motion.div
                  key={activity.activity}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm">{activity.activity}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-gradient-to-r from-diversity-500 to-diversity-400 transition-all duration-500"
                        style={{ width: `${(activity.count / analytics.activityParticipation[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-6 text-right">
                      {activity.count}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Achievement Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="bg-gradient-to-r from-connection-500/10 to-connection-400/10 rounded-lg p-4 border border-connection-200"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">Bridge Builder</h4>
                <p className="text-xs text-muted-foreground">
                  You&apos;ve successfully connected with people from 5+ different backgrounds
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
}
