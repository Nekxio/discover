import { BadRequestException, Injectable } from '@nestjs/common';
import { TaskStatus } from '../../shared/constants';
import { PrismaService } from '../../shared/services/prisma.service';
import { CreateTaskDto, GetTasksFilterDto, PaginatedTasksDto } from './dto';
import { Prisma } from '@prisma/client';
import { TaskNotFoundException } from './exceptions/task-not-found.exception';
import { EventEmitter2 } from '@nestjs/event-emitter'; // ✅ Importer
import { TaskCompletedEvent } from './events/task-completed.event'; // ✅ Importer

@Injectable()
export class TasksService {
	constructor(
		private prisma: PrismaService,
		private eventEmitter: EventEmitter2 // ✅ Injecter EventEmitter
	) {}

	async getAllTasks(filterDto: GetTasksFilterDto, userId: string): Promise<PaginatedTasksDto> {
		const { status, search, page = 1, limit = 10 } = filterDto;

		if (page < 1) {
			throw new BadRequestException('La page doit être supérieure ou égale à 1');
		}

		const where: Prisma.TaskWhereInput = {
			userId
		};

		if (status) {
			where.status = status as Prisma.EnumTaskStatusFilter;
		}

		if (search) {
			where.title = {
				contains: search,
				mode: 'insensitive'
			};
		}

		// Compter le total
		const total = await this.prisma.task.count({ where });
		const totalPages = Math.ceil(total / limit);

		// ✅ VALIDATION : Si la page demandée dépasse totalPages
		if (page > totalPages && total > 0) {
			throw new BadRequestException(`La page ${page} n'existe pas. Il n'y a que ${totalPages} page(s) disponible(s).`);
		}

		// Récupérer les tâches
		const data = await this.prisma.task.findMany({
			where,
			skip: (page - 1) * limit,
			take: limit,
			orderBy: { createdAt: 'desc' }
		});

		return {
			data,
			total,
			page,
			limit,
			totalPages
		};
	}

	async getTaskById(id: string, userId: string) {
		const task = await this.prisma.task.findFirst({
			where: {
				id,
				userId
			}
		});

		if (!task) {
			throw new TaskNotFoundException(id);
		}

		return task;
	}

	async createTask(createTaskDto: CreateTaskDto, userId: string) {
		return this.prisma.task.create({
			data: {
				title: createTaskDto.title,
				description: createTaskDto.description,
				status: TaskStatus.OPEN,
				userId
			}
		});
	}

	async deleteTask(id: string, userId: string): Promise<void> {
		await this.getTaskById(id, userId);

		await this.prisma.task.delete({
			where: { id }
		});
	}

	async updateTaskStatus(id: string, status: TaskStatus, userId: string) {
		await this.getTaskById(id, userId);

		const updatedTask = await this.prisma.task.update({
			where: { id },
			data: { status },
			include: { user: true } // ✅ Inclure l'utilisateur pour avoir l'email
		});

		// ✅ Si la tâche passe à DONE, émettre l'événement
		if (status === TaskStatus.DONE) {
			this.eventEmitter.emit(
				'task.completed',
				new TaskCompletedEvent(
					updatedTask.id,
					updatedTask.title,
					updatedTask.userId,
					updatedTask.user.email,
					new Date()
				)
			);
		}

		return updatedTask;
	}
}
