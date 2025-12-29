import { Injectable, PipeTransform } from '@nestjs/common';
import { DtoWithTitle } from '../interfaces/dto-with-title.interface';

@Injectable()
export class CapitalizeTitlePipe implements PipeTransform<DtoWithTitle, DtoWithTitle> {
	transform(value: DtoWithTitle): DtoWithTitle {
		if (!value || typeof value !== 'object') {
			return value;
		}

		if (value.title) {
			const trimmed = value.title.trim().toLowerCase();
			value.title = trimmed.length ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : trimmed;
		}

		return value;
	}
}
