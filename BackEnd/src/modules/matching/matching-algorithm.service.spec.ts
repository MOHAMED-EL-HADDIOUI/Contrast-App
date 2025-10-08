import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';

import { MatchingAlgorithmService } from './matching-algorithm.service';
import { PrismaService } from '../../common/database/prisma.service';
import { PoliticalView, ActivityType } from '@prisma/client';

describe('MatchingAlgorithmService', () => {
  let service: MatchingAlgorithmService;
  let prisma: PrismaService;
  let configService: ConfigService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchingAlgorithmService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<MatchingAlgorithmService>(MatchingAlgorithmService);
    prisma = module.get<PrismaService>(PrismaService);
    configService = module.get<ConfigService>(ConfigService);

    // Setup default config mocks
    mockConfigService.get.mockImplementation((key: string) => {
      const config = {
        'matching.demographicDistanceWeight': 0.3,
        'matching.ageDifferenceWeight': 0.2,
        'matching.geographicDifferenceWeight': 0.2,
        'matching.activitySimilarityWeight': 0.3,
        'matching.minAgeDifference': 10,
        'matching.safetyThreshold': 0.7,
      };
      return config[key];
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateMatchScore', () => {
    const user1Profile = {
      id: 'user1',
      age: 25,
      location: 'New York, NY',
      politicalView: PoliticalView.LIBERAL,
      interests: ['technology', 'music'],
      activities: [ActivityType.TECHNOLOGY, ActivityType.MUSIC],
      background: 'Software engineer',
      isActive: true,
      lastActive: new Date(),
    };

    const user2Profile = {
      id: 'user2',
      age: 35,
      location: 'Los Angeles, CA',
      politicalView: PoliticalView.CONSERVATIVE,
      interests: ['technology', 'sports'],
      activities: [ActivityType.TECHNOLOGY, ActivityType.SPORTS],
      background: 'Business owner',
      isActive: true,
      lastActive: new Date(),
    };

    beforeEach(() => {
      mockPrismaService.user.findUnique
        .mockResolvedValueOnce({
          id: 'user1',
          dateOfBirth: new Date('1998-01-01'),
          location: 'New York, NY',
          politicalView: PoliticalView.LIBERAL,
          interests: ['technology', 'music'],
          background: 'Software engineer',
          isActive: true,
          lastActive: new Date(),
          activities: [
            { activity: { type: ActivityType.TECHNOLOGY }, isActive: true },
            { activity: { type: ActivityType.MUSIC }, isActive: true },
          ],
          matchingProfile: null,
        })
        .mockResolvedValueOnce({
          id: 'user2',
          dateOfBirth: new Date('1988-01-01'),
          location: 'Los Angeles, CA',
          politicalView: PoliticalView.CONSERVATIVE,
          interests: ['technology', 'sports'],
          background: 'Business owner',
          isActive: true,
          lastActive: new Date(),
          activities: [
            { activity: { type: ActivityType.TECHNOLOGY }, isActive: true },
            { activity: { type: ActivityType.SPORTS }, isActive: true },
          ],
          matchingProfile: null,
        });
    });

    it('should calculate match score successfully', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result).toHaveProperty('totalScore');
      expect(result).toHaveProperty('breakdown');
      expect(result).toHaveProperty('reasons');
      expect(result.totalScore).toBeGreaterThanOrEqual(0);
      expect(result.totalScore).toBeLessThanOrEqual(1);
    });

    it('should throw error if user not found', async () => {
      mockPrismaService.user.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(user2Profile);

      await expect(service.calculateMatchScore('nonexistent', 'user2')).rejects.toThrow();
    });

    it('should calculate high score for opposite political views', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result.breakdown.demographicDistance).toBeGreaterThan(0.5);
    });

    it('should calculate high score for good age difference', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result.breakdown.ageDifference).toBeGreaterThan(0.5);
    });

    it('should calculate high score for different locations', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result.breakdown.geographicDifference).toBeGreaterThan(0.3);
    });

    it('should calculate score for activity similarity', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result.breakdown.activitySimilarity).toBeGreaterThan(0);
    });

    it('should calculate safety score', async () => {
      const result = await service.calculateMatchScore('user1', 'user2');

      expect(result.breakdown.safetyScore).toBeGreaterThan(0);
    });
  });

  describe('findPotentialMatches', () => {
    it('should find potential matches successfully', async () => {
      const mockUsers = [
        {
          id: 'user2',
          username: 'user2',
          firstName: 'User',
          lastName: 'Two',
          profileImage: null,
          isVerified: false,
          dateOfBirth: new Date('1988-01-01'),
          location: 'Los Angeles, CA',
          politicalView: PoliticalView.CONSERVATIVE,
          interests: ['technology', 'sports'],
          background: 'Business owner',
          isActive: true,
          lastActive: new Date(),
          activities: [
            { activity: { type: ActivityType.TECHNOLOGY }, isActive: true },
            { activity: { type: ActivityType.SPORTS }, isActive: true },
          ],
          matchingProfile: null,
        },
      ];

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user1',
        dateOfBirth: new Date('1998-01-01'),
        location: 'New York, NY',
        politicalView: PoliticalView.LIBERAL,
        interests: ['technology', 'music'],
        background: 'Software engineer',
        isActive: true,
        lastActive: new Date(),
        activities: [
          { activity: { type: ActivityType.TECHNOLOGY }, isActive: true },
          { activity: { type: ActivityType.MUSIC }, isActive: true },
        ],
        matchingProfile: null,
      });

      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      const result = await service.findPotentialMatches('user1', 10);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('user');
      expect(result[0]).toHaveProperty('score');
    });

    it('should return empty array if no potential matches', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user1',
        dateOfBirth: new Date('1998-01-01'),
        location: 'New York, NY',
        politicalView: PoliticalView.LIBERAL,
        interests: ['technology', 'music'],
        background: 'Software engineer',
        isActive: true,
        lastActive: new Date(),
        activities: [],
        matchingProfile: null,
      });

      mockPrismaService.user.findMany.mockResolvedValue([]);

      const result = await service.findPotentialMatches('user1', 10);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });
  });

  describe('calculateAge', () => {
    it('should calculate age correctly', () => {
      const dateOfBirth = new Date('1990-01-01');
      const age = (service as any).calculateAge(dateOfBirth);
      
      expect(age).toBeGreaterThan(30);
      expect(age).toBeLessThan(40);
    });
  });

  describe('getPoliticalDistance', () => {
    it('should calculate high distance for opposite views', () => {
      const distance = (service as any).getPoliticalDistance(
        PoliticalView.LIBERAL,
        PoliticalView.CONSERVATIVE
      );
      
      expect(distance).toBeGreaterThan(0.5);
    });

    it('should calculate low distance for similar views', () => {
      const distance = (service as any).getPoliticalDistance(
        PoliticalView.LIBERAL,
        PoliticalView.LIBERAL
      );
      
      expect(distance).toBe(0);
    });
  });

  describe('getBackgroundDistance', () => {
    it('should calculate distance for different backgrounds', () => {
      const distance = (service as any).getBackgroundDistance(
        'Software engineer',
        'Business owner'
      );
      
      expect(distance).toBeGreaterThan(0);
    });

    it('should calculate low distance for similar backgrounds', () => {
      const distance = (service as any).getBackgroundDistance(
        'Software engineer',
        'Software developer'
      );
      
      expect(distance).toBeLessThan(0.5);
    });
  });

  describe('getInterestDistance', () => {
    it('should calculate distance for different interests', () => {
      const distance = (service as any).getInterestDistance(
        ['technology', 'music'],
        ['sports', 'travel']
      );
      
      expect(distance).toBeGreaterThan(0);
    });

    it('should calculate low distance for similar interests', () => {
      const distance = (service as any).getInterestDistance(
        ['technology', 'music'],
        ['technology', 'music']
      );
      
      expect(distance).toBeLessThan(0.5);
    });
  });
});
