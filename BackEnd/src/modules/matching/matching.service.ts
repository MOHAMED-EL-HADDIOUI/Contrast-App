import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { MatchingAlgorithmService } from './matching-algorithm.service';
import { RedisService } from '../../common/redis/redis.service';
import { CreateMatchingProfileDto } from './dto/create-matching-profile.dto';
import { UpdateMatchingProfileDto } from './dto/update-matching-profile.dto';

@Injectable()
export class MatchingService {
  constructor(
    private prisma: PrismaService,
    private matchingAlgorithm: MatchingAlgorithmService,
    private redis: RedisService,
  ) {}

  async createMatchingProfile(userId: string, createDto: CreateMatchingProfileDto) {
    // Check if user already has a matching profile
    const existingProfile = await this.prisma.matchingProfile.findUnique({
      where: { userId },
    });

    if (existingProfile) {
      throw new Error('User already has a matching profile');
    }

    const matchingProfile = await this.prisma.matchingProfile.create({
      data: {
        userId,
        ...createDto,
      },
    });

    // Clear any cached matches for this user
    await this.clearCachedMatches(userId);

    return matchingProfile;
  }

  async updateMatchingProfile(userId: string, updateDto: UpdateMatchingProfileDto) {
    const matchingProfile = await this.prisma.matchingProfile.update({
      where: { userId },
      data: updateDto,
    });

    // Clear any cached matches for this user
    await this.clearCachedMatches(userId);

    return matchingProfile;
  }

  async getMatchingProfile(userId: string) {
    const matchingProfile = await this.prisma.matchingProfile.findUnique({
      where: { userId },
    });

    if (!matchingProfile) {
      throw new NotFoundException('Matching profile not found');
    }

    return matchingProfile;
  }

  async getPotentialMatches(userId: string, limit: number = 10, offset: number = 0) {
    // Check cache first
    const cacheKey = `matches:${userId}:${limit}:${offset}`;
    const cached = await this.redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    // Get matches from algorithm
    const matches = await this.matchingAlgorithm.findPotentialMatches(userId, limit + offset);
    const paginatedMatches = matches.slice(offset, offset + limit);

    // Cache results for 1 hour
    await this.redis.set(cacheKey, JSON.stringify(paginatedMatches), 3600);

    return paginatedMatches;
  }

  async getMatchScore(userId: string, otherUserId: string) {
    // Check if users exist
    const [user1, user2] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.user.findUnique({ where: { id: otherUserId } }),
    ]);

    if (!user1 || !user2) {
      throw new NotFoundException('One or both users not found');
    }

    // Calculate match score
    const score = await this.matchingAlgorithm.calculateMatchScore(userId, otherUserId);

    // Store score in database for future reference
    await this.prisma.matchingScore.upsert({
      where: {
        userId1_userId2: {
          userId1: userId,
          userId2: otherUserId,
        },
      },
      update: {
        score: score.totalScore,
        breakdown: score.breakdown,
      },
      create: {
        userId1: userId,
        userId2: otherUserId,
        score: score.totalScore,
        breakdown: score.breakdown,
      },
    });

    return score;
  }

  async getMatchHistory(userId: string, limit: number = 20, offset: number = 0) {
    const matches = await this.prisma.matchingScore.findMany({
      where: {
        OR: [
          { userId1: userId },
          { userId2: userId },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    // Fetch user data for the matches
    const userIds = [...new Set([
      ...matches.map(m => m.userId1),
      ...matches.map(m => m.userId2)
    ])];
    
    const users = await this.prisma.user.findMany({
      where: {
        id: { in: userIds }
      },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        isVerified: true,
      }
    });

    const userMap = users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {} as Record<string, any>);

    return matches.map(match => ({
      id: match.id,
      score: match.score,
      breakdown: match.breakdown,
      otherUser: match.userId1 === userId ? userMap[match.userId2] : userMap[match.userId1],
      createdAt: match.createdAt,
    }));
  }

  async getMatchingStats(userId: string) {
    const [totalMatches, highScoreMatches, recentMatches] = await Promise.all([
      this.prisma.matchingScore.count({
        where: {
          OR: [
            { userId1: userId },
            { userId2: userId },
          ],
        },
      }),
      this.prisma.matchingScore.count({
        where: {
          OR: [
            { userId1: userId },
            { userId2: userId },
          ],
          score: { gte: 0.8 },
        },
      }),
      this.prisma.matchingScore.count({
        where: {
          OR: [
            { userId1: userId },
            { userId2: userId },
          ],
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
      }),
    ]);

    return {
      totalMatches,
      highScoreMatches,
      recentMatches,
      averageScore: await this.getAverageMatchScore(userId),
    };
  }

  private async getAverageMatchScore(userId: string): Promise<number> {
    const result = await this.prisma.matchingScore.aggregate({
      where: {
        OR: [
          { userId1: userId },
          { userId2: userId },
        ],
      },
      _avg: {
        score: true,
      },
    });

    return result._avg.score || 0;
  }

  private async clearCachedMatches(userId: string): Promise<void> {
    // Clear all cached matches for this user
    const pattern = `matches:${userId}:*`;
    // Note: In a production environment, you'd want to use Redis SCAN to find and delete keys by pattern
    // For now, we'll just clear the most common cache keys
    const commonLimits = [5, 10, 20, 50];
    const commonOffsets = [0, 10, 20, 50];
    
    for (const limit of commonLimits) {
      for (const offset of commonOffsets) {
        await this.redis.del(`matches:${userId}:${limit}:${offset}`);
      }
    }
  }

  async refreshMatches(userId: string): Promise<void> {
    // Clear all cached matches
    await this.clearCachedMatches(userId);
    
    // Pre-calculate some matches for better performance
    await this.getPotentialMatches(userId, 10, 0);
  }
}
