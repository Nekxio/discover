import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UserRoles } from '../../../shared/constants';

export class UserResponseDto {
	@ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
	id: string;

	@ApiProperty({ example: 'john.doe@example.com' })
	email: string;

	@ApiProperty({ example: 'John' })
	firstName: string;

	@ApiProperty({ example: 'Doe' })
	lastName: string;

	@ApiProperty({ example: 'USER', enum: UserRoles })
	role: string;

	@ApiProperty()
	createdAt: Date;

	@ApiProperty()
	updatedAt: Date;

	@Exclude() // ← Masquer le password automatiquement
	password: string;

	constructor(partial: Partial<UserResponseDto>) {
		Object.assign(this, partial);
	}
}
