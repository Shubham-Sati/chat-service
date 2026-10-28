/**
 * Basic Maileroo Email Client
 */

import axios, { AxiosInstance } from "axios";
import { EmailOptions, EmailSendResult } from "./email.interface";
import { EMAIL_CONSTANTS } from "@/constants/email.constants";
import logger from "@/common/logger";

export class MailerooClient {
  private axiosInstance: AxiosInstance;
  private fromEmail: string;
  private fromName: string;

  constructor(
    apiKey: string,
    fromEmail: string,
    fromName: string = "Chat Service",
  ) {
    this.fromEmail = fromEmail;
    this.fromName = fromName;

    this.axiosInstance = axios.create({
      baseURL: EMAIL_CONSTANTS.MAILEROO.API_URL,
      timeout: EMAIL_CONSTANTS.MAILEROO.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<EmailSendResult> {
    try {
      this.validateEmail(options);

      const payload = {
        from: { 
          address: this.fromEmail, 
          name: this.fromName 
        },
        to: Array.isArray(options.to) 
          ? options.to.map(email => ({ address: email }))
          : [{ address: options.to }],
        subject: options.subject,
        html: options.html,
        plain: options.text,
        tags: options.tags || [EMAIL_CONSTANTS.TAGS.TRANSACTIONAL],
      };

      const response = await this.axiosInstance.post(
        EMAIL_CONSTANTS.MAILEROO.SEND_ENDPOINT,
        payload,
      );

      logger.info("[Maileroo] Email sent successfully", {
        to: options.to,
        subject: options.subject,
      });

      return {
        success: true,
        messageId: response.data.id || response.data.reference_id,
        timestamp: new Date(),
        provider: "maileroo",
      };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        EMAIL_CONSTANTS.ERRORS.SERVICE_UNAVAILABLE;

      logger.error("[Maileroo] Email send failed", {
        error: errorMessage,
        to: options.to,
        subject: options.subject,
      });

      return {
        success: false,
        error: errorMessage,
        timestamp: new Date(),
        provider: "maileroo",
      };
    }
  }

  private validateEmail(options: EmailOptions): void {
    if (!options.to) {
      throw new Error(EMAIL_CONSTANTS.ERRORS.EMAIL_REQUIRED);
    }
    if (!options.subject) {
      throw new Error(EMAIL_CONSTANTS.ERRORS.SUBJECT_REQUIRED);
    }
    if (!options.html && !options.text) {
      throw new Error(EMAIL_CONSTANTS.ERRORS.CONTENT_REQUIRED);
    }

    const emailRegex = EMAIL_CONSTANTS.VALIDATION.EMAIL_REGEX;
    const recipients = Array.isArray(options.to) ? options.to : [options.to];

    for (const email of recipients) {
      if (!emailRegex.test(email)) {
        throw new Error(`${EMAIL_CONSTANTS.ERRORS.INVALID_EMAIL}: ${email}`);
      }
    }
  }
}
