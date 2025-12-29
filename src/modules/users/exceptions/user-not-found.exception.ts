import { NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
	constructor(userId: string) {
		super({
			message: "L'utilisateur demandé est introuvable",
			errorCode: 'USER_NOT_FOUND',
			userId
		});
	}
}
