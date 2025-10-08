import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportResponseDto } from './dto/report-response.dto';
import { ReportType } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async createReport(userId: string, createDto: CreateReportDto): Promise<ReportResponseDto> {
    const { reportedId, type, description } = createDto;

    // Check if user is trying to report themselves
    if (reportedId === userId) {
      throw new ConflictException('Cannot report yourself');
    }

    // Check if user exists
    const reportedUser = await this.prisma.user.findUnique({
      where: { id: reportedId },
    });

    if (!reportedUser) {
      throw new NotFoundException('Reported user not found');
    }

    // Check if user has already reported this person
    const existingReport = await this.prisma.report.findFirst({
      where: {
        reporterId: userId,
        reportedId,
        status: 'PENDING',
      },
    });

    if (existingReport) {
      throw new ConflictException('You have already reported this user');
    }

    const report = await this.prisma.report.create({
      data: {
        reporterId: userId,
        reportedId,
        type,
        description,
        status: 'PENDING',
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return this.formatReportResponse(report);
  }

  async getReports(
    userId?: string,
    status?: string,
    type?: ReportType,
    limit: number = 20,
    offset: number = 0,
  ): Promise<ReportResponseDto[]> {
    const where: any = {};

    if (userId) {
      where.OR = [
        { reporterId: userId },
        { reportedId: userId },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const reports = await this.prisma.report.findMany({
      where,
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return reports.map(report => this.formatReportResponse(report));
  }

  async getReportById(reportId: string): Promise<ReportResponseDto> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return this.formatReportResponse(report);
  }

  async updateReport(reportId: string, updateDto: UpdateReportDto): Promise<ReportResponseDto> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: updateDto,
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return this.formatReportResponse(updatedReport);
  }

  async getReportStats() {
    const [total, pending, resolved, dismissed] = await Promise.all([
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.report.count({ where: { status: 'RESOLVED' } }),
      this.prisma.report.count({ where: { status: 'DISMISSED' } }),
    ]);

    const byType = await this.prisma.report.groupBy({
      by: ['type'],
      _count: { type: true },
    });

    return {
      total,
      pending,
      resolved,
      dismissed,
      byType: byType.reduce((acc, item) => {
        acc[item.type] = item._count.type;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  async getUserReportStats(userId: string) {
    const [reportsMade, reportsReceived] = await Promise.all([
      this.prisma.report.count({
        where: { reporterId: userId },
      }),
      this.prisma.report.count({
        where: { reportedId: userId },
      }),
    ]);

    return {
      reportsMade,
      reportsReceived,
    };
  }

  async getReportsByUser(userId: string, limit: number = 20, offset: number = 0): Promise<ReportResponseDto[]> {
    const reports = await this.prisma.report.findMany({
      where: { reportedId: userId },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return reports.map(report => this.formatReportResponse(report));
  }

  async resolveReport(reportId: string, action: string, moderatorId: string): Promise<ReportResponseDto> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    // Update report status
    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'RESOLVED',
        updatedAt: new Date(),
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        reported: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Take action based on report type and severity
    await this.takeActionOnReport(report, action, moderatorId);

    return this.formatReportResponse(updatedReport);
  }

  private async takeActionOnReport(report: any, action: string, moderatorId: string): Promise<void> {
    switch (action) {
      case 'warn':
        // Send warning to user
        await this.sendWarningToUser(report.reportedId, report.type);
        break;
      case 'suspend':
        // Suspend user account temporarily
        await this.suspendUser(report.reportedId, 7); // 7 days
        break;
      case 'ban':
        // Permanently ban user
        await this.banUser(report.reportedId);
        break;
      case 'no_action':
        // No action taken
        break;
      default:
        break;
    }
  }

  private async sendWarningToUser(userId: string, reportType: ReportType): Promise<void> {
    // This would typically send an email or notification
    console.log(`Warning sent to user ${userId} for ${reportType}`);
  }

  private async suspendUser(userId: string, days: number): Promise<void> {
    const suspendUntil = new Date();
    suspendUntil.setDate(suspendUntil.getDate() + days);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        // Add suspension fields to user model if needed
      },
    });
  }

  private async banUser(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        // Add ban fields to user model if needed
      },
    });
  }

  private formatReportResponse(report: any): ReportResponseDto {
    return {
      id: report.id,
      reporter: report.reporter,
      reported: report.reported,
      type: report.type,
      description: report.description,
      status: report.status,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}
