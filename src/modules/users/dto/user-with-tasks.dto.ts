import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { UserResponseDto } from './user-response.dto';

export class TaskInUserDto {
	@ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
	id: string;

	@ApiProperty({ example: 'Finir le projet' })
	title: string;

	@ApiProperty({ example: 'Description de la tâche' })
	description: string;

	@ApiProperty({ example: 'OPEN', enum: ['OPEN', 'IN_PROGRESS', 'DONE'] })
	status: string;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;
}

export class UserWithTasksDto extends UserResponseDto {
	@ApiProperty({
		type: [TaskInUserDto],
		description: "Liste des tâches de l'utilisateur"
	})
	@Type(() => TaskInUserDto)
	tasks: TaskInUserDto[];

	constructor(partial: Partial<UserWithTasksDto>) {
		super(partial);
	}
}
