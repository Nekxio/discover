import { Module } from '@nestjs/common';
import { BullBoardService } from './bull-board.service';
import { EmailsModule } from '../emails/emails.module';

/**
 * ✅ Module dédié à Bull Board (UI de monitoring)
 */
@Module({
	imports: [
		EmailsModule // ✅ Import pour accéder à la queue "emails"
	],
	providers: [BullBoardService],
	exports: [BullBoardService]
})
export class BullBoardModule {}
