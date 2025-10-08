'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, Users, Heart, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 h-72 w-72 rounded-full bg-gradient-to-r from-diversity-400/20 to-harmony-400/20 blur-3xl animate-float" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-gradient-to-r from-connection-400/20 to-primary/20 blur-3xl animate-float delay-1000" />
        <div className="absolute top-1/2 left-1/2 h-64 w-64 rounded-full bg-gradient-to-r from-harmony-400/10 to-diversity-400/10 blur-3xl animate-float delay-500" />
      </div>

      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Badge variant="secondary" className="inline-flex items-center gap-2 px-4 py-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Connect Across Differences</span>
              </Badge>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-4"
            >
              <h1 className="heading-xl text-foreground">
                Build Bridges, Not Walls
                <span className="block text-gradient-diversity">
                  Through Meaningful Connections
                </span>
              </h1>
              <p className="text-body-lg text-muted-foreground max-w-2xl">
                Connect with people who have different backgrounds but share your interests. 
                Discover the beauty of diversity through shared activities and genuine conversations.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button size="lg" variant="gradient" className="group" asChild>
                <Link href="/auth/register">
                  Start Your Journey
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/how-it-works">Learn More</Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="grid grid-cols-3 gap-8 pt-8 border-t border-border"
            >
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-diversity-500" />
                  <span className="text-2xl font-bold text-foreground">10K+</span>
                </div>
                <p className="text-sm text-muted-foreground">Active Users</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Heart className="h-5 w-5 text-harmony-500" />
                  <span className="text-2xl font-bold text-foreground">5K+</span>
                </div>
                <p className="text-sm text-muted-foreground">Connections Made</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Globe className="h-5 w-5 text-connection-500" />
                  <span className="text-2xl font-bold text-foreground">50+</span>
                </div>
                <p className="text-sm text-muted-foreground">Countries</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            {/* Main Card */}
            <div className="relative">
              <div className="glass rounded-3xl p-8 space-y-6">
                {/* Profile Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                    className="bg-gradient-to-br from-diversity-500 to-diversity-400 rounded-2xl p-4 text-white"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                        <span className="text-sm font-bold">A</span>
                      </div>
                      <div>
                        <p className="font-semibold">Alex</p>
                        <p className="text-sm opacity-90">Liberal, 28</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {['Technology', 'Music'].map((tag) => (
                          <span key={tag} className="text-xs bg-white/20 px-2 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                    className="bg-gradient-to-br from-harmony-500 to-harmony-400 rounded-2xl p-4 text-white"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                        <span className="text-sm font-bold">S</span>
                      </div>
                      <div>
                        <p className="font-semibold">Sam</p>
                        <p className="text-sm opacity-90">Conservative, 35</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {['Technology', 'Sports'].map((tag) => (
                          <span key={tag} className="text-xs bg-white/20 px-2 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Connection Line */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, delay: 1 }}
                  className="flex items-center justify-center"
                >
                  <div className="h-0.5 w-32 bg-gradient-to-r from-diversity-400 to-harmony-400 relative">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3, delay: 1.2 }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-gradient-to-r from-connection-400 to-connection-500 flex items-center justify-center"
                    >
                      <Heart className="h-2 w-2 text-white" />
                    </motion.div>
                  </div>
                </motion.div>

                {/* Match Score */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 1.4 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-connection-500 to-connection-400 text-white px-4 py-2 rounded-full">
                    <Sparkles className="h-4 w-4" />
                    <span className="font-semibold">85% Match</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Shared interests in technology
                  </p>
                </motion.div>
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
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
