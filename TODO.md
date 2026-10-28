# Chat Service - TODO List

## Current Phase: Phase 3c - Email Service Implementation

### Email Service Architecture (Production-Level)

#### Folder Structure:

```
src/
├── clients/                    # External service integrations
│   ├── email/                 # Email service
│   │   ├── maileroo.client.ts # Maileroo implementation
│   │   ├── email.interface.ts # Email interfaces
│   │   └── email.service.ts   # Email service abstraction
│   ├── analytics/             # Future: Analytics service
│   └── notification/          # Future: Push notifications
├── templates/                  # Email templates
│   ├── password-reset.ts
│   ├── email-verification.ts
│   └── welcome.ts
└── constants/                  # Email constants
    └── email.constants.ts
```

#### Implementation Plan:

1. **Maileroo Integration**:
   - API key configuration (3,000 emails/month FREE)
   - Template management
   - Batch sending capability
   - Error handling and retry logic

2. **Email Service Features**:
   - Queue-based sending (Redis)
   - Template rendering
   - Multi-language support
   - Tracking (open rates, clicks)
   - Unsubscribe management

3. **Email Types**:
   - Password reset
   - Email verification
   - Welcome email
   - Account deletion confirmation
   - Security alerts

### Phase 3: Authentication & API Development - Implementation Details

#### 1. Authentication System Architecture

**JWT-Based Authentication:**

- **Access Token**: Short-lived (15-30 mins), stored in memory/localStorage
- **Refresh Token**: Long-lived (7-30 days), stored in httpOnly cookies
- **Token Rotation**: New refresh token issued on each refresh

**Password Security:**

- **Hashing**: bcrypt with 10-12 salt rounds
- **Validation**: Min 5 chars, complexity requirements
- **Reset Flow**: Token-based email verification

#### 2. Required Dependencies

```json
{
  "dependencies": {
    "bcrypt": "^5.1.0",
    "jsonwebtoken": "^9.0.0",
    "express-validator": "^7.0.0",
    "cookie-parser": "^1.4.6"
  },
  "@types": {
    "@types/bcrypt": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/cookie-parser": "^1.4.3"
  }
}
```

#### 3. Entity Structure

**User Entity** (`src/entities/User.ts`):

```typescript
@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  user_id: number;

  @Column({ unique: true, type: "varchar", length: 40 })
  user_pid: string; // Public ID (UUID)

  @Column({ unique: true, type: "varchar", length: 50 })
  username: string;

  @Column({ unique: true, type: "varchar", length: 255 })
  email: string;

  @Column({ type: "varchar", length: 255 })
  password_hash: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  full_name: string; // Display name

  @Column({ type: "varchar", length: 500, nullable: true })
  avatar_url: string; // Profile picture URL

  @Column({ type: "jsonb", nullable: true })
  metadata: object; // Additional user data

  @Column({ nullable: true })
  refresh_token: string; // Store hashed version

  @Column({ type: "timestamp", nullable: true })
  last_seen_at: Date;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_deleted: boolean; // Soft delete flag

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

#### 4. API Endpoints Structure

```
/api/v1/auth/
  POST   /register     - User registration
  POST   /login        - User login
  POST   /refresh      - Refresh access token
  POST   /logout       - Invalidate tokens
  POST   /verify-email - Email verification
  POST   /reset-password - Password reset

/api/v1/users/
  GET    /profile      - Get current user
  PUT    /profile      - Update profile
  DELETE /account      - Delete account
  GET    /:id          - Get user by ID (public info)
```

#### 5. Middleware Components

**Authentication Middleware** (`src/middleware/auth.middleware.ts`):

- Verify JWT access token
- Extract user info from token
- Attach user to request object

**Validation Middleware** (`src/middleware/validation.middleware.ts`):

- Input sanitization
- Request validation using express-validator
- Error formatting

#### 6. Service Layer Pattern

```
src/
├── services/
│   ├── auth.service.ts      // Authentication logic
│   ├── user.service.ts      // User CRUD operations
│   └── token.service.ts     // JWT management
├── controllers/
│   ├── auth.controller.ts   // Auth endpoints
│   └── user.controller.ts   // User endpoints
├── dbops/
│   └── user.dbops.ts        // Database queries
└── utils/
    ├── password.util.ts      // Hashing utilities
    └── jwt.util.ts          // Token utilities
```

#### 7. Authentication Flow

**Registration:**

1. Validate input (email, username, password)
2. Check for existing user
3. Hash password with bcrypt
4. Generate user_pid (UUID)
5. Create user record
6. Generate JWT tokens
7. Return user data + tokens

**Login:**

1. Validate credentials
2. Find user by email/username
3. Compare password hash
4. Update last_seen_at
5. Generate new tokens
6. Set refresh token in httpOnly cookie
7. Return access token + user data

**Token Refresh:**

1. Extract refresh token from cookie
2. Verify refresh token
3. Find user with matching token
4. Generate new access + refresh tokens
5. Update stored refresh token
6. Return new access token

**Forgot Password Flow:**

1. User requests password reset with email
2. Verify email exists in database
3. Generate secure reset token (UUID or crypto.randomBytes)
4. Store token in Redis with 15min expiry: `password-reset-token:{token}` → `{user_pid}`
5. Send reset link via email
6. User clicks link with token
7. Validate token exists and not expired
8. Allow user to set new password
9. Hash new password and update in database
10. Invalidate reset token in Redis
11. Clear any failed attempt counters
12. Optional: Send confirmation email

**Password Reset Options:**

- **Email-based**: Send reset link to registered email
- **SMS OTP** (Alternative): Send 6-digit code to registered phone ( This will implement later if required. )
- **Security Questions** (Fallback): Answer pre-configured security questions ( No Need for now )
- **Admin Reset** (Support): Manual reset by support team with verification

#### 8. Security Considerations

**Rate Limiting:** (Redis-based)

**Failed Login Attempts:**

- Store failed login attempts per user in Redis with key: `login-failed:{user_email}`
- After 3 failed attempts, block user for 10 minutes
- Redis key expiry: 10 minutes after 3rd failed attempt
- Clear failed attempts on successful login

**Password Reset Protection:**

- Store password reset rate limiting with key: `password-reset-rate:{user_email}`
- After 3 reset requests, block further requests for 1 hour
- Redis key expiry: 1 hour after first request
- Track attempts separately from login attempts

**General Rate Limits:**

- Login: 5 attempts per IP per 15 minutes
- Registration: 3 accounts per IP per hour
- Password reset request: 3 requests per email per hour

**Additional Security:**

- CSRF protection for state-changing operations
- Input validation on all endpoints
- SQL injection prevention via TypeORM
- XSS protection via helmet
- Password strength requirements (min 5 chars, 1 number, 1 special char)
- Account lockout after failed attempts
- Session invalidation on password change
- IP tracking for suspicious activity

#### 9. Environment Variables

```env
# JWT Configuration
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION=15m
```

#### 10. Testing Approach

**Unit Tests:**

- Password hashing/comparison
- JWT generation/verification
- Input validation

**Integration Tests:**

- Full authentication flows
- Database operations
- Token refresh cycle

#### 11. Error Handling

**Standard error responses:**

```json
{
  "error": {
    "code": "AUTH_INVALID_CREDENTIALS",
    "message": "Invalid email or password",
    "statusCode": 401
  }
}
```

#### 12. Session Management

**Options:**

1. **Stateless** (Recommended): JWT only, no server sessions
2. **Hybrid**: JWT + Redis for session tracking
3. **Stateful**: Sessions in PostgreSQL/Redis

### Implementation Priority

#### Phase 3a - Core Auth ✅

- [x] Install required dependencies (bcrypt, jsonwebtoken, express-validator, cookie-parser)
- [x] Create User entity with TypeORM decorators (matching db-migration schema)
- [x] Implement user dbops with basic CRUD operations
- [x] Create password utility functions (hash, compare)
- [x] Implement JWT utility functions (generate, verify)
- [x] Build registration endpoint with validation
- [x] Build login endpoint with credential verification

#### Phase 3b - Token Management ✅

- [x] Implement refresh token flow
- [x] Create logout functionality
- [x] Build token validation middleware
- [x] Add refresh token rotation
- [x] Implement token blacklisting (optional)

#### Phase 3c - User Management ✅ COMPLETED

- [x] Create profile retrieval endpoint
- [x] Implement profile update functionality
- [x] Add password reset flow (fully implemented with Redis tokens)
- [x] Build email verification system (Completed with Maileroo)
  - [x] Create client folder for microservices integration
  - [x] Implement Maileroo email service class
  - [x] Create email templates (password reset, verification)
  - [x] Add basic email sending functionality
  - [x] Implement error handling and logging
- [x] Implement account deletion

#### Phase 3d - Security ⏳

- [x] Add rate limiting for password reset (Redis-based, 3 per hour)
- [ ] Add general rate limiting middleware
- [ ] Implement account lockout mechanism
- [ ] Add CSRF protection
- [x] Configure security headers (Helmet.js)
- [x] Add input sanitization (express-validator)

#### Phase 3e - Analytics Integration with Kafka ⏳

**Kafka Setup:**

- [ ] Install Kafka dependencies (kafkajs)
- [ ] Create Kafka producer configuration
- [ ] Set up Kafka connection with error handling
- [ ] Create event publishing utility functions
- [ ] Add Kafka environment variables (brokers, topics)

**Analytics Events to Track:**

**Authentication Events:**

- [ ] `user.login.attempt` - Login attempt initiated
- [ ] `user.login.success` - Successful login
- [ ] `user.login.failed` - Failed login with reason (wrong password, user not found, account locked)
- [ ] `user.logout` - User logged out

**Registration Events:**

- [ ] `user.registration.attempt` - Registration attempt initiated
- [ ] `user.registration.success` - Account created successfully
- [ ] `user.registration.failed` - Failed registration with reason (email exists, validation error)

**Password Management Events:**

- [ ] `user.password.reset.request` - Password reset requested
- [ ] `user.password.reset.token.generated` - Reset token created
- [ ] `user.password.reset.success` - Password successfully reset
- [ ] `user.password.reset.failed` - Failed reset attempt (invalid token, expired token)
- [ ] `user.password.change` - Password changed by logged-in user
- [ ] `user.password.change.failed` - Failed password change (wrong old password)

**Token Events:**

- [ ] `user.token.refresh` - Access token refreshed
- [ ] `user.token.refresh.failed` - Failed token refresh
- [ ] `user.token.expired` - Token expiration detected
- [ ] `user.token.revoked` - Token manually revoked

**Security Events:**

- [ ] `security.rate_limit.exceeded` - Rate limit triggered with details
- [ ] `security.account.locked` - Account locked due to failed attempts
- [ ] `security.account.unlocked` - Account unlocked (manual or timeout)
- [ ] `security.suspicious.activity` - Unusual login pattern detected

**Event Payload Structure:**

```typescript
{
  event_type: string,
  user_id?: string,
  user_email?: string,
  ip_address: string,
  user_agent: string,
  timestamp: Date,
  success: boolean,
  error_code?: string,
  error_message?: string,
  metadata: {
    // Additional context based on event type
    attempt_count?: number,
    lock_duration?: number,
    rate_limit_type?: string,
    // etc.
  }
}
```

**Implementation Tasks:**

- [ ] Create event publisher service (`src/services/analytics.service.ts`)
- [ ] Add event publishing to auth endpoints
- [ ] Implement async event publishing (non-blocking)
- [ ] Add error handling for Kafka failures (fallback to logs)
- [ ] Create event types and interfaces
- [ ] Add event batching for high throughput (optional)

---

## Future Phases

### Phase 4: Core Chat Features

- [ ] Message CRUD operations
- [ ] Room-based messaging
- [ ] Message entities and relationships
- [ ] Real-time message delivery preparation

### Phase 5: WebSocket Implementation

- [ ] Socket.io integration
- [ ] Real-time messaging
- [ ] Room-based communication
- [ ] Connection management
- [ ] Event handling

### Phase 6: Advanced Features

- [ ] File upload/attachment support
- [ ] Message reactions
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Message search
- [ ] Push notifications

### Phase 7: Testing & Documentation

- [ ] Unit test coverage
- [ ] Integration tests
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Performance testing
- [ ] Security testing

### Phase 8: DevOps & Deployment

- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Environment configuration
- [ ] Monitoring and logging
- [ ] Production deployment

---

## Completed Phases ✅

### Phase 1: Basic Server Setup ✅

- [x] Express.js server with middleware
- [x] TypeScript configuration
- [x] Health endpoints
- [x] Development environment
- [x] Error handling
- [x] Logging system
- [x] Code quality tools

### Phase 2: Database Integration ✅

- [x] PostgreSQL connection
- [x] TypeORM integration
- [x] Connection pooling
- [x] Singleton pattern
- [x] Query scopes
- [x] Transaction support
- [x] Graceful shutdown

### Phase 3: Authentication & API Development ✅ (Core Implementation Complete)

#### Phase 3a - Core Auth ✅

- [x] All dependencies installed and configured
- [x] User entity with proper TypeORM decorators
- [x] Complete user database operations (CRUD)
- [x] Password security with bcrypt hashing and validation
- [x] JWT utilities with access/refresh token generation
- [x] Registration endpoint with comprehensive validation
- [x] Login endpoint with credential verification and security

#### Phase 3b - Token Management ✅

- [x] Complete refresh token flow implementation
- [x] Secure logout with token cleanup
- [x] Authentication middleware with JWT verification
- [x] Refresh token rotation for enhanced security
- [x] Token storage in httpOnly cookies

#### Phase 3c - User Management ✅

- [x] Profile retrieval with proper authentication
- [x] Profile update with validation middleware
- [x] Account soft deletion functionality
- [x] Public user info endpoint
- [x] Password reset flow (fully implemented with Redis)
- [x] Email verification system (fully implemented with Maileroo)

#### Additional Implementations Completed:

- [x] Centralized response handling system (chatResponses)
- [x] Error codes constants for consistent error messaging
- [x] Comprehensive validation middleware
- [x] Proper TypeScript typing throughout
- [x] Production-ready folder structure following zoop-admin-service patterns
- [x] Security best practices (httpOnly cookies, password hashing, input validation)
- [x] Structured logging for debugging and monitoring
- [x] API endpoint documentation in route comments
- [x] Password reset with Redis tokens and rate limiting
- [x] Proper error responses (429 for rate limits)
- [x] Redis key structure optimization (flat structure)
- [x] Validation middleware for all auth endpoints
- [x] Maileroo email service integration (password reset & email verification)
- [x] Email templates for password reset and verification
- [x] Database field for email verification status (is_verified)

**Status**: Core authentication system is production-ready. Password reset is fully functional with Redis. Email verification is fully implemented with Maileroo email service (3,000 emails/month free tier).

---

## Notes

- All tasks should follow the established patterns from zoop-admin-service
- Maintain simple, essential-only implementations
- Use the existing database schema from db-migration tool
- Follow TypeScript strict mode and proper typing
- Ensure proper error handling and logging throughout
- Keep security as a top priority in all implementations

---

**Last Updated**: April 2026
**Current Status**: Phase 3 Complete with Maileroo Email Service - Ready for Phase 4 (Core Chat Features)
