import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { ExpressAdapter } from '@bull-board/express';
import { createBullBoard } from '@bull-board/api';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { QUEUE_NAMES } from '../emails/constants/queue-names';

/**
 * ✅ Service qui configure Bull Board
 * Initialise l'UI de monitoring des queues
 */
@Injectable()
export class BullBoardService implements OnModuleInit {
	private readonly serverAdapter: ExpressAdapter;

	constructor(
		@InjectQueue(QUEUE_NAMES.EMAILS) private readonly emailQueue: Queue
		// ✅ Ajoute d'autres queues ici si tu en as plus tard
		// @InjectQueue(QUEUE_NAMES.REPORTS) private readonly reportsQueue: Queue,
	) {
		this.serverAdapter = new ExpressAdapter();
		this.serverAdapter.setBasePath('/admin/queues'); // ✅ URL d'accès
	}

	/**
	 * ✅ Appelé automatiquement au démarrage du module
	 */
	onModuleInit() {
		createBullBoard({
			queues: [
				new BullAdapter(this.emailQueue)
				// ✅ Ajoute d'autres queues ici
				// new BullAdapter(this.reportsQueue),
			],
			serverAdapter: this.serverAdapter
		});
	}

	/**
	 * ✅ Retourne le router Express pour l'intégrer dans l'app
	 */
	getRouter(): ReturnType<ExpressAdapter['getRouter']> {
		return this.serverAdapter.getRouter();
	}
}
