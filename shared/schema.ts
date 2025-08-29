import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user").notNull(), // user, admin
  isActive: boolean("is_active").default(true).notNull(),
  usageLimit: integer("usage_limit").default(100).notNull(),
  usageCount: integer("usage_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tool categories
export const toolCategories = pgTable("tool_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").notNull(),
  slug: varchar("slug").unique().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Individual tools
export const tools = pgTable("tools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => toolCategories.id),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").notNull(),
  slug: varchar("slug").unique().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  usageCount: integer("usage_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User tool usage tracking
export const toolUsage = pgTable("tool_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  toolId: varchar("tool_id").references(() => tools.id),
  inputData: jsonb("input_data"), // Store tool inputs for analytics
  outputData: jsonb("output_data"), // Store tool outputs for history
  processingTime: decimal("processing_time"), // Time taken to process
  fileSize: integer("file_size"), // Size of processed files
  createdAt: timestamp("created_at").defaultNow(),
});

// User favorites
export const userFavorites = pgTable("user_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  toolId: varchar("tool_id").references(() => tools.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// File uploads and processing
export const fileUploads = pgTable("file_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  toolId: varchar("tool_id").references(() => tools.id),
  originalName: varchar("original_name").notNull(),
  fileName: varchar("file_name").notNull(),
  filePath: varchar("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  status: varchar("status").default("pending").notNull(), // pending, processing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  toolUsage: many(toolUsage),
  favorites: many(userFavorites),
  fileUploads: many(fileUploads),
}));

export const toolCategoriesRelations = relations(toolCategories, ({ many }) => ({
  tools: many(tools),
}));

export const toolsRelations = relations(tools, ({ one, many }) => ({
  category: one(toolCategories, {
    fields: [tools.categoryId],
    references: [toolCategories.id],
  }),
  usage: many(toolUsage),
  favorites: many(userFavorites),
  fileUploads: many(fileUploads),
}));

export const toolUsageRelations = relations(toolUsage, ({ one }) => ({
  user: one(users, {
    fields: [toolUsage.userId],
    references: [users.id],
  }),
  tool: one(tools, {
    fields: [toolUsage.toolId],
    references: [tools.id],
  }),
}));

export const userFavoritesRelations = relations(userFavorites, ({ one }) => ({
  user: one(users, {
    fields: [userFavorites.userId],
    references: [users.id],
  }),
  tool: one(tools, {
    fields: [userFavorites.toolId],
    references: [tools.id],
  }),
}));

export const fileUploadsRelations = relations(fileUploads, ({ one }) => ({
  user: one(users, {
    fields: [fileUploads.userId],
    references: [users.id],
  }),
  tool: one(tools, {
    fields: [fileUploads.toolId],
    references: [tools.id],
  }),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertToolCategorySchema = createInsertSchema(toolCategories).omit({
  id: true,
  createdAt: true,
});

export const insertToolSchema = createInsertSchema(tools).omit({
  id: true,
  createdAt: true,
});

export const insertToolUsageSchema = createInsertSchema(toolUsage).omit({
  id: true,
  createdAt: true,
});

export const insertUserFavoriteSchema = createInsertSchema(userFavorites).omit({
  id: true,
  createdAt: true,
});

export const insertFileUploadSchema = createInsertSchema(fileUploads).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ToolCategory = typeof toolCategories.$inferSelect;
export type Tool = typeof tools.$inferSelect;
export type ToolUsage = typeof toolUsage.$inferSelect;
export type UserFavorite = typeof userFavorites.$inferSelect;
export type FileUpload = typeof fileUploads.$inferSelect;
export type InsertToolCategory = z.infer<typeof insertToolCategorySchema>;
export type InsertTool = z.infer<typeof insertToolSchema>;
export type InsertToolUsage = z.infer<typeof insertToolUsageSchema>;
export type InsertUserFavorite = z.infer<typeof insertUserFavoriteSchema>;
export type InsertFileUpload = z.infer<typeof insertFileUploadSchema>;
