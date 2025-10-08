'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  EyeOff, 
  Shield, 
  Lock,
  Users,
  MapPin,
  Calendar,
  Heart,
  MessageCircle,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface PrivacyStepProps {
  onNext: (data: { privacy: { profileVisibility: string; showLocation: boolean; showAge: boolean; showInterests: boolean; allowMessages: string; dataSharing: boolean } }) => void;
  initialData?: { privacy?: { profileVisibility?: string; showLocation?: boolean; showAge?: boolean; showInterests?: boolean; allowMessages?: string; dataSharing?: boolean } };
}

export function PrivacyStep({ onNext, initialData }: PrivacyStepProps) {
  const [privacySettings, setPrivacySettings] = useState({
    allowMessages: initialData?.privacy?.allowMessages ?? true,
    showLocation: initialData?.privacy?.showLocation ?? false,
    showPoliticalView: initialData?.privacy?.showPoliticalView ?? false,
    showAge: initialData?.privacy?.showAge ?? true,
    showInterests: initialData?.privacy?.showInterests ?? true,
    showOccupation: initialData?.privacy?.showOccupation ?? false,
    showEducation: initialData?.privacy?.showEducation ?? false,
    allowMatching: initialData?.privacy?.allowMatching ?? true,
    showOnlineStatus: initialData?.privacy?.showOnlineStatus ?? true,
  });

  const handleToggle = (key: string, value: boolean) => {
    setPrivacySettings(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    onNext({ privacy: privacySettings });
  };

  const privacyOptions = [
    {
      key: 'allowMessages',
      title: 'Allow Messages',
      description: 'Let others send you messages',
      icon: MessageCircle,
      color: 'text-connection-500',
      recommended: true,
    },
    {
      key: 'showLocation',
      title: 'Show Location',
      description: 'Display your city/region to matches',
      icon: MapPin,
      color: 'text-diversity-500',
      recommended: false,
    },
    {
      key: 'showPoliticalView',
      title: 'Show Political View',
      description: 'Display your political affiliation',
      icon: Users,
      color: 'text-harmony-500',
      recommended: false,
    },
    {
      key: 'showAge',
      title: 'Show Age',
      description: 'Display your age to matches',
      icon: Calendar,
      color: 'text-primary',
      recommended: true,
    },
    {
      key: 'showInterests',
      title: 'Show Interests',
      description: 'Display your interests and hobbies',
      icon: Heart,
      color: 'text-connection-500',
      recommended: true,
    },
    {
      key: 'showOccupation',
      title: 'Show Occupation',
      description: 'Display your job title',
      icon: Users,
      color: 'text-diversity-500',
      recommended: false,
    },
    {
      key: 'showEducation',
      title: 'Show Education',
      description: 'Display your education level',
      icon: Users,
      color: 'text-harmony-500',
      recommended: false,
    },
    {
      key: 'allowMatching',
      title: 'Allow Matching',
      description: 'Appear in other users\' match results',
      icon: Heart,
      color: 'text-connection-500',
      recommended: true,
    },
    {
      key: 'showOnlineStatus',
      title: 'Show Online Status',
      description: 'Display when you\'re online',
      icon: Users,
      color: 'text-primary',
      recommended: true,
    },
  ];

  const visibleCount = Object.values(privacySettings).filter(Boolean).length;
  const totalCount = Object.keys(privacySettings).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Privacy Settings</h2>
        <p className="text-muted-foreground">
          Control what information you share with potential matches
        </p>
        <div className="mt-4">
          <Badge variant="secondary" className="text-sm">
            {visibleCount} of {totalCount} settings enabled
          </Badge>
        </div>
      </div>

      {/* Privacy Overview */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold mb-2">Your Privacy Matters</h3>
              <p className="text-sm text-muted-foreground mb-4">
                You have complete control over what information is visible to others. 
                You can change these settings anytime in your profile.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-connection-500" />
                <span>All data is encrypted and secure</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <div className="space-y-4">
        {privacyOptions.map((option, index) => (
          <motion.div
            key={option.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="hover:shadow-md transition-all duration-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg bg-muted/50`}>
                      <option.icon className={`h-5 w-5 ${option.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{option.title}</h4>
                        {option.recommended && (
                          <Badge variant="success" className="text-xs">
                            Recommended
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {privacySettings[option.key as keyof typeof privacySettings] ? (
                      <Eye className="h-4 w-4 text-connection-500" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Switch
                      checked={privacySettings[option.key as keyof typeof privacySettings]}
                      onCheckedChange={(checked) => handleToggle(option.key, checked)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Privacy Tips */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <h4 className="font-medium mb-2">Privacy Tips</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Start with basic information visible, then reveal more as you build trust</li>
                <li>• You can always change these settings later</li>
                <li>• More visible information often leads to better matches</li>
                <li>• Remember: this is about connecting across differences, not hiding them</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-connection-500/10 to-connection-400/10 rounded-lg p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Lock className="h-5 w-5 text-connection-500" />
          <h4 className="font-semibold">Your Privacy Summary</h4>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Visible Information:</span>
            <span className="ml-2 font-medium">{visibleCount} items</span>
          </div>
          <div>
            <span className="text-muted-foreground">Privacy Level:</span>
            <span className="ml-2 font-medium">
              {visibleCount < 3 ? 'High' : visibleCount < 6 ? 'Medium' : 'Open'}
            </span>
          </div>
        </div>
      </motion.div>

      <Button onClick={handleNext} className="w-full" variant="gradient">
        Complete Setup
        <CheckCircle className="ml-2 h-4 w-4" />
      </Button>
    </motion.div>
  );
}
