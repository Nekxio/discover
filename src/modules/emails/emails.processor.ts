import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { EmailService } from '../../shared/services/email.service';
import { EMAIL_JOBS, QUEUE_NAMES } from './constants/queue-names';
import { getErrorMessage, getErrorStack } from '../../shared/utils/error.utils';

/**
 * ✅ Interface pour le payload du job "send-welcome-email"
 */
interface WelcomeEmailJobData {
	email: string;
	firstName: string;
}

/**
 * ✅ Interface pour le payload du job "send-task-completed-email"
 */
interface TaskCompletedEmailJobData {
	email: string;
	taskTitle: string;
}

/**
 * ✅ Processor : Traite les jobs de la queue "emails"
 * C'est le "Worker" qui tourne en arrière-plan
 */
@Processor(QUEUE_NAMES.EMAILS)
export class EmailsProcessor {
	private readonly logger = new Logger(EmailsProcessor.name);

	constructor(private readonly emailService: EmailService) {}

	/**
	 * ✅ Traite le job "send-welcome-email"
	 * Méthode appelée automatiquement quand un job arrive dans la queue
	 */
	@Process(EMAIL_JOBS.SEND_WELCOME)
	async handleSendWelcomeEmail(job: Job<WelcomeEmailJobData>) {
		this.logger.log(`🚀 Processing job ${job.id} - ${EMAIL_JOBS.SEND_WELCOME}`);
		this.logger.debug(`📧 Sending welcome email to ${job.data.email}`);

		try {
			// ✅ Appel du service d'envoi d'email
			await this.emailService.sendWelcomeEmail(job.data.email, job.data.firstName);

			this.logger.log(`✅ Job ${job.id} completed successfully`);
			return { success: true, email: job.data.email };
		} catch (error) {
			this.logger.error(`❌ Job ${job.id} failed: ${getErrorMessage(error)}`, getErrorStack(error));
			throw error;
		}
	}

	/**
	 * ✅ Traite le job "send-task-completed-email"
	 */
	@Process(EMAIL_JOBS.SEND_TASK_COMPLETED)
	async handleSendTaskCompletedEmail(job: Job<TaskCompletedEmailJobData>) {
		this.logger.log(`🚀 Processing job ${job.id} - ${EMAIL_JOBS.SEND_TASK_COMPLETED}`);

		try {
			await this.emailService.sendTaskCompletedEmail(job.data.email, job.data.taskTitle);

			this.logger.log(`✅ Job ${job.id} completed successfully`);
			return { success: true };
		} catch (error) {
			this.logger.error(`❌ Job ${job.id} failed: ${getErrorMessage(error)}`, getErrorStack(error));
			throw error;
		}
	}
}
