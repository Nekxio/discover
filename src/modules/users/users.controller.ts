import {
	Controller,
	Get,
	Param,
	UseGuards,
	ParseUUIDPipe,
	Delete,
	HttpCode,
	HttpStatus,
	Post,
	UseInterceptors,
	UploadedFile,
	BadRequestException
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiConsumes, ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserWithTasksDto, UserResponseDto } from './dto';
import { Roles } from '../../shared/decorators/roles.decorator';
import { UserRoles } from '../../shared/constants';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { Serialize } from '../../shared/decorators/serialize.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { avatarConfig } from '../../shared/config/multer.config';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post('avatar')
	@UseInterceptors(FileInterceptor('avatar', avatarConfig))
	@Serialize(UserResponseDto)
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		description: 'Upload avatar image (JPEG, PNG, WebP - Max 2MB)',
		schema: {
			type: 'object',
			properties: {
				avatar: {
					type: 'string',
					format: 'binary'
				}
			}
		}
	})
	@ApiOperation({ summary: "Upload de l'avatar utilisateur" })
	@ApiResponse({
		status: 200,
		description: 'Avatar uploadé avec succès',
		type: UserResponseDto
	})
	@ApiResponse({
		status: 400,
		description: 'Fichier invalide (type ou taille)'
	})
	async uploadAvatar(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: User) {
		if (!file) {
			throw new BadRequestException('Aucun fichier fourni');
		}

		// Construire l'URL de l'avatar
		const avatarUrl = `/uploads/avatars/${file.filename}`;

		// Mettre à jour l'utilisateur avec la nouvelle URL
		return this.usersService.updateAvatar(user.id, avatarUrl);
	}

	@Get(':id/tasks')
	@Roles(UserRoles.ADMIN)
	@UseGuards(RolesGuard)
	@Serialize(UserWithTasksDto)
	@ApiOperation({ summary: 'Récupérer un utilisateur avec ses tâches' })
	@ApiParam({ name: 'id', description: "ID de l'utilisateur", type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'Utilisateur avec ses tâches récupéré avec succès',
		type: UserWithTasksDto
	})
	@ApiResponse({
		status: 404,
		description: 'Utilisateur introuvable'
	})
	@ApiResponse({
		status: 401,
		description: 'Non authentifié'
	})
	async getUserWithTasks(@Param('id', ParseUUIDPipe) id: string) {
		return this.usersService.getUserWithTasks(id);
	}

	@Delete(':id')
	@Roles(UserRoles.ADMIN)
	@UseGuards(RolesGuard)
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiOperation({ summary: 'Supprimer un utilisateur et toutes ses données (RGPD)' })
	@ApiParam({ name: 'id', description: "ID de l'utilisateur à supprimer", type: 'string' })
	@ApiResponse({
		status: 204,
		description: 'Utilisateur et ses données supprimés avec succès'
	})
	@ApiResponse({
		status: 404,
		description: 'Utilisateur introuvable'
	})
	@ApiResponse({
		status: 403,
		description: 'Accès refusé (réservé aux admins)'
	})
	async deleteUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
		return this.usersService.deleteUserAndData(id);
	}
}
