import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../common/database/prisma.service';
import { ContextualAssistanceService } from './contextual-assistance.service';

// Mock PrismaService
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
  },
  userBehaviorData: {
    upsert: jest.fn(),
  },
};

describe('ContextualAssistanceService', () => {
  let service: ContextualAssistanceService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContextualAssistanceService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ContextualAssistanceService>(ContextualAssistanceService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getContextualSuggestions', () => {
    it('should return suggestions for new user on homepage', async () => {
      const mockUser = {
        id: 'user1',
        createdAt: new Date(),
        politicalView: 'MODERATE',
        interests: ['hiking'],
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.getContextualSuggestions('user1', 'homepage');

      expect(result.suggestions).toContain("How does Contrast's matching work?");
      expect(result.suggestions).toContain("What makes Contrast different?");
    });

    it('should return suggestions for struggling user', async () => {
      const mockUser = {
        id: 'user1',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        politicalView: 'MODERATE',
        interests: ['hiking'],
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.getContextualSuggestions('user1', 'homepage');

      expect(result.suggestions).toContain("Why am I not getting matches?");
      expect(result.suggestions).toContain("How can I improve my profile?");
    });

    it('should return suggestions for active user', async () => {
      const mockUser = {
        id: 'user1',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        politicalView: 'MODERATE',
        interests: ['hiking'],
        matchingProfile: null,
        connectionsAsUser1: [{ id: 'conn1' }, { id: 'conn2' }],
        connectionsAsUser2: [{ id: 'conn3' }],
        activitiesAsCreator: [{ id: 'act1' }],
        activityParticipants: [{ id: 'part1' }, { id: 'part2' }],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.getContextualSuggestions('user1', 'homepage');

      expect(result.suggestions).toContain("How do I create activities?");
      expect(result.suggestions).toContain("What are advanced features?");
    });

    it('should handle missing user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValueOnce(null);

      const result = await service.getContextualSuggestions('nonexistent', 'homepage');

      expect(result.suggestions).toEqual([
        "How does Contrast work?",
        "What makes Contrast different?",
        "How do I get started?",
        "Is Contrast safe?",
      ]);
    });
  });

  describe('triggerProactiveMessage', () => {
    it('should trigger first visit message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'first_visit');

      expect(result).toBeDefined();
      expect(result?.userId).toBe('user1');
      expect(result?.message).toContain('Hi John! Welcome to Contrast!');
      expect(result?.context).toBe('first_visit');
      expect(result?.priority).toBe('high');
    });

    it('should trigger profile incomplete message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'profile_incomplete');

      expect(result).toBeDefined();
      expect(result?.message).toContain('profile isn\'t complete yet');
      expect(result?.context).toBe('profile_incomplete');
    });

    it('should trigger no matches message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'no_matches');

      expect(result).toBeDefined();
      expect(result?.message).toContain('haven\'t gotten any matches yet');
      expect(result?.context).toBe('no_matches');
    });

    it('should trigger first match message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'first_match', {
        matchId: 'match1',
      });

      expect(result).toBeDefined();
      expect(result?.message).toContain('Congratulations John! You got your first match!');
      expect(result?.context).toBe('first_match');
    });

    it('should trigger milestone message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'milestone', {
        count: 5,
      });

      expect(result).toBeDefined();
      expect(result?.message).toContain('You\'ve made 5 connections!');
      expect(result?.context).toBe('milestone');
    });

    it('should trigger struggling message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'struggling');

      expect(result).toBeDefined();
      expect(result?.message).toContain('having trouble getting started');
      expect(result?.context).toBe('struggling');
    });

    it('should trigger idle message', async () => {
      const mockUser = {
        id: 'user1',
        firstName: 'John',
        createdAt: new Date(),
        matchingProfile: null,
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.triggerProactiveMessage('user1', 'idle', {
        lastActivity: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      });

      expect(result).toBeDefined();
      expect(result?.message).toContain('haven\'t been active lately');
      expect(result?.context).toBe('idle');
    });

    it('should return null for unknown trigger type', async () => {
      const result = await service.triggerProactiveMessage('user1', 'unknown');

      expect(result).toBeNull();
    });

    it('should return null for missing user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValueOnce(null);

      const result = await service.triggerProactiveMessage('nonexistent', 'first_visit');

      expect(result).toBeNull();
    });
  });

  describe('trackUserInteraction', () => {
    it('should track user interaction successfully', async () => {
      mockPrismaService.userBehaviorData.upsert.mockResolvedValueOnce({
        id: 'behavior1',
        userId: 'user1',
        behaviorPatterns: {
          lastPage: 'homepage',
          lastAction: 'click',
          timestamp: new Date(),
        },
        lastUpdated: new Date(),
      });

      await service.trackUserInteraction('user1', 'homepage', 'click', {
        timestamp: new Date(),
      });

      expect(mockPrismaService.userBehaviorData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user1' },
        update: {
          lastUpdated: expect.any(Date),
          behaviorPatterns: {
            lastPage: 'homepage',
            lastAction: 'click',
            timestamp: expect.any(Date),
          },
        },
        create: {
          userId: 'user1',
          behaviorPatterns: {
            lastPage: 'homepage',
            lastAction: 'click',
            timestamp: expect.any(Date),
          },
        },
      });
    });

    it('should handle tracking errors gracefully', async () => {
      mockPrismaService.userBehaviorData.upsert.mockRejectedValueOnce(
        new Error('Database error')
      );

      // Should not throw
      await expect(
        service.trackUserInteraction('user1', 'homepage', 'click')
      ).resolves.not.toThrow();
    });
  });

  describe('determineUserState', () => {
    it('should determine new user state', () => {
      const user = {
        createdAt: new Date(),
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      const state = (service as any).determineUserState(user);

      expect(state).toBe('new_user');
    });

    it('should determine struggling new user state', () => {
      const user = {
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        connectionsAsUser1: [],
        connectionsAsUser2: [],
        activitiesAsCreator: [],
        activityParticipants: [],
      };

      const state = (service as any).determineUserState(user);

      expect(state).toBe('struggling_new');
    });

    it('should determine active user state', () => {
      const user = {
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        connectionsAsUser1: [{ id: 'conn1' }, { id: 'conn2' }],
        connectionsAsUser2: [{ id: 'conn3' }],
        activitiesAsCreator: [{ id: 'act1' }],
        activityParticipants: [{ id: 'part1' }, { id: 'part2' }],
      };

      const state = (service as any).determineUserState(user);

      expect(state).toBe('active_user');
    });
  });

  describe('getContextualSuggestionsForPage', () => {
    it('should return homepage suggestions for new user', () => {
      const suggestions = (service as any).getContextualSuggestionsForPage('homepage', 'new_user');

      expect(suggestions).toContain("How does Contrast's matching work?");
      expect(suggestions).toContain("What makes Contrast different?");
    });

    it('should return matching suggestions for first connection', () => {
      const suggestions = (service as any).getContextualSuggestionsForPage('matching', 'first_connection');

      expect(suggestions).toContain("What should I say first?");
      expect(suggestions).toContain("How do I suggest meeting up?");
    });

    it('should return profile suggestions for building connections', () => {
      const suggestions = (service as any).getContextualSuggestionsForPage('profile', 'building_connections');

      expect(suggestions).toContain("How do I showcase my activities?");
      expect(suggestions).toContain("What are advanced profile features?");
    });

    it('should return activities suggestions for active user', () => {
      const suggestions = (service as any).getContextualSuggestionsForPage('activities', 'active_user');

      expect(suggestions).toContain("How do I create custom activities?");
      expect(suggestions).toContain("What are advanced hosting features?");
    });
  });

  describe('getDefaultSuggestions', () => {
    it('should return default suggestions for homepage', () => {
      const suggestions = (service as any).getDefaultSuggestions('homepage');

      expect(suggestions).toEqual([
        "How does Contrast work?",
        "What makes Contrast different?",
        "How do I get started?",
        "Is Contrast safe?",
      ]);
    });

    it('should return default suggestions for matching page', () => {
      const suggestions = (service as any).getDefaultSuggestions('matching');

      expect(suggestions).toEqual([
        "Why was I matched with this person?",
        "What should I talk about?",
        "How do I see more matches?",
        "How do I adjust my preferences?",
      ]);
    });

    it('should return generic suggestions for unknown page', () => {
      const suggestions = (service as any).getDefaultSuggestions('unknown');

      expect(suggestions).toEqual([
        "How can I help you?",
        "What would you like to know?",
        "Need assistance?",
        "Ask me anything!",
      ]);
    });
  });
});
