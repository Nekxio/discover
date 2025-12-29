import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../../shared/services/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { TaskStatus } from '../../shared/constants';
import { TaskNotFoundException } from './exceptions/task-not-found.exception';
import { BadRequestException } from '@nestjs/common';

describe('TasksService', () => {
	let service: TasksService;

	const mockPrismaService = {
		task: {
			count: vi.fn(),
			findMany: vi.fn(),
			findFirst: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn()
		}
	};

	const mockEventEmitter = {
		emit: vi.fn()
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				TasksService,
				{ provide: PrismaService, useValue: mockPrismaService },
				{ provide: EventEmitter2, useValue: mockEventEmitter }
			]
		}).compile();

		service = module.get<TasksService>(TasksService);

		vi.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de getAllTasks()
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('getAllTasks', () => {
		const userId = 'user-123';

		it('should return paginated tasks', async () => {
			// Arrange
			const mockTasks = [
				{
					id: 'task-1',
					title: 'Task 1',
					description: 'Description 1',
					status: TaskStatus.OPEN,
					userId,
					createdAt: new Date(),
					updatedAt: new Date()
				}
			];

			mockPrismaService.task.count.mockResolvedValue(1);
			mockPrismaService.task.findMany.mockResolvedValue(mockTasks);

			// Act
			const result = await service.getAllTasks({ page: 1, limit: 10 }, userId);

			// Assert
			expect(result).toEqual({
				data: mockTasks,
				total: 1,
				page: 1,
				limit: 10,
				totalPages: 1
			});

			expect(mockPrismaService.task.count).toHaveBeenCalledWith({
				where: { userId }
			});

			expect(mockPrismaService.task.findMany).toHaveBeenCalledWith({
				where: { userId },
				skip: 0,
				take: 10,
				orderBy: { createdAt: 'desc' }
			});
		});

		it('should throw BadRequestException if page < 1', async () => {
			await expect(service.getAllTasks({ page: 0, limit: 10 }, userId)).rejects.toThrow(BadRequestException);
		});

		it('should filter by status', async () => {
			mockPrismaService.task.count.mockResolvedValue(0);
			mockPrismaService.task.findMany.mockResolvedValue([]);

			await service.getAllTasks({ status: TaskStatus.DONE, page: 1, limit: 10 }, userId);

			expect(mockPrismaService.task.count).toHaveBeenCalledWith({
				where: { userId, status: TaskStatus.DONE }
			});
		});

		it('should filter by search text', async () => {
			mockPrismaService.task.count.mockResolvedValue(0);
			mockPrismaService.task.findMany.mockResolvedValue([]);

			await service.getAllTasks({ search: 'urgent', page: 1, limit: 10 }, userId);

			expect(mockPrismaService.task.count).toHaveBeenCalledWith({
				where: {
					userId,
					title: {
						contains: 'urgent',
						mode: 'insensitive'
					}
				}
			});
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de getTaskById()
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('getTaskById', () => {
		const userId = 'user-123';
		const taskId = 'task-123';

		it('should return a task if found', async () => {
			const mockTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test Description',
				status: TaskStatus.OPEN,
				userId,
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockPrismaService.task.findFirst.mockResolvedValue(mockTask);

			const result = await service.getTaskById(taskId, userId);

			expect(result).toEqual(mockTask);
			expect(mockPrismaService.task.findFirst).toHaveBeenCalledWith({
				where: { id: taskId, userId }
			});
		});

		it('should throw TaskNotFoundException if task not found', async () => {
			mockPrismaService.task.findFirst.mockResolvedValue(null);

			await expect(service.getTaskById(taskId, userId)).rejects.toThrow(TaskNotFoundException);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de createTask()
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('createTask', () => {
		const userId = 'user-123';

		it('should create a new task', async () => {
			const createDto = {
				title: 'New Task',
				description: 'New Description'
			};

			const mockCreatedTask = {
				id: 'task-new',
				...createDto,
				status: TaskStatus.OPEN,
				userId,
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockPrismaService.task.create.mockResolvedValue(mockCreatedTask);

			const result = await service.createTask(createDto, userId);

			expect(result).toEqual(mockCreatedTask);
			expect(mockPrismaService.task.create).toHaveBeenCalledWith({
				data: {
					title: createDto.title,
					description: createDto.description,
					status: TaskStatus.OPEN,
					userId
				}
			});
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de deleteTask()
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('deleteTask', () => {
		const userId = 'user-123';
		const taskId = 'task-123';

		it('should delete a task', async () => {
			const mockTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test',
				status: TaskStatus.OPEN,
				userId,
				createdAt: new Date(),
				updatedAt: new Date()
			};

			mockPrismaService.task.findFirst.mockResolvedValue(mockTask);
			mockPrismaService.task.delete.mockResolvedValue(mockTask);

			await service.deleteTask(taskId, userId);

			expect(mockPrismaService.task.delete).toHaveBeenCalledWith({
				where: { id: taskId }
			});
		});

		it('should throw TaskNotFoundException if task not found', async () => {
			mockPrismaService.task.findFirst.mockResolvedValue(null);

			await expect(service.deleteTask(taskId, userId)).rejects.toThrow(TaskNotFoundException);
		});
	});

	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
	// 📦 Tests de updateTaskStatus()
	// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

	describe('updateTaskStatus', () => {
		const userId = 'user-123';
		const taskId = 'task-123';

		it('should update task status to IN_PROGRESS', async () => {
			const mockTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test',
				status: TaskStatus.OPEN,
				userId,
				createdAt: new Date(),
				updatedAt: new Date()
			};

			const mockUpdatedTask = {
				...mockTask,
				status: TaskStatus.IN_PROGRESS,
				user: {
					id: userId,
					email: 'test@example.com',
					firstName: 'Test',
					lastName: 'User',
					role: 'USER',
					avatarUrl: null,
					password: 'hashed',
					createdAt: new Date(),
					updatedAt: new Date()
				}
			};

			mockPrismaService.task.findFirst.mockResolvedValue(mockTask);
			mockPrismaService.task.update.mockResolvedValue(mockUpdatedTask);

			const result = await service.updateTaskStatus(taskId, TaskStatus.IN_PROGRESS, userId);

			expect(result.status).toBe(TaskStatus.IN_PROGRESS);
			expect(mockEventEmitter.emit).not.toHaveBeenCalled();
		});

		it('should emit task.completed event when status is DONE', async () => {
			const mockTask = {
				id: taskId,
				title: 'Test Task',
				description: 'Test',
				status: TaskStatus.IN_PROGRESS,
				userId,
				createdAt: new Date(),
				updatedAt: new Date()
			};

			const mockUpdatedTask = {
				...mockTask,
				status: TaskStatus.DONE,
				user: {
					id: userId,
					email: 'test@example.com',
					firstName: 'Test',
					lastName: 'User',
					role: 'USER',
					avatarUrl: null,
					password: 'hashed',
					createdAt: new Date(),
					updatedAt: new Date()
				}
			};

			mockPrismaService.task.findFirst.mockResolvedValue(mockTask);
			mockPrismaService.task.update.mockResolvedValue(mockUpdatedTask);

			await service.updateTaskStatus(taskId, TaskStatus.DONE, userId);

			expect(mockEventEmitter.emit).toHaveBeenCalledWith(
				'task.completed',
				expect.objectContaining({
					taskId,
					taskTitle: 'Test Task',
					userId,
					userEmail: 'test@example.com'
				})
			);
		});
	});
});
