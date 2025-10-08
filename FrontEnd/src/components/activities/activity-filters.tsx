'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Calendar, 
  MapPin, 
  Users,
  Clock,
  Star,
  Zap
} from 'lucide-react';
import { ActivityType } from '@/types';

interface ActivityFiltersProps {
  onClose: () => void;
}

export function ActivityFilters({ onClose }: ActivityFiltersProps) {
  const [filters, setFilters] = useState({
    dateRange: 'all',
    locationRadius: 50,
    activityTypes: [] as ActivityType[],
    participantRange: [1, 50],
    timeOfDay: 'any',
    verifiedOnly: false,
    freeOnly: false,
    sortBy: 'date',
  });

  const activityTypes = [
    { value: ActivityType.SPORTS, label: 'Sports', color: 'green' },
    { value: ActivityType.ARTS, label: 'Arts', color: 'purple' },
    { value: ActivityType.MUSIC, label: 'Music', color: 'pink' },
    { value: ActivityType.TRAVEL, label: 'Travel', color: 'blue' },
    { value: ActivityType.TECHNOLOGY, label: 'Technology', color: 'indigo' },
    { value: ActivityType.EDUCATION, label: 'Education', color: 'orange' },
    { value: ActivityType.VOLUNTEERING, label: 'Volunteering', color: 'red' },
    { value: ActivityType.BUSINESS, label: 'Business', color: 'gray' },
    { value: ActivityType.ENTERTAINMENT, label: 'Entertainment', color: 'yellow' },
    { value: ActivityType.LIFESTYLE, label: 'Lifestyle', color: 'teal' },
  ];

  const dateOptions = [
    { value: 'all', label: 'All Dates' },
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
  ];

  const timeOptions = [
    { value: 'any', label: 'Any Time' },
    { value: 'morning', label: 'Morning (6AM-12PM)' },
    { value: 'afternoon', label: 'Afternoon (12PM-6PM)' },
    { value: 'evening', label: 'Evening (6PM-12AM)' },
    { value: 'night', label: 'Night (12AM-6AM)' },
  ];

  const sortOptions = [
    { value: 'date', label: 'Date (Soonest First)' },
    { value: 'participants', label: 'Most Participants' },
    { value: 'popularity', label: 'Most Popular' },
    { value: 'distance', label: 'Distance' },
    { value: 'created', label: 'Recently Created' },
  ];

  const handleActivityTypeToggle = (type: ActivityType) => {
    setFilters(prev => ({
      ...prev,
      activityTypes: prev.activityTypes.includes(type)
        ? prev.activityTypes.filter(t => t !== type)
        : [...prev.activityTypes, type]
    }));
  };

  const handleApplyFilters = () => {
    // Apply filters logic here
    console.log('Applying filters:', filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      dateRange: 'all',
      locationRadius: 50,
      activityTypes: [],
      participantRange: [1, 50],
      timeOfDay: 'any',
      verifiedOnly: false,
      freeOnly: false,
      sortBy: 'date',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Activity Filters
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Date Range */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-diversity-500" />
              <h3 className="font-semibold">Date Range</h3>
            </div>
            <Select
              value={filters.dateRange}
              onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                {dateOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location Radius */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-connection-500" />
              <h3 className="font-semibold">Location Radius</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Search Radius</span>
                <span className="font-medium">{filters.locationRadius} miles</span>
              </div>
              <Slider
                value={[filters.locationRadius]}
                onValueChange={(value) => setFilters(prev => ({ ...prev, locationRadius: value[0] }))}
                min={5}
                max={500}
                step={5}
                className="w-full"
              />
            </div>
          </div>

          {/* Activity Types */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-harmony-500" />
              <h3 className="font-semibold">Activity Types</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {activityTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => handleActivityTypeToggle(type.value)}
                  className={`p-2 text-xs rounded-md border transition-colors ${
                    filters.activityTypes.includes(type.value)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted border-border'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
            {filters.activityTypes.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {filters.activityTypes.map((type) => (
                  <Badge key={type} variant="secondary" className="text-xs">
                    {activityTypes.find(t => t.value === type)?.label}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Participant Range */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-connection-500" />
              <h3 className="font-semibold">Participant Count</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Min: {filters.participantRange[0]} people</span>
                <span>Max: {filters.participantRange[1]} people</span>
              </div>
              <Slider
                value={filters.participantRange}
                onValueChange={(value) => setFilters(prev => ({ ...prev, participantRange: value }))}
                min={1}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
          </div>

          {/* Time of Day */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-diversity-500" />
              <h3 className="font-semibold">Time of Day</h3>
            </div>
            <Select
              value={filters.timeOfDay}
              onValueChange={(value) => setFilters(prev => ({ ...prev, timeOfDay: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select time of day" />
              </SelectTrigger>
              <SelectContent>
                {timeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Additional Filters */}
          <div className="space-y-4">
            <h3 className="font-semibold">Additional Filters</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-sm">Verified Organizers Only</h4>
                  <p className="text-xs text-muted-foreground">
                    Show only activities by verified organizers
                  </p>
                </div>
                <Switch
                  checked={filters.verifiedOnly}
                  onCheckedChange={(checked) => setFilters(prev => ({ ...prev, verifiedOnly: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-sm">Free Activities Only</h4>
                  <p className="text-xs text-muted-foreground">
                    Show only free activities
                  </p>
                </div>
                <Switch
                  checked={filters.freeOnly}
                  onCheckedChange={(checked) => setFilters(prev => ({ ...prev, freeOnly: checked }))}
                />
              </div>
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-4">
            <h3 className="font-semibold">Sort By</h3>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select sort option" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleResetFilters}
              className="flex-1"
            >
              Reset
            </Button>
            <Button
              onClick={handleApplyFilters}
              className="flex-1"
              variant="gradient"
            >
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
