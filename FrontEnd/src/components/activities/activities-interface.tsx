'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Filter, 
  Plus, 
  Calendar
} from 'lucide-react';
import { Activity, ActivityType } from '@/types';
import { ActivityCard } from './activity-card';
import { ActivityFilters } from './activity-filters';
import { CreateActivityModal } from './create-activity-modal';

// Mock data for demonstration
const mockActivities: Activity[] = [
  {
    id: '1',
    name: 'Tech Meetup: AI & Machine Learning',
    description: 'Join us for an evening of discussions about the latest in AI and ML. All skill levels welcome!',
    type: ActivityType.TECHNOLOGY,
    location: 'San Francisco, CA',
    date: '2024-01-15T18:00:00Z',
    isPublic: true,
    createdBy: '1',
    participants: [],
    participantCount: 12,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Hiking Adventure: Muir Woods',
    description: 'Explore the beautiful redwood forests of Muir Woods. Perfect for nature lovers and photography enthusiasts.',
    type: ActivityType.SPORTS,
    location: 'Mill Valley, CA',
    date: '2024-01-20T09:00:00Z',
    isPublic: true,
    createdBy: '2',
    participants: [],
    participantCount: 8,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Cooking Class: Italian Cuisine',
    description: 'Learn to make authentic Italian pasta and sauces. No experience necessary!',
    type: ActivityType.LIFESTYLE,
    location: 'Oakland, CA',
    date: '2024-01-18T19:00:00Z',
    isPublic: true,
    createdBy: '3',
    participants: [],
    participantCount: 6,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Jazz Night at Blue Note',
    description: 'Enjoy an evening of live jazz music. Great for music lovers and those looking to discover new sounds.',
    type: ActivityType.MUSIC,
    location: 'Berkeley, CA',
    date: '2024-01-22T20:00:00Z',
    isPublic: true,
    createdBy: '4',
    participants: [],
    participantCount: 15,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const activityTypes = [
  { value: ActivityType.SPORTS, label: 'Sports', color: 'diversity' },
  { value: ActivityType.ARTS, label: 'Arts', color: 'harmony' },
  { value: ActivityType.MUSIC, label: 'Music', color: 'connection' },
  { value: ActivityType.TRAVEL, label: 'Travel', color: 'diversity' },
  { value: ActivityType.TECHNOLOGY, label: 'Technology', color: 'harmony' },
  { value: ActivityType.EDUCATION, label: 'Education', color: 'connection' },
  { value: ActivityType.VOLUNTEERING, label: 'Volunteering', color: 'diversity' },
  { value: ActivityType.BUSINESS, label: 'Business', color: 'harmony' },
  { value: ActivityType.ENTERTAINMENT, label: 'Entertainment', color: 'connection' },
  { value: ActivityType.LIFESTYLE, label: 'Lifestyle', color: 'diversity' },
];

export function ActivitiesInterface() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ActivityType | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (activity.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || activity.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleJoinActivity = (activityId: string) => {
    setActivities(prev => prev.map(activity => 
      activity.id === activityId 
        ? { ...activity, participantCount: activity.participantCount + 1 }
        : activity
    ));
  };

  const handleCreateActivity = (activityData: Partial<Activity>) => {
    const newActivity: Activity = {
      id: Date.now().toString(),
      name: activityData.name || '',
      description: activityData.description || '',
      type: activityData.type || ActivityType.LIFESTYLE,
      location: activityData.location || '',
      date: activityData.date || new Date().toISOString(),
      isPublic: activityData.isPublic ?? true,
      createdBy: 'current-user',
      participants: [],
      participantCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev]);
    setShowCreateModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Discover Activities</h1>
            <p className="text-muted-foreground">
              Find activities that bring people together across differences
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            variant="gradient"
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Activity
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
            </Button>
            <Button
              variant="outline"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            >
              {viewMode === 'grid' ? 'List View' : 'Grid View'}
            </Button>
          </div>
        </div>

        {/* Activity Type Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Button
            variant={selectedType === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType('all')}
          >
            All Activities
          </Button>
          {activityTypes.map((type) => (
            <Button
              key={type.value}
              variant={selectedType === type.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedType(type.value)}
              className="flex items-center gap-2"
            >
              <div className={`w-2 h-2 rounded-full bg-${type.color}-500`} />
              {type.label}
            </Button>
          ))}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="lg:col-span-1"
            >
              <ActivityFilters onClose={() => setShowFilters(false)} />
            </motion.div>
          )}

          {/* Activities Grid */}
          <div className={`${showFilters ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
            {filteredActivities.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No Activities Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search or filters to find more activities.
                  </p>
                  <Button onClick={() => setShowCreateModal(true)} variant="gradient">
                    Create First Activity
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className={`
                ${viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' 
                  : 'space-y-4'
                }
              `}>
                {filteredActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <ActivityCard
                      activity={activity}
                      onJoin={() => handleJoinActivity(activity.id)}
                      viewMode={viewMode}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Activity Modal */}
        {showCreateModal && (
          <CreateActivityModal
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateActivity}
          />
        )}
      </div>
    </div>
  );
}
