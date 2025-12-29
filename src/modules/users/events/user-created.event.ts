/**
 * Événement émis quand un utilisateur est créé
 */
export class UserCreatedEvent {
	constructor(
		public readonly userId: string,
		public readonly email: string,
		public readonly firstName: string,
		public readonly lastName: string,
		public readonly createdAt: Date
	) {}
}
