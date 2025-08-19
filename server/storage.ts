import { 
  type Match, 
  type InsertMatch, 
  type Device, 
  type InsertDevice,
  type Notification,
  type InsertNotification,
  type SystemStats,
  type InsertSystemStats
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Matches
  getMatch(id: string): Promise<Match | undefined>;
  getMatchByApiId(apiMatchId: string): Promise<Match | undefined>;
  getTodayMatches(): Promise<Match[]>;
  getUpcomingMatches(days?: number): Promise<Match[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, match: Partial<Match>): Promise<Match | undefined>;
  getAllMatches(): Promise<Match[]>;

  // Devices
  getDevice(id: string): Promise<Device | undefined>;
  getDeviceByToken(fcmToken: string): Promise<Device | undefined>;
  registerDevice(device: InsertDevice): Promise<Device>;
  getActiveDevices(): Promise<Device[]>;
  updateDevice(id: string, device: Partial<Device>): Promise<Device | undefined>;
  deactivateDevice(id: string): Promise<boolean>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getRecentNotifications(limit?: number): Promise<Notification[]>;
  getNotification(id: string): Promise<Notification | undefined>;
  updateNotification(id: string, notification: Partial<Notification>): Promise<Notification | undefined>;

  // System Stats
  createSystemStats(stats: InsertSystemStats): Promise<SystemStats>;
  getLatestSystemStats(): Promise<SystemStats | undefined>;
  getTodaySystemStats(): Promise<SystemStats | undefined>;
}

export class MemStorage implements IStorage {
  private matches: Map<string, Match>;
  private devices: Map<string, Device>;
  private notifications: Map<string, Notification>;
  private systemStats: Map<string, SystemStats>;

  constructor() {
    this.matches = new Map();
    this.devices = new Map();
    this.notifications = new Map();
    this.systemStats = new Map();
  }

  // Matches
  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async getMatchByApiId(apiMatchId: string): Promise<Match | undefined> {
    return Array.from(this.matches.values()).find(
      (match) => match.apiMatchId === apiMatchId
    );
  }

  async getTodayMatches(): Promise<Match[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.matches.values()).filter(
      (match) => match.matchDate >= today && match.matchDate < tomorrow
    );
  }

  async getUpcomingMatches(days = 7): Promise<Match[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return Array.from(this.matches.values())
      .filter((match) => match.matchDate >= now && match.matchDate <= futureDate)
      .sort((a, b) => a.matchDate.getTime() - b.matchDate.getTime());
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = { 
      ...insertMatch, 
      id,
      createdAt: new Date()
    };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, updateData: Partial<Match>): Promise<Match | undefined> {
    const existing = this.matches.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updateData };
    this.matches.set(id, updated);
    return updated;
  }

  async getAllMatches(): Promise<Match[]> {
    return Array.from(this.matches.values());
  }

  // Devices
  async getDevice(id: string): Promise<Device | undefined> {
    return this.devices.get(id);
  }

  async getDeviceByToken(fcmToken: string): Promise<Device | undefined> {
    return Array.from(this.devices.values()).find(
      (device) => device.fcmToken === fcmToken
    );
  }

  async registerDevice(insertDevice: InsertDevice): Promise<Device> {
    // Check if device already exists
    const existing = await this.getDeviceByToken(insertDevice.fcmToken);
    if (existing) {
      // Update last seen and activate if needed
      const updated = {
        ...existing,
        isActive: true,
        lastSeen: new Date(),
        appVersion: insertDevice.appVersion || existing.appVersion,
      };
      this.devices.set(existing.id, updated);
      return updated;
    }

    const id = randomUUID();
    const device: Device = {
      ...insertDevice,
      id,
      registeredAt: new Date(),
      lastSeen: new Date(),
      isActive: true,
    };
    this.devices.set(id, device);
    return device;
  }

  async getActiveDevices(): Promise<Device[]> {
    return Array.from(this.devices.values()).filter(
      (device) => device.isActive
    );
  }

  async updateDevice(id: string, updateData: Partial<Device>): Promise<Device | undefined> {
    const existing = this.devices.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updateData };
    this.devices.set(id, updated);
    return updated;
  }

  async deactivateDevice(id: string): Promise<boolean> {
    const device = this.devices.get(id);
    if (!device) return false;

    const updated = { ...device, isActive: false };
    this.devices.set(id, updated);
    return true;
  }

  // Notifications
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      sentAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getRecentNotifications(limit = 10): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .sort((a, b) => b.sentAt!.getTime() - a.sentAt!.getTime())
      .slice(0, limit);
  }

  async getNotification(id: string): Promise<Notification | undefined> {
    return this.notifications.get(id);
  }

  async updateNotification(id: string, updateData: Partial<Notification>): Promise<Notification | undefined> {
    const existing = this.notifications.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updateData };
    this.notifications.set(id, updated);
    return updated;
  }

  // System Stats
  async createSystemStats(insertStats: InsertSystemStats): Promise<SystemStats> {
    const id = randomUUID();
    const stats: SystemStats = { ...insertStats, id };
    this.systemStats.set(id, stats);
    return stats;
  }

  async getLatestSystemStats(): Promise<SystemStats | undefined> {
    return Array.from(this.systemStats.values())
      .sort((a, b) => b.date.getTime() - a.date.getTime())[0];
  }

  async getTodaySystemStats(): Promise<SystemStats | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.systemStats.values()).find(
      (stats) => stats.date >= today && stats.date < tomorrow
    );
  }
}

export const storage = new MemStorage();
