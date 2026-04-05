/**
 * Email Service Constants - Basic Configuration
 */

export const EMAIL_CONSTANTS = {
  // Maileroo API
  MAILEROO: {
    API_URL: "https://smtp.maileroo.com/api/v2",
    SEND_ENDPOINT: "/emails",
    TIMEOUT: 30000,
  },

  // Basic validation
  VALIDATION: {
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },

  // Error messages
  ERRORS: {
    EMAIL_REQUIRED: "Email address is required",
    SUBJECT_REQUIRED: "Email subject is required", 
    CONTENT_REQUIRED: "Email content is required",
    INVALID_EMAIL: "Invalid email address format",
    SERVICE_UNAVAILABLE: "Email service is temporarily unavailable",
    QUOTA_EXCEEDED: "Email sending quota exceeded",
  },

  // Default settings
  DEFAULTS: {
    FROM_EMAIL: "noreply@chatservice.com",
    FROM_NAME: "Chat Service",
    APP_NAME: "Chat Service",
  },

  // Email tags
  TAGS: {
    TRANSACTIONAL: "transactional",
    PASSWORD_RESET: "password-reset",
    EMAIL_VERIFICATION: "email-verification",
  },
} as const;
