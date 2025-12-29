import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Request } from 'express';

interface ErrorWithStatus {
	status?: number;
	message?: string;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
	private readonly logger = new Logger(LoggingInterceptor.name);
	private readonly sensitiveFields = [
		'password',
		'token',
		'accessToken',
		'refreshToken',
		'apiKey',
		'secret',
		'authorization',
		'creditCard',
		'cvv'
	];

	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const request = context.switchToHttp().getRequest<Request>();
		const { method, url } = request;
		const body = request.body as Record<string, unknown> | undefined;
		const now = Date.now();

		this.logger.log(`📥 Incoming Request: ${method} ${url}`);

		// Logger le body (sauf en production)
		if (process.env.NODE_ENV !== 'production' && body && Object.keys(body).length > 0) {
			const sanitizedBody = this.sanitizeObject(body);
			this.logger.debug(`📦 Request Body: ${JSON.stringify(sanitizedBody)}`);
		}

		// Logger les headers sensibles (sauf en production)
		if (process.env.NODE_ENV !== 'production' && request.headers.authorization) {
			this.logger.debug(`🔑 Authorization: ***REDACTED***`);
		}

		return next.handle().pipe(
			tap({
				next: () => {
					const responseTime = Date.now() - now;
					this.logger.log(`📤 Response: ${method} ${url} - ${responseTime}ms - Status: 200`);
				},
				error: (error: ErrorWithStatus) => {
					const responseTime = Date.now() - now;
					const status = error.status ?? 500;
					const message = error.message ?? 'Internal Server Error';
					this.logger.error(`❌ Error: ${method} ${url} - ${responseTime}ms - Status: ${status} - Message: ${message}`);
				}
			})
		);
	}

	/**
	 * Masque les champs sensibles dans un objet
	 */
	private sanitizeObject(obj: Record<string, unknown>): Record<string, unknown> {
		const sanitized: Record<string, unknown> = {};

		for (const [key, value] of Object.entries(obj)) {
			const lowerKey = key.toLowerCase();

			// Vérifier si le champ est sensible
			if (this.sensitiveFields.some((field) => lowerKey.includes(field))) {
				sanitized[key] = '***REDACTED***';
			} else if (value && typeof value === 'object' && !Array.isArray(value)) {
				// Récursif pour les objets imbriqués
				sanitized[key] = this.sanitizeObject(value as Record<string, unknown>);
			} else if (Array.isArray(value)) {
				// Traiter les tableaux
				sanitized[key] = value.map((item: unknown) => {
					if (typeof item === 'object' && item !== null) {
						return this.sanitizeObject(item as Record<string, unknown>);
					}
					return item;
				});
			} else {
				sanitized[key] = value;
			}
		}

		return sanitized;
	}
}
