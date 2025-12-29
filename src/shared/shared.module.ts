import { Module } from '@nestjs/common';
import { IsEmailUniqueConstraint } from './validators/is-email-unique.validator';
import { PrismaService } from './services/prisma.service';
import { EmailService } from './services/email.service';

@Module({
	providers: [PrismaService, IsEmailUniqueConstraint, EmailService],
	exports: [PrismaService, IsEmailUniqueConstraint, EmailService]
})
export class SharedModule {}
