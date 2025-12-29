/**
 * Événement émis quand une tâche passe au statut DONE
 */
export class TaskCompletedEvent {
	constructor(
		public readonly taskId: string,
		public readonly taskTitle: string,
		public readonly userId: string,
		public readonly userEmail: string,
		public readonly completedAt: Date
	) {}
}
