import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/database/prisma.service';
import { PoliticalView, ActivityType } from '@prisma/client';

export interface MatchingScore {
  totalScore: number;
  breakdown: {
    demographicDistance: number;
    ageDifference: number;
    geographicDifference: number;
    activitySimilarity: number;
    safetyScore: number;
  };
  reasons: string[];
}

export interface UserProfile {
  id: string;
  age: number;
  location: string;
  politicalView: PoliticalView;
  interests: string[];
  activities: ActivityType[];
  background?: string;
  isActive: boolean;
  lastActive: Date;
}

@Injectable()
export class MatchingAlgorithmService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async calculateMatchScore(user1Id: string, user2Id: string): Promise<MatchingScore> {
    const [user1, user2] = await Promise.all([
      this.getUserProfile(user1Id),
      this.getUserProfile(user2Id),
    ]);

    if (!user1 || !user2) {
      throw new Error('One or both users not found');
    }

    // Calculate individual scores
    const demographicDistance = this.calculateDemographicDistance(user1, user2);
    const ageDifference = this.calculateAgeDifference(user1, user2);
    const geographicDifference = this.calculateGeographicDifference(user1, user2);
    const activitySimilarity = this.calculateActivitySimilarity(user1, user2);
    const safetyScore = this.calculateSafetyScore(user1, user2);

    // Get weights from configuration
    const weights = {
      demographicDistance: this.configService.get('matching.demographicDistanceWeight', 0.3),
      ageDifference: this.configService.get('matching.ageDifferenceWeight', 0.2),
      geographicDifference: this.configService.get('matching.geographicDifferenceWeight', 0.2),
      activitySimilarity: this.configService.get('matching.activitySimilarityWeight', 0.3),
    };

    // Calculate weighted total score
    const totalScore = 
      demographicDistance * weights.demographicDistance +
      ageDifference * weights.ageDifference +
      geographicDifference * weights.geographicDifference +
      activitySimilarity * weights.activitySimilarity;

    // Generate reasons for the match
    const reasons = this.generateMatchReasons({
      demographicDistance,
      ageDifference,
      geographicDifference,
      activitySimilarity,
      safetyScore,
    });

    return {
      totalScore,
      breakdown: {
        demographicDistance,
        ageDifference,
        geographicDifference,
        activitySimilarity,
        safetyScore,
      },
      reasons,
    };
  }

  private async getUserProfile(userId: string): Promise<UserProfile | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        activities: {
          include: {
            activity: true,
          },
        },
        matchingProfile: true,
      },
    });

    if (!user) return null;

    const age = this.calculateAge(user.dateOfBirth);
    const activities = user.activities
      .filter(ua => ua.isActive)
      .map(ua => ua.activity.type);

    return {
      id: user.id,
      age,
      location: user.location,
      politicalView: user.politicalView,
      interests: user.interests,
      activities,
      background: user.background,
      isActive: user.isActive,
      lastActive: user.lastActive,
    };
  }

  private calculateAge(dateOfBirth: Date): number {
    const today = new Date();
    const age = today.getFullYear() - dateOfBirth.getFullYear();
    const monthDiff = today.getMonth() - dateOfBirth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
      return age - 1;
    }
    
    return age;
  }

  private calculateDemographicDistance(user1: UserProfile, user2: UserProfile): number {
    // Political view distance (opposite is better)
    const politicalDistance = this.getPoliticalDistance(user1.politicalView, user2.politicalView);
    
    // Background similarity (different is better)
    const backgroundDistance = this.getBackgroundDistance(user1.background, user2.background);
    
    // Interest diversity (some overlap but different is better)
    const interestDistance = this.getInterestDistance(user1.interests, user2.interests);
    
    // Weighted average
    return (politicalDistance * 0.5 + backgroundDistance * 0.3 + interestDistance * 0.2);
  }

  private getPoliticalDistance(view1: PoliticalView, view2: PoliticalView): number {
    const politicalMap = {
      [PoliticalView.LIBERAL]: 0,
      [PoliticalView.CONSERVATIVE]: 1,
      [PoliticalView.MODERATE]: 0.5,
      [PoliticalView.LIBERTARIAN]: 0.3,
      [PoliticalView.SOCIALIST]: 0.2,
      [PoliticalView.APOLITICAL]: 0.5,
    };

    const distance = Math.abs(politicalMap[view1] - politicalMap[view2]);
    return Math.min(distance * 2, 1); // Normalize to 0-1, higher is better for opposite views
  }

  private getBackgroundDistance(background1?: string, background2?: string): number {
    if (!background1 || !background2) return 0.5; // Neutral if no background info
    
    // Simple keyword-based similarity
    const words1 = background1.toLowerCase().split(/\s+/);
    const words2 = background2.toLowerCase().split(/\s+/);
    
    const commonWords = words1.filter(word => words2.includes(word));
    const similarity = commonWords.length / Math.max(words1.length, words2.length);
    
    return 1 - similarity; // Higher distance for different backgrounds
  }

  private getInterestDistance(interests1: string[], interests2: string[]): number {
    if (interests1.length === 0 || interests2.length === 0) return 0.5;
    
    const commonInterests = interests1.filter(interest => 
      interests2.some(i2 => i2.toLowerCase().includes(interest.toLowerCase()) || 
                            interest.toLowerCase().includes(i2.toLowerCase()))
    );
    
    const similarity = commonInterests.length / Math.max(interests1.length, interests2.length);
    
    // We want some overlap but not too much
    if (similarity < 0.2) return 0.2; // Too different
    if (similarity > 0.8) return 0.2; // Too similar
    return similarity; // Good balance
  }

  private calculateAgeDifference(user1: UserProfile, user2: UserProfile): number {
    const ageDiff = Math.abs(user1.age - user2.age);
    const minAgeDiff = this.configService.get('matching.minAgeDifference', 10);
    
    if (ageDiff < minAgeDiff) {
      return 0.1; // Low score for insufficient age difference
    }
    
    // Optimal range is 10-20 years difference
    if (ageDiff >= minAgeDiff && ageDiff <= 20) {
      return 1.0; // Perfect score
    }
    
    // Still good but decreasing score for larger differences
    return Math.max(0.3, 1.0 - (ageDiff - 20) * 0.05);
  }

  private calculateGeographicDifference(user1: UserProfile, user2: UserProfile): number {
    // Simple location-based scoring
    const location1 = user1.location.toLowerCase();
    const location2 = user2.location.toLowerCase();
    
    // Same city/state = lower score (we want different locations)
    if (location1 === location2) return 0.1;
    
    // Different countries = higher score
    const country1 = this.extractCountry(location1);
    const country2 = this.extractCountry(location2);
    
    if (country1 && country2 && country1 !== country2) {
      return 1.0;
    }
    
    // Different states/regions = medium score
    const state1 = this.extractState(location1);
    const state2 = this.extractState(location2);
    
    if (state1 && state2 && state1 !== state2) {
      return 0.7;
    }
    
    // Different cities = lower but still positive score
    return 0.4;
  }

  private extractCountry(location: string): string | null {
    // Simple country extraction (would need more sophisticated logic in production)
    const countryKeywords = ['usa', 'united states', 'canada', 'mexico', 'uk', 'united kingdom', 'france', 'germany', 'australia'];
    for (const country of countryKeywords) {
      if (location.includes(country)) {
        return country;
      }
    }
    return null;
  }

  private extractState(location: string): string | null {
    // Simple state extraction (would need more sophisticated logic in production)
    const stateKeywords = ['california', 'new york', 'texas', 'florida', 'illinois', 'pennsylvania', 'ohio', 'georgia', 'north carolina', 'michigan'];
    for (const state of stateKeywords) {
      if (location.includes(state)) {
        return state;
      }
    }
    return null;
  }

  private calculateActivitySimilarity(user1: UserProfile, user2: UserProfile): number {
    if (user1.activities.length === 0 || user2.activities.length === 0) return 0.5;
    
    const commonActivities = user1.activities.filter(activity => 
      user2.activities.includes(activity)
    );
    
    const similarity = commonActivities.length / Math.max(user1.activities.length, user2.activities.length);
    
    // We want high activity similarity (opposite of demographic distance)
    return similarity;
  }

  private calculateSafetyScore(user1: UserProfile, user2: UserProfile): number {
    let safetyScore = 1.0;
    
    // Check if users are active
    if (!user1.isActive || !user2.isActive) {
      safetyScore *= 0.1;
    }
    
    // Check last active time (recent activity is safer)
    const daysSinceActive1 = (Date.now() - user1.lastActive.getTime()) / (1000 * 60 * 60 * 24);
    const daysSinceActive2 = (Date.now() - user2.lastActive.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceActive1 > 30 || daysSinceActive2 > 30) {
      safetyScore *= 0.5;
    }
    
    // Check for minimum profile completeness
    const profileCompleteness1 = this.calculateProfileCompleteness(user1);
    const profileCompleteness2 = this.calculateProfileCompleteness(user2);
    
    if (profileCompleteness1 < 0.5 || profileCompleteness2 < 0.5) {
      safetyScore *= 0.7;
    }
    
    return Math.min(safetyScore, 1.0);
  }

  private calculateProfileCompleteness(user: UserProfile): number {
    let score = 0;
    let maxScore = 0;
    
    // Required fields
    maxScore += 4;
    if (user.location) score += 1;
    if (user.politicalView) score += 1;
    if (user.interests.length > 0) score += 1;
    if (user.activities.length > 0) score += 1;
    
    // Optional fields
    maxScore += 2;
    if (user.background) score += 1;
    if (user.activities.length > 2) score += 1;
    
    return score / maxScore;
  }

  private generateMatchReasons(scores: {
    demographicDistance: number;
    ageDifference: number;
    geographicDifference: number;
    activitySimilarity: number;
    safetyScore: number;
  }): string[] {
    const reasons: string[] = [];
    
    if (scores.demographicDistance > 0.7) {
      reasons.push('You have complementary political views and backgrounds');
    }
    
    if (scores.ageDifference > 0.8) {
      reasons.push('You have a good age difference for diverse perspectives');
    }
    
    if (scores.geographicDifference > 0.6) {
      reasons.push('You come from different geographic locations');
    }
    
    if (scores.activitySimilarity > 0.6) {
      reasons.push('You share common interests and activities');
    }
    
    if (scores.safetyScore > 0.8) {
      reasons.push('Both profiles show good safety indicators');
    }
    
    if (reasons.length === 0) {
      reasons.push('You might have some interesting differences to explore');
    }
    
    return reasons;
  }

  async findPotentialMatches(userId: string, limit: number = 10): Promise<Array<{ user: any; score: MatchingScore }>> {
    const user = await this.getUserProfile(userId);
    if (!user) return [];

    // Get all other active users
    const otherUsers = await this.prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          { isActive: true },
          { lastActive: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }, // Active in last 30 days
        ],
      },
      include: {
        activities: {
          include: {
            activity: true,
          },
        },
        matchingProfile: true,
      },
      take: 100, // Limit initial pool for performance
    });

    // Calculate scores for all potential matches
    const matches = await Promise.all(
      otherUsers.map(async (otherUser) => {
        const otherProfile = {
          id: otherUser.id,
          age: this.calculateAge(otherUser.dateOfBirth),
          location: otherUser.location,
          politicalView: otherUser.politicalView,
          interests: otherUser.interests,
          activities: otherUser.activities
            .filter(ua => ua.isActive)
            .map(ua => ua.activity.type),
          background: otherUser.background,
          isActive: otherUser.isActive,
          lastActive: otherUser.lastActive,
        };

        const score = await this.calculateMatchScore(userId, otherUser.id);
        
        return {
          user: {
            id: otherUser.id,
            username: otherUser.username,
            firstName: otherUser.firstName,
            lastName: otherUser.lastName,
            age: otherProfile.age,
            location: otherUser.location,
            politicalView: otherUser.politicalView,
            interests: otherUser.interests,
            profileImage: otherUser.profileImage,
            isVerified: otherUser.isVerified,
          },
          score,
        };
      })
    );

    // Filter by safety threshold and sort by score
    const safetyThreshold = this.configService.get('matching.safetyThreshold', 0.7);
    const filteredMatches = matches
      .filter(match => match.score.breakdown.safetyScore >= safetyThreshold)
      .sort((a, b) => b.score.totalScore - a.score.totalScore)
      .slice(0, limit);

    return filteredMatches;
  }
}
