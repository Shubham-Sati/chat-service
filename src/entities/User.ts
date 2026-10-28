/**
 * User Entity - TypeORM entity for users table
 * Based on schema from db-migration and TODO.md specifications
 *
 * @author - Chat Service
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  BeforeInsert,
  BeforeUpdate,
} from "typeorm";

@Entity("users")
@Index(["email"], { unique: true })
@Index(["username"], { unique: true })
@Index(["user_pid"], { unique: true })
export class User {
  @PrimaryGeneratedColumn()
  user_id!: number;

  @Column({ type: "varchar", length: 40, unique: true })
  user_pid!: string; // Public ID (UUID with prefix)

  @Column({ type: "varchar", length: 50, unique: true })
  username!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  password_hash!: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  full_name?: string; // Display name

  @Column({ type: "varchar", length: 500, nullable: true })
  avatar_url?: string; // Profile picture URL

  @Column({ type: "jsonb", nullable: true })
  metadata?: object; // Additional user data

  @Column({ type: "text", nullable: true })
  refresh_token?: string; // Store hashed refresh token

  @Column({ type: "timestamp", nullable: true })
  last_seen_at?: Date;

  @Column({ default: true })
  is_active!: boolean;

  @Column({ default: false })
  is_verified!: boolean; // Email verification status

  @Column({ default: false })
  is_deleted!: boolean; // Soft delete flag

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  // Hooks for automatic timestamp updates
  @BeforeInsert()
  setCreatedAt() {
    this.created_at = new Date();
    this.updated_at = new Date();
  }

  @BeforeUpdate()
  setUpdatedAt() {
    this.updated_at = new Date();
  }

  // Helper method to exclude sensitive data when returning user
  toJSON() {
    const {
      password_hash,
      refresh_token,
      is_deleted,
      ...userWithoutSensitive
    } = this;
    return userWithoutSensitive;
  }
}
