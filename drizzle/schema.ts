import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Hashed password for JWT authentication */
  passwordHash: varchar("passwordHash", { length: 255 }),
  /** Whether email is verified */
  emailVerified: timestamp("emailVerified"),
  /** Password reset token */
  resetToken: varchar("resetToken", { length: 255 }),
  /** Password reset token expiry */
  resetTokenExpiry: timestamp("resetTokenExpiry"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Workflows table - stores workflow definitions and metadata
 */
export const workflows = mysqlTable("workflows", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  // Store workflow graph as JSON
  graphData: text("graphData").notNull(),
  // Workflow status: draft, published, archived
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  // Version number for tracking changes
  version: int("version").default(1).notNull(),
  // Tags for categorization
  tags: varchar("tags", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = typeof workflows.$inferInsert;

/**
 * Workflow files table - stores file metadata for workflows
 * Files are stored in S3, this table tracks references
 */
export const workflowFiles = mysqlTable("workflowFiles", {
  id: varchar("id", { length: 64 }).primaryKey(),
  workflowId: varchar("workflowId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  // File name as uploaded
  fileName: varchar("fileName", { length: 255 }).notNull(),
  // MIME type of the file
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  // File size in bytes
  fileSize: int("fileSize").notNull(),
  // S3 storage key for retrieving the file
  storageKey: varchar("storageKey", { length: 500 }).notNull(),
  // Public URL to access the file
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  // File purpose: attachment, export, import, etc
  purpose: mysqlEnum("purpose", ["attachment", "export", "import", "backup"]).default("attachment").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WorkflowFile = typeof workflowFiles.$inferSelect;
export type InsertWorkflowFile = typeof workflowFiles.$inferInsert;

/**
 * Workflow executions table - tracks workflow simulation and execution history
 */
export const workflowExecutions = mysqlTable("workflowExecutions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  workflowId: varchar("workflowId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  // Execution status
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
  // Execution result as JSON
  result: text("result"),
  // Error message if execution failed
  errorMessage: text("errorMessage"),
  // Execution logs as JSON
  logs: text("logs"),
  // Duration in milliseconds
  duration: int("duration"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WorkflowExecution = typeof workflowExecutions.$inferSelect;
export type InsertWorkflowExecution = typeof workflowExecutions.$inferInsert;