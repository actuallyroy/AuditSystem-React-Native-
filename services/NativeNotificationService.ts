import { NativeModules, Platform } from 'react-native';

const { NotificationServiceModule } = NativeModules;

interface INotificationServiceModule {
  startForegroundService(): Promise<boolean>;
  stopForegroundService(): Promise<boolean>;
  isForegroundServiceRunning(): Promise<boolean>;
}

class NativeNotificationService {
  private module: INotificationServiceModule | null;

  constructor() {
    this.module = Platform.OS === 'android' ? NotificationServiceModule : null;
  }

  async startForegroundService(): Promise<boolean> {
    if (!this.module) {
      throw new Error('Native notification service module not available');
    }
    try {
      return await this.module.startForegroundService();
    } catch (error) {
      console.error('Failed to start native foreground service:', error);
      throw error;
    }
  }

  async stopForegroundService(): Promise<boolean> {
    if (!this.module) {
      throw new Error('Native notification service module not available');
    }
    try {
      return await this.module.stopForegroundService();
    } catch (error) {
      console.error('Failed to stop native foreground service:', error);
      throw error;
    }
  }

  async isForegroundServiceRunning(): Promise<boolean> {
    if (!this.module) {
      return false;
    }
    try {
      return await this.module.isForegroundServiceRunning();
    } catch (error) {
      console.error('Failed to check native foreground service status:', error);
      return false;
    }
  }

  isAvailable(): boolean {
    return this.module !== null;
  }
}

export default new NativeNotificationService(); 