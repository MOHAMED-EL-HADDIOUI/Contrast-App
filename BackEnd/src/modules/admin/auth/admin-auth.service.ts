import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../../common/database/prisma.service';
import { AdminLoginDto, AdminCreateDto, AdminUpdateDto } from '../dto/admin.dto';
import * as bcrypt from 'bcrypt';
import { AdminActionType, AuditLogLevel } from '@prisma/client';

@Injectable()
export class AdminAuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: AdminLoginDto, ipAddress?: string, userAgent?: string) {
    const { email, password, twoFactorCode } = loginDto;

    // Find admin user
    const adminUser = await this.prisma.adminUser.findFirst({
      where: {
        user: { email },
        isActive: true,
      },
      include: {
        user: true,
      },
    });

    if (!adminUser) {
      await this.logAuditEvent(null, AdminActionType.LOGIN_FAILED, 'admin', null, {
        email,
        reason: 'Admin user not found',
      }, ipAddress, userAgent, AuditLogLevel.WARNING);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, adminUser.user.password);
    if (!isPasswordValid) {
      await this.logAuditEvent(adminUser.id, AdminActionType.LOGIN_FAILED, 'admin', adminUser.id, {
        reason: 'Invalid password',
      }, ipAddress, userAgent, AuditLogLevel.WARNING);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check IP whitelist if configured
    if (adminUser.ipWhitelist.length > 0 && ipAddress) {
      const isIpAllowed = adminUser.ipWhitelist.some(ip => 
        ip === ipAddress || ip.endsWith('*') && ipAddress.startsWith(ip.slice(0, -1))
      );
      if (!isIpAllowed) {
        await this.logAuditEvent(adminUser.id, AdminActionType.LOGIN_FAILED, 'admin', adminUser.id, {
          reason: 'IP address not whitelisted',
          ipAddress,
        }, ipAddress, userAgent, AuditLogLevel.ERROR);
        throw new ForbiddenException('Access denied from this IP address');
      }
    }

    // Check 2FA if enabled
    if (adminUser.twoFactorEnabled) {
      if (!twoFactorCode) {
        throw new UnauthorizedException('Two-factor authentication required');
      }
      // TODO: Implement 2FA verification
      // const isValid2FA = await this.verify2FA(adminUser.twoFactorSecret, twoFactorCode);
      // if (!isValid2FA) {
      //   throw new UnauthorizedException('Invalid two-factor authentication code');
      // }
    }

    // Update login statistics
    await this.prisma.adminUser.update({
      where: { id: adminUser.id },
      data: {
        lastLoginAt: new Date(),
        loginCount: { increment: 1 },
        failedLoginCount: 0,
      },
    });

    // Generate JWT token
    const payload = {
      sub: adminUser.id,
      email: adminUser.user.email,
      role: adminUser.role,
      permissions: adminUser.permissions,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '8h', // Shorter expiry for admin tokens
    });

    // Log successful login
    await this.logAuditEvent(adminUser.id, AdminActionType.LOGIN_SUCCESS, 'admin', adminUser.id, {
      role: adminUser.role,
    }, ipAddress, userAgent, AuditLogLevel.INFO);

    return {
      accessToken,
      admin: {
        id: adminUser.id,
        email: adminUser.user.email,
        firstName: adminUser.user.firstName,
        lastName: adminUser.user.lastName,
        role: adminUser.role,
        permissions: adminUser.permissions,
        twoFactorEnabled: adminUser.twoFactorEnabled,
        lastLoginAt: adminUser.lastLoginAt,
      },
    };
  }

  async createAdmin(createDto: AdminCreateDto, createdBy: string) {
    const { email, password, role, permissions, ipWhitelist } = createDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // Check if user is already an admin
      const existingAdmin = await this.prisma.adminUser.findUnique({
        where: { userId: existingUser.id },
      });

      if (existingAdmin) {
        throw new ForbiddenException('User is already an admin');
      }

      // Create admin user for existing user
      const adminUser = await this.prisma.adminUser.create({
        data: {
          userId: existingUser.id,
          role,
          permissions: permissions || {},
          ipWhitelist: ipWhitelist || [],
          createdBy,
        },
        include: {
          user: true,
        },
      });

      await this.logAuditEvent(createdBy, AdminActionType.USER_CREATED, 'admin', adminUser.id, {
        email,
        role,
      });

      return adminUser;
    } else {
      // Create new user and admin
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await this.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          username: email.split('@')[0], // Use email prefix as username
          firstName: createDto.firstName || 'Admin',
          lastName: createDto.lastName || 'User',
          dateOfBirth: new Date('1990-01-01'), // Default date
          location: 'Unknown',
          politicalView: 'APOLITICAL',
          interests: [],
          role: 'ADMIN',
        },
      });

      const adminUser = await this.prisma.adminUser.create({
        data: {
          userId: user.id,
          role,
          permissions: permissions || {},
          ipWhitelist: ipWhitelist || [],
          createdBy,
        },
        include: {
          user: true,
        },
      });

      await this.logAuditEvent(createdBy, AdminActionType.USER_CREATED, 'admin', adminUser.id, {
        email,
        role,
      });

      return adminUser;
    }
  }

  async updateAdmin(adminId: string, updateDto: AdminUpdateDto, updatedBy: string) {
    const { role, permissions, ipWhitelist, isActive } = updateDto;

    const adminUser = await this.prisma.adminUser.update({
      where: { id: adminId },
      data: {
        role,
        permissions,
        ipWhitelist,
        isActive,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });

    await this.logAuditEvent(updatedBy, AdminActionType.USER_UPDATED, 'admin', adminId, {
      role,
      permissions,
      isActive,
    });

    return adminUser;
  }

  async deleteAdmin(adminId: string, deletedBy: string) {
    const adminUser = await this.prisma.adminUser.findUnique({
      where: { id: adminId },
      include: { user: true },
    });

    if (!adminUser) {
      throw new ForbiddenException('Admin user not found');
    }

    // Soft delete by deactivating
    await this.prisma.adminUser.update({
      where: { id: adminId },
      data: { isActive: false },
    });

    await this.logAuditEvent(deletedBy, AdminActionType.USER_DELETED, 'admin', adminId, {
      email: adminUser.user.email,
    });

    return { message: 'Admin user deactivated successfully' };
  }

  async getAdminProfile(adminId: string) {
    return this.prisma.adminUser.findUnique({
      where: { id: adminId },
      include: {
        user: true,
        auditLogs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async getAllAdmins() {
    return this.prisma.adminUser.findMany({
      where: { isActive: true },
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async enable2FA(adminId: string) {
    // TODO: Implement 2FA setup
    // Generate secret and QR code
    const secret = 'temp-secret'; // Replace with actual 2FA secret generation
    
    await this.prisma.adminUser.update({
      where: { id: adminId },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: secret,
      },
    });

    await this.logAuditEvent(adminId, AdminActionType.PERMISSION_GRANTED, 'admin', adminId, {
      action: '2FA enabled',
    });

    return { secret, qrCode: 'temp-qr-code' }; // Return QR code for setup
  }

  async disable2FA(adminId: string) {
    await this.prisma.adminUser.update({
      where: { id: adminId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    await this.logAuditEvent(adminId, AdminActionType.PERMISSION_REVOKED, 'admin', adminId, {
      action: '2FA disabled',
    });

    return { message: 'Two-factor authentication disabled' };
  }

  private async logAuditEvent(
    adminId: string | null,
    action: AdminActionType,
    resource: string,
    resourceId: string | null,
    details: any,
    ipAddress?: string,
    userAgent?: string,
    level: AuditLogLevel = AuditLogLevel.INFO,
  ) {
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action,
        resource,
        resourceId,
        details,
        ipAddress,
        userAgent,
        level,
      },
    });
  }
}
