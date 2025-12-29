import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User, UserRole } from '@prisma/client';
import { CreateUserDto, LoginDto } from '../users/dto';

export interface JwtPayload {
	sub: string;
	email: string;
	role: UserRole;
}

export interface AuthResponse {
	access_token: string;
	user: Omit<User, 'password'>;
}

@Injectable()
export class AuthService {
	constructor(
		private usersService: UsersService,
		private jwtService: JwtService
	) {}

	async register(createUserDto: CreateUserDto): Promise<AuthResponse> {
		const user = await this.usersService.create(createUserDto);
		return this.generateToken(user);
	}

	async registerWithWelcome(createUserDto: CreateUserDto): Promise<AuthResponse> {
		const userWithTasks = await this.usersService.createUserWithWelcomeTasks(createUserDto);
		return this.generateToken(userWithTasks);
	}

	async login(loginDto: LoginDto): Promise<AuthResponse> {
		const user = await this.validateUser(loginDto.email, loginDto.password);
		return this.generateToken(user);
	}

	async validateUser(email: string, password: string): Promise<User> {
		const user = await this.usersService.findByEmail(email);

		if (!user) {
			throw new UnauthorizedException('Email ou mot de passe incorrect');
		}

		const isPasswordValid = await this.usersService.validatePassword(password, user.password);

		if (!isPasswordValid) {
			throw new UnauthorizedException('Email ou mot de passe incorrect');
		}

		return user;
	}

	private generateToken(user: User): AuthResponse {
		const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };

		return {
			access_token: this.jwtService.sign(payload),
			user: user
		};
	}
}
