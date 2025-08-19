import { storage } from '../storage.js';
import { footballAPI } from './football-api.js';
import { firebaseService } from './firebase-service.js';

export class MatchMonitorService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  async startMonitoring(intervalMinutes = 60) {
    if (this.isRunning) {
      console.log('Match monitor is already running');
      return;
    }

    this.isRunning = true;
    console.log(`Starting match monitor with ${intervalMinutes} minute intervals`);

    // Run immediately
    await this.checkForNewMatches();

    // Then run on interval
    this.intervalId = setInterval(async () => {
      await this.checkForNewMatches();
    }, intervalMinutes * 60 * 1000);
  }

  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Match monitor stopped');
  }

  async checkForNewMatches(): Promise<void> {
    try {
      console.log('Checking for new Liga MX matches...');

      // Get today's matches from API
      const apiMatches = await footballAPI.getTodayMatches();
      console.log(`Found ${apiMatches.length} matches for today from API`);

      // Get existing matches from storage
      const existingMatches = await storage.getTodayMatches();
      const existingApiIds = new Set(existingMatches.map(m => m.apiMatchId));

      // Find new matches
      const newMatches = apiMatches.filter(match => 
        !existingApiIds.has(match.apiMatchId)
      );

      if (newMatches.length === 0) {
        console.log('No new matches found');
        return;
      }

      console.log(`Found ${newMatches.length} new matches`);

      // Save new matches to storage
      for (const match of newMatches) {
        const savedMatch = await storage.createMatch(match);
        console.log(`Saved new match: ${savedMatch.homeTeam} vs ${savedMatch.awayTeam}`);

        // Send push notification for new match
        await this.sendNewMatchNotification(savedMatch);
      }

      // Update existing matches (for score updates, status changes)
      for (const apiMatch of apiMatches) {
        const existingMatch = existingMatches.find(m => m.apiMatchId === apiMatch.apiMatchId);
        if (existingMatch) {
          // Check if status or scores changed
          const needsUpdate = 
            existingMatch.status !== apiMatch.status ||
            existingMatch.homeScore !== apiMatch.homeScore ||
            existingMatch.awayScore !== apiMatch.awayScore;

          if (needsUpdate) {
            await storage.updateMatch(existingMatch.id, {
              status: apiMatch.status,
              homeScore: apiMatch.homeScore,
              awayScore: apiMatch.awayScore,
            });
            console.log(`Updated match: ${existingMatch.homeTeam} vs ${existingMatch.awayTeam}`);
          }
        }
      }

      // Update system stats
      await this.updateSystemStats();

    } catch (error) {
      console.error('Error checking for new matches:', error);
    }
  }

  private async sendNewMatchNotification(match: any): Promise<void> {
    try {
      const devices = await storage.getActiveDevices();
      if (devices.length === 0) {
        console.log('No active devices to notify');
        return;
      }

      const title = '🏆 Nuevo partido Liga MX';
      const body = `${match.homeTeam} vs ${match.awayTeam} - ${this.formatMatchTime(match.matchDate)}`;

      const fcmTokens = devices.map(device => device.fcmToken);
      const result = await firebaseService.sendNotificationToMultipleTokens(fcmTokens, {
        title,
        body,
        data: {
          matchId: match.id,
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          matchDate: match.matchDate.toISOString(),
        },
      });

      // Log notification
      await storage.createNotification({
        title,
        body,
        matchId: match.id,
        devicesSent: devices.length,
        successCount: result.success,
        failureCount: result.failure,
      });

      console.log(`Notification sent for new match: ${result.success} success, ${result.failure} failures`);
    } catch (error) {
      console.error('Error sending new match notification:', error);
    }
  }

  private formatMatchTime(date: Date): string {
    return date.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private async updateSystemStats(): Promise<void> {
    try {
      const today = new Date();
      const devices = await storage.getActiveDevices();
      const todayMatches = await storage.getTodayMatches();
      const notifications = await storage.getRecentNotifications(100);
      const todayNotifications = notifications.filter(n => 
        n.sentAt && n.sentAt.toDateString() === today.toDateString()
      );

      const stats = {
        date: today,
        registeredDevices: devices.length,
        todayMatches: todayMatches.length,
        sentNotifications: todayNotifications.reduce((sum, n) => sum + (n.successCount || 0), 0),
        apiCalls: 1, // This would be tracked more comprehensively in a real app
      };

      await storage.createSystemStats(stats);
    } catch (error) {
      console.error('Error updating system stats:', error);
    }
  }

  isMonitoringActive(): boolean {
    return this.isRunning;
  }
}

export const matchMonitor = new MatchMonitorService();
