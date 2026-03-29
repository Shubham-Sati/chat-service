/**
 * Fluent Query Builder with Scope Chaining
 *
 * Provides a chainable interface for applying multiple scopes to a query.
 * This allows for more readable and maintainable query construction.
 *
 * Usage example:
 * const query = withScopes(repository.createQueryBuilder('user'))
 *   .withAlias('user')
 *   .notDeleted()
 *   .isActive()
 *   .paginate(10, 0)
 *   .orderByCreatedAt('DESC')
 *   .build();
 */

import { SelectQueryBuilder, ObjectLiteral } from "typeorm";
import {
  notDeleted,
  isActive,
  paginate,
  orderByCreatedAt,
  recentlyActive,
} from "./scopes";

/**
 * Fluent Query Builder with Scope Chaining
 *
 * Wraps a TypeORM SelectQueryBuilder to provide a fluent interface
 * for applying database scopes in a chainable manner.
 */
class ScopeChainBuilder<T extends ObjectLiteral> {
  private queryBuilder: SelectQueryBuilder<T>;
  private tableAlias: string = "";

  constructor(queryBuilder: SelectQueryBuilder<T>) {
    this.queryBuilder = queryBuilder;
  }

  /**
   * Set the table alias for subsequent scope operations
   *
   * @param alias - Table alias (e.g., 'user', 'room')
   * @returns ScopeChainBuilder for method chaining
   */
  withAlias(alias: string): ScopeChainBuilder<T> {
    this.tableAlias = alias;
    return this;
  }

  /**
   * Apply notDeleted scope
   * Filters out soft-deleted records (is_deleted = false)
   *
   * @returns ScopeChainBuilder for method chaining
   */
  notDeleted(): ScopeChainBuilder<T> {
    notDeleted(this.queryBuilder, this.tableAlias);
    return this;
  }

  /**
   * Apply isActive scope
   * Filters only active records (is_active = true)
   *
   * @returns ScopeChainBuilder for method chaining
   */
  isActive(): ScopeChainBuilder<T> {
    isActive(this.queryBuilder, this.tableAlias);
    return this;
  }

  /**
   * Apply pagination scope
   * Adds LIMIT and OFFSET clauses for pagination
   *
   * @param limit - Maximum records to return (default: 50)
   * @param offset - Number of records to skip (default: 0)
   * @returns ScopeChainBuilder for method chaining
   */
  paginate(limit: number = 50, offset: number = 0): ScopeChainBuilder<T> {
    paginate(this.queryBuilder, limit, offset);
    return this;
  }

  /**
   * Apply orderByCreatedAt scope
   * Orders results by creation date
   *
   * @param direction - Sort direction: "ASC" or "DESC" (default: "DESC")
   * @returns ScopeChainBuilder for method chaining
   */
  orderByCreatedAt(direction: "ASC" | "DESC" = "DESC"): ScopeChainBuilder<T> {
    orderByCreatedAt(this.queryBuilder, this.tableAlias, direction);
    return this;
  }

  /**
   * Apply recentlyActive scope
   * Filters users active within specified days
   *
   * @param days - Number of days to look back (default: 7)
   * @returns ScopeChainBuilder for method chaining
   */
  recentlyActive(days: number = 7): ScopeChainBuilder<T> {
    recentlyActive(this.queryBuilder, this.tableAlias, days);
    return this;
  }

  /**
   * Get the final query builder with all scopes applied
   *
   * @returns The modified SelectQueryBuilder ready for execution
   */
  build(): SelectQueryBuilder<T> {
    return this.queryBuilder;
  }

  /**
   * Execute the query and return all matching records
   *
   * @returns Promise resolving to array of entities
   */
  async getMany(): Promise<T[]> {
    return this.queryBuilder.getMany();
  }

  /**
   * Execute the query and return the first matching record
   *
   * @returns Promise resolving to entity or null
   */
  async getOne(): Promise<T | null> {
    return this.queryBuilder.getOne();
  }

  /**
   * Execute the query and return count of matching records
   *
   * @returns Promise resolving to count number
   */
  async getCount(): Promise<number> {
    return this.queryBuilder.getCount();
  }

  /**
   * Execute the query and return records with total count
   * Useful for pagination where you need both data and total count
   *
   * @returns Promise resolving to [entities, count] tuple
   */
  async getManyAndCount(): Promise<[T[], number]> {
    return this.queryBuilder.getManyAndCount();
  }
}

/**
 * Create a scope chain builder for fluent query construction
 *
 * This function wraps a TypeORM QueryBuilder to provide a chainable
 * interface for applying database scopes.
 *
 * @param queryBuilder - The initial TypeORM query builder
 * @returns ScopeChainBuilder instance for method chaining
 *
 * @example
 * // Basic usage with chaining
 * const users = await withScopes(userRepository.createQueryBuilder('user'))
 *   .withAlias('user')
 *   .notDeleted()
 *   .isActive()
 *   .paginate(10, 0)
 *   .getMany();
 *
 * @example
 * // Advanced usage with multiple conditions
 * const [users, total] = await withScopes(userRepository.createQueryBuilder('user'))
 *   .withAlias('user')
 *   .notDeleted()
 *   .isActive()
 *   .recentlyActive(30)
 *   .byOrganization(orgId)
 *   .orderByCreatedAt('DESC')
 *   .paginate(20, 0)
 *   .getManyAndCount();
 */
export const withScopes = <T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
): ScopeChainBuilder<T> => {
  return new ScopeChainBuilder(queryBuilder);
};

export { ScopeChainBuilder };
