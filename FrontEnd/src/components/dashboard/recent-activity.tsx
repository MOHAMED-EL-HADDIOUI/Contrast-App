'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageCircle, 
  Activity,
  Users,
  Calendar,
  MapPin,
  Clock,
  ArrowRight
} from 'lucide-react';

const recentActivities = [
  {
    id: '1',
    type: 'connection',
    title: 'New Connection',
    description: 'You connected with Alex Chen',
    time: '2 hours ago',
    icon: Heart,
    color: 'connection',
    user: {
      name: 'Alex Chen',
      image: '/avatars/alex.jpg',
      initials: 'AC',
    },
  },
  {
    id: '2',
    type: 'message',
    title: 'Message Received',
    description: 'Sam Johnson sent you a message',
    time: '4 hours ago',
    icon: MessageCircle,
    color: 'harmony',
    user: {
      name: 'Sam Johnson',
      image: '/avatars/sam.jpg',
      initials: 'SJ',
    },
  },
  {
    id: '3',
    type: 'activity',
    title: 'Activity Joined',
    description: 'You joined "Tech Meetup: AI & ML"',
    time: '1 day ago',
    icon: Activity,
    color: 'diversity',
    user: null,
  },
  {
    id: '4',
    type: 'match',
    title: 'New Match',
    description: 'You have a new potential match',
    time: '2 days ago',
    icon: Users,
    color: 'primary',
    user: {
      name: 'Emma Wilson',
      image: '/avatars/emma.jpg',
      initials: 'EW',
    },
  },
];

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent Activity
          </CardTitle>
          <Button variant="ghost" size="sm">
            View All
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className={`
                p-2 rounded-lg
                ${activity.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                ${activity.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400'}
                ${activity.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400'}
                ${activity.color === 'primary' && 'bg-gradient-to-r from-primary to-primary/80'}
              `}>
                <activity.icon className="h-4 w-4 text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-sm">{activity.title}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {activity.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {activity.time}
                </div>
              </div>

              {activity.user && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={activity.user.image} alt={activity.user.name} />
                  <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white text-xs">
                    {activity.user.initials}
                  </AvatarFallback>
                </Avatar>
              )}
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
