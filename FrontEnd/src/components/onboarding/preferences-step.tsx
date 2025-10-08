'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  MapPin, 
  Heart, 
  Shield,
  Sparkles,
  Target,
  Zap
} from 'lucide-react';

interface PreferencesStepProps {
  onNext: (data: { preferences: { ageRange: [number, number]; locationRadius: number; activityWeight: number; interestWeight: number; demographicWeight: number } }) => void;
  initialData?: { preferences?: { ageRange?: [number, number]; locationRadius?: number; activityWeight?: number; interestWeight?: number; demographicWeight?: number } };
}

export function PreferencesStep({ onNext, initialData }: PreferencesStepProps) {
  const [preferences, setPreferences] = useState({
    ageRange: initialData?.preferences?.ageRange || [25, 45],
    locationRadius: initialData?.preferences?.locationRadius || 50,
    activityWeight: initialData?.preferences?.activityWeight || 70,
    demographicWeight: initialData?.preferences?.demographicWeight || 30,
    ageWeight: initialData?.preferences?.ageWeight || 50,
    locationWeight: initialData?.preferences?.locationWeight || 60,
    safetyThreshold: initialData?.preferences?.safetyThreshold || 80,
    politicalPreference: initialData?.preferences?.politicalPreference || 'any',
  });

  const handleSliderChange = (key: string, value: number | number[]) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    onNext({ preferences });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Matching Preferences</h2>
        <p className="text-muted-foreground">
          Customize how we find your perfect matches
        </p>
      </div>

      <div className="space-y-8">
        {/* Age Range */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-diversity-500" />
              Age Range
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Minimum Age</span>
                <span className="font-medium">{preferences.ageRange[0]} years</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Maximum Age</span>
                <span className="font-medium">{preferences.ageRange[1]} years</span>
              </div>
            </div>
            <Slider
              value={preferences.ageRange}
              onValueChange={(value) => handleSliderChange('ageRange', value)}
              min={18}
              max={80}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              We&apos;ll show you people within this age range
            </p>
          </CardContent>
        </Card>

        {/* Location Radius */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-connection-500" />
              Location Radius
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Search Radius</span>
              <span className="font-medium">{preferences.locationRadius} miles</span>
            </div>
            <Slider
              value={[preferences.locationRadius]}
              onValueChange={(value) => handleSliderChange('locationRadius', value[0])}
              min={5}
              max={500}
              step={5}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              How far are you willing to travel to meet someone?
            </p>
          </CardContent>
        </Card>

        {/* Matching Weights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-harmony-500" />
              Matching Priorities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Activity Similarity</span>
                  <span className="font-medium">{preferences.activityWeight}%</span>
                </div>
                <Slider
                  value={[preferences.activityWeight]}
                  onValueChange={(value) => handleSliderChange('activityWeight', value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How important are shared interests and activities?
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Demographic Diversity</span>
                  <span className="font-medium">{preferences.demographicWeight}%</span>
                </div>
                <Slider
                  value={[preferences.demographicWeight]}
                  onValueChange={(value) => handleSliderChange('demographicWeight', value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How much do you value connecting with different backgrounds?
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Age Compatibility</span>
                  <span className="font-medium">{preferences.ageWeight}%</span>
                </div>
                <Slider
                  value={[preferences.ageWeight]}
                  onValueChange={(value) => handleSliderChange('ageWeight', value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How important is age similarity?
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Location Proximity</span>
                  <span className="font-medium">{preferences.locationWeight}%</span>
                </div>
                <Slider
                  value={[preferences.locationWeight]}
                  onValueChange={(value) => handleSliderChange('locationWeight', value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How important is geographic proximity?
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Safety Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-connection-500" />
              Safety & Comfort
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Safety Threshold</span>
                <span className="font-medium">{preferences.safetyThreshold}%</span>
              </div>
              <Slider
                value={[preferences.safetyThreshold]}
                onValueChange={(value) => handleSliderChange('safetyThreshold', value[0])}
                min={50}
                max={100}
                step={5}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Minimum safety score required for matches
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Political Preference</h4>
                  <p className="text-sm text-muted-foreground">
                    Do you want to see people with similar or different political views?
                  </p>
                </div>
                <div className="flex gap-2">
                  {['any', 'similar', 'different'].map((option) => (
                    <button
                      key={option}
                      onClick={() => setPreferences(prev => ({ ...prev, politicalPreference: option }))}
                      className={`
                        px-3 py-1 text-xs rounded-full border transition-colors
                        ${preferences.politicalPreference === option
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background hover:bg-muted border-border'
                        }
                      `}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Your Matching Profile</h4>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Age Range:</span>
              <span className="ml-2 font-medium">
                {preferences.ageRange[0]}-{preferences.ageRange[1]} years
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Location:</span>
              <span className="ml-2 font-medium">{preferences.locationRadius} miles</span>
            </div>
            <div>
              <span className="text-muted-foreground">Activity Focus:</span>
              <span className="ml-2 font-medium">{preferences.activityWeight}%</span>
            </div>
            <div>
              <span className="text-muted-foreground">Diversity Focus:</span>
              <span className="ml-2 font-medium">{preferences.demographicWeight}%</span>
            </div>
          </div>
        </motion.div>
      </div>

      <Button onClick={handleNext} className="w-full" variant="gradient">
        Continue to Privacy Settings
        <Zap className="ml-2 h-4 w-4" />
      </Button>
    </motion.div>
  );
}
