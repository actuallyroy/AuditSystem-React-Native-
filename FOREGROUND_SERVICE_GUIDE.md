# Android Foreground Service for Push Notifications

This guide explains how to use the Android foreground service to ensure push notifications work even when the app is closed or in the background.

## Overview

The implementation uses the [Notifee](https://notifee.app/) library to create an Android foreground service that keeps the notification system active even when the app is not in the foreground. This is particularly useful for:

- Real-time notifications when the app is closed
- Background data processing
- Continuous notification updates
- Network state monitoring

## Features

- ✅ Notifications work when app is closed
- ✅ Different priority levels (normal, high, urgent)
- ✅ Network state monitoring
- ✅ Permission checking
- ✅ Automatic service management
- ✅ Battery optimization handling

## Setup

### 1. Dependencies

The following dependencies are required:

```json
{
  "@notifee/react-native": "latest",
  "@react-native-community/netinfo": "^11.4.1"
}
```

### 2. Android Manifest Configuration

The `android/app/src/main/AndroidManifest.xml` file includes:

```xml
<!-- Foreground service permissions -->
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE"/>

<!-- Foreground service declaration -->
<service 
  android:name="app.notifee.core.ForegroundService" 
  android:foregroundServiceType="specialUse"
  tools:replace="android:foregroundServiceType"
>
  <property 
    android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
    android:value="Push notification service for real-time updates and background processing"
  />
</service>
```

### 3. Service Registration

The foreground service is registered in `index.ts` using Notifee's `registerForegroundService` method:

```typescript
notifee.registerForegroundService(notification => {
  return new Promise(resolve => {
    // Service logic here
  });
});
```

## Usage

### Basic Usage

```typescript
import PushNotificationService from './services/PushNotificationService';

// Send a notification (automatically uses foreground service if app is in background)
const notificationData = {
  notificationId: 'unique-id',
  type: 'test',
  title: 'Test Notification',
  message: 'This notification works even when app is closed',
  priority: 'high',
  data: {
    customData: 'value'
  }
};

await PushNotificationService.showNotification(notificationData);
```

### Manual Service Control

```typescript
import ForegroundNotificationService from './services/ForegroundNotificationService';

// Start the foreground service manually
await ForegroundNotificationService.startForegroundService();

// Stop the foreground service
await ForegroundNotificationService.stopForegroundService();

// Check if service is running
const isRunning = ForegroundNotificationService.isRunning();
```

### Priority Levels

The service supports different priority levels:

- **normal**: Standard priority notification
- **high**: High priority with enhanced vibration and sound
- **urgent**: Urgent priority with red color, enhanced vibration, and lights

```typescript
const urgentNotification = {
  notificationId: 'urgent-1',
  type: 'urgent',
  title: '🚨 Urgent Alert',
  message: 'This is an urgent notification',
  priority: 'urgent',
  data: { urgent: true }
};
```

## Testing

### Test Screen

Navigate to the `ForegroundServiceTest` screen to test the functionality:

1. Start the foreground service
2. Send test notifications
3. Put the app in background or close it
4. Verify notifications still appear
5. Tap notifications to open the app

### Manual Testing Steps

1. **Start the app** and navigate to the test screen
2. **Start the foreground service** using the button
3. **Send a test notification**
4. **Put the app in background** (press home button or switch apps)
5. **Wait for the notification** - it should appear even with the app closed
6. **Tap the notification** to open the app

## Architecture

### Services

#### ForegroundNotificationService

Handles the Android foreground service lifecycle and notification display using Notifee.

**Key Methods:**
- `initialize()`: Set up notification channels and app state listeners
- `startForegroundService()`: Start the Android foreground service
- `stopForegroundService()`: Stop the foreground service
- `showNotification()`: Display a notification via the foreground service
- `setupNotificationListeners()`: Set up notification event listeners

#### PushNotificationService

Enhanced to automatically use the foreground service when the app is in background.

**Key Features:**
- Automatic detection of app state
- Fallback to regular Expo notifications when app is active
- Integration with existing badge system

### App State Management

The service automatically manages the foreground service based on app state:

- **App Active**: Stops foreground service, uses regular notifications
- **App Background/Closed**: Starts foreground service, uses foreground notifications
- **Network Changes**: Monitors network state and shows appropriate notifications
- **Permission Changes**: Checks notification permissions and stops service if denied

## Network Monitoring

The foreground service includes network state monitoring:

```typescript
// When internet is lost
await notifee.displayNotification({
  id: 'no-internet-notification',
  title: 'No Internet Connection',
  body: 'Please connect to internet to get latest data from server',
  android: {
    foregroundServiceTypes: [AndroidForegroundServiceType.SPECIAL_USE],
    color: AndroidColor.RED,
    ongoing: false,
    autoCancel: false,
    onlyAlertOnce: true,
  },
});
```

## Permission Handling

The service automatically checks notification permissions:

- Checks permissions every minute when app is in background
- Stops service if permissions are revoked
- Handles permission changes gracefully

## Battery Optimization

### Android Battery Optimization

Users may need to disable battery optimization for your app:

1. Go to **Settings > Apps > Your App > Battery**
2. Select **"Don't optimize"** or **"Unrestricted"**

### Auto-start Permissions

Some Android devices (especially Chinese brands) require auto-start permissions:

1. Go to **Settings > Apps > Your App > Auto-start**
2. Enable auto-start permission

## Troubleshooting

### Common Issues

1. **Service not starting**
   - Check if notification permissions are granted
   - Verify Android manifest configuration
   - Check for battery optimization settings

2. **Notifications not appearing**
   - Ensure foreground service is running
   - Check notification channel configuration
   - Verify app state detection

3. **Service stopping unexpectedly**
   - Check for permission changes
   - Monitor network state
   - Review app state transitions

### Debug Logging

Enable debug logging to troubleshoot issues:

```typescript
import { debugLogger } from './utils/DebugLogger';

// Check service status
logger.log('Service running:', ForegroundNotificationService.isRunning());

// Monitor app state changes
logger.log('App state:', AppState.currentState);
```

## Best Practices

1. **Use appropriate priority levels** - Don't overuse urgent priority
2. **Handle service lifecycle** - Always clean up when app is destroyed
3. **Monitor permissions** - Check and request permissions appropriately
4. **Network awareness** - Handle offline scenarios gracefully
5. **Battery optimization** - Inform users about battery optimization settings

## Limitations

- **iOS**: Foreground services are not available on iOS
- **Android 12+**: Additional restrictions on background processing
- **Battery optimization**: May affect service reliability on some devices
- **Manufacturer-specific**: Some Android manufacturers have additional restrictions

## References

- [Notifee Documentation](https://notifee.app/react-native/docs)
- [Android Foreground Services](https://developer.android.com/guide/components/foreground-services)
- [React Native App State](https://reactnative.dev/docs/appstate)
- [Network Info](https://github.com/react-native-netinfo/react-native-netinfo) 