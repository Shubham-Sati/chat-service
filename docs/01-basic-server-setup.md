# Phase 1: Basic Server Setup & Foundation

## Overview

This document provides a comprehensive guide to the basic server setup implemented in Phase 1 of the chat-service. This phase establishes the foundational architecture, development environment, and core server infrastructure needed for building a real-time chat application.

## Table of Contents

1. [Architecture Decisions](#architecture-decisions)
2. [Implementation Details](#implementation-details)
3. [File Structure](#file-structure)
4. [Key Components](#key-components)
5. [Development Workflow](#development-workflow)
6. [Testing the Implementation](#testing-the-implementation)
7. [Security Measures](#security-measures)
8. [Lessons Learned](#lessons-learned)

## Architecture Decisions

### Technology Stack Selection

- **Node.js with TypeScript**: Chosen for type safety, better IDE support, and maintainability
- **Express.js**: Lightweight, flexible web framework with extensive middleware ecosystem
- **Pattern Reference**: Based on `zoop-admin-service` patterns for consistency

### Design Patterns Applied

1. **Application Class Pattern**: Encapsulated server setup in a dedicated `App` class
2. **Middleware Pipeline**: Organized middleware in a specific order for security and functionality
3. **Configuration Separation**: Environment variables separated from application logic
4. **Structured Logging**: Custom logger implementation for consistent output

## Implementation Details

### 1. Project Initialization

```bash
# Commands used to set up the project
yarn init
yarn add express body-parser helmet cors request-ip dotenv
yarn add -D typescript @types/node @types/express nodemon ts-node prettier
```

### 2. TypeScript Configuration

**`tsconfig.json`** - Configured for modern JavaScript features and strict type checking:

```json
{
  "compilerOptions": {
    "target": "ES2020", // Modern JavaScript features
    "module": "commonjs", // Node.js module system
    "strict": true, // Enable all strict type-checking options
    "esModuleInterop": true, // CommonJS/ES Module interoperability
    "skipLibCheck": true, // Skip type checking of dependencies
    "forceConsistentCasingInFileNames": true,
    "outDir": "./dist", // Output directory for compiled files
    "rootDir": "./src", // Source directory
    "resolveJsonModule": true, // Allow importing JSON files
    "declaration": true, // Generate .d.ts files
    "sourceMap": true // Generate source maps for debugging
  }
}
```

### 3. Environment Configuration

**`.env`** structure with sensible defaults:

```env
# Server Configuration
NODE_ENV=development
PORT=3000
LOG_LEVEL=info

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

## File Structure

```
chat-service/
├── src/
│   ├── app.ts              # Application class with server setup
│   ├── index.ts            # Entry point
│   ├── config/
│   │   └── database.ts     # Database configuration
│   ├── database/
│   │   └── connection.ts   # Database connection with singleton pattern
│   ├── middleware/
│   │   ├── index.ts        # Middleware orchestration
│   │   ├── helmet.middleware.ts      # Security headers
│   │   ├── cors.middleware.ts        # CORS configuration
│   │   ├── requestIp.middleware.ts   # IP extraction
│   │   ├── bodyParser.middleware.ts  # Request parsing
│   │   └── errorHandler.ts # Error handling middleware
│   ├── routes/
│   │   ├── index.ts        # Route orchestration
│   │   ├── health.routes.ts # Health check endpoints
│   │   └── api/
│   │       ├── index.ts    # API router with versioning
│   │       └── v1/
│   │           └── index.ts # Version 1 API routes
│   └── common/
│       └── logger/
│           └── index.ts    # Custom logger implementation
├── docs/                   # Documentation files
├── .env                    # Environment variables
├── .env.example           # Template for environment setup
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── README.md             # Project documentation
```

## Key Components

### 1. Application Class (`src/app.ts`)

The main application class encapsulates all server setup logic with modular initialization.

**Key Features:**

- Database initialization before server start
- Modular middleware initialization through separate files
- Async server start method with database dependency
- Graceful shutdown handling with resource cleanup
- Error boundary setup

### 2. Database Connection (`src/database/connection.ts`)

Singleton pattern implementation for database connection with TypeORM and PostgreSQL.

**Key Features:**

- Singleton pattern prevents multiple connections
- TypeORM with PostgreSQL integration
- Connection pooling and monitoring
- Graceful shutdown with proper cleanup

### 3. Middleware Architecture (`src/middleware/`)

Modular middleware organization with separate files for better maintainability.

**Individual Middleware Files:**

- `helmet.middleware.ts` - Security headers (simplified)
- `cors.middleware.ts` - CORS configuration with environment-based origins
- `requestIp.middleware.ts` - Client IP extraction
- `bodyParser.middleware.ts` - JSON/URL encoded parsing
- `errorHandler.ts` - Global error handling

### 4. API Versioning (`src/routes/api/`)

Version-based API structure for future scalability with `/v1/` prefix for current endpoints.

### 5. Entry Point (`src/index.ts`)

Simple and clean entry point following single responsibility principle with proper error handling.

### 6. Logger Implementation (`src/common/logger/index.ts`)

Custom logger with structured output and log levels.

**Features:**

- Color-coded output for different log levels
- Structured logging with timestamps
- Configurable log levels via environment
- Service name tagging

### 7. Configuration Management (`src/config/`)

Centralized configuration with type safety, separated into domain-specific files like database configuration.

## Development Workflow

### Available Scripts

```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node -- ./src/index.ts",
    "build": "tsc",
    "start": "node ./dist/index.js",
    "format": "prettier --write \"src/**/*.{ts,js,json}\"",
    "lint": "tsc --noEmit && prettier --check \"src/**/*.{ts,js,json}\""
  }
}
```

### Development Setup

1. **Hot Reloading**: Nodemon watches for file changes and restarts server
2. **TypeScript Compilation**: ts-node for development, tsc for production build
3. **Code Formatting**: Prettier for consistent code style
4. **Linting**: TypeScript compiler for type checking

## Testing the Implementation

### 1. Health Check Endpoints

```bash
# Basic health check
curl http://localhost:3000/
# Response: "Up"

# Detailed health check
curl http://localhost:3000/health
# Response: {
#   "status": "healthy",
#   "service": "chat-service",
#   "timestamp": "2024-03-29T09:00:00.000Z",
#   "uptime": 120
# }
```

### 2. Error Handling

```bash
# Test 404 handling
curl http://localhost:3000/invalid-endpoint
# Response: {
#   "err": "That's a bad endpoint!",
#   "data": null
# }
```

## Security Measures

### 1. Helmet.js Integration

Automatically sets security headers:

- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Content-Security-Policy (configurable)

### 2. CORS Configuration

```typescript
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
    credentials: true,
  }),
);
```

### 3. Request Size Limits

```typescript
app.use(bodyParser.json({ limit: "70mb" }));
app.use(bodyParser.urlencoded({ limit: "70mb", extended: true }));
```

### 4. IP Tracking

```typescript
app.use(requestIp.mw());
// Accessible via req.clientIp in route handlers
```

## Middleware Pipeline

The order of middleware registration is crucial and now organized in separate files:

1. **Helmet** - Security headers (simplified, first for protection)
2. **CORS** - Cross-origin handling with environment-based configuration
3. **Request IP** - Client IP extraction
4. **Request Logger** - Development-only logging
5. **Body Parser** - Request body parsing with error handling
6. **Routes** - Application endpoints with API versioning
7. **Error Handler** - Catch-all error handling (last)

## Best Practices Implemented

1. **Environment Variables**: All configuration externalized
2. **Type Safety**: Full TypeScript coverage with strict mode
3. **Error Handling**: Comprehensive error catching and logging
4. **Code Organization**: Modular architecture with separated middleware files
5. **Database Pattern**: Singleton pattern for connection management
6. **API Versioning**: Future-ready API structure with version prefixes
7. **Development Experience**: Hot reloading and formatted output
8. **Simplified Architecture**: Minimal complexity with essential features only

## Common Issues and Solutions

### Issue 1: Port Already in Use

```bash
# Solution: Change port in .env or kill existing process
lsof -i :3000
kill -9 <PID>
```

### Issue 2: TypeScript Compilation Errors

```bash
# Solution: Check TypeScript syntax
yarn lint
```

### Issue 3: Environment Variables Not Loading

```bash
# Solution: Ensure .env file exists and dotenv is imported first
cp .env.example .env
```

## Lessons Learned

1. **Middleware Order Matters**: Security middleware should come first
2. **Graceful Shutdown**: Important for production deployments
3. **Structured Logging**: Crucial for debugging and monitoring
4. **Type Safety**: Catches errors early in development
5. **Configuration Management**: Centralized config prevents scattered magic values

## Next Steps

With Phase 1 and Phase 2 complete, the server is ready for:

- Authentication implementation (Phase 3)
- WebSocket integration for real-time features
- API endpoint development using the v1 structure
- User management and chat room features

## Verification Checklist

- [x] Server starts successfully on configured port
- [x] Database connection established before server start
- [x] Health endpoints respond correctly with database status
- [x] 404 handling works for invalid routes
- [x] Logging outputs to console with proper formatting
- [x] TypeScript compiles without errors
- [x] Hot reloading works in development
- [x] Security headers are set by Helmet (simplified)
- [x] CORS is properly configured with environment origins
- [x] Environment variables are loaded correctly
- [x] Graceful shutdown on SIGINT/SIGTERM with proper cleanup
- [x] Modular middleware architecture implemented
- [x] API versioning structure ready for v1 endpoints

---

**Phase Status**: ✅ Complete and Production Ready (includes database integration)

**Last Updated**: March 2024

**Next Phase**: Phase 3 - Authentication Implementation
