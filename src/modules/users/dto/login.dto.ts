import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
	@ApiProperty({
		description: "Email de l'utilisateur",
		example: 'john.doe@example.com'
	})
	@IsEmail({}, { message: 'Email invalide' })
	@IsNotEmpty()
	email: string;

	@ApiProperty({
		description: 'Mot de passe',
		example: 'Password123!'
	})
	@IsString()
	@IsNotEmpty()
	password: string;
}
