import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';

export class TaskResponseDto {
	@ApiProperty({ example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef' })
	id: string;

	@ApiProperty({ example: 'Apprendre NestJS' })
	title: string;

	@ApiProperty({ example: 'Maîtriser les fondamentaux' })
	description: string;

	@ApiProperty({ example: 'OPEN', enum: TaskStatus })
	status: TaskStatus;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@ApiProperty({ example: 'user-uuid-123' })
	userId: string;
}
