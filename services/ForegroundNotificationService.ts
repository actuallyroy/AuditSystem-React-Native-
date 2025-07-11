import notifee, { 
  AndroidForegroundServiceType, 
  AndroidColor, 
  AndroidImportance,
  EventType,
  AndroidStyle
} from '@notifee/react-native';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { debugLogger } from '../utils/DebugLogger';
import PushNotificationService from './PushNotificationService';
import NativeNotificationService from './NativeNotificationService';

const logger = debugLogger;

export interface ForegroundNotificationData {
  id: string;
  title: string;
  body: string;
  data?: any;
  priority?: 'default' | 'normal' | 'high' | 'urgent';
  ongoing?: boolean;
  autoCancel?: boolean;
}

class ForegroundNotificationService {
  private isServiceRunning = false;
  private notificationChannelId = 'foreground-service-channel';
  private serviceNotificationId = 'foreground-service-notification';
  private appStateSubscription: any = null;

  constructor() {
    logger.log('Foreground notification service initialized');
  }

  async initialize(): Promise<void> {
    try {
      // Create notification channel for foreground service
      await this.createNotificationChannel();
      
      // Set up app state listener
      this.setupAppStateListener();
      
      logger.log('Foreground notification service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize foreground notification service', error);
      throw error;
    }
  }

  private async createNotificationChannel(): Promise<void> {
    await notifee.createChannel({
      id: this.notificationChannelId,
      name: 'Foreground Service',
      importance: AndroidImportance.LOW,
      sound: 'default',
      vibration: false,
      lights: false,
    });

    // Create priority-specific channels
    await notifee.createChannel({
      id: 'high-priority',
      name: 'High Priority',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
      lights: true,
    });

    await notifee.createChannel({
      id: 'urgent',
      name: 'Urgent',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
      lights: true,
    });
  }

  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      logger.log('App state changed:', nextAppState);
      
      if (nextAppState === 'active') {
        // App came to foreground
        this.handleAppForeground();
      } else if (nextAppState === 'background' || nextAppState === 'inactive') {
        // App went to background
        this.handleAppBackground();
      }
    });
  }

  private async handleAppForeground(): Promise<void> {
    logger.log('App came to foreground');
    // Stop the foreground service when app is active
    await this.stopForegroundService();
  }

  private async handleAppBackground(): Promise<void> {
    logger.log('App went to background');
    // Start the foreground service when app goes to background
    try {
      await this.startForegroundService();
      logger.log('Foreground service started due to app background');
    } catch (error) {
      logger.error('Failed to start foreground service on app background:', error);
    }
  }

  async startForegroundService(): Promise<void> {
    if (this.isServiceRunning) {
      logger.log('Foreground service already running');
      return;
    }

    try {
      // Use Notifee for all platforms
      await notifee.displayNotification({
        id: this.serviceNotificationId,
        title: 'Notification Service Active',
        body: 'Keeping notifications active in background',
        android: {
          channelId: this.notificationChannelId,
          smallIcon: 'ic_launcher',
          color: AndroidColor.BLUE,
          ongoing: true,
          autoCancel: false,
          importance: AndroidImportance.LOW,
          pressAction: {
            id: 'default',
          },
        },
      });

      this.isServiceRunning = true;
      logger.log('Foreground service started successfully');
    } catch (error) {
      logger.error('Failed to start foreground service', error);
      throw error;
    }
  }

  async stopForegroundService(): Promise<void> {
    if (!this.isServiceRunning) {
      logger.log('Foreground service not running');
      return;
    }

    try {
      // Use Notifee for all platforms
      await notifee.cancelNotification(this.serviceNotificationId);
      this.isServiceRunning = false;
      logger.log('Foreground service stopped successfully');
    } catch (error) {
      logger.error('Failed to stop foreground service', error);
      throw error;
    }
  }

  async showNotification(notificationData: ForegroundNotificationData): Promise<string> {
    try {
      // If app is in background, ensure foreground service is running
      if (AppState.currentState !== 'active') {
        await this.startForegroundService();
      }

      // Determine channel based on priority
      let channelId = this.notificationChannelId;
      if (notificationData.priority === 'high') {
        channelId = 'high-priority';
      } else if (notificationData.priority === 'urgent') {
        channelId = 'urgent';
      }

      // Create notification
      const notification = {
        id: notificationData.id,
        title: notificationData.title,
        body: notificationData.body,
        data: notificationData.data || {},
        android: {
          channelId,
          smallIcon: 'ic_launcher',
          color: this.getPriorityColor(notificationData.priority),
          pressAction: {
            id: 'default',
          },
          ongoing: notificationData.ongoing || false,
          autoCancel: notificationData.autoCancel !== false,
          importance: this.getImportance(notificationData.priority),
          sound: 'default',
          vibrationPattern: this.getVibrationPattern(notificationData.priority),
          lights: notificationData.priority === 'urgent' ? [AndroidColor.RED, 300, 600] as [string, number, number] : undefined,
        },
      };

      await notifee.displayNotification(notification);
      
      logger.log('Foreground notification displayed', { 
        id: notificationData.id, 
        title: notificationData.title 
      });

      return notificationData.id;
    } catch (error) {
      logger.error('Failed to show foreground notification', error);
      throw error;
    }
  }

  async updateNotification(notificationData: ForegroundNotificationData): Promise<void> {
    try {
      await this.showNotification(notificationData);
      logger.log('Foreground notification updated', { id: notificationData.id });
    } catch (error) {
      logger.error('Failed to update foreground notification', error);
      throw error;
    }
  }

  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await notifee.cancelNotification(notificationId);
      logger.log('Foreground notification cancelled', { notificationId });
    } catch (error) {
      logger.error('Failed to cancel foreground notification', error);
      throw error;
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await notifee.cancelAllNotifications();
      logger.log('All foreground notifications cancelled');
    } catch (error) {
      logger.error('Failed to cancel all foreground notifications', error);
      throw error;
    }
  }

  private getPriorityColor(priority?: string): string {
    switch (priority) {
      case 'urgent':
        return AndroidColor.RED;
      case 'high':
        return AndroidColor.YELLOW;
      case 'normal':
        return AndroidColor.BLUE;
      case 'low':
        return AndroidColor.GREEN;
      default:
        return AndroidColor.BLUE;
    }
  }

  private getImportance(priority?: string): AndroidImportance {
    switch (priority) {
      case 'urgent':
      case 'high':
        return AndroidImportance.HIGH;
      case 'normal':
        return AndroidImportance.DEFAULT;
      case 'low':
        return AndroidImportance.LOW;
      default:
        return AndroidImportance.DEFAULT;
    }
  }

  private getVibrationPattern(priority?: string): number[] {
    switch (priority) {
      case 'urgent':
        return [0, 500, 250, 500, 250, 500];
      case 'high':
        return [0, 250, 250, 250, 250, 250];
      case 'normal':
        return [0, 250, 250, 250];
      default:
        return [0, 250, 250, 250];
    }
  }

  // Handle notification events
  setupNotificationListeners(): () => void {
    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      switch (type) {
        case EventType.PRESS:
          logger.log('Notification pressed', detail.notification);
          this.handleNotificationPress(detail.notification);
          break;
        case EventType.ACTION_PRESS:
          logger.log('Notification action pressed', detail.notification);
          this.handleNotificationAction(detail.notification, detail.pressAction);
          break;
      }
    });

    return unsubscribe;
  }

  private handleNotificationPress(notification: any): void {
    // Handle notification press - you can navigate to specific screens here
    logger.log('Handling notification press', notification);
    
    // Example: Navigate based on notification type
    const notificationType = notification?.data?.type;
    if (notificationType) {
      // You can emit an event or use a navigation service here
      logger.log('Notification type:', notificationType);
    }
  }

  private handleNotificationAction(notification: any, action: any): void {
    // Handle notification action button press
    logger.log('Handling notification action', { notification, action });
  }

  // Cleanup method
  cleanup(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    
    this.stopForegroundService().catch(error => {
      logger.error('Error during cleanup', error);
    });
  }

  // Check if service is running
  isRunning(): boolean {
    return this.isServiceRunning;
  }

  async checkServiceStatus(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const isRunning = await NativeNotificationService.isForegroundServiceRunning();
        this.isServiceRunning = isRunning;
        return isRunning;
      } catch (error) {
        logger.error('Failed to check service status:', error);
        return false;
      }
    }
    return this.isServiceRunning;
  }
}

export default new ForegroundNotificationService(); 