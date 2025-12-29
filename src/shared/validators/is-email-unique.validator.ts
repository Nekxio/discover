import {
	registerDecorator,
	ValidationOptions,
	ValidatorConstraint,
	ValidatorConstraintInterface,
	ValidationArguments
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';

@Injectable()
@ValidatorConstraint({ name: 'IsEmailUnique', async: true })
export class IsEmailUniqueConstraint implements ValidatorConstraintInterface {
	constructor(private prisma: PrismaService) {}

	async validate(email: string): Promise<boolean> {
		// Vérifier si l'email existe déjà
		const user = await this.prisma.user.findUnique({
			where: { email }
		});

		// Retourner false si l'email existe (= invalide)
		return user === null;
	}

	defaultMessage(args: ValidationArguments): string {
		return `L'email ${args.value} est déjà utilisé`;
	}
}

// Decorator à utiliser dans les DTOs
export function IsEmailUnique(validationOptions?: ValidationOptions) {
	return function (object: object, propertyName: string) {
		registerDecorator({
			target: object.constructor,
			propertyName: propertyName,
			options: validationOptions,
			constraints: [],
			validator: IsEmailUniqueConstraint
		});
	};
}
