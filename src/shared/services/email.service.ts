import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface SendEmailOptions {
	to: string | string[];
	subject: string;
	html: string;
	from?: string;
}

@Injectable()
export class EmailService {
	private readonly logger = new Logger(EmailService.name);
	private readonly resend: Resend;
	private readonly fromEmail: string;

	constructor(private configService: ConfigService) {
		const apiKey = this.configService.get<string>('RESEND_API_KEY');
		this.fromEmail = this.configService.get<string>('FROM_EMAIL', 'noreply@example.com');

		if (!apiKey) {
			this.logger.warn('⚠️  RESEND_API_KEY not configured - emails will not be sent');
		}

		this.resend = new Resend(apiKey);
	}

	/**
	 * Envoie un email via Resend
	 */
	async send(options: SendEmailOptions): Promise<void> {
		try {
			const { data, error } = await this.resend.emails.send({
				from: options.from || `NestJS App <${this.fromEmail}>`,
				to: Array.isArray(options.to) ? options.to : [options.to],
				subject: options.subject,
				html: options.html
			});

			if (error) {
				const recipients = Array.isArray(options.to) ? options.to.join(', ') : options.to;
				this.logger.error(`❌ Failed to send email to ${recipients}: ${error.message}`, error);
				throw new Error(`Email sending failed: ${error.message}`);
			}

			const recipients = Array.isArray(options.to) ? options.to.join(', ') : options.to;
			this.logger.log(`✅ Email sent successfully to ${recipients} (ID: ${data?.id})`);
		} catch (error) {
			const recipients = Array.isArray(options.to) ? options.to.join(', ') : options.to;
			this.logger.error(`❌ Unexpected error sending email to ${recipients}`, error);
			// Ne pas faire crasher l'application si l'email échoue
			// En production, tu pourrais envoyer ça à Sentry, DataDog, etc.
		}
	}

	/**
	 * Envoie un email de bienvenue à un nouvel utilisateur
	 */
	async sendWelcomeEmail(to: string, firstName: string): Promise<void> {
		const html = this.getWelcomeEmailTemplate(firstName);

		await this.send({
			to,
			subject: `Bienvenue ${firstName} ! 🎉`,
			html
		});
	}

	/**
	 * Template HTML pour l'email de bienvenue
	 */
	private getWelcomeEmailTemplate(firstName: string): string {
		return `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<title>Bienvenue</title>
			</head>
			<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
				<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
					<h1 style="color: white; margin: 0;">👋 Bienvenue ${firstName} !</h1>
				</div>
				
				<div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
					<p style="font-size: 16px;">Nous sommes ravis de vous accueillir dans notre communauté !</p>
					
					<p>Voici ce que vous pouvez faire dès maintenant :</p>
					
					<ul style="list-style: none; padding: 0;">
						<li style="padding: 10px 0; border-bottom: 1px solid #ddd;">
							<strong>✅ Créer votre première tâche</strong><br>
							<span style="color: #666;">Organisez votre travail efficacement</span>
						</li>
						<li style="padding: 10px 0; border-bottom: 1px solid #ddd;">
							<strong>🎯 Suivre vos progrès</strong><br>
							<span style="color: #666;">Visualisez vos accomplissements</span>
						</li>
						<li style="padding: 10px 0;">
							<strong>👥 Inviter votre équipe</strong><br>
							<span style="color: #666;">Collaborez avec vos collègues</span>
						</li>
					</ul>
					
					<div style="text-align: center; margin-top: 30px;">
						<a href="http://localhost:3000/tasks" 
						   style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
							Commencer maintenant
						</a>
					</div>
					
					<p style="color: #666; font-size: 14px; margin-top: 30px; text-align: center;">
						Si vous avez des questions, n'hésitez pas à nous contacter !
					</p>
				</div>
				
				<div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
					<p>© 2025 NestJS Tasks App. Tous droits réservés.</p>
				</div>
			</body>
			</html>
		`;
	}

	/**
	 * Envoie une notification de tâche complétée
	 */
	async sendTaskCompletedEmail(to: string, taskTitle: string): Promise<void> {
		const html = this.getTaskCompletedTemplate(taskTitle);

		await this.send({
			to,
			subject: `✅ Tâche complétée : ${taskTitle}`,
			html
		});
	}

	/**
	 * Template HTML pour notification de tâche complétée
	 */
	private getTaskCompletedTemplate(taskTitle: string): string {
		return `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<title>Tâche complétée</title>
			</head>
			<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
				<div style="background: #10b981; padding: 30px; text-align: center; border-radius: 10px;">
					<h1 style="color: white; margin: 0;">🎉 Félicitations !</h1>
					<p style="color: white; font-size: 18px; margin-top: 10px;">
						Vous avez terminé la tâche :
					</p>
					<p style="color: white; font-size: 20px; font-weight: bold; margin: 10px 0;">
						"${taskTitle}"
					</p>
				</div>
				
				<div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; margin-top: -10px;">
					<p style="font-size: 16px;">Continuez comme ça ! 💪</p>
					<p style="color: #666;">Chaque tâche complétée vous rapproche de vos objectifs.</p>
					
					<div style="text-align: center; margin-top: 30px;">
						<a href="http://localhost:3000/tasks" 
						   style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
							Voir mes tâches
						</a>
					</div>
				</div>
			</body>
			</html>
		`;
	}
}
