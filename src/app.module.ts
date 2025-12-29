import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { TasksModule } from './modules/tasks/tasks.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { Module } from '@nestjs/common';
import { SharedModule } from './shared/shared.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { BullModule } from '@nestjs/bull';
import { EmailsModule } from './modules/emails/emails.module';
import { BullBoardModule } from './modules/bull-board/bull-board.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [configuration]
		}),
		// ✅ Cache global avec Redis
		CacheModule.registerAsync({
			isGlobal: true,
			useFactory: async () => ({
				store: await redisStore({
					socket: {
						host: process.env.REDIS_HOST || 'localhost',
						port: parseInt(process.env.REDIS_PORT || '6379', 10)
					},
					ttl: 60 * 1000 // TTL par défaut : 60 secondes
				})
			})
		}),
		// Event Emitter global
		EventEmitterModule.forRoot({
			wildcard: false,
			delimiter: '.',
			newListener: false,
			removeListener: false,
			maxListeners: 10,
			verboseMemoryLeak: true,
			ignoreErrors: false
		}),
		// ✅ Configuration globale de Bull (Background Jobs)
		BullModule.forRoot({
			redis: {
				host: process.env.REDIS_HOST || 'localhost',
				port: parseInt(process.env.REDIS_PORT || '6379', 10)
			},
			defaultJobOptions: {
				removeOnComplete: 100, // Garde les 100 derniers jobs réussis
				removeOnFail: 500, // Garde les 500 derniers jobs échoués
				attempts: 3, // 3 tentatives par défaut
				backoff: {
					type: 'exponential', // Délai exponentiel entre les tentatives
					delay: 2000 // 2s, puis 4s, puis 8s
				},
				timeout: 30000 // Timeout de 30 secondes par défaut
			}
		}),
		// Rate Limiting global
		ThrottlerModule.forRoot([
			{
				name: 'short',
				ttl: 1000,
				limit: 3
			},
			{
				name: 'medium',
				ttl: 10000,
				limit: 20
			},
			{
				name: 'long',
				ttl: 60000,
				limit: 100
			}
		]),
		SharedModule,
		TasksModule,
		UsersModule,
		AuthModule,
		EmailsModule,
		BullBoardModule
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: ThrottlerGuard
		}
	]
})
export class AppModule {}
