import { boolean, pgTable, text, timestamp, uuid, jsonb, integer, pgEnum, index } from "drizzle-orm/pg-core";

// ── Auth ────────────────────────────────────────────

export const authProviderEnum = pgEnum("auth_provider", ["yandex", "google", "email"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  passwordHash: text("password_hash"),
  provider: authProviderEnum("provider").notNull(),
  providerId: text("provider_id").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false),
  newsletterConsent: boolean("newsletter_consent").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => [
  index("users_provider_idx").on(table.provider, table.providerId),
]);

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("refresh_tokens_user_id_idx").on(table.userId),
]);

export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  provider: authProviderEnum("provider").notNull(),
  status: text("status").notNull().default("pending"), // pending | completed | expired
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verificationCodes = pgTable("verification_codes", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Chat ────────────────────────────────────────────

export const roleEnum = pgEnum("message_role", ["user", "assistant"]);

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  documentText: text("document_text").notNull(),
  documentTitle: text("document_title").notNull(),
  chatSummary: text("chat_summary"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  sessionId: uuid("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  role: roleEnum("role").notNull(),
  content: text("content").notNull(),
  toolsUsed: jsonb("tools_used"),
  tokenCount: integer("token_count"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
