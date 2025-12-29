import {
	registerDecorator,
	ValidationOptions,
	ValidationArguments,
	ValidatorConstraint,
	ValidatorConstraintInterface
} from 'class-validator';

@ValidatorConstraint({ name: 'Match', async: false })
export class MatchConstraint implements ValidatorConstraintInterface {
	validate(value: unknown, args: ValidationArguments): boolean {
		const relatedPropertyName = args.constraints[0] as string;
		const relatedValue = (args.object as Record<string, unknown>)[relatedPropertyName];
		return value === relatedValue;
	}

	defaultMessage(args: ValidationArguments): string {
		const relatedPropertyName = args.constraints[0] as string;
		return `${args.property} doit correspondre à ${relatedPropertyName}`;
	}
}

// ✅ Décorateur réutilisable
export function Match(property: string, validationOptions?: ValidationOptions) {
	return function (object: object, propertyName: string) {
		registerDecorator({
			target: object.constructor,
			propertyName: propertyName,
			options: validationOptions,
			constraints: [property],
			validator: MatchConstraint
		});
	};
}
