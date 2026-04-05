/**
 * Email Service Interfaces for Maileroo Integration
 * Defines contracts for email operations with production-level features
 */

/**
 * Base email options
 */
export interface EmailOptions {
  to: string | string[];
  subject: string;
  from?: string;
  replyTo?: string;
  cc?: string[];
  bcc?: string[];
  html?: string;
  text?: string;
  attachments?: EmailAttachment[];
  priority?: "high" | "normal" | "low";
  tags?: string[];
  metadata?: Record<string, any>;
}

/**
 * Email attachment
 */
export interface EmailAttachment {
  content: string; // Base64 encoded content
  filename: string;
  type?: string;
  disposition?: "attachment" | "inline";
}

/**
 * Template email options
 */
export interface TemplateEmailOptions {
  to: string | string[];
  templateType: EmailTemplateType;
  templateData: Record<string, any>;
  from?: string;
  replyTo?: string;
  priority?: "high" | "normal" | "low";
  tags?: string[];
}

/**
 * Email send result
 */
export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  timestamp: Date;
  provider?: string;
}

/**
 * Batch email result
 */
export interface BatchEmailResult {
  successful: number;
  failed: number;
  results: EmailSendResult[];
}

/**
 * Email template types
 */
export enum EmailTemplateType {
  PASSWORD_RESET = "password_reset",
  EMAIL_VERIFICATION = "email_verification",
  WELCOME = "welcome",
  ACCOUNT_DELETED = "account_deleted",
  SECURITY_ALERT = "security_alert",
  LOGIN_NOTIFICATION = "login_notification",
}

/**
 * Template data interfaces
 */
export interface PasswordResetTemplateData {
  username: string;
  fullName?: string;
  resetLink: string;
  expiryTime: string;
  supportEmail: string;
  appName: string;
}

export interface EmailVerificationTemplateData {
  username: string;
  fullName?: string;
  verificationLink: string;
  expiryTime: string;
  appName: string;
}

export interface WelcomeTemplateData {
  username: string;
  fullName?: string;
  loginUrl: string;
  supportEmail: string;
  appName: string;
}

export interface SecurityAlertTemplateData {
  username: string;
  fullName?: string;
  alertType: string;
  ipAddress?: string;
  location?: string;
  timestamp: string;
  actionLink?: string;
  supportEmail: string;
  appName: string;
}

/**
 * Email service interface
 */
export interface IEmailService {
  /**
   * Send a single email with HTML/text content
   */
  sendEmail(options: EmailOptions): Promise<EmailSendResult>;

  /**
   * Send template-based email
   */
  sendTemplateEmail(options: TemplateEmailOptions): Promise<EmailSendResult>;

  /**
   * Send multiple emails
   */
  sendBatchEmails(emails: EmailOptions[]): Promise<BatchEmailResult>;

  /**
   * Queue email for later sending (with Redis)
   */
  queueEmail(options: EmailOptions | TemplateEmailOptions): Promise<string>;

  /**
   * Validate email address format
   */
  validateEmail(email: string): boolean;

  /**
   * Get service health status
   */
  getHealthStatus(): Promise<EmailServiceHealth>;
}

/**
 * Email service health status
 */
export interface EmailServiceHealth {
  status: "healthy" | "degraded" | "unhealthy";
  provider: string;
  lastChecked: Date;
  monthlyQuota?: {
    used: number;
    limit: number;
    remaining: number;
  };
  dailyQuota?: {
    used: number;
    limit: number;
    remaining: number;
  };
}

/**
 * Email queue job for Redis
 */
export interface EmailQueueJob {
  id: string;
  type: "email" | "template";
  email: EmailOptions | TemplateEmailOptions;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  scheduledFor?: Date;
  lastAttempt?: Date;
  error?: string;
  priority: number; // 1 = highest, 10 = lowest
}

/**
 * Maileroo API request/response types
 */
export interface MailerooSendRequest {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  reply_to?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: MailerooAttachment[];
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface MailerooAttachment {
  content: string;
  filename: string;
  type?: string;
  disposition?: string;
}

export interface MailerooSendResponse {
  success?: boolean;
  id?: string;
  reference_id?: string;
  message?: string;
  error?: string;
}

/**
 * Email configuration
 */
export interface EmailConfig {
  provider: "maileroo" | "sendgrid" | "mailgun";
  apiKey: string;
  apiUrl?: string;
  from: {
    email: string;
    name: string;
  };
  replyTo?: {
    email: string;
    name: string;
  };
  templates: {
    baseUrl?: string;
    path?: string;
  };
  queue: {
    enabled: boolean;
    maxRetries: number;
    retryDelay: number; // in milliseconds
  };
  limits: {
    dailyLimit?: number;
    monthlyLimit?: number;
    rateLimitPerMinute?: number;
  };
}
