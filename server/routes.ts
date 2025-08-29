import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertToolUsageSchema, insertUserFavoriteSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Tool categories
  app.get('/api/tool-categories', async (req, res) => {
    try {
      const categories = await storage.getToolCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching tool categories:", error);
      res.status(500).json({ message: "Failed to fetch tool categories" });
    }
  });

  // Tools
  app.get('/api/tools', async (req, res) => {
    try {
      const { categoryId } = req.query;
      let tools;
      
      if (categoryId) {
        tools = await storage.getToolsByCategory(categoryId as string);
      } else {
        tools = await storage.getAllTools();
      }
      
      res.json(tools);
    } catch (error) {
      console.error("Error fetching tools:", error);
      res.status(500).json({ message: "Failed to fetch tools" });
    }
  });

  app.get('/api/tools/:slug', async (req, res) => {
    try {
      const tool = await storage.getToolBySlug(req.params.slug);
      if (!tool) {
        return res.status(404).json({ message: "Tool not found" });
      }
      res.json(tool);
    } catch (error) {
      console.error("Error fetching tool:", error);
      res.status(500).json({ message: "Failed to fetch tool" });
    }
  });

  // Tool usage tracking
  app.post('/api/tool-usage', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const usageData = insertToolUsageSchema.parse({
        ...req.body,
        userId,
      });
      
      const usage = await storage.recordToolUsage(usageData);
      res.json(usage);
    } catch (error) {
      console.error("Error recording tool usage:", error);
      res.status(500).json({ message: "Failed to record tool usage" });
    }
  });

  app.get('/api/tool-usage/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit } = req.query;
      const history = await storage.getUserToolUsage(userId, limit ? parseInt(limit as string) : undefined);
      res.json(history);
    } catch (error) {
      console.error("Error fetching tool usage history:", error);
      res.status(500).json({ message: "Failed to fetch tool usage history" });
    }
  });

  // User favorites
  app.post('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favoriteData = insertUserFavoriteSchema.parse({
        ...req.body,
        userId,
      });
      
      const favorite = await storage.addFavorite(favoriteData);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  app.delete('/api/favorites/:toolId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { toolId } = req.params;
      
      await storage.removeFavorite(userId, toolId);
      res.json({ message: "Favorite removed" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  app.get('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // File upload
  app.post('/api/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.user.claims.sub;
      const { toolId } = req.body;
      
      const fileUpload = await storage.createFileUpload({
        userId,
        toolId,
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
      });

      res.json(fileUpload);
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // User statistics
  app.get('/api/user/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is admin
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/popular-tools', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const tools = await storage.getPopularTools();
      res.json(tools);
    } catch (error) {
      console.error("Error fetching popular tools:", error);
      res.status(500).json({ message: "Failed to fetch popular tools" });
    }
  });

  app.get('/api/admin/recent-users', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const users = await storage.getRecentUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching recent users:", error);
      res.status(500).json({ message: "Failed to fetch recent users" });
    }
  });

  // Tool-specific endpoints
  app.post('/api/tools/qr-generator', isAuthenticated, async (req: any, res) => {
    try {
      const { content, size, format, foregroundColor, backgroundColor, errorCorrection } = req.body;
      
      // In a real implementation, you would use a QR code library here
      // For now, return a placeholder response
      const qrData = {
        content,
        size,
        format,
        foregroundColor,
        backgroundColor,
        errorCorrection,
        url: `/api/qr/${randomUUID()}.${format}`,
      };

      // Record usage
      const userId = req.user.claims.sub;
      const tool = await storage.getToolBySlug('qr-generator');
      
      if (tool) {
        await storage.recordToolUsage({
          userId,
          toolId: tool.id,
          inputData: { content, size, format },
          processingTime: "0.1",
        });
      }

      res.json(qrData);
    } catch (error) {
      console.error("Error generating QR code:", error);
      res.status(500).json({ message: "Failed to generate QR code" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
