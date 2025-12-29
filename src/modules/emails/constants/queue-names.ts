/**
 * Noms des queues Bull
 * Centralisés pour éviter les typos
 */
export const QUEUE_NAMES = {
	EMAILS: 'emails',
	REPORTS: 'reports', // Pour plus tard
	NOTIFICATIONS: 'notifications' // Pour plus tard
} as const;

export const EMAIL_JOBS = {
	SEND_WELCOME: 'send-welcome-email',
	SEND_TASK_COMPLETED: 'send-task-completed-email',
	SEND_BULK: 'send-bulk-emails'
} as const;
