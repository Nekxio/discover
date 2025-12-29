import { diskStorage } from 'multer';
import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';

// Types pour les callbacks Multer
type FileNameCallback = (error: Error | null, filename: string) => void;
type FileFilterCallback = (error: Error | null | BadRequestException, acceptFile: boolean) => void;

/**
 * Configuration Multer pour le stockage des fichiers
 */

/**
 * Stockage local (développement)
 * Les fichiers sont sauvegardés dans /uploads
 */
export const multerConfig = {
	storage: diskStorage({
		destination: './uploads', // Dossier de destination
		filename: (req: Request, file: Express.Multer.File, callback: FileNameCallback) => {
			// Générer un nom unique : timestamp-randomString.extension
			const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
			const ext = extname(file.originalname);
			const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
			callback(null, filename);
		}
	}),
	limits: {
		fileSize: 5 * 1024 * 1024 // 5 MB max
	},
	fileFilter: (req: Request, file: Express.Multer.File, callback: FileFilterCallback) => {
		// Validation du type de fichier
		const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

		if (allowedMimeTypes.includes(file.mimetype)) {
			callback(null, true);
		} else {
			callback(
				new BadRequestException(`Type de fichier non autorisé. Types acceptés : ${allowedMimeTypes.join(', ')}`),
				false
			);
		}
	}
};

/**
 * Configuration pour les documents (PDF, Word, Excel)
 */
export const documentConfig = {
	storage: diskStorage({
		destination: './uploads/documents',
		filename: (req: Request, file: Express.Multer.File, callback: FileNameCallback) => {
			const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
			const ext = extname(file.originalname);
			const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
			callback(null, filename);
		}
	}),
	limits: {
		fileSize: 10 * 1024 * 1024 // 10 MB max
	},
	fileFilter: (req: Request, file: Express.Multer.File, callback: FileFilterCallback) => {
		const allowedMimeTypes = [
			'application/pdf',
			'application/msword',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			'application/vnd.ms-excel',
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'text/csv'
		];

		if (allowedMimeTypes.includes(file.mimetype)) {
			callback(null, true);
		} else {
			callback(new BadRequestException('Type de fichier non autorisé. Types acceptés : PDF, Word, Excel, CSV'), false);
		}
	}
};

/**
 * Configuration pour les avatars utilisateur
 */
export const avatarConfig = {
	storage: diskStorage({
		destination: './uploads/avatars',
		filename: (req: Request, file: Express.Multer.File, callback: FileNameCallback) => {
			const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
			const ext = extname(file.originalname);
			const filename = `avatar-${uniqueSuffix}${ext}`;
			callback(null, filename);
		}
	}),
	limits: {
		fileSize: 2 * 1024 * 1024 // 2 MB max pour les avatars
	},
	fileFilter: (req: Request, file: Express.Multer.File, callback: FileFilterCallback) => {
		const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

		if (allowedMimeTypes.includes(file.mimetype)) {
			callback(null, true);
		} else {
			callback(new BadRequestException('Type de fichier non autorisé. Types acceptés : JPEG, PNG, WebP'), false);
		}
	}
};
