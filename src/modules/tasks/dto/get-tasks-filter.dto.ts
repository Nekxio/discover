import { IsEnum, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from '../../../shared/constants';

export class GetTasksFilterDto {
	@ApiPropertyOptional({
		description: 'Filtrer par statut',
		enum: TaskStatus,
		example: TaskStatus.OPEN
	})
	@IsOptional()
	@IsEnum(TaskStatus, { message: 'Status must be a valid TaskStatus value' })
	status?: TaskStatus;

	@ApiPropertyOptional({
		description: 'Rechercher dans le titre',
		example: 'NestJS',
		minLength: 1
	})
	@IsOptional()
	@IsString()
	search?: string;

	@ApiPropertyOptional({
		description: 'Numéro de page (pagination)',
		example: 1,
		minimum: 1
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	page: number = 1;

	@ApiPropertyOptional({
		description: 'Nombre de tâches par page',
		example: 10,
		minimum: 1,
		maximum: 100
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	limit: number = 10;
}
