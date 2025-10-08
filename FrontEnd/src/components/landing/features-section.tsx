'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Heart, 
  Shield, 
  Sparkles, 
  Globe, 
  MessageCircle,
  Activity,
  Brain,
  Lock,
  Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';

const features = [
  {
    icon: Brain,
    title: 'Intelligent Matching',
    description: 'Our AI-powered algorithm connects you with people who have different backgrounds but share your interests.',
    color: 'diversity',
    gradient: 'from-diversity-500 to-diversity-400',
  },
  {
    icon: Heart,
    title: 'Gradual Disclosure',
    description: 'Demographic differences are revealed gradually after positive interactions, reducing bias and building genuine connections.',
    color: 'harmony',
    gradient: 'from-harmony-500 to-harmony-400',
  },
  {
    icon: Activity,
    title: 'Activity-Based Connections',
    description: 'Connect through shared activities, hobbies, and experiences rather than just demographics.',
    color: 'connection',
    gradient: 'from-connection-500 to-connection-400',
  },
  {
    icon: Shield,
    title: 'Privacy-First Design',
    description: 'Your personal information is protected with granular privacy controls and secure data handling.',
    color: 'default',
    gradient: 'from-primary to-primary/80',
  },
  {
    icon: MessageCircle,
    title: 'Real-Time Communication',
    description: 'Seamless messaging with typing indicators, read receipts, and instant notifications.',
    color: 'diversity',
    gradient: 'from-diversity-500 to-diversity-400',
  },
  {
    icon: Globe,
    title: 'Global Community',
    description: 'Connect with people from around the world, breaking down geographical and cultural barriers.',
    color: 'harmony',
    gradient: 'from-harmony-500 to-harmony-400',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 lg:py-32 bg-muted/30">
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
            Powerful Features
          </Badge>
          <h2 className="heading-lg mb-6">
            Everything You Need to Build
            <span className="block text-gradient-diversity">
              Meaningful Connections
            </span>
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Our platform combines cutting-edge technology with thoughtful design to create 
            an environment where diversity is celebrated and connections flourish.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card 
                variant="hover" 
                className="h-full group hover:shadow-xl transition-all duration-300"
              >
                <CardHeader className="pb-4">
                  <div className={cn(
                    'inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4',
                    `bg-gradient-to-r ${feature.gradient} text-white`
                  )}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl group-hover:text-gradient transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Additional Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-20"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-6">
              <div>
                <Badge variant="diversity" className="mb-4">
                  <Lock className="h-4 w-4 mr-2" />
                  Advanced Privacy
                </Badge>
                <h3 className="heading-md mb-4">
                  Your Privacy, Your Control
                </h3>
                <p className="text-body text-muted-foreground mb-6">
                  We believe in giving you complete control over your personal information. 
                  Choose what to share, when to share it, and with whom.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  'Granular privacy controls',
                  'Anonymous matching options',
                  'Secure data encryption',
                  'No data selling or sharing',
                ].map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3"
                  >
                    <div className="h-2 w-2 rounded-full bg-gradient-to-r from-diversity-500 to-diversity-400" />
                    <span className="text-sm font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Visual */}
            <div className="relative">
              <div className="glass rounded-3xl p-8">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Privacy Settings</h4>
                    <Eye className="h-5 w-5 text-muted-foreground" />
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { label: 'Show Location', enabled: true },
                      { label: 'Show Political View', enabled: false },
                      { label: 'Show Age', enabled: true },
                      { label: 'Show Interests', enabled: true },
                    ].map((setting, index) => (
                      <motion.div
                        key={setting.label}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="flex items-center justify-between p-3 rounded-lg bg-background/50"
                      >
                        <span className="text-sm font-medium">{setting.label}</span>
                        <div className={cn(
                          'h-5 w-9 rounded-full transition-colors',
                          setting.enabled ? 'bg-gradient-to-r from-connection-500 to-connection-400' : 'bg-muted'
                        )}>
                          <div className={cn(
                            'h-4 w-4 rounded-full bg-white transition-transform mt-0.5',
                            setting.enabled ? 'translate-x-4' : 'translate-x-0.5'
                          )} />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
