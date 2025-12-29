import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { TaskCompletedEvent } from '../events/task-completed.event';
import { InjectQueue } from '@nestjs/bull';
import { EMAIL_JOBS, QUEUE_NAMES } from '../../emails/constants/queue-names';
import type { Queue } from 'bull';

@Injectable()
export class TaskCompletedListener {
	private readonly logger = new Logger(TaskCompletedListener.name);
	constructor(@InjectQueue(QUEUE_NAMES.EMAILS) private readonly emailQueue: Queue) {}
	/**
	 * Réagit à la complétion d'une tâche
	 * Ici on pourrait :
	 * - Notifier l'utilisateur
	 * - Mettre à jour des statistiques
	 * - Déclencher des badges/achievements
	 * - Envoyer un webhook
	 */
	@OnEvent('task.completed')
	async handleTaskCompletedEvent(event: TaskCompletedEvent) {
		this.logger.log(`✅ Tâche terminée: "${event.taskTitle}" par l'utilisateur ${event.userId}`);

		await this.emailQueue.add(EMAIL_JOBS.SEND_TASK_COMPLETED, {
			email: event.userEmail,
			taskTitle: event.taskTitle
		});

		this.logger.log(`📧 Job d'email de tâche complétée ajouté pour ${event.userEmail}`);

		// ✅ Autres actions possibles (stats, notifications push, etc.)
		// await this.updateUserStats(event);
	}

	// private async notifyUser(event: TaskCompletedEvent): Promise<void> {
	// 	this.logger.log(`🔔 Notification envoyée à l'utilisateur ${event.userId}`);
	//
	// 	// TODO: Implémenter notifications push, emails, etc.
	// 	// await this.notificationService.send({
	// 	//   userId: event.userId,
	// 	//   title: 'Tâche terminée !',
	// 	//   message: `Bravo ! "${event.taskTitle}" est complétée.`
	// 	// });
	// }
	//
	// private async updateUserStats(event: TaskCompletedEvent): Promise<void> {
	// 	this.logger.log(`📊 Statistiques mises à jour pour l'utilisateur ${event.userId}`);
	//
	// 	// TODO: Mettre à jour compteurs, badges, etc.
	// 	// await this.statsService.incrementTasksCompleted(event.userId);
	// }
}
