import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponse } from '../../../shared/interfaces/paginated-response.interface';
import { TaskResponseDto } from './task-response.dto';
import { Type } from 'class-transformer';

export class PaginatedTasksDto implements PaginatedResponse<TaskResponseDto> {
	@ApiProperty({
		type: [TaskResponseDto],
		description: 'Liste des tâches',
		example: [
			{
				id: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
				title: 'Apprendre NestJS',
				description: 'Maîtriser les fondamentaux',
				status: 'OPEN'
			}
		]
	})
	@Type(() => TaskResponseDto)
	data: TaskResponseDto[];

	@ApiProperty({
		description: 'Nombre total de tâches (avant pagination)',
		example: 42
	})
	total: number;

	@ApiProperty({
		description: 'Numéro de la page actuelle',
		example: 1
	})
	page: number;

	@ApiProperty({
		description: 'Nombre de tâches par page',
		example: 10
	})
	limit: number;

	@ApiProperty({
		description: 'Nombre total de pages',
		example: 5
	})
	totalPages: number;
}
