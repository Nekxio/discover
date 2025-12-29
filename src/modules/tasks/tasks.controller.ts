import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	UseGuards,
	UseInterceptors
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import type { Task } from './entities/task.entity';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CapitalizeTitlePipe } from '../../shared/pipes/capitalize.pipe';
import { ForbiddenWordsPipe } from '../../shared/pipes/forbidden-words.pipe';
import { Roles } from '../../shared/decorators/roles.decorator';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { CreateTaskDto, GetTasksFilterDto, PaginatedTasksDto, TaskResponseDto, UpdateTaskStatusDto } from './dto';
import { UserRoles } from '../../shared/constants';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import * as client from '@prisma/client';
import { Serialize } from '../../shared/decorators/serialize.decorator';
import { CacheTTL } from '@nestjs/cache-manager';
import { HttpCacheInterceptor } from '../../shared/interceptors/http-cache.interceptor';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
	constructor(private tasksService: TasksService) {}

	@Get()
	@UseInterceptors(HttpCacheInterceptor)
	@CacheTTL(30000)
	@ApiOperation({
		summary: 'Récupérer toutes les tâches (avec filtres optionnels)'
	})
	@ApiResponse({
		status: 200,
		description: 'Liste des tâches (filtrées et paginées) - Cachée 30s par utilisateur'
	})
	async getAllTasks(
		@Query() filterDto: GetTasksFilterDto,
		@CurrentUser() user: client.User
	): Promise<PaginatedTasksDto> {
		return this.tasksService.getAllTasks(filterDto, user.id);
	}

	@Get(':id')
	@UseInterceptors(HttpCacheInterceptor)
	@CacheTTL(60000) // ✅ Cache de 60 secondes
	@Serialize(TaskResponseDto)
	@ApiOperation({ summary: 'Récupérer une tâche par son ID' })
	@ApiParam({
		name: 'id',
		description: 'UUID de la tâche',
		type: 'string',
		format: 'uuid',
		required: true
	})
	@ApiResponse({
		status: 200,
		description: 'Tâche trouvée - Cachée 60s par utilisateur'
	})
	@ApiResponse({
		status: 404,
		description: 'Tâche non trouvée'
	})
	async getTaskById(@Param('id', ParseUUIDPipe) id: Task['id'], @CurrentUser() user: client.User): Promise<Task> {
		return this.tasksService.getTaskById(id, user.id);
	}

	@Post()
	@Serialize(TaskResponseDto)
	@ApiOperation({ summary: 'Créer une nouvelle tâche' })
	@ApiResponse({
		status: 201,
		description: 'Tâche créée avec succès'
	})
	@ApiResponse({
		status: 400,
		description: 'Données invalides'
	})
	createTask(
		@Body(ForbiddenWordsPipe, CapitalizeTitlePipe) createTaskDto: CreateTaskDto,
		@CurrentUser() user: client.User
	) {
		return this.tasksService.createTask(createTaskDto, user.id);
	}

	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiOperation({ summary: 'Supprimer une tâche' })
	@ApiParam({
		name: 'id',
		description: 'UUID de la tâche à supprimer',
		type: 'string',
		format: 'uuid',
		required: true
	})
	@ApiResponse({
		status: 204,
		description: 'Tâche supprimée avec succès'
	})
	@ApiResponse({
		status: 404,
		description: 'Tâche non trouvée'
	})
	async deleteTask(@Param('id', ParseUUIDPipe) id: Task['id'], @CurrentUser() user: client.User): Promise<void> {
		return this.tasksService.deleteTask(id, user.id);
	}

	@Patch(':id/status')
	@Serialize(TaskResponseDto)
	@Roles(UserRoles.ADMIN)
	@UseGuards(RolesGuard)
	@ApiOperation({ summary: "Mettre à jour le statut d'une tâche" })
	@ApiParam({
		name: 'id',
		format: 'uuid',
		required: true
	})
	@ApiResponse({
		status: 200,
		description: 'Statut mis à jour avec succès'
	})
	@ApiResponse({
		status: 404,
		description: 'Tâche non trouvée'
	})
	async updateTaskStatus(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() updateTaskStatus: UpdateTaskStatusDto,
		@CurrentUser() user: client.User
	): Promise<Task> {
		const { status } = updateTaskStatus;
		return this.tasksService.updateTaskStatus(id, status, user.id);
	}
}
