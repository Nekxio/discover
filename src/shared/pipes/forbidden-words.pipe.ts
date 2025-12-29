import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

interface DtoWithTitle {
	title?: string;
	[key: string]: unknown;
}

@Injectable()
export class ForbiddenWordsPipe implements PipeTransform<DtoWithTitle, DtoWithTitle> {
	private readonly forbiddenWords = ['spam', 'hack', 'virus'];

	transform(value: DtoWithTitle): DtoWithTitle {
		if (!value || typeof value !== 'object') {
			return value;
		}

		if (value.title) {
			const lowerTitle: string = value.title.toLowerCase();
			const foundForbiddenWord = this.forbiddenWords.find((word: string) => lowerTitle.includes(word));

			if (foundForbiddenWord) {
				throw new BadRequestException(`Le titre contient un mot interdit: "${foundForbiddenWord}"`);
			}
		}

		return value;
	}
}
