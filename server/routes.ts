import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage.js";
import { footballAPI } from "./services/football-api.js";
import { firebaseService } from "./services/firebase-service.js";
import { matchMonitor } from "./services/match-monitor.js";
import { insertDeviceSchema } from "@shared/schema.js";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Start match monitoring when server starts
  setTimeout(() => {
    matchMonitor.startMonitoring(60); // Check every hour
  }, 5000); // Wait 5 seconds for services to initialize

  // API Routes

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const devices = await storage.getActiveDevices();
      const todayMatches = await storage.getTodayMatches();
      const notifications = await storage.getRecentNotifications(100);
      
      const today = new Date();
      const todayNotifications = notifications.filter(n => 
        n.sentAt && n.sentAt.toDateString() === today.toDateString()
      );

      const stats = {
        registeredDevices: devices.length,
        todayMatches: todayMatches.length,
        sentNotifications: todayNotifications.reduce((sum, n) => sum + (n.successCount || 0), 0),
        apiCalls: 2847, // This would be tracked in a real implementation
      };

      res.json(stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ message: 'Error fetching dashboard stats' });
    }
  });

  // Get today's matches
  app.get("/api/partidos/hoy", async (req, res) => {
    try {
      const matches = await storage.getTodayMatches();
      
      const response = {
        matches: matches.map(match => ({
          id: match.id,
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          homeScore: match.homeScore,
          awayScore: match.awayScore,
          matchDate: match.matchDate.toISOString(),
          status: match.status,
          venue: match.venue,
        })),
        count: matches.length,
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching today matches:', error);
      res.status(500).json({ message: 'Error fetching today matches' });
    }
  });

  // Get upcoming matches
  app.get("/api/partidos/proximos", async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const matches = await storage.getUpcomingMatches(days);
      
      const response = {
        matches: matches.map(match => ({
          id: match.id,
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          homeScore: match.homeScore,
          awayScore: match.awayScore,
          matchDate: match.matchDate.toISOString(),
          status: match.status,
          venue: match.venue,
          round: match.round,
        })),
        count: matches.length,
      };

      res.json(response);
    } catch (error) {
      console.error('Error fetching upcoming matches:', error);
      res.status(500).json({ message: 'Error fetching upcoming matches' });
    }
  });

  // Register device for push notifications
  app.post("/api/dispositivos/registrar", async (req, res) => {
    try {
      const deviceData = insertDeviceSchema.parse(req.body);
      
      // Validate FCM token
      const isValid = await firebaseService.validateToken(deviceData.fcmToken);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid FCM token' });
      }

      const device = await storage.registerDevice(deviceData);
      
      res.status(201).json({
        message: 'Device registered successfully',
        device: {
          id: device.id,
          platform: device.platform,
          registeredAt: device.registeredAt,
        },
      });
    } catch (error) {
      console.error('Error registering device:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid device data', errors: error.errors });
      }
      res.status(500).json({ message: 'Error registering device' });
    }
  });

  // Get recent notifications
  app.get("/api/notificaciones/recientes", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const notifications = await storage.getRecentNotifications(limit);
      
      const response = notifications.map(notification => ({
        id: notification.id,
        title: notification.title,
        body: notification.body,
        devicesSent: notification.devicesSent,
        successCount: notification.successCount,
        failureCount: notification.failureCount,
        sentAt: notification.sentAt,
      }));

      res.json(response);
    } catch (error) {
      console.error('Error fetching recent notifications:', error);
      res.status(500).json({ message: 'Error fetching recent notifications' });
    }
  });

  // Manual refresh matches from API
  app.post("/api/partidos/actualizar", async (req, res) => {
    try {
      await matchMonitor.checkForNewMatches();
      res.json({ message: 'Matches updated successfully' });
    } catch (error) {
      console.error('Error updating matches:', error);
      res.status(500).json({ message: 'Error updating matches' });
    }
  });

  // Send test notification
  app.post("/api/notificaciones/prueba", async (req, res) => {
    try {
      const devices = await storage.getActiveDevices();
      if (devices.length === 0) {
        return res.status(400).json({ message: 'No active devices to notify' });
      }

      const title = '🧪 Notificación de Prueba';
      const body = 'Tu app Liga MX está funcionando correctamente!';

      const fcmTokens = devices.map(device => device.fcmToken);
      const result = await firebaseService.sendNotificationToMultipleTokens(fcmTokens, {
        title,
        body,
        data: { type: 'test' },
      });

      // Log notification
      await storage.createNotification({
        title,
        body,
        matchId: null,
        devicesSent: devices.length,
        successCount: result.success,
        failureCount: result.failure,
      });

      res.json({
        message: 'Test notification sent',
        devicesSent: devices.length,
        successCount: result.success,
        failureCount: result.failure,
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
      res.status(500).json({ message: 'Error sending test notification' });
    }
  });

  // System status
  app.get("/api/sistema/estado", async (req, res) => {
    try {
      const status = {
        matchMonitor: matchMonitor.isMonitoringActive(),
        firebaseService: firebaseService.isInitialized(),
        footballAPI: await footballAPI.testConnection(),
        database: true, // In-memory storage is always available
      };

      res.json(status);
    } catch (error) {
      console.error('Error fetching system status:', error);
      res.status(500).json({ message: 'Error fetching system status' });
    }
  });

  // Get all registered devices (for admin)
  app.get("/api/dispositivos", async (req, res) => {
    try {
      const devices = await storage.getActiveDevices();
      
      const response = devices.map(device => ({
        id: device.id,
        platform: device.platform,
        appVersion: device.appVersion,
        registeredAt: device.registeredAt,
        lastSeen: device.lastSeen,
        isActive: device.isActive,
      }));

      res.json(response);
    } catch (error) {
      console.error('Error fetching devices:', error);
      res.status(500).json({ message: 'Error fetching devices' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
