import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardOverview() {
    const [
      totalUsers,
      activeUsers,
      totalConnections,
      totalActivities,
      totalReports,
      totalSupportTickets,
      recentUsers,
      recentActivities,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.connection.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.activity.count(),
      this.prisma.report.count(),
      this.prisma.supportTicket.count(),
      this.prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        },
      }),
      this.prisma.activity.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          createdBy: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      overview: {
        totalUsers,
        activeUsers,
        totalConnections,
        totalActivities,
        totalReports,
        totalSupportTickets,
      },
      recent: {
        users: recentUsers,
        activities: recentActivities,
      },
    };
  }

  async getSystemHealth() {
    // Check database connectivity
    const dbHealth = await this.checkDatabaseHealth();
    
    // Check Redis connectivity (placeholder)
    const redisHealth = { status: 'healthy', responseTime: 10 };
    
    // Check external services (placeholder)
    const externalServices = {
      email: { status: 'healthy', responseTime: 50 },
      sms: { status: 'healthy', responseTime: 30 },
      ai: { status: 'healthy', responseTime: 100 },
    };

    return {
      database: dbHealth,
      redis: redisHealth,
      externalServices,
      overall: 'healthy',
      timestamp: new Date(),
    };
  }

  private async checkDatabaseHealth() {
    try {
      const start = Date.now();
      await this.prisma.user.count();
      const responseTime = Date.now() - start;
      
      return {
        status: 'healthy',
        responseTime,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
      };
    }
  }
}
