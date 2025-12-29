import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { EmailsProcessor } from './emails.processor';
import { QUEUE_NAMES } from './constants/queue-names';
import { SharedModule } from '../../shared/shared.module';

@Module({
	imports: [
		BullModule.registerQueue({
			name: QUEUE_NAMES.EMAILS
		}),
		SharedModule
	],
	providers: [EmailsProcessor],
	exports: [BullModule]
})
export class EmailsModule {}
