import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';
import { PerformanceInterceptor } from './shared/interceptors/performance.interceptor';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { useContainer } from 'class-validator';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { createBullBoard } from '@bull-board/api';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { ExpressAdapter } from '@bull-board/express';
import type { Queue } from 'bull';
import { QUEUE_NAMES } from './modules/emails/constants/queue-names';

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule);

	useContainer(app.select(AppModule), { fallbackOnErrors: true });

	// ✅ Servir les fichiers uploadés en statique
	app.useStaticAssets(join(__dirname, '..', 'uploads'), {
		prefix: '/uploads/' // Accessible via http://localhost:3000/uploads/fichier.jpg
	});

	app.useGlobalFilters(new HttpExceptionFilter());

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true
		})
	);

	app.useGlobalInterceptors(
		new LoggingInterceptor(),
		new PerformanceInterceptor(),
		new ClassSerializerInterceptor(app.get(Reflector))
	);

	const reflector = app.get(Reflector);
	app.useGlobalGuards(new JwtAuthGuard(reflector));

	const emailQueue = app.get<Queue>(`BullQueue_${QUEUE_NAMES.EMAILS}`);

	const serverAdapter = new ExpressAdapter();
	serverAdapter.setBasePath('/admin/queues');

	createBullBoard({
		queues: [new BullAdapter(emailQueue)],
		serverAdapter: serverAdapter
	});

	app.use('/admin/queues', serverAdapter.getRouter());

	// Swagger configuration
	const config = new DocumentBuilder()
		.setTitle('Tasks API')
		.setDescription('API for managing tasks')
		.setVersion('1.0')
		.addBearerAuth()
		.addServer('http://localhost:3000', 'Local server')
		.addTag('Tasks', 'Gestion des tâches')
		.addTag('Users', 'Gestion des users')
		.addTag('Auth', "Endpoints de l'authentification")
		.build();

	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup('api', app, document);

	await app.listen(process.env.PORT ?? 3000);
	console.log(`🚀 Application running on: http://localhost:3000`);
	console.log(`📚 Swagger documentation: http://localhost:3000/api`);
	console.log(`📁 Uploads accessible at: http://localhost:3000/uploads/`);
	console.log(`📊 Bull Board dashboard: http://localhost:3000/admin/queues`);
}
void bootstrap();
