'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  X, 
  MapPin, 
  Calendar,
  Shield,
  Eye
} from 'lucide-react';
import { PotentialMatch } from '@/types';
import { cn } from '@/lib/utils';

interface MatchCardProps {
  match: PotentialMatch;
  onLike: () => void;
  onPass: () => void;
  onRevealInfo: (infoType: string) => void;
  revealedInfo: Set<string>;
}

export function MatchCard({ 
  match, 
  onLike, 
  onPass, 
  onRevealInfo, 
  revealedInfo 
}: MatchCardProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const user = match.user;
  const score = match.score;

  const handleLike = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onLike();
      setIsAnimating(false);
    }, 300);
  };

  const handlePass = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onPass();
      setIsAnimating(false);
    }, 300);
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'from-connection-500 to-connection-400';
    if (score >= 60) return 'from-diversity-500 to-diversity-400';
    return 'from-harmony-500 to-harmony-400';
  };

  const getMatchLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Potential Match';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      <Card className={cn(
        'overflow-hidden transition-all duration-300 hover:shadow-xl',
        isAnimating && 'scale-105'
      )}>
        {/* Header with Match Score */}
        <div className={cn(
          'relative p-6 text-white',
          `bg-gradient-to-r ${getMatchColor(score.totalScore)}`
        )}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-white/20">
                <AvatarImage src={user.profileImage} alt={user.username} />
                <AvatarFallback className="bg-white/20 text-white">
                  {user.firstName[0]}{user.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-white/80">@{user.username}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{score.totalScore}%</div>
              <div className="text-sm text-white/80">{getMatchLabel(score.totalScore)}</div>
            </div>
          </div>

          {/* Match Reasons */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Why you might connect:</h3>
            <div className="flex flex-wrap gap-2">
              {score.reasons.slice(0, 2).map((reason, index) => (
                <Badge key={index} variant="secondary" className="bg-white/20 text-white border-white/30">
                  {reason}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{user.location}</span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()} years old</span>
            </div>

            {/* Bio */}
            {user.bio && (
              <div className="space-y-2">
                <h4 className="font-semibold">About</h4>
                <p className="text-muted-foreground">{user.bio}</p>
              </div>
            )}

            {/* Interests */}
            <div className="space-y-2">
              <h4 className="font-semibold">Interests</h4>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((interest, index) => (
                  <Badge key={index} variant="secondary">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Gradual Disclosure */}
            <div className="space-y-4">
              <h4 className="font-semibold">Learn More</h4>
              
              {/* Political View */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Political View</span>
                  {revealedInfo.has('political') ? (
                    <Badge variant="diversity" className="text-xs">
                      {user.politicalView}
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRevealInfo('political')}
                      className="text-xs"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Reveal
                    </Button>
                  )}
                </div>
              </div>

              {/* Education */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Education</span>
                  {revealedInfo.has('education') ? (
                    <Badge variant="harmony" className="text-xs">
                      Bachelor&apos;s Degree
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRevealInfo('education')}
                      className="text-xs"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Reveal
                    </Button>
                  )}
                </div>
              </div>

              {/* Occupation */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Occupation</span>
                  {revealedInfo.has('occupation') ? (
                    <Badge variant="connection" className="text-xs">
                      Software Engineer
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRevealInfo('occupation')}
                      className="text-xs"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Reveal
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Safety Score */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-4 w-4 text-connection-500" />
                <span className="font-medium text-sm">Safety Score</span>
                <Badge variant="success" className="text-xs">
                  {score.breakdown.safetyScore}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                This person has been verified and has a high safety rating
              </p>
            </div>
          </div>
        </CardContent>

        {/* Action Buttons */}
        <div className="p-6 border-t bg-muted/20">
          <div className="flex gap-4">
            <Button
              variant="outline"
              size="lg"
              onClick={handlePass}
              className="flex-1"
              disabled={isAnimating}
            >
              <X className="h-5 w-5 mr-2" />
              Pass
            </Button>
            <Button
              variant="gradient"
              size="lg"
              onClick={handleLike}
              className="flex-1"
              disabled={isAnimating}
            >
              <Heart className="h-5 w-5 mr-2" />
              Like
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
