import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TaskCompletedListener } from './listeners/task-completed.listener';
import { PrismaModule } from '../../shared/prisma.module';
import { EmailsModule } from '../emails/emails.module';

@Module({
	imports: [PrismaModule, EmailsModule],
	controllers: [TasksController],
	providers: [TasksService, TaskCompletedListener]
})
export class TasksModule {}
