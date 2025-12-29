import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(HttpExceptionFilter.name);

	catch(exception: unknown, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();

		// Déterminer le status code
		const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

		// Extraire le message
		const message = exception instanceof HttpException ? exception.message : 'Une erreur interne est survenue';

		// Extraire les détails (validation errors, etc.)
		const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;

		// Format standardisé
		const errorResponse = {
			statusCode: status,
			timestamp: new Date().toISOString(),
			path: request.url,
			method: request.method,
			message,
			...(typeof exceptionResponse === 'object' && exceptionResponse !== null ? exceptionResponse : {}),
			// Stack trace uniquement en développement
			...(process.env.NODE_ENV === 'development' && {
				stack: exception instanceof Error ? exception.stack : undefined
			})
		};

		// Logging selon la sévérité
		if (status >= 500) {
			this.logger.error(`${request.method} ${request.url}`, exception instanceof Error ? exception.stack : exception);
		} else if (status >= 400) {
			this.logger.warn(`${request.method} ${request.url} - ${message}`);
		}

		response.status(status).json(errorResponse);
	}
}
