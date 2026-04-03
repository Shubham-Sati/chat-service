/**
 * Database Query Scopes - Functional Pattern
 *
 * Reusable query modifiers for common database operations.
 * These are standalone functions that modify QueryBuilder instances directly.
 *
 * For a chainable/fluent interface, see scope-builder.ts
 *
 * Usage examples:
 *
 * // Apply scopes individually:
 * const query = repository.createQueryBuilder('user');
 * notDeleted(query, 'user');
 * isActive(query, 'user');
 * paginate(query, 10, 0);
 * const users = await query.getMany();
 *
 * // Functional composition:
 * const query = paginate(
 *   isActive(
 *     notDeleted(
 *       repository.createQueryBuilder('user'),
 *       'user'
 *     ),
 *     'user'
 *   ),
 *   10, 0
 * );
 */

import { SelectQueryBuilder, ObjectLiteral } from "typeorm";

/**
 * Filter out soft-deleted records
 *
 * Adds a WHERE clause to exclude records marked as deleted.
 * This implements soft-delete pattern where records are marked
 * as deleted but not actually removed from database.
 *
 * @param qb - The TypeORM query builder
 * @param alias - Table alias used in the query (e.g., 'user', 'room')
 * @returns Modified query builder
 */
export const notDeleted = <T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  alias: string,
): SelectQueryBuilder<T> => {
  return qb.andWhere(`${alias}.is_deleted = :isDeleted`, { isDeleted: false });
};

/**
 * Filter only active records
 *
 * Adds a WHERE clause to include only active records.
 * Useful for filtering deactivated users, archived rooms, etc.
 *
 * @param qb - The TypeORM query builder
 * @param alias - Table alias used in the query
 * @returns Modified query builder
 */
export const isActive = <T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  alias: string,
): SelectQueryBuilder<T> => {
  return qb.andWhere(`${alias}.is_active = :isActive`, { isActive: true });
};

/**
 * Add pagination to query
 *
 * Implements limit/offset pagination for large result sets.
 * Default limit of 50 prevents accidentally loading too much data.
 *
 * @param qb - The TypeORM query builder
 * @param limit - Maximum records to return (default: 50)
 * @param offset - Number of records to skip (default: 0)
 * @returns Modified query builder
 */
export const paginate = <T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  limit: number = 50,
  offset: number = 0,
): SelectQueryBuilder<T> => {
  return qb.limit(limit).offset(offset);
};

/**
 * Order results by creation date
 *
 * Adds ORDER BY clause for created_at column.
 * Default DESC shows newest records first.
 *
 * @param qb - The TypeORM query builder
 * @param alias - Table alias used in the query
 * @param direction - Sort direction: "ASC" or "DESC" (default: "DESC")
 * @returns Modified query builder
 */
export const orderByCreatedAt = <T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  alias: string,
  direction: "ASC" | "DESC" = "DESC",
): SelectQueryBuilder<T> => {
  return qb.orderBy(`${alias}.created_at`, direction);
};

/**
 * Filter recently active users
 *
 * Adds WHERE clause to find users active within specified days.
 * Useful for analytics, engagement tracking, and cleanup operations.
 *
 * @param qb - The TypeORM query builder
 * @param alias - Table alias used in the query
 * @param days - Number of days to look back (default: 7)
 * @returns Modified query builder
 */
export const recentlyActive = <T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  alias: string,
  days: number = 7,
): SelectQueryBuilder<T> => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return qb.andWhere(`${alias}.last_seen_at >= :date`, { date });
};
