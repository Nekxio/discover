import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { IsEmailUniqueConstraint } from '../../shared/validators/is-email-unique.validator';
import { PrismaModule } from '../../shared/prisma.module';
import { UserCreatedListener } from './listeners/user-created.listener';
import { EmailService } from '../../shared/services/email.service';
import { EmailsModule } from '../emails/emails.module';

@Module({
	imports: [PrismaModule, EmailsModule],
	controllers: [UsersController],
	providers: [UsersService, EmailService, IsEmailUniqueConstraint, UserCreatedListener],
	exports: [UsersService]
})
export class UsersModule {}
