import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
	@ApiProperty({
		description: 'The title of the task',
		example: 'Complete the project documentation',
		minLength: 3,
		maxLength: 100
	})
	@IsNotEmpty({ message: 'Title must not be empty' })
	@IsString({ message: 'Title must be a string' })
	@MinLength(3, { message: 'Title must be at least 3 characters long' })
	@MaxLength(100, { message: 'Title must be at most 100 characters long' })
	title: string;

	@ApiProperty({
		description: 'The description of the task',
		example: 'Write detailed documentation for the project including setup instructions, usage, and API references.',
		minLength: 10
	})
	@IsNotEmpty({ message: 'Description must not be empty' })
	@IsString()
	@MinLength(10, { message: 'Description must be at least 10 characters long' })
	description: string;
}
