import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../../../shared/constants';

export class UpdateTaskStatusDto {
	@ApiProperty({
		description: 'The status of the task',
		example: TaskStatus.IN_PROGRESS,
		enum: TaskStatus
	})
	@IsEnum(TaskStatus, { message: 'Status must be a valid TaskStatus value' })
	status: TaskStatus;
}
