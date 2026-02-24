import {
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  integer,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: text("session_id").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
});

export const urls = pgTable("urls", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  url: text("url").notNull(),
  label: varchar("label", { length: 255 }),
  tag: varchar("tag", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const checkHistory = pgTable("check_history", {
  id: serial("id").primaryKey(),
  urlId: integer("url_id")
    .references(() => urls.id, { onDelete: "cascade" })
    .notNull(),
  content: text("content").notNull(),
  diff: text("diff"),
  summary: text("summary"),
  hasChanges: text("has_changes", { enum: ["yes", "no"] })
    .default("no")
    .notNull(),
  checkedAt: timestamp("checked_at").defaultNow().notNull(),
});

// Add unique constraint for user URLs
export const uniqueUserUrl = {
  userUrlUnique: "unique_user_url",
};

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Url = typeof urls.$inferSelect;
export type NewUrl = typeof urls.$inferInsert;
export type CheckHistory = typeof checkHistory.$inferSelect;
export type NewCheckHistory = typeof checkHistory.$inferInsert;
