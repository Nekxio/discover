import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import type { Request } from 'express';
import { User, UserRole } from '@prisma/client';

interface RequestWithUser extends Request {
	user: User;
}

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass()
		]);

		if (!requiredRoles) {
			return true;
		}

		const request = context.switchToHttp().getRequest<RequestWithUser>();
		const user = request.user;

		if (!user) {
			throw new ForbiddenException('Utilisateur non authentifié');
		}

		const hasRole = requiredRoles.includes(user.role);

		if (!hasRole) {
			throw new ForbiddenException(`Accès refusé. Rôles requis: ${requiredRoles.join(', ')}`);
		}

		return true;
	}
}
