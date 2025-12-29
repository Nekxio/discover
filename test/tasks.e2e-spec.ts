import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/shared/services/prisma.service';
import { useContainer } from 'class-validator';
import { JwtAuthGuard } from '../src/shared/guards/jwt-auth.guard';
import { Reflector } from '@nestjs/core';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';

describe('Tasks API (E2E)', () => {
	let app: INestApplication;
	let prisma: PrismaService;
	let authToken: string;
	let userId: string;
	let createdTaskId: string;

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule]
		})
			.overrideProvider('CACHE_MANAGER')
			.useValue({
				get: () => undefined,
				set: () => undefined,
				del: () => undefined
			})
			.compile();

		app = moduleFixture.createNestApplication();

		useContainer(app.select(AppModule), { fallbackOnErrors: true });
		app.useGlobalFilters(new HttpExceptionFilter());

		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true
			})
		);

		const reflector = app.get(Reflector);
		app.useGlobalGuards(new JwtAuthGuard(reflector));

		await app.init();

		prisma = app.get<PrismaService>(PrismaService);

		await prisma.task.deleteMany();
		await prisma.user.deleteMany();

		const registerResponse = await request(app.getHttpServer()).post('/auth/register').send({
			email: 'admin-e2e@example.com',
			password: 'Admin123!',
			passwordConfirm: 'Admin123!',
			firstName: 'Admin',
			lastName: 'Test',
			role: 'ADMIN'
		});

		if (registerResponse.status !== 201) {
			console.error('Register failed:', registerResponse.body);
			throw new Error(`Failed to register test user: ${JSON.stringify(registerResponse.body)}`);
		}

		authToken = registerResponse.body.access_token;
		userId = registerResponse.body.user.id;
	});

	afterAll(async () => {
		await prisma.task.deleteMany();
		await prisma.user.deleteMany();
		await app.close();
	});

	describe('POST /tasks', () => {
		it('should create a new task', async () => {
			const response = await request(app.getHttpServer())
				.post('/tasks')
				.set('Authorization', `Bearer ${authToken}`)
				.send({
					title: 'Test Task E2E',
					description: 'Test Description E2E'
				})
				.expect(201);

			expect(response.body).toMatchObject({
				title: 'Test task e2e',
				description: 'Test Description E2E',
				status: 'OPEN'
			});

			expect(response.body).toHaveProperty('id');
			createdTaskId = response.body.id;
		});

		it('should return 401 if not authenticated', async () => {
			await request(app.getHttpServer())
				.post('/tasks')
				.send({
					title: 'Test Task',
					description: 'Test Description'
				})
				.expect(401);
		});

		it('should return 400 if title is missing', async () => {
			await request(app.getHttpServer())
				.post('/tasks')
				.set('Authorization', `Bearer ${authToken}`)
				.send({
					description: 'Test Description'
				})
				.expect(400);
		});
	});

	describe('GET /tasks', () => {
		it('should return paginated tasks', async () => {
			const response = await request(app.getHttpServer())
				.get('/tasks')
				.set('Authorization', `Bearer ${authToken}`)
				.expect(200);

			expect(response.body).toHaveProperty('data');
			expect(response.body).toHaveProperty('total');
			expect(Array.isArray(response.body.data)).toBe(true);
		});

		it('should filter by status', async () => {
			const response = await request(app.getHttpServer())
				.get('/tasks?status=OPEN')
				.set('Authorization', `Bearer ${authToken}`)
				.expect(200);

			if (response.body.data.length > 0) {
				expect(response.body.data.every((task: any) => task.status === 'OPEN')).toBe(true);
			}
		});
	});

	describe('GET /tasks/:id', () => {
		it('should return a task by id', async () => {
			const response = await request(app.getHttpServer())
				.get(`/tasks/${createdTaskId}`)
				.set('Authorization', `Bearer ${authToken}`)
				.expect(200);

			expect(response.body.id).toBe(createdTaskId);
		});

		it('should return 404 if task not found', async () => {
			await request(app.getHttpServer())
				.get('/tasks/00000000-0000-0000-0000-000000000000')
				.set('Authorization', `Bearer ${authToken}`)
				.expect(404);
		});
	});

	describe('PATCH /tasks/:id/status', () => {
		it('should update task status (ADMIN only)', async () => {
			const response = await request(app.getHttpServer())
				.patch(`/tasks/${createdTaskId}/status`)
				.set('Authorization', `Bearer ${authToken}`)
				.send({ status: 'IN_PROGRESS' })
				.expect(200);

			expect(response.body.status).toBe('IN_PROGRESS');
		});

		it('should return 400 for invalid status', async () => {
			await request(app.getHttpServer())
				.patch(`/tasks/${createdTaskId}/status`)
				.set('Authorization', `Bearer ${authToken}`)
				.send({ status: 'INVALID_STATUS' })
				.expect(400);
		});
	});

	describe('DELETE /tasks/:id', () => {
		it('should delete a task', async () => {
			await request(app.getHttpServer())
				.delete(`/tasks/${createdTaskId}`)
				.set('Authorization', `Bearer ${authToken}`)
				.expect(204);

			await request(app.getHttpServer())
				.get(`/tasks/${createdTaskId}`)
				.set('Authorization', `Bearer ${authToken}`)
				.expect(404);
		});
	});
});
