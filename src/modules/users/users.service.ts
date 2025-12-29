import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../shared/services/prisma.service';
import { Prisma, User } from '@prisma/client';
import { CreateUserDto } from './dto';
import { UserNotFoundException } from './exceptions/user-not-found.exception';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserCreatedEvent } from './events/user-created.event';

type UserWithTasks = Prisma.UserGetPayload<{
	include: { tasks: true };
}>;

@Injectable()
export class UsersService {
	constructor(
		private prisma: PrismaService,
		private eventEmitter: EventEmitter2 // ✅ Injecter EventEmitter
	) {}

	async findByEmail(email: string): Promise<User | null> {
		return this.prisma.user.findUnique({
			where: { email }
		});
	}

	async findById(id: string): Promise<User | null> {
		return this.prisma.user.findUnique({
			where: { id }
		});
	}

	async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
		return bcrypt.compare(plainPassword, hashedPassword);
	}

	async getUserWithTasks(userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: {
				tasks: {
					orderBy: { createdAt: 'desc' },
					take: 10
				}
			}
		});

		if (!user) {
			throw new UserNotFoundException(userId);
		}

		return user;
	}

	async create(createUserDto: CreateUserDto): Promise<User> {
		const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

		const user = await this.prisma.user.create({
			data: {
				email: createUserDto.email,
				password: hashedPassword,
				firstName: createUserDto.firstName,
				lastName: createUserDto.lastName,
				role: createUserDto.role || 'USER'
			}
		});

		// ✅ Émettre l'événement "user.created"
		this.eventEmitter.emit(
			'user.created',
			new UserCreatedEvent(user.id, user.email, user.firstName, user.lastName, user.createdAt)
		);

		return user;
	}

	async createUserWithWelcomeTasks(createUserDto: CreateUserDto): Promise<UserWithTasks> {
		return this.prisma.$transaction(async (tx) => {
			const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

			const user = await tx.user.create({
				data: {
					email: createUserDto.email,
					password: hashedPassword,
					firstName: createUserDto.firstName,
					lastName: createUserDto.lastName,
					role: createUserDto.role || 'USER'
				}
			});

			await tx.task.createMany({
				data: [
					{
						title: "👋 Bienvenue sur l'application",
						description: 'Prenez quelques minutes pour découvrir les fonctionnalités',
						status: 'OPEN',
						userId: user.id
					},
					{
						title: '✅ Créer votre première tâche',
						description: 'Essayez de créer une nouvelle tâche personnalisée',
						status: 'OPEN',
						userId: user.id
					},
					{
						title: '🎯 Compléter votre profil',
						description: 'Ajoutez des informations supplémentaires à votre profil',
						status: 'OPEN',
						userId: user.id
					}
				]
			});

			// ✅ Émettre l'événement "user.created"
			this.eventEmitter.emit(
				'user.created',
				new UserCreatedEvent(user.id, user.email, user.firstName, user.lastName, user.createdAt)
			);

			const userWithTasks = await tx.user.findUnique({
				where: { id: user.id },
				include: { tasks: true }
			});

			if (!userWithTasks) {
				throw new Error('Failed to retrieve created user');
			}

			return userWithTasks;
		});
	}

	async deleteUserAndData(userId: string): Promise<void> {
		await this.prisma.$transaction(async (tx) => {
			const user = await tx.user.findUnique({
				where: { id: userId }
			});

			if (!user) {
				throw new UserNotFoundException(userId);
			}

			await tx.task.deleteMany({
				where: { userId }
			});

			await tx.user.delete({
				where: { id: userId }
			});

			console.log(`✅ User ${userId} and all related data deleted`);
		});
	}

	/**
	 * ✅ Mettre à jour l'avatar de l'utilisateur
	 */
	async updateAvatar(userId: string, avatarUrl: string): Promise<User> {
		const user = await this.prisma.user.findUnique({
			where: { id: userId }
		});

		if (!user) {
			throw new UserNotFoundException(userId);
		}

		// Mettre à jour l'URL de l'avatar
		return await this.prisma.user.update({
			where: { id: userId },
			data: { avatarUrl }
		});
	}
}
