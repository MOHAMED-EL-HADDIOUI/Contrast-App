import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../common/database/prisma.service';

export interface ContextualTrigger {
  id: string;
  page: string;
  condition: string;
  message: string;
  suggestions: string[];
  priority: 'low' | 'medium' | 'high';
  isActive: boolean;
}

export interface ProactiveMessage {
  userId: string;
  message: string;
  suggestions: string[];
  context: string;
  priority: 'low' | 'medium' | 'high';
}

@Injectable()
export class ContextualAssistanceService {
  private readonly logger = new Logger(ContextualAssistanceService.name);

  constructor(private prisma: PrismaService) {}

  async getContextualSuggestions(
    userId: string,
    page: string,
    userState?: any
  ): Promise<{ message?: string; suggestions: string[] }> {
    try {
      // Get user context
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          createdAt: true,
          politicalView: true,
          interests: true,
          matchingProfile: true,
          connections: { take: 5 },
          connectedTo: { take: 5 },
          activityParticipants: { take: 5 },
        },
      });

      if (!user) {
        return { suggestions: this.getDefaultSuggestions(page) };
      }

      // Determine user state
      const userState = this.determineUserState(user);
      
      // Get contextual suggestions based on page and user state
      const suggestions = this.getContextualSuggestionsForPage(page, userState);
      
      // Check for proactive messages
      const proactiveMessage = await this.triggerProactiveMessage(userId, 'contextual', { page, userState });

      return {
        message: proactiveMessage?.message,
        suggestions,
      };
    } catch (error) {
      this.logger.error(`Failed to get contextual suggestions: ${error.message}`);
      return { suggestions: this.getDefaultSuggestions(page) };
    }
  }

  async triggerProactiveMessage(
    userId: string,
    triggerType: string,
    context?: any
  ): Promise<ProactiveMessage | null> {
    try {
      // Get user with connections and activity participants
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          firstName: true,
          createdAt: true,
          matchingProfile: true,
          connections: { take: 10 },
          connectedTo: { take: 10 },
          activityParticipants: { take: 10 },
        },
      });

      // Get activities created by the user separately
      const createdActivities = await this.prisma.activity.findMany({
        where: { createdBy: userId },
        take: 10,
      });

      // Add createdActivities to the user object for compatibility
      const userWithCreatedActivities = {
        ...user,
        createdActivities,
      };

      if (!user) return null;

      const userState = this.determineUserState(userWithCreatedActivities);

      switch (triggerType) {
        case 'first_visit':
          return this.getFirstVisitMessage(userWithCreatedActivities);
        case 'profile_incomplete':
          return this.getProfileIncompleteMessage(userWithCreatedActivities);
        case 'no_matches':
          return this.getNoMatchesMessage(userWithCreatedActivities);
        case 'first_match':
          return this.getFirstMatchMessage(userWithCreatedActivities, context);
        case 'milestone':
          return this.getMilestoneMessage(userWithCreatedActivities, context);
        case 'struggling':
          return this.getStrugglingMessage(userWithCreatedActivities);
        case 'idle':
          return this.getIdleMessage(userWithCreatedActivities, context);
        default:
          return null;
      }
    } catch (error) {
      this.logger.error(`Failed to trigger proactive message: ${error.message}`);
      return null;
    }
  }

  async trackUserInteraction(
    userId: string,
    page: string,
    action: string,
    metadata?: any
  ): Promise<void> {
    try {
      // Track user interactions for analytics and personalization
      await this.prisma.userBehaviorData.upsert({
        where: { userId },
        update: {
          lastUpdated: new Date(),
          behaviorPatterns: {
            ...(metadata || {}),
            lastPage: page,
            lastAction: action,
            timestamp: new Date(),
          },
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
          behaviorPatterns: {
            ...(metadata || {}),
            lastPage: page,
            lastAction: action,
            timestamp: new Date(),
          },
          lastUpdated: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Failed to track user interaction: ${error.message}`);
    }
  }

  private determineUserState(user: any): string {
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const daysSinceJoined = Math.floor(accountAge / (1000 * 60 * 60 * 24));
    
    const totalConnections = user.connections.length + user.connectedTo.length;
    const totalActivities = user.createdActivities.length + user.activityParticipants.length;

    if (daysSinceJoined < 1) return 'new_user';
    if (daysSinceJoined < 7 && totalConnections === 0) return 'struggling_new';
    if (totalConnections === 0) return 'no_connections';
    if (totalConnections === 1) return 'first_connection';
    if (totalConnections < 5) return 'building_connections';
    if (totalActivities === 0) return 'no_activities';
    if (totalActivities < 3) return 'few_activities';
    
    return 'active_user';
  }

  private getContextualSuggestionsForPage(page: string, userState: string): string[] {
    const suggestions: Record<string, Record<string, string[]>> = {
      homepage: {
        new_user: [
          "How does Contrast's matching work?",
          "What makes Contrast different?",
          "How do I stay safe?",
          "What activities can I do?",
        ],
        struggling_new: [
          "Why am I not getting matches?",
          "How can I improve my profile?",
          "What activities work best?",
          "How do I start conversations?",
        ],
        no_connections: [
          "How can I get more matches?",
          "What should I put in my bio?",
          "How do I adjust my preferences?",
          "What activities are popular?",
        ],
        first_connection: [
          "What should I talk about?",
          "How do I suggest an activity?",
          "What are good first activities?",
          "How do I stay safe meeting someone?",
        ],
        building_connections: [
          "How do I plan group activities?",
          "What are advanced features?",
          "How do I become a host?",
          "What are premium features?",
        ],
        active_user: [
          "How do I create activities?",
          "What are advanced matching options?",
          "How do I become an ambassador?",
          "What's new in Contrast?",
        ],
      },
      matching: {
        new_user: [
          "Why was I matched with this person?",
          "What should I talk about?",
          "How do I see more about them?",
          "What activities do we both like?",
        ],
        struggling_new: [
          "Why am I not getting matches?",
          "How can I improve my profile?",
          "Should I adjust my preferences?",
          "What activities are most popular?",
        ],
        no_connections: [
          "How can I get more matches?",
          "What makes a good profile?",
          "Should I expand my interests?",
          "How do I make my profile stand out?",
        ],
        first_connection: [
          "What should I say first?",
          "How do I suggest meeting up?",
          "What are good conversation starters?",
          "How do I stay safe?",
        ],
        building_connections: [
          "How do I plan activities together?",
          "What are good group activities?",
          "How do I introduce them to friends?",
          "What are advanced features?",
        ],
        active_user: [
          "How do I create custom activities?",
          "What are premium matching features?",
          "How do I become a host?",
          "What's the ambassador program?",
        ],
      },
      profile: {
        new_user: [
          "What information should I share?",
          "How private is my data?",
          "What's the comfort level setting?",
          "How do I add photos?",
        ],
        struggling_new: [
          "How can I improve my profile?",
          "What makes profiles attractive?",
          "Should I add more interests?",
          "How do I write a good bio?",
        ],
        no_connections: [
          "What makes profiles stand out?",
          "How do I make my profile more appealing?",
          "Should I add more photos?",
          "What interests are most popular?",
        ],
        first_connection: [
          "How do I update my profile?",
          "What should I add to my bio?",
          "How do I add more photos?",
          "What are privacy settings?",
        ],
        building_connections: [
          "How do I showcase my activities?",
          "What are advanced profile features?",
          "How do I add testimonials?",
          "What are premium profile options?",
        ],
        active_user: [
          "How do I become a verified host?",
          "What are ambassador features?",
          "How do I add achievements?",
          "What are premium profile features?",
        ],
      },
      activities: {
        new_user: [
          "What activities can I do?",
          "How do I join activities?",
          "What are virtual activities?",
          "How do I stay safe?",
        ],
        struggling_new: [
          "What activities are most popular?",
          "How do I find activities near me?",
          "What are good first activities?",
          "How do I join group activities?",
        ],
        no_connections: [
          "What activities help meet people?",
          "How do I find activities I'll enjoy?",
          "What are good conversation starters?",
          "How do I make friends through activities?",
        ],
        first_connection: [
          "What activities should we do together?",
          "How do I suggest an activity?",
          "What are good first date activities?",
          "How do I plan a group activity?",
        ],
        building_connections: [
          "How do I create my own activities?",
          "What are advanced activity features?",
          "How do I become a host?",
          "What are premium activities?",
        ],
        active_user: [
          "How do I create custom activities?",
          "What are advanced hosting features?",
          "How do I become a verified host?",
          "What's the activity marketplace?",
        ],
      },
    };

    return suggestions[page]?.[userState] || this.getDefaultSuggestions(page);
  }

  private getDefaultSuggestions(page: string): string[] {
    const defaultSuggestions: Record<string, string[]> = {
      homepage: [
        "How does Contrast work?",
        "What makes Contrast different?",
        "How do I get started?",
        "Is Contrast safe?",
      ],
      matching: [
        "Why was I matched with this person?",
        "What should I talk about?",
        "How do I see more matches?",
        "How do I adjust my preferences?",
      ],
      profile: [
        "How do I complete my profile?",
        "What information should I share?",
        "How do I add photos?",
        "What are privacy settings?",
      ],
      activities: [
        "What activities can I do?",
        "How do I join activities?",
        "How do I create activities?",
        "What are virtual activities?",
      ],
    };

    return defaultSuggestions[page] || [
      "How can I help you?",
      "What would you like to know?",
      "Need assistance?",
      "Ask me anything!",
    ];
  }

  private getFirstVisitMessage(user: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Hi ${user.firstName}! Welcome to Contrast! I'm Iris, your AI assistant. I'm here to help you build meaningful connections across differences. What would you like to know?`,
      suggestions: [
        "How does Contrast's matching work?",
        "What makes Contrast different?",
        "How do I complete my profile?",
        "What activities can I do?",
      ],
      context: 'first_visit',
      priority: 'high',
    };
  }

  private getProfileIncompleteMessage(user: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Hi ${user.firstName}! I noticed your profile isn't complete yet. A complete profile helps you get better matches and build trust with others. Would you like help filling it out?`,
      suggestions: [
        "What information should I add?",
        "How do I add photos?",
        "What interests should I include?",
        "How do I set my comfort level?",
      ],
      context: 'profile_incomplete',
      priority: 'medium',
    };
  }

  private getNoMatchesMessage(user: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Hi ${user.firstName}! I see you haven't gotten any matches yet. Don't worry - this is normal! Let me help you improve your profile and find great connections.`,
      suggestions: [
        "How can I improve my profile?",
        "What makes profiles attractive?",
        "Should I adjust my preferences?",
        "What activities are most popular?",
      ],
      context: 'no_matches',
      priority: 'medium',
    };
  }

  private getFirstMatchMessage(user: any, context: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Congratulations ${user.firstName}! You got your first match! 🎉 This is exciting! Let me help you start a great conversation.`,
      suggestions: [
        "What should I say first?",
        "How do I suggest meeting up?",
        "What are good conversation starters?",
        "How do I stay safe meeting someone?",
      ],
      context: 'first_match',
      priority: 'high',
    };
  }

  private getMilestoneMessage(user: any, context: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Amazing work ${user.firstName}! You've made ${context.count} connections! You're building bridges across differences and expanding your worldview. Keep it up! 🌟`,
      suggestions: [
        "How do I plan group activities?",
        "What are advanced features?",
        "How do I become a host?",
        "What are premium features?",
      ],
      context: 'milestone',
      priority: 'low',
    };
  }

  private getStrugglingMessage(user: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Hi ${user.firstName}! I noticed you might be having trouble getting started. Don't worry - I'm here to help! Let's work together to get you connected.`,
      suggestions: [
        "Why am I not getting matches?",
        "How can I improve my profile?",
        "What activities work best?",
        "How do I start conversations?",
      ],
      context: 'struggling',
      priority: 'high',
    };
  }

  private getIdleMessage(user: any, context: any): ProactiveMessage {
    return {
      userId: user.id,
      message: `Hi ${user.firstName}! I noticed you haven't been active lately. Is there anything I can help you with? I'm here to support your journey on Contrast!`,
      suggestions: [
        "How do I get back into Contrast?",
        "What's new on the platform?",
        "How do I find new activities?",
        "What are the latest features?",
      ],
      context: 'idle',
      priority: 'low',
    };
  }
}
