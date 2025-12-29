import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Request } from 'express';

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
	private readonly logger = new Logger(PerformanceInterceptor.name);
	private readonly SLOW_REQUEST_THRESHOLD = 500; // ms

	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const request = context.switchToHttp().getRequest<Request>();
		const { method, url } = request;
		const startTime = Date.now();

		return next.handle().pipe(
			tap(() => {
				const responseTime = Date.now() - startTime;

				if (responseTime > this.SLOW_REQUEST_THRESHOLD) {
					this.logger.warn(`⚠️ SLOW REQUEST: ${method} ${url} - ${responseTime}ms`);
				}
			})
		);
	}
}
