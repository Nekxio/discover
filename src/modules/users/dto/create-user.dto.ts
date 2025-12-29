import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRoles } from '../../../shared/constants';
import { UserRole } from '@prisma/client';
import { IsEmailUnique } from '../../../shared/validators/is-email-unique.validator';
import { Match } from '../../../shared/validators/match.validator';

export class CreateUserDto {
	@ApiProperty({
		description: "Email de l'utilisateur",
		example: 'john.doe@example.com'
	})
	@IsEmail({}, { message: 'Email invalide' })
	@IsEmailUnique()
	@IsNotEmpty({ message: "L'email est obligatoire" })
	email: string;

	@ApiProperty({
		description: 'Mot de passe (minimum 6 caractères)',
		example: 'Password123!',
		minLength: 6
	})
	@IsString()
	@MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
	password: string;

	@ApiProperty({ example: 'SecurePassword123!' })
	@IsNotEmpty()
	@IsString()
	@Match('password', { message: 'Les mots de passe ne correspondent pas' })
	passwordConfirm: string;

	@ApiProperty({
		description: 'Prénom',
		example: 'John'
	})
	@IsString()
	@IsNotEmpty()
	firstName: string;

	@ApiProperty({
		description: 'Nom',
		example: 'Doe'
	})
	@IsString()
	@IsNotEmpty()
	lastName: string;

	@ApiPropertyOptional({
		description: 'Rôle utilisateur',
		enum: UserRoles,
		default: UserRoles.USER
	})
	@IsEnum(UserRoles)
	@IsOptional()
	role?: UserRole;
}
