import { ExecutionContext, Injectable } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { Request } from 'express';
import { User } from '@prisma/client';

/**
 * Interface pour une requête Express avec l'utilisateur connecté
 */
interface RequestWithUser extends Request {
	user?: User;
}

/**
 * Cache interceptor personnalisé qui génère des clés de cache
 * incluant l'ID de l'utilisateur connecté
 *
 * ⚠️ SÉCURITÉ : Évite les fuites de données entre utilisateurs
 *
 * @example
 * // Sans cet interceptor (DANGEREUX) :
 * // User A : GET /tasks → Cache: "/tasks" → [tasks de A]
 * // User B : GET /tasks → Cache: "/tasks" → [tasks de A] ❌ FUITE !
 *
 * // Avec cet interceptor (SÉCURISÉ) :
 * // User A : GET /tasks → Cache: "/tasks-user-abc123" → [tasks de A]
 * // User B : GET /tasks → Cache: "/tasks-user-xyz789" → [tasks de B] ✅
 */
@Injectable()
export class HttpCacheInterceptor extends CacheInterceptor {
	/**
	 * Génère une clé de cache unique par utilisateur
	 * Format: {url}-user-{userId}
	 */
	trackBy(context: ExecutionContext): string | undefined {
		const request = context.switchToHttp().getRequest<RequestWithUser>();
		const { url, user } = request;

		// Si pas d'utilisateur connecté, utiliser la clé par défaut
		// (ex: routes publiques comme /health)
		if (!user?.id) {
			return super.trackBy(context);
		}

		// Générer une clé unique incluant l'ID de l'utilisateur
		// Exemple: "/tasks?status=OPEN&page=1-user-abc-123-uuid"

		return `${url}-user-${user.id}`;
	}
}
