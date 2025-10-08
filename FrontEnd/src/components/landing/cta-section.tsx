'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  Sparkles, 
  Users, 
  Heart,
  Globe,
  Shield
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function CTASection() {
  return (
    <section className="py-20 lg:py-32 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-gradient-to-r from-diversity-400/20 to-harmony-400/20 blur-3xl animate-float" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-gradient-to-r from-connection-400/20 to-primary/20 blur-3xl animate-float delay-1000" />
        <div className="absolute top-1/2 left-1/2 h-64 w-64 rounded-full bg-gradient-to-r from-harmony-400/10 to-diversity-400/10 blur-3xl animate-float delay-500" />
      </div>

      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <Badge variant="secondary" className="mb-4">
                <Sparkles className="h-4 w-4 mr-2" />
                Ready to Start?
              </Badge>
              <h2 className="heading-lg mb-6">
                Join Thousands Building
                <span className="block text-gradient-connection">
                  Bridges Across Differences
                </span>
              </h2>
              <p className="text-body-lg text-muted-foreground mb-8">
                Start your journey today and discover the power of connecting with people 
                who share your interests but bring different perspectives to the table.
              </p>
            </div>

            {/* Features List */}
            <div className="space-y-4">
              {[
                { icon: Users, text: 'Connect with diverse, like-minded people' },
                { icon: Heart, text: 'Build meaningful relationships based on shared interests' },
                { icon: Globe, text: 'Join a global community of open-minded individuals' },
                { icon: Shield, text: 'Enjoy a safe, respectful environment' },
              ].map((feature, index) => (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-3"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 flex items-center justify-center">
                    <feature.icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button size="lg" variant="gradient" className="group" asChild>
                <Link href="/auth/register">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/how-it-works">Learn More</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Visual */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="glass rounded-3xl p-8">
              <div className="space-y-6">
                {/* Header */}
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 mb-4">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Your Journey Starts Here</h3>
                  <p className="text-sm text-muted-foreground">
                    Join our community and start building meaningful connections
                  </p>
                </div>

                {/* Progress Steps */}
                <div className="space-y-4">
                  {[
                    { step: 'Create Profile', completed: true, icon: Users },
                    { step: 'Discover Matches', completed: true, icon: Heart },
                    { step: 'Start Conversations', completed: false, icon: Globe },
                    { step: 'Build Connections', completed: false, icon: Shield },
                  ].map((item, index) => (
                    <motion.div
                      key={item.step}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg transition-all duration-300',
                        item.completed 
                          ? 'bg-gradient-to-r from-connection-500/10 to-connection-400/10 border border-connection-200' 
                          : 'bg-muted/50'
                      )}
                    >
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                        item.completed 
                          ? 'bg-gradient-to-r from-connection-500 to-connection-400' 
                          : 'bg-muted'
                      )}>
                        <item.icon className={cn(
                          'h-4 w-4',
                          item.completed ? 'text-white' : 'text-muted-foreground'
                        )} />
                      </div>
                      <div className="flex-1">
                        <p className={cn(
                          'text-sm font-medium',
                          item.completed ? 'text-connection-800 dark:text-connection-200' : 'text-muted-foreground'
                        )}>
                          {item.step}
                        </p>
                        {item.completed && (
                          <p className="text-xs text-connection-600 dark:text-connection-400">
                            Completed
                          </p>
                        )}
                      </div>
                      {item.completed && (
                        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-connection-500 to-connection-400" />
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gradient-connection">10K+</div>
                    <div className="text-xs text-muted-foreground">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gradient-connection">5K+</div>
                    <div className="text-xs text-muted-foreground">Connections</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Elements */}
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-4 h-8 w-8 rounded-full bg-gradient-to-r from-diversity-400 to-diversity-500 flex items-center justify-center"
            >
              <Users className="h-4 w-4 text-white" />
            </motion.div>

            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 -left-4 h-8 w-8 rounded-full bg-gradient-to-r from-harmony-400 to-harmony-500 flex items-center justify-center"
            >
              <Heart className="h-4 w-4 text-white" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
