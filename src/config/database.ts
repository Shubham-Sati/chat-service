import { DataSourceOptions } from "typeorm";
import "reflect-metadata";

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  maxConnections: number;
  minConnections: number;
  connectionTimeout: number;
}

/**
 * Database Configuration Builder
 *
 * This function retrieves database configuration from environment variables
 * with sensible defaults for local development.
 *
 * @returns DatabaseConfig object with all necessary connection parameters
 */
export const getDatabaseConfig = (): DatabaseConfig => {
  return {
    // Database Server Host
    // - Where your PostgreSQL server is running
    // - Use 'localhost' for local development
    // - Use container name (e.g., 'postgres') when using Docker Compose
    // - Use cloud provider URL for production (e.g., AWS RDS endpoint)
    host: process.env.DB_HOST || "localhost",

    // Database Server Port
    // - PostgreSQL default port is 5432
    // - May differ if you're running multiple PostgreSQL instances
    // - Cloud providers may use different ports
    port: parseInt(process.env.DB_PORT || "5432", 10),

    // Database Username
    // - User account for authentication
    // - 'postgres' is the default superuser in PostgreSQL
    // - In production, use a dedicated user with limited privileges
    // - Example: 'chat_service_user' with only necessary permissions
    username: process.env.DB_USER || "postgres",

    // Database Password
    // - Authentication credential for the username
    // - NEVER commit actual passwords to code
    // - Use strong passwords in production
    // - Consider using secrets management tools (AWS Secrets Manager, Vault)
    password: process.env.DB_PASSWORD || "postgres",

    // Database Name
    // - The specific database/schema to connect to
    // - PostgreSQL can host multiple databases
    // - 'postgres' is the default database, but you should use a dedicated one
    // - Example: 'chat_analytics_db' for this application
    database: process.env.DB_NAME || "postgres",

    // Maximum Connection Pool Size
    // - Max number of concurrent connections to the database
    // - Prevents overwhelming the database with too many connections
    // - Consider your PostgreSQL max_connections setting (default 100)
    // - Formula: (max_connections - superuser_reserved_connections) / number_of_app_instances
    // - Too high: wastes resources, may hit database limits
    // - Too low: creates bottlenecks under high load
    maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || "100", 10),

    // Minimum Connection Pool Size
    // - Number of connections to maintain even when idle
    // - Ensures fast response times by keeping connections warm
    // - Avoids connection establishment overhead for initial requests
    // - Trade-off: uses resources even when idle vs. faster response times
    minConnections: parseInt(process.env.DB_MIN_CONNECTIONS || "10", 10),

    // Connection Timeout (in milliseconds)
    // - How long to wait when establishing a new connection
    // - 30000ms (30 seconds) is reasonable for most scenarios
    // - Increase for slow networks or overloaded databases
    // - Decrease for faster failure detection
    // - Prevents indefinite hanging on connection attempts
    connectionTimeout: parseInt(
      process.env.DB_CONNECTION_TIMEOUT || "30000",
      10,
    ),
  };
};

/**
 * TypeORM Configuration Builder
 *
 * Converts our database configuration into TypeORM-specific format
 * TypeORM is the ORM (Object-Relational Mapping) library we use to interact with PostgreSQL
 *
 * @returns DataSourceOptions for TypeORM initialization
 */
export const getTypeORMConfig = (): DataSourceOptions => {
  const dbConfig = getDatabaseConfig();

  return {
    // Database Type
    // - Tells TypeORM which database system we're using
    // - Options: 'postgres', 'mysql', 'mariadb', 'sqlite', 'mssql', 'mongodb', etc.
    type: "postgres",

    // Connection Details
    // - Basic connection parameters from our config
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.database,

    // Schema Synchronization
    // - If true, TypeORM will automatically create/update database schema
    // - DANGEROUS in production! Can lead to data loss
    // - Set to false and use migrations for production
    // - Only use true in development for rapid prototyping
    synchronize: false,

    // SQL Query Logging
    // - Logs all SQL queries to console
    // - Helpful for debugging and understanding what TypeORM is doing
    // - Enable in development to learn and debug
    // - Disable in production for performance and security
    logging: process.env.NODE_ENV === "development",

    // Entity Files Location
    // - Where TypeORM should look for entity definitions
    // - Entities are TypeScript classes that map to database tables
    // - Pattern: 'src/entities/**/*.ts' finds all .ts files in entities folder
    entities: ["src/entities/**/*.ts"],

    // Migration Files Location
    // - Where TypeORM should look for migration files
    // - Migrations are scripts that modify database schema
    // - Used for version-controlled database changes
    migrations: ["src/migrations/**/*.ts"],

    // Subscriber Files Location
    // - Where TypeORM should look for subscriber files
    // - Subscribers listen to entity events (beforeInsert, afterUpdate, etc.)
    // - Used for automatic timestamps, audit logs, etc.
    subscribers: ["src/subscribers/**/*.ts"],

    // Connection Pool Size
    // - Number of connections TypeORM maintains to the database
    // - Reuses connections for better performance
    poolSize: dbConfig.maxConnections,

    // PostgreSQL-specific Extra Configuration
    // - Additional settings passed to the underlying 'pg' driver
    extra: {
      // Minimum connections in the pool
      // - Maintains this many connections even when idle
      min: dbConfig.minConnections,

      // Connection timeout in milliseconds
      // - How long to wait when establishing new connections
      connectionTimeoutMillis: dbConfig.connectionTimeout,

      // Idle timeout in milliseconds
      // - How long a connection can be idle before being closed
      // - 30000ms (30 seconds) helps free up unused connections
      idleTimeoutMillis: 30000,

      // Maximum connections (redundant with poolSize but required by pg driver)
      max: dbConfig.maxConnections,
    },
  };
};
