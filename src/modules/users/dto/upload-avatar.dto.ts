import { ApiProperty } from '@nestjs/swagger';

export class UploadAvatarDto {
	@ApiProperty({
		type: 'string',
		format: 'binary',
		description: "Avatar de l'utilisateur (JPEG, PNG, WebP - Max 2MB)"
	})
	avatar: Express.Multer.File;
}
