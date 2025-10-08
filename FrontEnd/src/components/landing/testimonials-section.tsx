'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer',
    location: 'San Francisco, CA',
    image: '/avatars/sarah.jpg',
    content: 'I never thought I\'d connect so deeply with someone from such a different background. We both love hiking and technology, and that shared passion led to an amazing friendship.',
    rating: 5,
    match: 'Alex, Conservative, 35',
    sharedInterest: 'Technology & Hiking',
  },
  {
    name: 'Marcus Johnson',
    role: 'Teacher',
    location: 'Chicago, IL',
    image: '/avatars/marcus.jpg',
    content: 'The gradual disclosure feature is brilliant. By the time we learned about our political differences, we had already bonded over our love for jazz music.',
    rating: 5,
    match: 'Emma, Liberal, 28',
    sharedInterest: 'Jazz Music',
  },
  {
    name: 'Priya Patel',
    role: 'Doctor',
    location: 'Austin, TX',
    image: '/avatars/priya.jpg',
    content: 'This platform helped me break out of my bubble. I\'ve made friends from all walks of life, and each connection has enriched my perspective.',
    rating: 5,
    match: 'David, Libertarian, 42',
    sharedInterest: 'Photography',
  },
  {
    name: 'James Wilson',
    role: 'Artist',
    location: 'Portland, OR',
    image: '/avatars/james.jpg',
    content: 'The activity-based matching is perfect. Instead of judging people by their demographics, we connect through what we actually enjoy doing.',
    rating: 5,
    match: 'Lisa, Moderate, 31',
    sharedInterest: 'Art & Cooking',
  },
  {
    name: 'Aisha Hassan',
    role: 'Researcher',
    location: 'Boston, MA',
    image: '/avatars/aisha.jpg',
    content: 'I love how the platform encourages genuine conversations. The safety features make me feel comfortable sharing my thoughts openly.',
    rating: 5,
    match: 'Tom, Conservative, 29',
    sharedInterest: 'Science & Books',
  },
  {
    name: 'Carlos Rodriguez',
    role: 'Chef',
    location: 'Miami, FL',
    image: '/avatars/carlos.jpg',
    content: 'The matching algorithm is incredible. It found me someone who shares my passion for sustainable cooking, despite our different political views.',
    rating: 5,
    match: 'Rachel, Liberal, 26',
    sharedInterest: 'Sustainable Cooking',
  },
];

export function TestimonialsSection() {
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
            <Star className="h-4 w-4 mr-2" />
            Real Stories
          </Badge>
          <h2 className="heading-lg mb-6">
            Hear From Our Community
            <span className="block text-gradient-harmony">
              Real People, Real Connections
            </span>
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Discover how our platform has helped people from all backgrounds 
            build meaningful relationships based on shared interests.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 group">
                <CardContent className="p-6">
                  {/* Quote Icon */}
                  <div className="flex justify-end mb-4">
                    <Quote className="h-6 w-6 text-muted-foreground/50" />
                  </div>

                  {/* Content */}
                  <blockquote className="text-sm leading-relaxed mb-6 text-muted-foreground">
                    &ldquo;{testimonial.content}&rdquo;
                  </blockquote>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>

                  {/* Connection Info */}
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Connected with</p>
                      <p className="text-sm font-semibold">{testimonial.match}</p>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-gradient-to-r from-connection-500/10 to-connection-400/10 border border-connection-200">
                      <p className="text-xs font-medium text-connection-700 dark:text-connection-300 mb-1">Shared Interest</p>
                      <p className="text-sm font-semibold text-connection-800 dark:text-connection-200">
                        {testimonial.sharedInterest}
                      </p>
                    </div>
                  </div>

                  {/* Author */}
                  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={testimonial.image} alt={testimonial.name} />
                      <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                        {testimonial.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-20"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Satisfied Users', value: '98%' },
              { label: 'Successful Matches', value: '85%' },
              { label: 'Ongoing Connections', value: '92%' },
              { label: 'Would Recommend', value: '96%' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-gradient mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
