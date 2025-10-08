'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  UserPlus, 
  Heart, 
  MessageCircle, 
  Sparkles,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const steps = [
  {
    number: '01',
    title: 'Create Your Profile',
    description: 'Share your interests, activities, and what makes you unique. We focus on what you love, not just who you are.',
    icon: UserPlus,
    color: 'diversity',
    gradient: 'from-diversity-500 to-diversity-400',
  },
  {
    number: '02',
    title: 'Discover Matches',
    description: 'Our algorithm finds people with different backgrounds but shared interests. See why you might connect.',
    icon: Heart,
    color: 'harmony',
    gradient: 'from-harmony-500 to-harmony-400',
  },
  {
    number: '03',
    title: 'Start Conversations',
    description: 'Connect through shared activities and meaningful conversations. Build relationships based on common ground.',
    icon: MessageCircle,
    color: 'connection',
    gradient: 'from-connection-500 to-connection-400',
  },
];

const benefits = [
  'Connect with people from different backgrounds',
  'Build relationships based on shared interests',
  'Learn from diverse perspectives',
  'Create meaningful, lasting connections',
  'Break down social barriers and stereotypes',
  'Join a global community of open-minded individuals',
];

export function HowItWorksSection() {
  return (
    <section className="py-20 lg:py-32">
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="h-4 w-4 mr-2" />
            Simple Process
          </Badge>
          <h2 className="heading-lg mb-6">
            How It Works
            <span className="block text-gradient-harmony">
              In Three Simple Steps
            </span>
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Getting started is easy. Create your profile, discover meaningful matches, 
            and start building connections that matter.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid lg:grid-cols-3 gap-8 mb-20">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-muted to-transparent z-0" />
              )}

              <Card className="relative z-10 h-full hover:shadow-xl transition-all duration-300 group">
                <CardContent className="p-8">
                  {/* Step Number */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className={cn(
                      'flex items-center justify-center w-12 h-12 rounded-xl text-white font-bold text-lg',
                      `bg-gradient-to-r ${step.gradient}`
                    )}>
                      {step.number}
                    </div>
                    <div className={cn(
                      'p-2 rounded-lg',
                      `bg-gradient-to-r ${step.gradient}`
                    )}>
                      <step.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold group-hover:text-gradient transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid lg:grid-cols-2 gap-12 items-center"
        >
          {/* Content */}
          <div className="space-y-8">
            <div>
              <Badge variant="connection" className="mb-4">
                <CheckCircle className="h-4 w-4 mr-2" />
                Why It Works
              </Badge>
              <h3 className="heading-md mb-4">
                The Science Behind
                <span className="block text-gradient-connection">
                  Meaningful Connections
                </span>
              </h3>
              <p className="text-body text-muted-foreground">
                Research shows that people with different backgrounds but shared interests 
                form stronger, more meaningful relationships. Our platform facilitates these 
                connections in a safe, respectful environment.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle className="h-5 w-5 text-connection-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm font-medium">{benefit}</span>
                </motion.div>
              ))}
            </div>

            <Button size="lg" variant="gradient" className="group" asChild>
              <Link href="/auth/register">
                Start Your Journey
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="glass rounded-3xl p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-connection-500 to-connection-400 mb-4">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>
                  <h4 className="text-xl font-semibold mb-2">Match Quality</h4>
                  <p className="text-sm text-muted-foreground">
                    Our algorithm considers multiple factors to ensure meaningful connections
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Shared Interests', value: 85, color: 'connection' },
                    { label: 'Activity Compatibility', value: 78, color: 'diversity' },
                    { label: 'Communication Style', value: 82, color: 'harmony' },
                    { label: 'Safety Score', value: 95, color: 'success' },
                  ].map((metric, index) => (
                    <motion.div
                      key={metric.label}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="space-y-2"
                    >
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{metric.label}</span>
                        <span className="text-muted-foreground">{metric.value}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${metric.value}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                          viewport={{ once: true }}
                          className={cn(
                            'h-full rounded-full',
                            metric.color === 'connection' && 'bg-gradient-to-r from-connection-500 to-connection-400',
                            metric.color === 'diversity' && 'bg-gradient-to-r from-diversity-500 to-diversity-400',
                            metric.color === 'harmony' && 'bg-gradient-to-r from-harmony-500 to-harmony-400',
                            metric.color === 'success' && 'bg-gradient-to-r from-connection-500 to-connection-400'
                          )}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating Elements */}
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-4 h-8 w-8 rounded-full bg-gradient-to-r from-diversity-400 to-diversity-500 flex items-center justify-center"
            >
              <Heart className="h-4 w-4 text-white" />
            </motion.div>

            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 -left-4 h-8 w-8 rounded-full bg-gradient-to-r from-harmony-400 to-harmony-500 flex items-center justify-center"
            >
              <MessageCircle className="h-4 w-4 text-white" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
