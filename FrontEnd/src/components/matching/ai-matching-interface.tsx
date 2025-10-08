'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Heart, 
  X, 
  Shield, 
  Brain, 
  Sparkles,
  Target,
  Users,
  MessageCircle,
  TrendingUp,
  Zap,
  Eye,
  EyeOff,
  Info,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Filter,
  Settings
} from 'lucide-react';
import { PotentialMatch } from '@/types';

interface AIMatchCardProps {
  match: PotentialMatch & {
    aiInsights?: {
      predictedEngagement: number;
      conversationStarters: string[];
      potentialChallenges: string[];
      compatibilityFactors: string[];
    };
  };
  onLike: (userId: string) => void;
  onPass: (userId: string) => void;
  onViewProfile: (userId: string) => void;
  onStartChat: (userId: string) => void;
}

export function AIMatchCard({ match, onLike, onPass, onViewProfile, onStartChat }: AIMatchCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { user: matchUser, score } = match;

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return 'Excellent Match';
    if (score >= 0.6) return 'Good Match';
    return 'Fair Match';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="overflow-hidden bg-gradient-to-br from-background to-muted/20 border-2 hover:border-primary/50 transition-all duration-300">
        {/* Match Header */}
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                <AvatarImage src={matchUser.profileImage} alt={matchUser.firstName} />
                <AvatarFallback>
                  {matchUser.firstName[0]}{matchUser.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-lg">
                  {matchUser.firstName} {matchUser.lastName}
                </h3>
                <div className="flex items-center gap-2">
                  {('age' in matchUser) && (
                    <Badge variant="secondary" className="text-xs">
                      {(matchUser as any).age} years old
                    </Badge>
                  )}
                  {matchUser.isVerified && (
                    <Badge variant="default" className="text-xs bg-green-500">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>

        {/* AI Match Score */}
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <span className="font-medium">AI Match Score</span>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${getScoreColor(score.totalScore)}`}>
                {Math.round(score.totalScore * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">
                {getScoreLabel(score.totalScore)}
              </div>
            </div>
          </div>

          <Progress 
            value={score.totalScore * 100} 
            className="h-2"
          />

          {/* Match Reasons */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Why you match
            </h4>
            <div className="space-y-1">
              {score.reasons.slice(0, 3).map((reason, index) => (
                <div key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  {reason}
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Breakdown */}
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 pt-4 border-t"
            >
              <Tabs defaultValue="compatibility" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
                  <TabsTrigger value="insights">AI Insights</TabsTrigger>
                  <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                </TabsList>

                <TabsContent value="compatibility" className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Demographics</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.demographicDistance * 100)}%
                        </span>
                      </div>
                      <Progress value={score.breakdown.demographicDistance * 100} className="h-1.5" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Interests</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.activitySimilarity * 100)}%
                        </span>
                      </div>
                      <Progress value={score.breakdown.activitySimilarity * 100} className="h-1.5" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Age Gap</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.ageDifference * 100)}%
                        </span>
                      </div>
                      <Progress value={score.breakdown.ageDifference * 100} className="h-1.5" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Location</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.geographicDifference * 100)}%
                        </span>
                      </div>
                      <Progress value={score.breakdown.geographicDifference * 100} className="h-1.5" />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="insights" className="space-y-3">
                  {match.aiInsights && (
                    <>
                      <div className="space-y-2">
                        <h5 className="font-medium text-sm flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          Predicted Engagement
                        </h5>
                        <div className="flex items-center gap-2">
                          <Progress value={match.aiInsights.predictedEngagement * 100} className="flex-1" />
                          <span className="text-sm font-medium">
                            {Math.round(match.aiInsights.predictedEngagement * 100)}%
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="font-medium text-sm flex items-center gap-2">
                          <MessageCircle className="h-4 w-4 text-blue-500" />
                          Conversation Starters
                        </h5>
                        <div className="space-y-1">
                          {match.aiInsights.conversationStarters.slice(0, 2).map((starter, index) => (
                            <div key={index} className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                              "{starter}"
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="font-medium text-sm flex items-center gap-2">
                          <Target className="h-4 w-4 text-purple-500" />
                          Compatibility Factors
                        </h5>
                        <div className="flex flex-wrap gap-1">
                          {match.aiInsights.compatibilityFactors.slice(0, 3).map((factor, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {factor}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </TabsContent>

                <TabsContent value="breakdown" className="space-y-3">
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Detailed Analysis</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Demographic Compatibility</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.demographicDistance * 100)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Interest Alignment</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.activitySimilarity * 100)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Age Compatibility</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.ageDifference * 100)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Geographic Diversity</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.geographicDifference * 100)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Safety Score</span>
                        <span className="font-medium">
                          {Math.round(score.breakdown.safetyScore * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPass(matchUser.id)}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              Pass
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewProfile(matchUser.id)}
              className="flex-1"
            >
              <Info className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => onLike(matchUser.id)}
              className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
            >
              <Heart className="h-4 w-4 mr-2" />
              Like
            </Button>
          </div>

          {/* Quick Chat Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onStartChat(matchUser.id)}
            className="w-full"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Start Conversation
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface AIMatchingInterfaceProps {
  matches: Array<PotentialMatch & {
    aiInsights?: {
      predictedEngagement: number;
      conversationStarters: string[];
      potentialChallenges: string[];
      compatibilityFactors: string[];
    };
  }>;
  onLike: (userId: string) => void;
  onPass: (userId: string) => void;
  onViewProfile: (userId: string) => void;
  onStartChat: (userId: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export function AIMatchingInterface({
  matches,
  onLike,
  onPass,
  onViewProfile,
  onStartChat,
  onRefresh,
  isLoading
}: AIMatchingInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewedMatches, setViewedMatches] = useState<Set<string>>(new Set());

  const currentMatch = matches[currentIndex];

  useEffect(() => {
    if (currentMatch && !viewedMatches.has(currentMatch.user.id)) {
      setViewedMatches(prev => new Set([...prev, currentMatch.user.id]));
    }
  }, [currentMatch, viewedMatches]);

  const handleNext = () => {
    if (currentIndex < matches.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleLike = (userId: string) => {
    onLike(userId);
    handleNext();
  };

  const handlePass = (userId: string) => {
    onPass(userId);
    handleNext();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Finding your perfect matches...</p>
        </div>
      </div>
    );
  }

  if (!matches.length) {
    return (
      <div className="text-center space-y-4 py-12">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
          <Users className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">No matches found</h3>
        <p className="text-muted-foreground">
          Try adjusting your preferences or check back later for new matches.
        </p>
        <Button onClick={onRefresh} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Matches
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            AI-Powered Matches
          </h2>
          <p className="text-muted-foreground">
            {viewedMatches.size} of {matches.length} matches viewed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Match Card */}
      <div className="flex justify-center">
        <AnimatePresence mode="wait">
          {currentMatch && (
            <AIMatchCard
              key={currentMatch.user.id}
              match={currentMatch}
              onLike={handleLike}
              onPass={handlePass}
              onViewProfile={onViewProfile}
              onStartChat={onStartChat}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        
        <div className="flex items-center gap-2">
          {matches.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex 
                  ? 'bg-primary' 
                  : index < currentIndex 
                    ? 'bg-primary/50' 
                    : 'bg-muted'
              }`}
            />
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentIndex === matches.length - 1}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="space-y-1">
          <div className="text-2xl font-bold text-green-600">
            {matches.filter(m => m.score.totalScore >= 0.8).length}
          </div>
          <div className="text-sm text-muted-foreground">Excellent Matches</div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-bold text-blue-600">
            {matches.filter(m => m.score.totalScore >= 0.6 && m.score.totalScore < 0.8).length}
          </div>
          <div className="text-sm text-muted-foreground">Good Matches</div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round(matches.reduce((acc, m) => acc + m.score.totalScore, 0) / matches.length * 100)}%
          </div>
          <div className="text-sm text-muted-foreground">Avg Match Score</div>
        </div>
      </div>
    </div>
  );
}
