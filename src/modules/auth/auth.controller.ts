import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { Public } from '../../shared/decorators/public.decorator';
import * as client from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CreateUserDto, LoginDto, UserResponseDto } from '../users/dto';
import { Serialize } from '../../shared/decorators/serialize.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
	constructor(private authService: AuthService) {}

	@Public()
	@Post('register')
	@Serialize(AuthResponseDto)
	@Throttle({ short: { limit: 3, ttl: 60000 } }) // ✅ Max 3 inscriptions par minute
	@ApiOperation({ summary: 'Créer un nouveau compte utilisateur' })
	@ApiResponse({ status: 201, description: 'Utilisateur créé avec succès' })
	@ApiResponse({ status: 409, description: 'Email déjà utilisé' })
	@ApiResponse({ status: 429, description: 'Trop de tentatives, réessayez plus tard' })
	async register(@Body() createUserDto: CreateUserDto) {
		return this.authService.register(createUserDto);
	}

	@Public()
	@Post('register-with-welcome')
	@Serialize(AuthResponseDto)
	@Throttle({ short: { limit: 3, ttl: 60000 } }) // ✅ Max 3 inscriptions par minute
	@ApiOperation({ summary: 'Créer un compte avec 3 tâches de bienvenue' })
	@ApiResponse({ status: 201, description: 'Utilisateur créé avec succès avec tâches de bienvenue' })
	@ApiResponse({ status: 409, description: 'Email déjà utilisé' })
	@ApiResponse({ status: 429, description: 'Trop de tentatives, réessayez plus tard' })
	async registerWithWelcome(@Body() createUserDto: CreateUserDto) {
		return this.authService.registerWithWelcome(createUserDto);
	}

	@Public()
	@Post('login')
	@Serialize(AuthResponseDto)
	@HttpCode(HttpStatus.OK)
	@Throttle({ short: { limit: 5, ttl: 60000 } }) // ✅ Max 5 tentatives de login par minute (anti brute-force)
	@ApiOperation({ summary: 'Se connecter' })
	@ApiResponse({ status: 200, description: 'Connexion réussie' })
	@ApiResponse({ status: 401, description: 'Identifiants invalides' })
	@ApiResponse({ status: 429, description: 'Trop de tentatives, réessayez plus tard' })
	async login(@Body() loginDto: LoginDto) {
		return this.authService.login(loginDto);
	}

	@Get('profile')
	@Serialize(UserResponseDto)
	@UseGuards(JwtAuthGuard)
	@ApiBearerAuth()
	@ApiOperation({ summary: "Récupérer le profil de l'utilisateur connecté" })
	@ApiResponse({ status: 200, description: 'Profil récupéré' })
	@ApiResponse({ status: 401, description: 'Non authentifié' })
	getProfile(@CurrentUser() user: client.User) {
		return user;
	}
}
