# Chat Service (Node.js/TypeScript)

Real-time Chat Service for Learning Backend Concepts

## ✅ Completed Tasks

### Phase 1: Basic Server Setup ✅

- [x] **Basic Server Setup**: Express.js server with proper middleware configuration
- [x] **TypeScript Configuration**: Full TypeScript setup with proper type definitions
- [x] **Health Endpoints**: GET / and GET /health endpoints for monitoring
- [x] **Development Environment**: Nodemon setup for hot reloading during development
- [x] **Dependency Management**: Package.json with all necessary dependencies
- [x] **Error Handling**: Proper middleware setup for CORS, helmet, body-parser
- [x] **Logging System**: Structured logging with custom logger implementation
- [x] **Code Quality Tools**: Prettier formatting and TypeScript linting commands

### Phase 2: Database Integration ✅

- [x] **PostgreSQL Connection**: TypeORM integration with PostgreSQL database
- [x] **Connection Pooling**: Optimized connection pool configuration (100 max, 10 min)
- [x] **Singleton Pattern**: Database connection following zoop-admin-service patterns
- [x] **Environment Configuration**: Comprehensive database configuration with detailed comments
- [x] **Path Aliases**: `@/` import aliases with tsconfig-paths for cleaner imports
- [x] **Query Scopes**: Two patterns available for database queries:
  - **Functional Scopes** (`src/database/scopes.ts`): Individual scope functions
  - **Fluent Chain Builder** (`src/database/scope-builder.ts`): Chainable query methods
- [x] **Transaction Support**: Database transaction handling with TypeORM
- [x] **Graceful Shutdown**: Proper database connection cleanup on app termination
- [x] **Health Monitoring**: Database connection status in health endpoints

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Yarn package manager
- PostgreSQL 13+ (running locally or remotely)
- Database setup from `db-migration` repository

### Installation

```bash
# Install dependencies
yarn install
```

### Development

```bash
yarn dev        # Start with hot reload
yarn build      # Build TypeScript to JavaScript
yarn start      # Start production build
yarn format     # Format code with Prettier
yarn lint       # Lint code with TypeScript and Prettier
```

### Available Scripts

- `yarn dev` - Start development server with nodemon
- `yarn build` - Compile TypeScript to dist/
- `yarn start` - Run compiled JavaScript
- `yarn format` - Format all TypeScript files
- `yarn lint` - Type check and format validation

## 📡 API Endpoints

### Health Check

```bash
GET /           # Service information
GET /health     # Detailed health status with database connection
```

## 🏗️ Architecture

### Database Integration Architecture

```
chat-service/
├── src/
│   ├── database/
│   │   ├── connection.ts       # Singleton database connection (like zoop-admin-service)
│   │   ├── scopes.ts          # Functional query scopes
│   │   └── scope-builder.ts   # Fluent query chain builder
│   ├── config/
│   │   └── database.ts        # Database configuration with detailed comments
│   ├── entities/              # TypeORM entities (added as needed)
│   └── app.ts                 # Database initialization & graceful shutdown
```

### Key Patterns

- **Express.js** with TypeScript
- **Singleton Database Pattern**:
- **TypeORM**: PostgreSQL integration with connection pooling
- **Two Query Patterns**:
  - Functional scopes: `notDeleted(query, 'user')`
  - Fluent builder: `withScopes(query).withAlias('user').notDeleted()`
- **Environment configuration** with comprehensive database settings
- **Structured logging** with database connection monitoring

## 🔄 Next Steps

### Phase 3: API Development & Entities (Current)

- [ ] **Authentication System** (`/documentation/06-authentication/`)
  - User registration and login APIs
  - JWT token management
  - Password hashing and validation
  - Create User entity as needed

- [ ] **Basic CRUD Operations** (`/documentation/02-basic-services/04-basic-crud/`)
  - User management endpoints
  - Room creation and management APIs
  - Create entities incrementally as needed

### Phase 4: Core Chat Features

- [ ] **Message Handling**
  - Message CRUD operations
  - Room-based messaging
  - Create Message and Room entities

### WebSocket Implementation

- [ ] **Real-time Communication** (`/documentation/07-websocket-basic/02-nodejs-websocket/`)
  - Add Socket.io for real-time messaging
  - Implement room-based communication
  - Handle connection management

### Advanced Features

- [ ] **Authentication** (`/documentation/06-authentication/`)
- [ ] **Testing Framework** (`/documentation/02-basic-services/06-testing/`)
- [ ] **Caching Layer** (`/documentation/08-caching-layer/`)
- [ ] **Event-Driven Architecture** (`/documentation/09-event-driven/`)

### Phase 5: Real-time Features

- [ ] **WebSocket Implementation** (`/documentation/07-websocket-basic/02-nodejs-websocket/`)
  - Add Socket.io for real-time messaging
  - Implement room-based communication
  - Handle connection management

### Phase 6: Advanced Features

- [ ] **Testing Framework** (`/documentation/02-basic-services/06-testing/`)
- [ ] **Caching Layer** (`/documentation/08-caching-layer/`)
- [ ] **Event-Driven Architecture** (`/documentation/09-event-driven/`)

## 🔧 Configuration

### TypeScript Configuration

- Target: ES2020
- Strict mode enabled
- Output: `dist/` directory

## 🛡️ Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin request handling
- **Input validation**: Body parsing limits
- **Error handling**: Graceful error responses

## 📁 Project Structure

```
chat-service/
├── src/
│   ├── app.ts                  # Main application class with initialization methods
│   ├── index.ts                # Entry point
│   ├── config.ts               # Application configuration
│   ├── middleware/             # Middleware layer
│   │   ├── index.ts            # Middleware initialization
│   │   └── errorHandler.ts     # Error handling middleware
│   ├── routes/                 # Route definitions
│   │   ├── index.ts            # Route initialization
│   │   ├── health.routes.ts    # Health check endpoints
│   │   └── api/                # API routes
│   │       └── index.ts        # API router and documentation
│   ├── database/               # Database layer
│   │   ├── connection.ts       # Singleton database connection
│   │   ├── scopes.ts           # Functional query scopes
│   │   └── scope-builder.ts    # Fluent query chain builder
│   ├── config/                 # Configuration management
│   │   └── database.ts         # Database configuration with detailed comments
│   ├── entities/               # TypeORM entities (added as needed)
│   └── common/
│       └── logger/
│           └── index.ts        # Structured logging utility
├── docs/                       # Documentation
│   └── 01-basic-server-setup.md # Phase 1 detailed documentation
├── dist/                       # Compiled JavaScript
├── .env                        # Environment configuration
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
└── README.md                   # This file
```

---

**Status**:

1. ✅ Basic server setup complete.
2. ✅ Database integration complete.
   Ready for next phase implementation. ( 3. Basic Authentication System )
