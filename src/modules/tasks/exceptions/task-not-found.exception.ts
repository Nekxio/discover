import { NotFoundException } from '@nestjs/common';

export class TaskNotFoundException extends NotFoundException {
	constructor(taskId: string) {
		super({
			message: 'La tâche demandée est introuvable',
			errorCode: 'TASK_NOT_FOUND',
			taskId
		});
	}
}
