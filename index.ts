import { registerRootComponent } from 'expo';
import { AppRegistry, AppState } from 'react-native';
import notifee, { AndroidForegroundServiceType, AndroidColor } from '@notifee/react-native';
import NetInfo from '@react-native-community/netinfo';
import App from './App';
import { debugLogger } from './utils/DebugLogger';

const logger = debugLogger;

// Register foreground service for background notifications
notifee.registerForegroundService(notification => {
  return new Promise(resolve => {
    let prevAppState = AppState.currentState;
    let appStateSubscription = null;
    let unsubscribeNetworkUpdate = null;
    let permissionCheckInterval = null;

    const stopService = async () => {
      logger.log('Stopping foreground service');
      if (notification?.id) {
        await notifee.cancelNotification(notification?.id);
      }
      await notifee.stopForegroundService();
      
      if (typeof unsubscribeNetworkUpdate === 'function') {
        unsubscribeNetworkUpdate();
      }
      if (appStateSubscription) {
        if (typeof appStateSubscription.remove === 'function') {
          appStateSubscription.remove();
        }
        appStateSubscription = null;
      }
      if (permissionCheckInterval) {
        clearInterval(permissionCheckInterval);
        permissionCheckInterval = null;
      }
      return resolve();
    };

    const handleNoInternet = async () => {
      // When internet is off, display no internet notification
      try {
        const granted = await notifee.getNotificationSettings();
        if (granted.authorizationStatus === 1) { // 1 = authorized
          // If no internet and notification permission granted, show lost connectivity status
          await notifee.displayNotification({
            id: 'no-internet-notification',
            title: 'No Internet Connection',
            body: 'Please connect to internet to get latest data from server',
            android: {
              foregroundServiceTypes: [
                AndroidForegroundServiceType.SPECIAL_USE,
              ],
              smallIcon: 'ic_launcher',
              color: AndroidColor.RED,
              ongoing: false,
              autoCancel: false,
              onlyAlertOnce: true,
              asForegroundService: true,
              channelId: 'foreground-service-channel',
              pressAction: {
                id: 'default',
              },
            },
          });
        } else {
          stopService();
        }
      } catch (error) {
        logger.error('Error handling no internet state:', error);
        stopService();
      }
    };

    appStateSubscription = AppState.addEventListener('change', nextAppState => {
      logger.log('App state changed in foreground service:', nextAppState);
      
      if (prevAppState.match(/inactive|background/) && nextAppState === 'active') {
        logger.log('App came foreground');
        if (typeof unsubscribeNetworkUpdate === 'function') {
          unsubscribeNetworkUpdate();
        }
        if (permissionCheckInterval) {
          clearInterval(permissionCheckInterval);
          permissionCheckInterval = null;
        }
      } else if (
        prevAppState.match(/active/) &&
        (nextAppState === 'inactive' || nextAppState === 'background')
      ) {
        logger.log('App goes background/quit');
        
        permissionCheckInterval = setInterval(async () => {
          // If app is in background check latest permission status every 1 min
          try {
            const settings = await notifee.getNotificationSettings();
            if (settings.authorizationStatus !== 1) {
              // If notification permission is denied, stop FG service
              stopService();
            }
          } catch (error) {
            logger.error('Error checking notification permissions:', error);
            stopService();
          }
        }, 60000);

        // Subscribe to network state updates
        unsubscribeNetworkUpdate = NetInfo.addEventListener(state => {
          if (state.isConnected) {
            logger.log('Internet connected');
            // If internet is on, get updated data from server and show updated notification
            // You can implement your data fetching logic here
          } else {
            handleNoInternet();
          }
        });
      }
      prevAppState = nextAppState;
    });
  });
});

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
