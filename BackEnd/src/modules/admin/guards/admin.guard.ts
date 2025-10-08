import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    // Check if user has any admin role
    const adminRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.CONTENT_MODERATOR,
      UserRole.SUPPORT_AGENT,
      UserRole.FINANCIAL_MANAGER,
      UserRole.MARKETING_MANAGER,
      UserRole.ANALYST,
      UserRole.DEVELOPER,
    ];

    if (!adminRoles.includes(user.role)) {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Super admin access required');
    }

    return true;
  }
}

@Injectable()
export class ContentModeratorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.CONTENT_MODERATOR,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Content moderation access required');
    }

    return true;
  }
}

@Injectable()
export class FinancialManagerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.FINANCIAL_MANAGER,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Financial management access required');
    }

    return true;
  }
}

@Injectable()
export class SupportAgentGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.SUPPORT_AGENT,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Support access required');
    }

    return true;
  }
}

@Injectable()
export class MarketingManagerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.MARKETING_MANAGER,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Marketing access required');
    }

    return true;
  }
}

@Injectable()
export class AnalystGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.ANALYST,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Analytics access required');
    }

    return true;
  }
}

@Injectable()
export class DeveloperGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const allowedRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.ADMIN,
      UserRole.DEVELOPER,
    ];

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException('Developer access required');
    }

    return true;
  }
}
