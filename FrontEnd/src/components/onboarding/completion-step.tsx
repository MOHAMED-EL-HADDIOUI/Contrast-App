'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  Sparkles, 
  Heart, 
  Users,
  Globe,
  ArrowRight,
  Star,
  Zap
} from 'lucide-react';

interface CompletionStepProps {
  onComplete: () => void;
  isLoading: boolean;
}

export function CompletionStep({ onComplete, isLoading }: CompletionStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 mb-6"
        >
          <CheckCircle className="h-10 w-10 text-white" />
        </motion.div>
        
        <h2 className="text-3xl font-bold mb-4">
          Welcome to Inverse Social!
        </h2>
        <p className="text-lg text-muted-foreground mb-8">
          Your profile is set up and ready to go. Let&apos;s start building meaningful connections.
        </p>
      </div>

      {/* Success Features */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            icon: Users,
            title: 'Profile Created',
            description: 'Your profile is live and visible to potential matches',
            color: 'diversity',
          },
          {
            icon: Heart,
            title: 'Preferences Set',
            description: 'We know what you\'re looking for in connections',
            color: 'harmony',
          },
          {
            icon: Globe,
            title: 'Privacy Configured',
            description: 'Your information is protected and controlled',
            color: 'connection',
          },
        ].map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
          >
            <Card className="text-center hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className={`
                  inline-flex items-center justify-center w-12 h-12 rounded-full mb-4
                  ${feature.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400'}
                  ${feature.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400'}
                  ${feature.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400'}
                `}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* What's Next */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold mb-3">What&apos;s Next?</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400" />
                  <span className="text-sm">Browse potential matches based on your preferences</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-diversity-500 to-diversity-400" />
                  <span className="text-sm">Connect through shared activities and interests</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-harmony-500 to-harmony-400" />
                  <span className="text-sm">Build meaningful relationships across differences</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Community Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="grid grid-cols-3 gap-6 text-center"
      >
        <div>
          <div className="text-2xl font-bold text-gradient-connection mb-1">10K+</div>
          <div className="text-sm text-muted-foreground">Active Users</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-gradient-diversity mb-1">5K+</div>
          <div className="text-sm text-muted-foreground">Connections Made</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-gradient-harmony mb-1">50+</div>
          <div className="text-sm text-muted-foreground">Countries</div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
        className="space-y-4"
      >
        <Button
          onClick={onComplete}
          loading={isLoading}
          className="w-full"
          variant="gradient"
          size="lg"
        >
          {isLoading ? 'Setting up your profile...' : 'Start Exploring Matches'}
          {!isLoading && <ArrowRight className="ml-2 h-5 w-5" />}
        </Button>
        
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            You can always update your preferences in your profile settings
          </p>
        </div>
      </motion.div>

      {/* Celebration Animation */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        className="flex justify-center"
      >
        <div className="flex items-center gap-2 text-connection-600">
          <Star className="h-5 w-5" />
          <span className="font-medium">Ready to build bridges across differences!</span>
          <Zap className="h-5 w-5" />
        </div>
      </motion.div>
    </motion.div>
  );
}
