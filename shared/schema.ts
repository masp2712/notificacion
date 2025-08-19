import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Match data structure
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey(),
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  matchDate: timestamp("match_date").notNull(),
  status: text("status").notNull(), // scheduled, live, finished, postponed
  competition: text("competition").notNull().default("Liga MX"),
  venue: text("venue"),
  round: text("round"),
  apiMatchId: text("api_match_id").unique(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Device registration for push notifications
export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fcmToken: text("fcm_token").notNull().unique(),
  platform: text("platform").notNull().default("android"),
  appVersion: text("app_version"),
  isActive: boolean("is_active").default(true),
  registeredAt: timestamp("registered_at").default(sql`now()`),
  lastSeen: timestamp("last_seen"),
});

// Notification log
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  body: text("body").notNull(),
  matchId: varchar("match_id").references(() => matches.id),
  devicesSent: integer("devices_sent").default(0),
  successCount: integer("success_count").default(0),
  failureCount: integer("failure_count").default(0),
  sentAt: timestamp("sent_at").default(sql`now()`),
});

// System stats
export const systemStats = pgTable("system_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  registeredDevices: integer("registered_devices").default(0),
  todayMatches: integer("today_matches").default(0),
  sentNotifications: integer("sent_notifications").default(0),
  apiCalls: integer("api_calls").default(0),
});

// Insert schemas
export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
});

export const insertDeviceSchema = createInsertSchema(devices).omit({
  id: true,
  registeredAt: true,
  lastSeen: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  sentAt: true,
});

export const insertSystemStatsSchema = createInsertSchema(systemStats).omit({
  id: true,
});

// Types
export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;

export type Device = typeof devices.$inferSelect;
export type InsertDevice = z.infer<typeof insertDeviceSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type SystemStats = typeof systemStats.$inferSelect;
export type InsertSystemStats = z.infer<typeof insertSystemStatsSchema>;

// API response types
export const MatchStatus = z.enum(['scheduled', 'live', 'finished', 'postponed']);

export const TodayMatchesResponse = z.object({
  matches: z.array(z.object({
    id: z.string(),
    homeTeam: z.string(),
    awayTeam: z.string(),
    homeScore: z.number().nullable(),
    awayScore: z.number().nullable(),
    matchDate: z.string(),
    status: MatchStatus,
    venue: z.string().nullable(),
  })),
  count: z.number(),
});

export const DashboardStatsResponse = z.object({
  registeredDevices: z.number(),
  todayMatches: z.number(),
  sentNotifications: z.number(),
  apiCalls: z.number(),
});

export type TodayMatchesResponseType = z.infer<typeof TodayMatchesResponse>;
export type DashboardStatsResponseType = z.infer<typeof DashboardStatsResponse>;
