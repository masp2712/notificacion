import admin from 'firebase-admin';

interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export class FirebaseService {
  private initialized = false;

  constructor() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    if (this.initialized) return;

    try {
      // Initialize Firebase Admin SDK
      const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
      const projectId = process.env.FIREBASE_PROJECT_ID;

      if (!serviceAccountKey && !projectId) {
        console.warn('Firebase configuration not found. Set FIREBASE_SERVICE_ACCOUNT_KEY and FIREBASE_PROJECT_ID environment variables.');
        return;
      }

      let credential;
      if (serviceAccountKey) {
        try {
          // Parse service account key from environment variable
          const serviceAccount = JSON.parse(serviceAccountKey);
          credential = admin.credential.cert(serviceAccount);
        } catch (error) {
          console.warn('Failed to parse Firebase service account key:', error);
          credential = admin.credential.applicationDefault();
        }
      } else {
        // Use default credentials (for Google Cloud environments)
        credential = admin.credential.applicationDefault();
      }

      admin.initializeApp({
        credential,
        projectId,
      });

      this.initialized = true;
      console.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Firebase Admin SDK:', error);
    }
  }

  async sendNotificationToToken(fcmToken: string, payload: NotificationPayload): Promise<boolean> {
    if (!this.initialized) {
      console.error('Firebase not initialized');
      return false;
    }

    try {
      const message = {
        token: fcmToken,
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data || {},
        android: {
          notification: {
            priority: 'high' as const,
            defaultSound: true,
          },
        },
      };

      const response = await admin.messaging().send(message);
      console.log('Notification sent successfully:', response);
      return true;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return false;
    }
  }

  async sendNotificationToMultipleTokens(
    fcmTokens: string[], 
    payload: NotificationPayload
  ): Promise<{ success: number; failure: number }> {
    if (!this.initialized) {
      console.error('Firebase not initialized');
      return { success: 0, failure: fcmTokens.length };
    }

    try {
      const message = {
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data || {},
        android: {
          notification: {
            priority: 'high' as const,
            defaultSound: true,
          },
        },
      };

      const response = await admin.messaging().sendMulticast({
        tokens: fcmTokens,
        ...message,
      });

      console.log(`Notification batch sent: ${response.successCount} success, ${response.failureCount} failures`);
      
      return {
        success: response.successCount,
        failure: response.failureCount,
      };
    } catch (error) {
      console.error('Failed to send batch notifications:', error);
      return { success: 0, failure: fcmTokens.length };
    }
  }

  async validateToken(fcmToken: string): Promise<boolean> {
    if (!this.initialized) return false;

    try {
      // Send a test message to validate the token
      await admin.messaging().send({
        token: fcmToken,
        data: { test: 'true' },
        dryRun: true, // Don't actually send
      });
      return true;
    } catch (error) {
      console.error('Token validation failed:', error);
      return false;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}

export const firebaseService = new FirebaseService();
