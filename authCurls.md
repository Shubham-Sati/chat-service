# Chat Service API Testing Guide

## Base Configuration

- **Base URL**: `http://localhost:3000`
- **Port**: 3000 (configurable in .env)
- **Authentication**: JWT (Bearer token + httpOnly cookies)

## 📋 Authentication Endpoints

### 1. Register User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "username": "johndoe",
    "password": "MyPass123!",
    "full_name": "John Doe"
  }'
```

**Response Example:**

```json
{
  "statusCode": 201,
  "success": true,
  "data": {
    "user": {
      "user_id": 1,
      "user_pid": "usr_abc123",
      "username": "johndoe",
      "email": "john@example.com",
      "full_name": "John Doe"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "message": "User registered successfully"
}
```

### 2. Login User

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "john@example.com",
    "password": "MyPass123!"
  }'
```

**Response Example:**

```json
{
  "statusCode": 200,
  "success": true,
  "data": {
    "user": {
      "user_id": 1,
      "user_pid": "usr_abc123",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "message": "Login successful"
}
```

### 3. Refresh Token

```bash
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -c cookies.txt
```

**Note**: Requires refresh token in cookies from login

### 4. Logout User

```bash
curl -X POST http://localhost:3000/api/v1/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -b cookies.txt
```

### 5. Send Email Verification

```bash
curl -X POST http://localhost:3000/api/v1/auth/send-verification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

**Response Example (Success):**

```json
{
  "statusCode": 200,
  "success": true,
  "data": {
    "message": "Verification email sent successfully",
    "verificationToken": "secure-verification-token-here" // Only in development mode
  },
  "message": "Verification email sent successfully"
}
```

**Note**:

- Requires Redis to be running
- In production, verification token is not returned in response
- In development, token is returned for testing purposes
- Redis keys: `email-verification-token:{token}`
- Token expires in 24 hours

### 6. Verify Email

```bash
curl -X POST http://localhost:3000/api/v1/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification-token-from-email"
  }'
```

**Response Example (Success):**

```json
{
  "statusCode": 200,
  "success": true,
  "data": null,
  "message": "Email verified successfully"
}
```

**Note**:

- Sets `is_verified = true` in the database
- Deletes verification token from Redis
- Prevents duplicate verification attempts

### 7. Forgot Password

```bash
curl -X POST http://localhost:3000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

**Response Example (Success):**

```json
{
  "statusCode": 200,
  "success": true,
  "data": {
    "message": "Password reset link has been sent to your registered mail",
    "resetToken": "secure-token-here" // Only in development mode
  },
  "message": "Password reset instructions sent successfully"
}
```

**Note**:

- Requires Redis to be running
- In production, reset token is not returned in response
- In development, token is returned for testing purposes
- Rate limited to 3 requests per email per hour
- Redis keys: `password-reset-token:{token}` and `password-reset-rate:{email}`

### 8. Reset Password

```bash
curl -X POST http://localhost:3000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset-token-from-email",
    "newPassword": "NewPass123!"
  }'
```

**Response Example (Success):**

```json
{
  "statusCode": 200,
  "success": true,
  "data": null,
  "message": "Password reset successful"
}
```

**Password Requirements:**

- Minimum 5 characters
- At least 1 number
- At least 1 special character (!@#$%^&\*(),.?":{}|<>)

## 👤 User Management Endpoints

### 9. Get Current User Profile

```bash
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Response Example:**

```json
{
  "statusCode": 200,
  "success": true,
  "data": {
    "user_id": 1,
    "user_pid": "usr_abc123",
    "username": "johndoe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "avatar_url": null,
    "metadata": null,
    "created_at": "2024-04-01T12:00:00Z"
  },
  "message": "User profile retrieved successfully"
}
```

### 10. Update User Profile

```bash
curl -X PUT http://localhost:3000/api/v1/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "full_name": "John Updated Doe",
    "avatar_url": "https://example.com/avatar.jpg",
    "metadata": {"bio": "Software Developer"}
  }'
```

**Allowed Fields**:

- `full_name` (string, max 100 chars)
- `avatar_url` (valid URL)
- `metadata` (JSON object)

### 11. Delete User Account (Soft Delete)

```bash
curl -X DELETE http://localhost:3000/api/v1/users/account \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -b cookies.txt
```

**Note**: Sets `is_deleted=true` and `is_active=false`

### 12. Get User by ID (Public Info)

```bash
curl -X GET http://localhost:3000/api/v1/users/123 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Returns**: Limited public information only (user_pid, username, full_name, avatar_url, created_at)

## 🔧 System Endpoints

### 13. Health Check

```bash
curl -X GET http://localhost:3000/health
```

**Response Example:**

```json
{
  "status": "healthy",
  "service": "chat-service",
  "timestamp": "2024-04-01T12:00:00.000Z",
  "uptime": 120,
  "database": {
    "connected": true
  }
}
```

### 14. API Status

```bash
curl -X GET http://localhost:3000/api/v1/status
```

**Returns**: List of all available endpoints

### 15. Basic Service Check

```bash
curl -X GET http://localhost:3000/
```

**Returns**: `"Up"`

## 🚀 Complete Test Flow

### Step-by-Step Testing

```bash
# Step 1: Register a new user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "Test123!",
    "full_name": "Test User"
  }'

# Step 2: Login and save cookies (note the access token in response)
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'

# Step 3: Export access token from login response
export ACCESS_TOKEN="your-access-token-here"

# Step 4: Get user profile
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# Step 5: Update profile
curl -X PUT http://localhost:3000/api/v1/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "full_name": "Updated Name",
    "metadata": {"bio": "Backend Developer"}
  }'

# Step 6: Refresh access token (uses cookie from login)
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -b cookies.txt -c cookies.txt

# Step 7: Get another user's public info
curl -X GET http://localhost:3000/api/v1/users/1 \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# Step 8: Logout
curl -X POST http://localhost:3000/api/v1/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -b cookies.txt

# Step 9: Send Email Verification (requires Redis)
curl -X POST http://localhost:3000/api/v1/auth/send-verification \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Step 10: Verify Email (use token from step 9 if in dev mode)
curl -X POST http://localhost:3000/api/v1/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification-token-here"
  }'

# Step 11: Forgot Password (requires Redis)
curl -X POST http://localhost:3000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Step 12: Reset Password (use token from step 11 if in dev mode)
curl -X POST http://localhost:3000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset-token-here",
    "newPassword": "NewTest123!"
  }'
```

## 🛠 Helper Commands

### Pretty JSON Output with jq

```bash
# Install jq first
# macOS: brew install jq
# Linux: apt-get install jq

# Use with any command
curl -X GET http://localhost:3000/health | jq .
```

### Verbose Mode (Debug Headers)

```bash
curl -v -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "Test123!"}'
```

### Save Response to File

```bash
curl -X GET http://localhost:3000/api/v1/status -o status.json
```

### Using HTTPie (Alternative to curl)

```bash
# Install: brew install httpie

# Login example
http POST localhost:3000/api/v1/auth/login \
  email=test@example.com \
  password=Test123!

# Get profile
http GET localhost:3000/api/v1/users/profile \
  "Authorization: Bearer $ACCESS_TOKEN"
```

## 📝 Important Notes

1. **Access Token**: Replace `YOUR_ACCESS_TOKEN` with actual token from login response
2. **Cookies**: Use `-c cookies.txt` to save cookies, `-b cookies.txt` to send cookies
3. **Server**: Ensure server is running (`npm run dev`) on port 3000
4. **Redis**: Password reset functionality requires Redis running locally (`redis-server`)
5. **Password Requirements**: Minimum 5 characters, 1 number, 1 special character
6. **Token Expiry**:
   - Access token: 15 minutes
   - Refresh token: 7 days
   - Reset token: 15 minutes (stored in Redis)
7. **Soft Delete**: Deleted users have `is_deleted=true` but remain in database
8. **Validation Errors**: Return 400 with detailed validation messages
9. **Rate Limiting**: Password reset limited to 3 requests per email per hour

## 🔒 Authentication Flow

```mermaid
graph LR
    A[Register] --> B[Login]
    B --> C[Get Access Token]
    C --> D[Use Protected Routes]
    D --> E{Token Expired?}
    E -->|Yes| F[Refresh Token]
    E -->|No| D
    F --> C
    D --> G[Logout]
```

## 🐛 Common Issues

### Issue: "Unauthorized" error

**Solution**: Token expired - refresh it using the refresh endpoint

### Issue: "User not found"

**Solution**: User might be deleted or inactive

### Issue: "Invalid credentials"

**Solution**: Check email/password combination

### Issue: Cookie not saved

**Solution**: Use `-c cookies.txt` flag with curl

## 📊 Response Status Codes

| Code | Meaning                              |
| ---- | ------------------------------------ |
| 200  | Success                              |
| 201  | Created (Registration)               |
| 400  | Bad Request (Validation Error)       |
| 401  | Unauthorized (Invalid/Expired Token) |
| 404  | Not Found                            |
| 409  | Conflict (Email/Username Exists)     |
| 500  | Internal Server Error                |

## 🚦 Running the Server

```bash
# Navigate to project
cd /Users/shubhamsati/Learn/Learn\ be/chat-service

# Install dependencies (if needed)
npm install

# Run in development mode
npm run dev

# Run in production mode
npm run build && npm start
```

---

**Created for**: Chat Service Authentication Testing  
**API Version**: v1  
**Last Updated**: April 2024
