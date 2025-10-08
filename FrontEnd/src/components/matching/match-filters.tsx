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
  Users, 
  MapPin, 
  Calendar,
  Shield,
  Heart,
  Zap
} from 'lucide-react';
import { ActivityType, PoliticalView } from '@/types';

interface MatchFiltersProps {
  onClose: () => void;
}

export function MatchFilters({ onClose }: MatchFiltersProps) {
  const [filters, setFilters] = useState({
    ageRange: [25, 45],
    locationRadius: 50,
    activityTypes: [] as ActivityType[],
    politicalPreference: 'any',
    verifiedOnly: false,
    onlineOnly: false,
    safetyThreshold: 80,
  });

  const activityOptions = [
    { value: ActivityType.SPORTS, label: 'Sports' },
    { value: ActivityType.ARTS, label: 'Arts' },
    { value: ActivityType.MUSIC, label: 'Music' },
    { value: ActivityType.TRAVEL, label: 'Travel' },
    { value: ActivityType.TECHNOLOGY, label: 'Technology' },
    { value: ActivityType.EDUCATION, label: 'Education' },
    { value: ActivityType.VOLUNTEERING, label: 'Volunteering' },
    { value: ActivityType.BUSINESS, label: 'Business' },
    { value: ActivityType.ENTERTAINMENT, label: 'Entertainment' },
    { value: ActivityType.LIFESTYLE, label: 'Lifestyle' },
  ];

  const politicalOptions = [
    { value: 'any', label: 'Any Political View' },
    { value: 'similar', label: 'Similar Views' },
    { value: 'different', label: 'Different Views' },
    { value: 'mixed', label: 'Mixed Views' },
  ];

  const handleActivityToggle = (activity: ActivityType) => {
    setFilters(prev => ({
      ...prev,
      activityTypes: prev.activityTypes.includes(activity)
        ? prev.activityTypes.filter(a => a !== activity)
        : [...prev.activityTypes, activity]
    }));
  };

  const handleApplyFilters = () => {
    // Apply filters logic here
    console.log('Applying filters:', filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      ageRange: [25, 45],
      locationRadius: 50,
      activityTypes: [],
      politicalPreference: 'any',
      verifiedOnly: false,
      onlineOnly: false,
      safetyThreshold: 80,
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
              Match Filters
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Age Range */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-diversity-500" />
              <h3 className="font-semibold">Age Range</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Min: {filters.ageRange[0]} years</span>
                <span>Max: {filters.ageRange[1]} years</span>
              </div>
              <Slider
                value={filters.ageRange}
                onValueChange={(value) => setFilters(prev => ({ ...prev, ageRange: value }))}
                min={18}
                max={80}
                step={1}
                className="w-full"
              />
            </div>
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
              <Heart className="h-4 w-4 text-harmony-500" />
              <h3 className="font-semibold">Activity Types</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {activityOptions.map((activity) => (
                <button
                  key={activity.value}
                  onClick={() => handleActivityToggle(activity.value)}
                  className={`p-2 text-xs rounded-md border transition-colors ${
                    filters.activityTypes.includes(activity.value)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background hover:bg-muted border-border'
                  }`}
                >
                  {activity.label}
                </button>
              ))}
            </div>
            {filters.activityTypes.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {filters.activityTypes.map((activity) => (
                  <Badge key={activity} variant="secondary" className="text-xs">
                    {activityOptions.find(a => a.value === activity)?.label}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Political Preference */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-diversity-500" />
              <h3 className="font-semibold">Political Preference</h3>
            </div>
            <Select
              value={filters.politicalPreference}
              onValueChange={(value) => setFilters(prev => ({ ...prev, politicalPreference: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select political preference" />
              </SelectTrigger>
              <SelectContent>
                {politicalOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Safety & Verification */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-connection-500" />
              <h3 className="font-semibold">Safety & Verification</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Safety Threshold</span>
                  <span className="font-medium">{filters.safetyThreshold}%</span>
                </div>
                <Slider
                  value={[filters.safetyThreshold]}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, safetyThreshold: value[0] }))}
                  min={50}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-sm">Verified Users Only</h4>
                    <p className="text-xs text-muted-foreground">
                      Show only verified profiles
                    </p>
                  </div>
                  <Switch
                    checked={filters.verifiedOnly}
                    onCheckedChange={(checked) => setFilters(prev => ({ ...prev, verifiedOnly: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-sm">Online Users Only</h4>
                    <p className="text-xs text-muted-foreground">
                      Show only users who are currently online
                    </p>
                  </div>
                  <Switch
                    checked={filters.onlineOnly}
                    onCheckedChange={(checked) => setFilters(prev => ({ ...prev, onlineOnly: checked }))}
                  />
                </div>
              </div>
            </div>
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
