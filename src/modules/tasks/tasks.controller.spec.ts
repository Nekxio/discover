import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Reflector } from '@nestjs/core';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TaskStatus } from '../../shared/constants';
import type { User } from '@prisma/client';

describe('TasksController', () => {
	let controller: TasksController;

	// ✅ Mock du service
	const mockTasksService = {
		getAllTasks: vi.fn(),
		getTaskById: vi.fn(),
		createTask: vi.fn(),
		updateTaskStatus: vi.fn(),
		deleteTask: vi.fn()
	};

	// ✅ Mock du CacheManager (pour HttpCacheInterceptor)
	const mockCacheManager = {
		get: vi.fn(),
		set: vi.fn(),
		del: vi.fn(),
		reset: vi.fn()
	};

	// ✅ Mock du Reflector (pour les metadata)
	const mockReflector = {
		get: vi.fn(),
		getAll: vi.fn(),
		getAllAndOverride: vi.fn(),
		getAllAndMerge: vi.fn()
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [TasksController],
			providers: [
				{
					provide: TasksService,
					useValue: mockTasksService
				},
				{
					provide: CACHE_MANAGER,
					useValue: mockCacheManager
				},
				{
					provide: Reflector,
					useValue: mockReflector
				}
			]
		}).compile();

		controller = module.get<TasksController>(TasksController);

		vi.clearAllMocks();
	});

	it('should be defined', () => {
		expect(controller).toBeDefined();
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de GET /tasks
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('GET /tasks', () => {
		it('should return paginated tasks', async () => {
			// ✅ Mock User Prisma (avec .id, pas .userId)
			const mockUser = { id: 'user-123' } as User;
			const mockFilter = { page: 1, limit: 10 };
			const mockResult = {
				data: [
					{
						id: 'task-1',
						title: 'Task 1',
						description: 'Desc 1',
						status: TaskStatus.OPEN,
						userId: 'user-123',
						createdAt: new Date(),
						updatedAt: new Date()
					}
				],
				total: 1,
				page: 1,
				limit: 10,
				totalPages: 1
			};

			mockTasksService.getAllTasks.mockResolvedValue(mockResult);

			// ✅ Appeler getAllTasks (pas getTasks)
			const result = await controller.getAllTasks(mockFilter, mockUser);

			expect(result).toEqual(mockResult);
			expect(mockTasksService.getAllTasks).toHaveBeenCalledWith(mockFilter, mockUser.id);
		});

		it('should pass filter parameters to service', async () => {
			const mockUser = { id: 'user-123' } as User;
			const mockFilter = {
				status: TaskStatus.DONE,
				search: 'urgent',
				page: 2,
				limit: 20
			};

			mockTasksService.getAllTasks.mockResolvedValue({
				data: [],
				total: 0,
				page: 2,
				limit: 20,
				totalPages: 0
			});

			await controller.getAllTasks(mockFilter, mockUser);

			expect(mockTasksService.getAllTasks).toHaveBeenCalledWith(mockFilter, mockUser.id);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de GET /tasks/:id
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('GET /tasks/:id', () => {
		it('should return a task by id', async () => {
			const mockUser = { id: 'user-123' } as User;
			const taskId = 'task-123';
			const mockTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test Description',
				status: TaskStatus.OPEN,
				userId: 'user-123',
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockTasksService.getTaskById.mockResolvedValue(mockTask);

			const result = await controller.getTaskById(taskId, mockUser);

			expect(result).toEqual(mockTask);
			expect(mockTasksService.getTaskById).toHaveBeenCalledWith(taskId, mockUser.id);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de POST /tasks
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('POST /tasks', () => {
		it('should create a new task', async () => {
			const mockUser = { id: 'user-123' } as User;
			const createDto = {
				title: 'New Task',
				description: 'New Description'
			};
			const mockCreatedTask = {
				id: 'task-new',
				...createDto,
				status: TaskStatus.OPEN,
				userId: 'user-123',
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockTasksService.createTask.mockResolvedValue(mockCreatedTask);

			const result = await controller.createTask(createDto, mockUser);

			expect(result).toEqual(mockCreatedTask);
			expect(mockTasksService.createTask).toHaveBeenCalledWith(createDto, mockUser.id);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de PATCH /tasks/:id/status
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('PATCH /tasks/:id/status', () => {
		it('should update task status', async () => {
			const mockUser = { id: 'user-123' } as User;
			const taskId = 'task-123';
			const updateDto = { status: TaskStatus.IN_PROGRESS };
			const mockUpdatedTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test',
				status: TaskStatus.IN_PROGRESS,
				userId: 'user-123',
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockTasksService.updateTaskStatus.mockResolvedValue(mockUpdatedTask);

			const result = await controller.updateTaskStatus(taskId, updateDto, mockUser);

			expect(result).toEqual(mockUpdatedTask);
			expect(mockTasksService.updateTaskStatus).toHaveBeenCalledWith(taskId, updateDto.status, mockUser.id);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de DELETE /tasks/:id
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('DELETE /tasks/:id', () => {
		it('should delete a task', async () => {
			const mockUser = { id: 'user-123' } as User;
			const taskId = 'task-123';

			mockTasksService.deleteTask.mockResolvedValue(undefined);

			await controller.deleteTask(taskId, mockUser);

			expect(mockTasksService.deleteTask).toHaveBeenCalledWith(taskId, mockUser.id);
		});
	});
});
