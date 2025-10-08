'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  Heart,
  MoreHorizontal,
  Share2,
  MessageCircle
} from 'lucide-react';
import { Activity, ActivityType } from '@/types';
import { cn } from '@/lib/utils';

interface ActivityCardProps {
  activity: Activity;
  onJoin: () => void;
  viewMode: 'grid' | 'list';
}

const activityTypeColors = {
  [ActivityType.SPORTS]: 'from-green-500 to-green-400',
  [ActivityType.ARTS]: 'from-purple-500 to-purple-400',
  [ActivityType.MUSIC]: 'from-pink-500 to-pink-400',
  [ActivityType.TRAVEL]: 'from-blue-500 to-blue-400',
  [ActivityType.TECHNOLOGY]: 'from-indigo-500 to-indigo-400',
  [ActivityType.EDUCATION]: 'from-orange-500 to-orange-400',
  [ActivityType.VOLUNTEERING]: 'from-red-500 to-red-400',
  [ActivityType.BUSINESS]: 'from-gray-500 to-gray-400',
  [ActivityType.ENTERTAINMENT]: 'from-yellow-500 to-yellow-400',
  [ActivityType.LIFESTYLE]: 'from-teal-500 to-teal-400',
};

const activityTypeLabels = {
  [ActivityType.SPORTS]: 'Sports',
  [ActivityType.ARTS]: 'Arts',
  [ActivityType.MUSIC]: 'Music',
  [ActivityType.TRAVEL]: 'Travel',
  [ActivityType.TECHNOLOGY]: 'Technology',
  [ActivityType.EDUCATION]: 'Education',
  [ActivityType.VOLUNTEERING]: 'Volunteering',
  [ActivityType.BUSINESS]: 'Business',
  [ActivityType.ENTERTAINMENT]: 'Entertainment',
  [ActivityType.LIFESTYLE]: 'Lifestyle',
};

export function ActivityCard({ activity, onJoin, viewMode }: ActivityCardProps) {
  const [isJoined, setIsJoined] = useState(false);

  const handleJoin = () => {
    setIsJoined(true);
    onJoin();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getTimeUntil = (dateString?: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 0) return 'Past';
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d`;
    return `${Math.floor(diffInHours / 168)}w`;
  };

  const isUpcoming = activity.date ? new Date(activity.date) > new Date() : false;
  const timeUntil = getTimeUntil(activity.date);

  if (viewMode === 'list') {
    return (
      <Card className="hover:shadow-md transition-all duration-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              'w-12 h-12 rounded-lg flex items-center justify-center text-white',
              `bg-gradient-to-r ${activityTypeColors[activity.type]}`
            )}>
              <Calendar className="h-6 w-6" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{activity.name}</h3>
                <Badge variant="secondary" className="text-xs">
                  {activityTypeLabels[activity.type]}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate mb-2">
                {activity.description}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {activity.location}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(activity.date)}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {activity.participantCount} participants
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isUpcoming && (
                <Button
                  size="sm"
                  variant={isJoined ? "outline" : "default"}
                  onClick={handleJoin}
                  disabled={isJoined}
                >
                  {isJoined ? 'Joined' : 'Join'}
                </Button>
              )}
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full hover:shadow-xl transition-all duration-300 overflow-hidden">
        {/* Header with Activity Type */}
        <div className={cn(
          'relative p-4 text-white',
          `bg-gradient-to-r ${activityTypeColors[activity.type]}`
        )}>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              {activityTypeLabels[activity.type]}
            </Badge>
            <div className="flex items-center gap-1 text-sm">
              <Clock className="h-3 w-3" />
              {timeUntil}
            </div>
          </div>
          
          <h3 className="font-bold text-lg mb-1 line-clamp-2">{activity.name}</h3>
          <p className="text-white/80 text-sm line-clamp-2">{activity.description}</p>
        </div>

        <CardContent className="p-4">
          {/* Activity Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="truncate">{activity.location}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(activity.date)}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{activity.participantCount} participants</span>
            </div>

            {/* Participants Preview */}
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {Array.from({ length: Math.min(3, activity.participantCount) }).map((_, index) => (
                  <Avatar key={index} className="h-6 w-6 border-2 border-background">
                    <AvatarFallback className="text-xs bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                      {String.fromCharCode(65 + index)}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {activity.participantCount > 3 && (
                  <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs">
                    +{activity.participantCount - 3}
                  </div>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {activity.participantCount > 0 ? 'Joined' : 'Be the first to join'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            {isUpcoming ? (
              <Button
                className="flex-1"
                variant={isJoined ? "outline" : "default"}
                onClick={handleJoin}
                disabled={isJoined}
                size="sm"
              >
                {isJoined ? (
                  <>
                    <Heart className="h-4 w-4 mr-2 fill-current" />
                    Joined
                  </>
                ) : (
                  <>
                    <Users className="h-4 w-4 mr-2" />
                    Join Activity
                  </>
                )}
              </Button>
            ) : (
              <Button className="flex-1" variant="outline" disabled size="sm">
                <Clock className="h-4 w-4 mr-2" />
                Past Event
              </Button>
            )}
            
            <Button variant="ghost" size="icon">
              <Share2 className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" size="icon">
              <MessageCircle className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
