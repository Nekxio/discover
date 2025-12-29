import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { UserCreatedEvent } from '../events/user-created.event';
import { EMAIL_JOBS, QUEUE_NAMES } from '../../emails/constants/queue-names';

@Injectable()
export class UserCreatedListener {
	private readonly logger = new Logger(UserCreatedListener.name);

	constructor(@InjectQueue(QUEUE_NAMES.EMAILS) private readonly emailQueue: Queue) {}

	@OnEvent('user.created')
	async handleUserCreatedEvent(event: UserCreatedEvent) {
		this.logger.log(`📧 Nouvel utilisateur créé: ${event.email} (${event.firstName} ${event.lastName})`);

		await this.emailQueue.add(EMAIL_JOBS.SEND_WELCOME, {
			email: event.email,
			firstName: event.firstName
		});

		this.logger.log(`✅ Job d'envoi d'email ajouté à la queue pour ${event.email}`);
	}
}
