import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/database/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { PoliticalView, ActivityType } from '@prisma/client';

export interface AIMatchingResult {
  userId: string;
  score: number;
  confidence: number;
  reasons: string[];
  breakdown: {
    demographicCompatibility: number;
    interestAlignment: number;
    behavioralCompatibility: number;
    safetyScore: number;
    conversationPotential: number;
  };
  aiInsights: {
    predictedEngagement: number;
    conversationStarters: string[];
    potentialChallenges: string[];
    compatibilityFactors: string[];
  };
}

export interface UserBehaviorProfile {
  userId: string;
  interactionPatterns: {
    responseTime: number;
    messageLength: number;
    conversationDuration: number;
    activityParticipation: number;
  };
  preferences: {
    communicationStyle: string;
    activityTypes: ActivityType[];
    timePreferences: string[];
    socialEnergy: number;
  };
  personalityTraits: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  learningData: {
    successfulConnections: string[];
    failedConnections: string[];
    preferredConversationTopics: string[];
    avoidedTopics: string[];
  };
}

@Injectable()
export class AIMatchingEngineService {
  private readonly logger = new Logger(AIMatchingEngineService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
  ) {}

  /**
   * Enhanced AI-powered matching algorithm that learns from user behavior
   */
  async findAIMatches(userId: string, limit: number = 10): Promise<AIMatchingResult[]> {
    try {
      // Get user's behavior profile
      const userProfile = await this.getUserBehaviorProfile(userId);
      if (!userProfile) {
        throw new Error('User behavior profile not found');
      }

      // Get potential candidates with enhanced filtering
      const candidates = await this.getEnhancedCandidates(userId, userProfile);
      
      // Calculate AI-powered match scores
      const matches = await Promise.all(
        candidates.map(async (candidate) => {
          const candidateProfile = await this.getUserBehaviorProfile(candidate.id);
          if (!candidateProfile) return null;

          return await this.calculateAIMatchScore(userProfile, candidateProfile);
        })
      );

      // Filter out null results and sort by score
      const validMatches = matches
        .filter((match): match is AIMatchingResult => match !== null)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      // Store results for learning
      await this.storeMatchingResults(userId, validMatches);

      return validMatches;
    } catch (error) {
      this.logger.error('Error in AI matching:', error);
      throw error;
    }
  }

  /**
   * Get comprehensive user behavior profile
   */
  private async getUserBehaviorProfile(userId: string): Promise<UserBehaviorProfile | null> {
    const cacheKey = `behavior_profile:${userId}`;
    const cached = await this.redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        behaviorData: true,
        activities: {
          include: { activity: true }
        },
        connections: {
          include: { receiver: true }
        },
        messages: true,
        receivedMessages: true,
      },
    });

    if (!user) return null;

    // Calculate behavior patterns
    const behaviorProfile = await this.calculateBehaviorProfile(user);
    
    // Cache for 1 hour
    await this.redis.set(cacheKey, JSON.stringify(behaviorProfile), 3600);
    
    return behaviorProfile;
  }

  /**
   * Calculate comprehensive behavior profile from user data
   */
  private async calculateBehaviorProfile(user: any): Promise<UserBehaviorProfile> {
    const messages = [...user.messages, ...user.receivedMessages];
    const activities = user.activities.map(ua => ua.activity);
    const connections = user.connections;

    // Calculate interaction patterns
    const avgResponseTime = this.calculateAverageResponseTime(messages);
    const avgMessageLength = this.calculateAverageMessageLength(messages);
    const avgConversationDuration = this.calculateAverageConversationDuration(connections);
    const activityParticipation = activities.length;

    // Analyze communication style
    const communicationStyle = this.analyzeCommunicationStyle(messages);
    
    // Calculate personality traits using text analysis
    const personalityTraits = await this.analyzePersonalityTraits(messages, activities);
    
    // Extract learning data
    const learningData = this.extractLearningData(connections, messages);

    return {
      userId: user.id,
      interactionPatterns: {
        responseTime: avgResponseTime,
        messageLength: avgMessageLength,
        conversationDuration: avgConversationDuration,
        activityParticipation,
      },
      preferences: {
        communicationStyle,
        activityTypes: activities.map(a => a.type),
        timePreferences: this.extractTimePreferences(messages),
        socialEnergy: this.calculateSocialEnergy(connections, activities),
      },
      personalityTraits,
      learningData,
    };
  }

  /**
   * Get enhanced candidate pool with AI filtering
   */
  private async getEnhancedCandidates(userId: string, userProfile: UserBehaviorProfile) {
    // Get base candidates
    const baseCandidates = await this.prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          { isActive: true },
          { lastActive: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        ],
      },
      include: {
        activities: {
          include: { activity: true }
        },
        connections: {
          include: { receiver: true }
        },
        connectedTo: {
          include: { requester: true }
        },
        behaviorData: true,
        reputation: true,
      },
      take: 100,
    });

    // Apply AI-enhanced filtering
    const filteredCandidates = baseCandidates.filter(candidate => {
      // Safety filtering
      if (candidate.reputation?.safetyScore < 0.5) return false;
      
      // Activity compatibility filtering
      const candidateActivities = candidate.activities.map(ua => ua.activity.type);
      const hasActivityOverlap = candidateActivities.some(activity => 
        userProfile.preferences.activityTypes.includes(activity)
      );
      
      // Social energy compatibility
      const socialEnergyDiff = Math.abs(
        userProfile.preferences.socialEnergy - 
        this.calculateSocialEnergy(candidate.connections || [], candidate.activities)
      );
      
      return hasActivityOverlap && socialEnergyDiff < 0.7;
    });

    return filteredCandidates;
  }

  /**
   * Calculate AI-powered match score
   */
  private async calculateAIMatchScore(
    userProfile: UserBehaviorProfile,
    candidateProfile: UserBehaviorProfile
  ): Promise<AIMatchingResult> {
    // Demographic compatibility (enhanced with AI)
    const demographicCompatibility = this.calculateDemographicCompatibility(
      userProfile, candidateProfile
    );

    // Interest alignment (ML-enhanced)
    const interestAlignment = this.calculateInterestAlignment(
      userProfile, candidateProfile
    );

    // Behavioral compatibility (AI-powered)
    const behavioralCompatibility = this.calculateBehavioralCompatibility(
      userProfile, candidateProfile
    );

    // Safety score (enhanced)
    const safetyScore = await this.calculateEnhancedSafetyScore(
      userProfile.userId, candidateProfile.userId
    );

    // Conversation potential (AI-predicted)
    const conversationPotential = this.calculateConversationPotential(
      userProfile, candidateProfile
    );

    // Calculate weighted total score
    const weights = {
      demographicCompatibility: 0.25,
      interestAlignment: 0.25,
      behavioralCompatibility: 0.20,
      safetyScore: 0.15,
      conversationPotential: 0.15,
    };

    const totalScore = 
      demographicCompatibility * weights.demographicCompatibility +
      interestAlignment * weights.interestAlignment +
      behavioralCompatibility * weights.behavioralCompatibility +
      safetyScore * weights.safetyScore +
      conversationPotential * weights.conversationPotential;

    // Generate AI insights
    const aiInsights = await this.generateAIInsights(
      userProfile, candidateProfile, {
        demographicCompatibility,
        interestAlignment,
        behavioralCompatibility,
        safetyScore,
        conversationPotential,
      }
    );

    // Generate match reasons
    const reasons = this.generateMatchReasons({
      demographicCompatibility,
      interestAlignment,
      behavioralCompatibility,
      safetyScore,
      conversationPotential,
    });

    return {
      userId: candidateProfile.userId,
      score: totalScore,
      confidence: this.calculateConfidence(totalScore, aiInsights),
      reasons,
      breakdown: {
        demographicCompatibility,
        interestAlignment,
        behavioralCompatibility,
        safetyScore,
        conversationPotential,
      },
      aiInsights,
    };
  }

  /**
   * Calculate demographic compatibility with AI enhancement
   */
  private calculateDemographicCompatibility(
    userProfile: UserBehaviorProfile,
    candidateProfile: UserBehaviorProfile
  ): number {
    // Get user demographics
    const userDemographics = this.extractDemographics(userProfile.userId);
    const candidateDemographics = this.extractDemographics(candidateProfile.userId);

    // Political view compatibility (opposite is better)
    const politicalCompatibility = this.calculatePoliticalCompatibility(
      userDemographics.politicalView, candidateDemographics.politicalView
    );

    // Age compatibility (some difference is good)
    const ageCompatibility = this.calculateAgeCompatibility(
      userDemographics.age, candidateDemographics.age
    );

    // Location compatibility (different is better)
    const locationCompatibility = this.calculateLocationCompatibility(
      userDemographics.location, candidateDemographics.location
    );

    return (politicalCompatibility + ageCompatibility + locationCompatibility) / 3;
  }

  /**
   * Calculate interest alignment using ML
   */
  private calculateInterestAlignment(
    userProfile: UserBehaviorProfile,
    candidateProfile: UserBehaviorProfile
  ): number {
    const userInterests = userProfile.preferences.activityTypes;
    const candidateInterests = candidateProfile.preferences.activityTypes;

    // Calculate Jaccard similarity
    const intersection = userInterests.filter(interest => 
      candidateInterests.includes(interest)
    ).length;
    const union = new Set([...userInterests, ...candidateInterests]).size;

    const jaccardSimilarity = intersection / union;

    // Apply ML-learned weights for different interest combinations
    const weightedSimilarity = this.applyInterestWeights(jaccardSimilarity, userInterests, candidateInterests);

    return weightedSimilarity;
  }

  /**
   * Calculate behavioral compatibility using AI
   */
  private calculateBehavioralCompatibility(
    userProfile: UserBehaviorProfile,
    candidateProfile: UserBehaviorProfile
  ): number {
    // Communication style compatibility
    const communicationCompatibility = this.calculateCommunicationCompatibility(
      userProfile.preferences.communicationStyle,
      candidateProfile.preferences.communicationStyle
    );

    // Personality trait compatibility
    const personalityCompatibility = this.calculatePersonalityCompatibility(
      userProfile.personalityTraits,
      candidateProfile.personalityTraits
    );

    // Social energy compatibility
    const socialEnergyCompatibility = this.calculateSocialEnergyCompatibility(
      userProfile.preferences.socialEnergy,
      candidateProfile.preferences.socialEnergy
    );

    return (communicationCompatibility + personalityCompatibility + socialEnergyCompatibility) / 3;
  }

  /**
   * Generate AI insights for the match
   */
  private async generateAIInsights(
    userProfile: UserBehaviorProfile,
    candidateProfile: UserBehaviorProfile,
    scores: any
  ) {
    // Predict engagement level
    const predictedEngagement = this.predictEngagement(userProfile, candidateProfile, scores);

    // Generate conversation starters
    const conversationStarters = this.generateConversationStarters(
      userProfile, candidateProfile
    );

    // Identify potential challenges
    const potentialChallenges = this.identifyPotentialChallenges(
      userProfile, candidateProfile
    );

    // Extract compatibility factors
    const compatibilityFactors = this.extractCompatibilityFactors(
      userProfile, candidateProfile, scores
    );

    return {
      predictedEngagement,
      conversationStarters,
      potentialChallenges,
      compatibilityFactors,
    };
  }

  /**
   * Store matching results for machine learning
   */
  private async storeMatchingResults(userId: string, matches: AIMatchingResult[]) {
    try {
      // Store in database for analysis
      await this.prisma.userBehaviorData.upsert({
        where: { userId },
        update: {
          lastUpdated: new Date(),
        },
        create: {
          userId,
          successfulConnections: 0,
          conversationDuration: 0,
          meetingCompletion: 0,
          messageCount: 0,
          activityParticipation: 0,
          averageConversationQuality: 0,
          responseTime: 0,
          engagementScore: 0,
          preferencesLearned: {},
          behaviorPatterns: {},
          lastUpdated: new Date(),
        },
      });

      // Store match results for learning
      for (const match of matches) {
        await this.prisma.matchingScore.upsert({
          where: {
            userId1_userId2: {
              userId1: userId,
              userId2: match.userId,
            },
          },
          update: {
            score: match.score,
            breakdown: match.breakdown,
          },
          create: {
            userId1: userId,
            userId2: match.userId,
            score: match.score,
            breakdown: match.breakdown,
          },
        });
      }
    } catch (error) {
      this.logger.error('Error storing matching results:', error);
    }
  }

  // Helper methods for calculations
  private calculateAverageResponseTime(messages: any[]): number {
    // Implementation for calculating average response time
    return 0; // Placeholder
  }

  private calculateAverageMessageLength(messages: any[]): number {
    // Implementation for calculating average message length
    return 0; // Placeholder
  }

  private calculateAverageConversationDuration(connections: any[]): number {
    // Implementation for calculating average conversation duration
    return 0; // Placeholder
  }

  private analyzeCommunicationStyle(messages: any[]): string {
    // Implementation for analyzing communication style
    return 'balanced'; // Placeholder
  }

  private async analyzePersonalityTraits(messages: any[], activities: any[]) {
    // Implementation for personality analysis
    return {
      openness: 0.5,
      conscientiousness: 0.5,
      extraversion: 0.5,
      agreeableness: 0.5,
      neuroticism: 0.5,
    };
  }

  private extractLearningData(connections: any[], messages: any[]) {
    // Implementation for extracting learning data
    return {
      successfulConnections: [],
      failedConnections: [],
      preferredConversationTopics: [],
      avoidedTopics: [],
    };
  }

  private extractTimePreferences(messages: any[]): string[] {
    // Implementation for extracting time preferences
    return ['morning', 'evening'];
  }

  private calculateSocialEnergy(connections: any[], activities: any[]): number {
    // Implementation for calculating social energy
    return 0.5;
  }

  private extractDemographics(userId: string): any {
    // Implementation for extracting demographics
    return {
      politicalView: PoliticalView.MODERATE,
      age: 30,
      location: 'Unknown',
    };
  }

  private calculatePoliticalCompatibility(view1: PoliticalView, view2: PoliticalView): number {
    // Implementation for political compatibility
    return 0.5;
  }

  private calculateAgeCompatibility(age1: number, age2: number): number {
    // Implementation for age compatibility
    return 0.5;
  }

  private calculateLocationCompatibility(location1: string, location2: string): number {
    // Implementation for location compatibility
    return 0.5;
  }

  private applyInterestWeights(similarity: number, interests1: ActivityType[], interests2: ActivityType[]): number {
    // Implementation for applying interest weights
    return similarity;
  }

  private calculateCommunicationCompatibility(style1: string, style2: string): number {
    // Implementation for communication compatibility
    return 0.5;
  }

  private calculatePersonalityCompatibility(traits1: any, traits2: any): number {
    // Implementation for personality compatibility
    return 0.5;
  }

  private calculateSocialEnergyCompatibility(energy1: number, energy2: number): number {
    // Implementation for social energy compatibility
    return 0.5;
  }

  private async calculateEnhancedSafetyScore(userId1: string, userId2: string): Promise<number> {
    // Implementation for enhanced safety scoring
    return 0.8;
  }

  private calculateConversationPotential(userProfile: UserBehaviorProfile, candidateProfile: UserBehaviorProfile): number {
    // Implementation for conversation potential
    return 0.5;
  }

  private calculateConfidence(score: number, insights: any): number {
    // Implementation for confidence calculation
    return Math.min(score + 0.1, 1.0);
  }

  private predictEngagement(userProfile: UserBehaviorProfile, candidateProfile: UserBehaviorProfile, scores: any): number {
    // Implementation for engagement prediction
    return 0.5;
  }

  private generateConversationStarters(userProfile: UserBehaviorProfile, candidateProfile: UserBehaviorProfile): string[] {
    // Implementation for conversation starter generation
    return ['What brings you here?', 'Tell me about your interests'];
  }

  private identifyPotentialChallenges(userProfile: UserBehaviorProfile, candidateProfile: UserBehaviorProfile): string[] {
    // Implementation for challenge identification
    return ['Different communication styles'];
  }

  private extractCompatibilityFactors(userProfile: UserBehaviorProfile, candidateProfile: UserBehaviorProfile, scores: any): string[] {
    // Implementation for compatibility factor extraction
    return ['Shared interests', 'Complementary personalities'];
  }

  private generateMatchReasons(scores: any): string[] {
    // Implementation for match reason generation
    return ['Great compatibility match', 'Shared interests'];
  }
}
