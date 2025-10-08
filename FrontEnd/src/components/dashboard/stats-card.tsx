'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatsCardProps {
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
  color: 'diversity' | 'harmony' | 'connection' | 'primary';
}

export function StatsCard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon, 
  color 
}: StatsCardProps) {
  const colorClasses = {
    diversity: 'from-diversity-500 to-diversity-400',
    harmony: 'from-harmony-500 to-harmony-400',
    connection: 'from-connection-500 to-connection-400',
    primary: 'from-primary to-primary/80',
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={cn(
              'p-3 rounded-lg',
              `bg-gradient-to-r ${colorClasses[color]}`
            )}>
              <Icon className="h-6 w-6 text-white" />
            </div>
            <Badge 
              variant={changeType === 'positive' ? 'success' : changeType === 'negative' ? 'destructive' : 'secondary'}
              className="text-xs"
            >
              {changeType === 'positive' ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : changeType === 'negative' ? (
                <TrendingDown className="h-3 w-3 mr-1" />
              ) : null}
              {change}
            </Badge>
          </div>
          
          <div className="space-y-1">
            <h3 className="text-2xl font-bold">{value}</h3>
            <p className="text-sm text-muted-foreground">{title}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
