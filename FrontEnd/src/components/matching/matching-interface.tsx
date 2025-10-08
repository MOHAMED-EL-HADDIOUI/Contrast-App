'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MapPin, 
  Calendar,
  MessageCircle,
  Shield,
  Eye,
  EyeOff,
  Sparkles,
  Zap
} from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { PotentialMatch, User } from '@/types';
import { MatchCard } from './match-card';
import { MatchFilters } from './match-filters';
import { MatchStats } from './match-stats';

// Mock data for demonstration
const mockMatches: PotentialMatch[] = [
  {
    user: {
      id: '1',
      email: 'alex@example.com',
      username: 'alex_tech',
      firstName: 'Alex',
      lastName: 'Chen',
      dateOfBirth: '1992-05-15',
      location: 'San Francisco, CA',
      politicalView: 'LIBERAL' as any,
      interests: ['Technology', 'Music', 'Photography'],
      bio: 'Passionate about technology and social justice. Love hiking and discovering new music.',
      profileImage: '/avatars/alex.jpg',
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    score: {
      totalScore: 85,
      breakdown: {
        demographicDistance: 75,
        ageDifference: 90,
        geographicDifference: 80,
        activitySimilarity: 95,
        safetyScore: 88,
      },
      reasons: [
        'Shared passion for technology',
        'Both love music and photography',
        'Similar age and life stage',
        'High safety and trust score',
      ],
    },
  },
  {
    user: {
      id: '2',
      email: 'sam@example.com',
      username: 'sam_conservative',
      firstName: 'Sam',
      lastName: 'Johnson',
      dateOfBirth: '1988-03-22',
      location: 'Austin, TX',
      politicalView: 'CONSERVATIVE' as any,
      interests: ['Technology', 'Sports', 'Cooking'],
      bio: 'Tech entrepreneur who loves sports and cooking. Always up for a good debate.',
      profileImage: '/avatars/sam.jpg',
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    score: {
      totalScore: 78,
      breakdown: {
        demographicDistance: 65,
        ageDifference: 85,
        geographicDifference: 70,
        activitySimilarity: 90,
        safetyScore: 85,
      },
      reasons: [
        'Both work in technology',
        'Shared interest in sports',
        'Different political views but respectful',
        'Strong safety score',
      ],
    },
  },
];

export function MatchingInterface() {
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [matches] = useState<PotentialMatch[]>(mockMatches);
  const [likedMatches, setLikedMatches] = useState<string[]>([]);
  const [passedMatches, setPassedMatches] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [revealedInfo, setRevealedInfo] = useState<Set<string>>(new Set());
  const { addLikedMatch, addPassedMatch } = useUIStore();

  const currentMatch = matches[currentMatchIndex];

  useEffect(() => {
    setCurrentMatches(matches);
  }, [matches]);

  const handleLike = () => {
    if (currentMatch) {
      setLikedMatches(prev => [...prev, currentMatch.user.id]);
      addLikedMatch(currentMatch.user.id);
      nextMatch();
    }
  };

  const handlePass = () => {
    if (currentMatch) {
      setPassedMatches(prev => [...prev, currentMatch.user.id]);
      addPassedMatch(currentMatch.user.id);
      nextMatch();
    }
  };

  const nextMatch = () => {
    if (currentMatchIndex < matches.length - 1) {
      setCurrentMatchIndex(prev => prev + 1);
    } else {
      // Load more matches or show completion
      console.log('No more matches');
    }
  };

  const handleRevealInfo = (infoType: string) => {
    setRevealedInfo(prev => new Set([...prev, infoType]));
  };

  const getMatchPercentage = () => {
    if (!currentMatch) return 0;
    return Math.round(currentMatch.score.totalScore);
  };


  if (!currentMatch) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="p-8">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No More Matches</h2>
            <p className="text-muted-foreground mb-6">
              We&apos;ve shown you all available matches. Check back later for new people!
            </p>
            <Button variant="gradient" onClick={() => setCurrentMatchIndex(0)}>
              Start Over
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Discover Matches</h1>
            <p className="text-muted-foreground">
              Find people with different backgrounds but shared interests
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Shield className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <MatchStats 
              totalMatches={matches.length}
              likedCount={likedMatches.length}
              passedCount={passedMatches.length}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="lg:col-span-1"
            >
              <MatchFilters onClose={() => setShowFilters(false)} />
            </motion.div>
          )}

          {/* Match Card */}
          <div className={`${showFilters ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
            <MatchCard
              match={currentMatch}
              onLike={handleLike}
              onPass={handlePass}
              onRevealInfo={handleRevealInfo}
              revealedInfo={revealedInfo}
            />
          </div>
        </div>

        {/* Match Progress */}
        <div className="mt-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Match {currentMatchIndex + 1} of {matches.length}</span>
            <span>{getMatchPercentage()}% Match</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                getMatchPercentage() >= 80 ? 'bg-gradient-to-r from-connection-500 to-connection-400' :
                getMatchPercentage() >= 60 ? 'bg-gradient-to-r from-diversity-500 to-diversity-400' :
                'bg-gradient-to-r from-harmony-500 to-harmony-400'
              }`}
              style={{ width: `${(currentMatchIndex / matches.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
