/**
 * Basic Email Service
 */

import { MailerooClient } from './maileroo.client';
import { EmailOptions, EmailSendResult } from './email.interface';
import { EMAIL_CONSTANTS } from '@/constants/email.constants';
import logger from '@/common/logger';

export class EmailService {
  private mailerooClient: MailerooClient;

  constructor() {
    const apiKey = process.env.EMAIL_API_KEY || '';
    const fromEmail = process.env.EMAIL_FROM_ADDRESS || EMAIL_CONSTANTS.DEFAULTS.FROM_EMAIL;
    const fromName = process.env.EMAIL_FROM_NAME || EMAIL_CONSTANTS.DEFAULTS.FROM_NAME;

    if (!apiKey) {
      logger.error('Email API key is not configured');
    }

    this.mailerooClient = new MailerooClient(apiKey, fromEmail, fromName);
  }

  async sendEmail(options: EmailOptions): Promise<EmailSendResult> {
    return this.mailerooClient.sendEmail(options);
  }

  async sendPasswordResetEmail(email: string, resetLink: string): Promise<EmailSendResult> {
    const emailOptions: EmailOptions = {
      to: email,
      subject: 'Password Reset Request',
      html: `
        <h2>Password Reset</h2>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link will expire in 15 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
      text: `Password Reset\n\nYou requested a password reset. Use this link to reset your password: ${resetLink}\n\nThis link will expire in 15 minutes.\n\nIf you didn't request this, please ignore this email.`,
      tags: [EMAIL_CONSTANTS.TAGS.PASSWORD_RESET],
    };

    return this.sendEmail(emailOptions);
  }

  async sendVerificationEmail(email: string, verificationLink: string): Promise<EmailSendResult> {
    const emailOptions: EmailOptions = {
      to: email,
      subject: 'Verify Your Email',
      html: `
        <h2>Email Verification</h2>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${verificationLink}">Verify Email</a>
        <p>This link will expire in 24 hours.</p>
      `,
      text: `Email Verification\n\nPlease verify your email address using this link: ${verificationLink}\n\nThis link will expire in 24 hours.`,
      tags: [EMAIL_CONSTANTS.TAGS.EMAIL_VERIFICATION],
    };

    return this.sendEmail(emailOptions);
  }
}

// Export singleton instance
export const emailService = new EmailService();