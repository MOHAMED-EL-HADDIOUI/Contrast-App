'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  X, 
  Star,
  MapPin,
  Calendar,
  Users,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

const potentialMatches = [
  {
    id: '1',
    name: 'Emma Wilson',
    age: 28,
    location: 'Berkeley, CA',
    interests: ['Technology', 'Music', 'Art'],
    matchScore: 92,
    image: '/avatars/emma.jpg',
    lastActive: '2 hours ago',
    verified: true,
  },
  {
    id: '2',
    name: 'David Kim',
    age: 32,
    location: 'Oakland, CA',
    interests: ['Sports', 'Cooking', 'Travel'],
    matchScore: 87,
    image: '/avatars/david.jpg',
    lastActive: '1 day ago',
    verified: true,
  },
  {
    id: '3',
    name: 'Sarah Martinez',
    age: 26,
    location: 'San Jose, CA',
    interests: ['Education', 'Volunteering', 'Books'],
    matchScore: 84,
    image: '/avatars/sarah.jpg',
    lastActive: '3 hours ago',
    verified: false,
  },
];

export function MatchPreview() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Potential Matches
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/matches" className="flex items-center">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {potentialMatches.map((match, index) => (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="p-4 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={match.image} alt={match.name} />
                    <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                      {match.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {match.verified && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-connection-500 border-2 border-background flex items-center justify-center">
                      <Star className="h-2 w-2 text-white" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">{match.name}</h4>
                    <span className="text-xs text-muted-foreground">{match.age}</span>
                    {match.verified && (
                      <Badge variant="success" className="text-xs px-1 py-0">
                        ✓
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {match.location}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-connection-500">
                    {match.matchScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Match
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {match.interests.map((interest, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <div className="w-2 h-2 rounded-full bg-connection-500" />
                    Active {match.lastActive}
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                      <X className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="gradient" className="h-8 w-8 p-0">
                      <Heart className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="mt-4 pt-4 border-t"
        >
          <Button variant="gradient" className="w-full" asChild>
            <Link href="/matches" className="flex items-center">
              <Sparkles className="h-4 w-4 mr-2" />
              Discover More Matches
            </Link>
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  );
}
