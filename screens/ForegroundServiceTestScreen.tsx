import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import PushNotificationService from '../services/PushNotificationService';
import ForegroundNotificationService from '../services/ForegroundNotificationService';
import { debugLogger } from '../utils/DebugLogger';

const logger = debugLogger;

export default function ForegroundServiceTestScreen() {
  const [isServiceRunning, setIsServiceRunning] = useState(false);

  const testForegroundNotification = async () => {
    try {
      const notificationData = {
        notificationId: `test-${Date.now()}`,
        type: 'test',
        title: 'Foreground Service Test',
        message: 'This notification was sent via foreground service',
        priority: 'high' as const,
        data: {
          testData: 'This is test data',
          timestamp: new Date().toISOString(),
        },
      };

      await PushNotificationService.showNotification(notificationData);
      Alert.alert('Success', 'Foreground notification sent successfully!');
    } catch (error) {
      logger.error('Failed to send foreground notification:', error);
      Alert.alert('Error', 'Failed to send foreground notification');
    }
  };

  const testUrgentNotification = async () => {
    try {
      const notificationData = {
        notificationId: `urgent-${Date.now()}`,
        type: 'urgent',
        title: '🚨 Urgent Notification',
        message: 'This is an urgent notification via foreground service',
        priority: 'urgent' as const,
        data: {
          urgent: true,
          timestamp: new Date().toISOString(),
        },
      };

      await PushNotificationService.showNotification(notificationData);
      Alert.alert('Success', 'Urgent notification sent successfully!');
    } catch (error) {
      logger.error('Failed to send urgent notification:', error);
      Alert.alert('Error', 'Failed to send urgent notification');
    }
  };

  const testBasicNotification = async () => {
    try {
      const notificationData = {
        notificationId: `basic-${Date.now()}`,
        type: 'test',
        title: 'Basic Test Notification',
        message: 'This is a basic test notification to verify the system is working',
        priority: 'normal' as const,
        data: {
          test: true,
          timestamp: new Date().toISOString(),
        },
      };

      await PushNotificationService.showNotification(notificationData);
      Alert.alert('Success', 'Basic notification sent successfully!');
    } catch (error) {
      logger.error('Failed to send basic notification:', error);
      Alert.alert('Error', `Failed to send basic notification: ${error}`);
    }
  };

  const startForegroundService = async () => {
    try {
      await ForegroundNotificationService.startForegroundService();
      setIsServiceRunning(true);
      Alert.alert('Success', 'Foreground service started!');
    } catch (error) {
      logger.error('Failed to start foreground service:', error);
      Alert.alert('Error', 'Failed to start foreground service');
    }
  };

  const stopForegroundService = async () => {
    try {
      await ForegroundNotificationService.stopForegroundService();
      setIsServiceRunning(false);
      Alert.alert('Success', 'Foreground service stopped!');
    } catch (error) {
      logger.error('Failed to stop foreground service:', error);
      Alert.alert('Error', 'Failed to stop foreground service');
    }
  };

  const checkServiceStatus = async () => {
    try {
      const status = await ForegroundNotificationService.checkServiceStatus();
      Alert.alert('Service Status', `Foreground service is ${status ? 'running' : 'stopped'}`);
    } catch (error) {
      logger.error('Failed to check service status:', error);
      Alert.alert('Error', 'Failed to check service status');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Foreground Service Test</Text>
        <Text style={styles.subtitle}>
          Test push notifications that work even when the app is closed
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Service Control</Text>
        
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={startForegroundService}
        >
          <Text style={styles.buttonText}>Start Foreground Service</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={stopForegroundService}
        >
          <Text style={styles.buttonText}>Stop Foreground Service</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.infoButton]}
          onPress={checkServiceStatus}
        >
          <Text style={styles.buttonText}>Check Service Status</Text>
        </TouchableOpacity>

        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Service Status:</Text>
          <Text style={[
            styles.statusValue,
            { color: isServiceRunning ? '#4CAF50' : '#F44336' }
          ]}>
            {isServiceRunning ? 'Running' : 'Stopped'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test Notifications</Text>
        
        <TouchableOpacity
          style={[styles.button, styles.infoButton]}
          onPress={testBasicNotification}
        >
          <Text style={styles.buttonText}>Send Basic Notification</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.successButton]}
          onPress={testForegroundNotification}
        >
          <Text style={styles.buttonText}>Send Test Notification</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.warningButton]}
          onPress={testUrgentNotification}
        >
          <Text style={styles.buttonText}>Send Urgent Notification</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.instructionText}>
          1. Start the foreground service using the button above{'\n'}
          2. Send a test notification{'\n'}
          3. Put the app in background or close it{'\n'}
          4. The notification should still appear{'\n'}
          5. Tap the notification to open the app
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <Text style={styles.featureText}>
          • Notifications work when app is closed{'\n'}
          • Different priority levels (normal, high, urgent){'\n'}
          • Network state monitoring{'\n'}
          • Permission checking{'\n'}
          • Automatic service management
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  section: {
    margin: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#0066CC',
  },
  secondaryButton: {
    backgroundColor: '#666',
  },
  infoButton: {
    backgroundColor: '#2196F3',
  },
  successButton: {
    backgroundColor: '#4CAF50',
  },
  warningButton: {
    backgroundColor: '#FF9800',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginTop: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
}); 