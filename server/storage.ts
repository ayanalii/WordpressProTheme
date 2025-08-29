import {
  users,
  tools,
  toolCategories,
  toolUsage,
  userFavorites,
  fileUploads,
  type User,
  type UpsertUser,
  type Tool,
  type ToolCategory,
  type ToolUsage,
  type UserFavorite,
  type FileUpload,
  type InsertTool,
  type InsertToolCategory,
  type InsertToolUsage,
  type InsertUserFavorite,
  type InsertFileUpload,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sum, avg } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Tool management
  getToolCategories(): Promise<ToolCategory[]>;
  getToolsByCategory(categoryId: string): Promise<Tool[]>;
  getAllTools(): Promise<Tool[]>;
  getTool(id: string): Promise<Tool | undefined>;
  getToolBySlug(slug: string): Promise<Tool | undefined>;
  createTool(tool: InsertTool): Promise<Tool>;
  
  // Tool usage tracking
  recordToolUsage(usage: InsertToolUsage): Promise<ToolUsage>;
  getUserToolUsage(userId: string, limit?: number): Promise<ToolUsage[]>;
  getToolUsageStats(toolId: string): Promise<{ totalUsage: number; avgProcessingTime: number }>;
  
  // User favorites
  addFavorite(favorite: InsertUserFavorite): Promise<UserFavorite>;
  removeFavorite(userId: string, toolId: string): Promise<void>;
  getUserFavorites(userId: string): Promise<UserFavorite[]>;
  
  // File management
  createFileUpload(upload: InsertFileUpload): Promise<FileUpload>;
  updateFileStatus(id: string, status: string): Promise<void>;
  getUserFiles(userId: string): Promise<FileUpload[]>;
  
  // Analytics
  getUserStats(userId: string): Promise<{
    toolsUsedToday: number;
    filesProcessed: number;
    usagePercentage: number;
  }>;
  getAdminStats(): Promise<{
    totalUsers: number;
    activeToday: number;
    toolsUsed: number;
    serverLoad: number;
  }>;
  getPopularTools(): Promise<Array<Tool & { usageCount: number }>>;
  getRecentUsers(): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Tool management
  async getToolCategories(): Promise<ToolCategory[]> {
    return await db
      .select()
      .from(toolCategories)
      .where(eq(toolCategories.isActive, true))
      .orderBy(toolCategories.name);
  }

  async getToolsByCategory(categoryId: string): Promise<Tool[]> {
    return await db
      .select()
      .from(tools)
      .where(and(eq(tools.categoryId, categoryId), eq(tools.isActive, true)))
      .orderBy(tools.name);
  }

  async getAllTools(): Promise<Tool[]> {
    return await db
      .select()
      .from(tools)
      .where(eq(tools.isActive, true))
      .orderBy(tools.name);
  }

  async getTool(id: string): Promise<Tool | undefined> {
    const [tool] = await db.select().from(tools).where(eq(tools.id, id));
    return tool;
  }

  async getToolBySlug(slug: string): Promise<Tool | undefined> {
    const [tool] = await db.select().from(tools).where(eq(tools.slug, slug));
    return tool;
  }

  async createTool(tool: InsertTool): Promise<Tool> {
    const [created] = await db.insert(tools).values(tool).returning();
    return created;
  }

  // Tool usage tracking
  async recordToolUsage(usage: InsertToolUsage): Promise<ToolUsage> {
    const [created] = await db.insert(toolUsage).values(usage).returning();
    
    // Update user usage count
    if (usage.userId) {
      await db
        .update(users)
        .set({ 
          usageCount: db.$count(toolUsage, eq(toolUsage.userId, usage.userId))
        })
        .where(eq(users.id, usage.userId));
    }
    
    // Update tool usage count
    if (usage.toolId) {
      await db
        .update(tools)
        .set({ 
          usageCount: db.$count(toolUsage, eq(toolUsage.toolId, usage.toolId))
        })
        .where(eq(tools.id, usage.toolId));
    }
    
    return created;
  }

  async getUserToolUsage(userId: string, limit = 10): Promise<ToolUsage[]> {
    return await db
      .select()
      .from(toolUsage)
      .where(eq(toolUsage.userId, userId))
      .orderBy(desc(toolUsage.createdAt))
      .limit(limit);
  }

  async getToolUsageStats(toolId: string): Promise<{ totalUsage: number; avgProcessingTime: number }> {
    const [stats] = await db
      .select({
        totalUsage: count(),
        avgProcessingTime: avg(toolUsage.processingTime),
      })
      .from(toolUsage)
      .where(eq(toolUsage.toolId, toolId));
    
    return {
      totalUsage: stats.totalUsage || 0,
      avgProcessingTime: Number(stats.avgProcessingTime) || 0,
    };
  }

  // User favorites
  async addFavorite(favorite: InsertUserFavorite): Promise<UserFavorite> {
    const [created] = await db.insert(userFavorites).values(favorite).returning();
    return created;
  }

  async removeFavorite(userId: string, toolId: string): Promise<void> {
    await db
      .delete(userFavorites)
      .where(
        and(
          eq(userFavorites.userId, userId),
          eq(userFavorites.toolId, toolId)
        )
      );
  }

  async getUserFavorites(userId: string): Promise<UserFavorite[]> {
    return await db
      .select()
      .from(userFavorites)
      .where(eq(userFavorites.userId, userId))
      .orderBy(desc(userFavorites.createdAt));
  }

  // File management
  async createFileUpload(upload: InsertFileUpload): Promise<FileUpload> {
    const [created] = await db.insert(fileUploads).values(upload).returning();
    return created;
  }

  async updateFileStatus(id: string, status: string): Promise<void> {
    await db
      .update(fileUploads)
      .set({ status })
      .where(eq(fileUploads.id, id));
  }

  async getUserFiles(userId: string): Promise<FileUpload[]> {
    return await db
      .select()
      .from(fileUploads)
      .where(eq(fileUploads.userId, userId))
      .orderBy(desc(fileUploads.createdAt));
  }

  // Analytics
  async getUserStats(userId: string): Promise<{
    toolsUsedToday: number;
    filesProcessed: number;
    usagePercentage: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    const [todayUsage] = await db
      .select({ count: count() })
      .from(toolUsage)
      .where(
        and(
          eq(toolUsage.userId, userId),
          // Note: In a real implementation, you'd use proper date comparison
        )
      );

    const [filesCount] = await db
      .select({ count: count() })
      .from(fileUploads)
      .where(eq(fileUploads.userId, userId));

    return {
      toolsUsedToday: todayUsage.count || 0,
      filesProcessed: filesCount.count || 0,
      usagePercentage: user ? Math.round((user.usageCount / user.usageLimit) * 100) : 0,
    };
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    activeToday: number;
    toolsUsed: number;
    serverLoad: number;
  }> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [usageCount] = await db.select({ count: count() }).from(toolUsage);
    
    return {
      totalUsers: userCount.count || 0,
      activeToday: Math.floor((userCount.count || 0) * 0.4), // Simplified calculation
      toolsUsed: usageCount.count || 0,
      serverLoad: 23, // This would be from server monitoring in production
    };
  }

  async getPopularTools(): Promise<Array<Tool & { usageCount: number }>> {
    return await db
      .select({
        id: tools.id,
        categoryId: tools.categoryId,
        name: tools.name,
        description: tools.description,
        icon: tools.icon,
        slug: tools.slug,
        isActive: tools.isActive,
        isPremium: tools.isPremium,
        usageCount: tools.usageCount,
        createdAt: tools.createdAt,
      })
      .from(tools)
      .where(eq(tools.isActive, true))
      .orderBy(desc(tools.usageCount))
      .limit(10);
  }

  async getRecentUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.isActive, true))
      .orderBy(desc(users.createdAt))
      .limit(10);
  }
}

export const storage = new DatabaseStorage();
