import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/database/prisma.service';
import { AnalyticsQueryDto } from '../dto/admin.dto';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getPlatformOverview() {
    const [
      totalUsers,
      activeUsers,
      newUsersToday,
      newUsersThisWeek,
      newUsersThisMonth,
      totalConnections,
      totalActivities,
      totalMessages,
      totalReports,
      totalSupportTickets,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      this.prisma.connection.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.activity.count(),
      this.prisma.message.count(),
      this.prisma.report.count(),
      this.prisma.supportTicket.count(),
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        newToday: newUsersToday,
        newThisWeek: newUsersThisWeek,
        newThisMonth: newUsersThisMonth,
        activePercentage: totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0,
      },
      engagement: {
        totalConnections,
        totalActivities,
        totalMessages,
        totalReports,
        totalSupportTickets,
      },
    };
  }

  async getUserGrowthMetrics(queryDto: AnalyticsQueryDto) {
    const { dateFrom, dateTo, period = 'daily' } = queryDto;
    
    const startDate = dateFrom ? new Date(dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateTo ? new Date(dateTo) : new Date();

    // Simplified approach - fetch all users and group manually
    const users = await this.prisma.user.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    // Group users manually based on period
    const groupedData: Record<string, number> = {};
    
    users.forEach(user => {
      let key: string;
      const date = new Date(user.createdAt);
      
      switch (period) {
        case 'hourly':
          key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}-${date.getHours()}`;
          break;
        case 'daily':
          key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
          break;
        case 'weekly':
          // Get week number
          const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
          const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
          const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
          key = `${date.getFullYear()}-W${weekNumber}`;
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${date.getMonth() + 1}`;
          break;
        default:
          key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
      }
      
      groupedData[key] = (groupedData[key] || 0) + 1;
    });

    // Convert to array format
    const data = Object.entries(groupedData).map(([date, count]) => ({
      date,
      count,
    }));

    return {
      period,
      dateRange: { startDate, endDate },
      data,
    };
  }

  async getEngagementMetrics(queryDto: AnalyticsQueryDto) {
    const { dateFrom, dateTo } = queryDto;
    
    const startDate = dateFrom ? new Date(dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateTo ? new Date(dateTo) : new Date();

    const [
      connections,
      activities,
      messages,
      posts,
      events,
    ] = await Promise.all([
      this.prisma.connection.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, status: true },
      }),
      this.prisma.activity.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, isPublic: true },
      }),
      this.prisma.message.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true },
      }),
      this.prisma.communityPost.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, isApproved: true },
      }),
      this.prisma.virtualEvent.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, status: true },
      }),
    ]);

    return {
      dateRange: { startDate, endDate },
      metrics: {
        connections: {
          total: connections.length,
          accepted: connections.filter(c => c.status === 'ACCEPTED').length,
          pending: connections.filter(c => c.status === 'PENDING').length,
        },
        activities: {
          total: activities.length,
          public: activities.filter(a => a.isPublic).length,
          private: activities.filter(a => !a.isPublic).length,
        },
        messages: {
          total: messages.length,
        },
        posts: {
          total: posts.length,
          approved: posts.filter(p => p.isApproved).length,
          pending: posts.filter(p => !p.isApproved).length,
        },
        events: {
          total: events.length,
          scheduled: events.filter(e => e.status === 'SCHEDULED').length,
          completed: events.filter(e => e.status === 'COMPLETED').length,
        },
      },
    };
  }

  async getDiversityMetrics() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        politicalView: true,
        location: true,
        interests: true,
        connections: {
          select: {
            receiver: {
              select: {
                politicalView: true,
                location: true,
              },
            },
          },
        },
        connectedTo: {
          select: {
            requester: {
              select: {
                politicalView: true,
                location: true,
              },
            },
          },
        },
      },
    });

    const politicalViews = users.map(u => u.politicalView);
    const locations = users.map(u => u.location);
    const allInterests = users.flatMap(u => u.interests);

    // Calculate political diversity in connections
    const politicalDiversity = users.map(user => {
      const connections = [
        ...user.connections.map(c => c.receiver.politicalView),
        ...user.connectedTo.map(c => c.requester.politicalView),
      ];
      const uniquePoliticalViews = new Set(connections);
      return {
        userId: user.id,
        totalConnections: connections.length,
        uniquePoliticalViews: uniquePoliticalViews.size,
        diversityScore: connections.length > 0 ? uniquePoliticalViews.size / connections.length : 0,
      };
    });

    return {
      userDiversity: {
        politicalViews: this.calculateDistribution(politicalViews),
        locations: this.calculateDistribution(locations),
        interests: this.calculateDistribution(allInterests),
      },
      connectionDiversity: {
        averagePoliticalDiversity: politicalDiversity.reduce((sum, d) => sum + d.diversityScore, 0) / politicalDiversity.length,
        usersWithDiverseConnections: politicalDiversity.filter(d => d.diversityScore > 0.5).length,
        totalUsersWithConnections: politicalDiversity.filter(d => d.totalConnections > 0).length,
      },
    };
  }

  async getRevenueMetrics(queryDto: AnalyticsQueryDto) {
    const { dateFrom, dateTo } = queryDto;
    
    const startDate = dateFrom ? new Date(dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateTo ? new Date(dateTo) : new Date();

    // Note: These would be implemented when subscription and marketplace features are added
    // For now, return placeholder data
    return {
      dateRange: { startDate, endDate },
      metrics: {
        subscriptions: {
          total: 0,
          monthly: 0,
          yearly: 0,
          churn: 0,
        },
        marketplace: {
          totalRevenue: 0,
          commissionEarned: 0,
          totalTransactions: 0,
        },
        ads: {
          totalRevenue: 0,
          impressions: 0,
          clicks: 0,
        },
      },
    };
  }

  async getContentModerationMetrics(queryDto: AnalyticsQueryDto) {
    const { dateFrom, dateTo } = queryDto;
    
    const startDate = dateFrom ? new Date(dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateTo ? new Date(dateTo) : new Date();

    const [
      reports,
      moderationActions,
      userReports,
    ] = await Promise.all([
      this.prisma.report.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, type: true, status: true },
      }),
      this.prisma.moderationAction.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, action: true, severity: true },
      }),
      this.prisma.userReport.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true, status: true, contentType: true },
      }),
    ]);

    return {
      dateRange: { startDate, endDate },
      metrics: {
        reports: {
          total: reports.length,
          byType: this.calculateDistribution(reports.map(r => r.type)),
          byStatus: this.calculateDistribution(reports.map(r => r.status)),
        },
        moderationActions: {
          total: moderationActions.length,
          byAction: this.calculateDistribution(moderationActions.map(a => a.action)),
          bySeverity: this.calculateDistribution(moderationActions.map(a => a.severity)),
        },
        userReports: {
          total: userReports.length,
          byStatus: this.calculateDistribution(userReports.map(r => r.status)),
          byContentType: this.calculateDistribution(userReports.map(r => r.contentType)),
        },
      },
    };
  }

  async getSupportMetrics(queryDto: AnalyticsQueryDto) {
    const { dateFrom, dateTo } = queryDto;
    
    const startDate = dateFrom ? new Date(dateFrom) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateTo ? new Date(dateTo) : new Date();

    const tickets = await this.prisma.supportTicket.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      select: {
        createdAt: true,
        status: true,
        priority: true,
        category: true,
        resolvedAt: true,
        closedAt: true,
      },
    });

    const avgResolutionTime = tickets
      .filter(t => t.resolvedAt)
      .reduce((sum, t) => {
        const resolutionTime = t.resolvedAt.getTime() - t.createdAt.getTime();
        return sum + resolutionTime;
      }, 0) / tickets.filter(t => t.resolvedAt).length;

    return {
      dateRange: { startDate, endDate },
      metrics: {
        tickets: {
          total: tickets.length,
          open: tickets.filter(t => t.status === 'OPEN').length,
          inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
          resolved: tickets.filter(t => t.status === 'RESOLVED').length,
          closed: tickets.filter(t => t.status === 'CLOSED').length,
        },
        byPriority: this.calculateDistribution(tickets.map(t => t.priority)),
        byCategory: this.calculateDistribution(tickets.map(t => t.category)),
        byStatus: this.calculateDistribution(tickets.map(t => t.status)),
        averageResolutionTime: avgResolutionTime ? Math.round(avgResolutionTime / (1000 * 60 * 60)) : 0, // hours
      },
    };
  }

  private calculateDistribution(items: string[]) {
    const counts = items.reduce((acc, item) => {
      acc[item] = (acc[item] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = items.length;
    return Object.entries(counts).map(([key, count]) => ({
      key,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
  }

  private formatDateFromGroupBy(item: any, period: string): string {
    const { year, month, day, hour, week } = item;
    
    switch (period) {
      case 'hourly':
        return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')} ${hour.toString().padStart(2, '0')}:00`;
      case 'daily':
        return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      case 'weekly':
        return `${year}-W${week.toString().padStart(2, '0')}`;
      case 'monthly':
        return `${year}-${month.toString().padStart(2, '0')}`;
      default:
        return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    }
  }
}
