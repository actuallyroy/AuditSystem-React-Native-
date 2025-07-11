import React from 'react';
import 'react-native-reanimated';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View, ActivityIndicator, AppState } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Toaster } from 'sonner-native';
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { OfflineProvider } from "./contexts/OfflineContext";
import { DevModeProvider } from "./contexts/DevModeContext";
import { backgroundSyncService } from "./services/BackgroundSyncService";
import ForegroundNotificationService from "./services/ForegroundNotificationService";
import OfflineIndicator from "./components/OfflineIndicator";
import DevModeIndicator from "./components/DevModeIndicator";
import TokenValidationScreen from "./components/TokenValidationScreen";
import HomeScreen from "./screens/HomeScreen"
import AuditDetailScreen from "./screens/AuditDetailScreen";
import AuditDetailsScreen from "./screens/AuditDetailsScreen";
import AssignmentDetailScreen from "./screens/AssignmentDetailScreen";
import AuditExecutionScreen from "./screens/AuditExecutionScreen";
import AuditSubmitScreen from "./screens/AuditSubmitScreen";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";
import VerifyEmailScreen from "./screens/VerifyEmailScreen";
import DebugScreen from "./screens/DebugScreen";
import ApiTestScreen from "./screens/ApiTestScreen";
import NotificationScreen from "./screens/NotificationScreen";
import NotificationTestScreen from "./screens/NotificationTestScreen";
import OfflineSettingsScreen from "./screens/OfflineSettingsScreen";
import SettingsScreen from "./screens/SettingsScreen";
import LocalStorageViewerScreen from "./screens/LocalStorageViewerScreen";
import NetworkStatusScreen from "./screens/NetworkStatusScreen";
import AppStateMonitorScreen from "./screens/AppStateMonitorScreen";
import ForegroundServiceTestScreen from "./screens/ForegroundServiceTestScreen";

const Stack = createNativeStackNavigator();

function AuthStack(): JSX.Element {
  return (
    <Stack.Navigator screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
    </Stack.Navigator>
  );
}

function MainStack(): JSX.Element {
  return (
    <Stack.Navigator screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AuditDetail" component={AuditDetailScreen} />
      <Stack.Screen name="AuditDetails" component={AuditDetailsScreen} />
      <Stack.Screen name="AssignmentDetail" component={AssignmentDetailScreen} />
      <Stack.Screen name="AuditExecution" component={AuditExecutionScreen} />
      <Stack.Screen name="AuditSubmit" component={AuditSubmitScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="NotificationTest" component={NotificationTestScreen} />
      <Stack.Screen name="Debug" component={DebugScreen} />
      <Stack.Screen name="ApiTest" component={ApiTestScreen} />
      <Stack.Screen name="OfflineSettings" component={OfflineSettingsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="LocalStorageViewer" component={LocalStorageViewerScreen} />
      <Stack.Screen name="NetworkStatus" component={NetworkStatusScreen} />
      <Stack.Screen name="AppStateMonitor" component={AppStateMonitorScreen} />
      <Stack.Screen name="ForegroundServiceTest" component={ForegroundServiceTestScreen} />
    </Stack.Navigator>
  );
}

function RootNavigator(): JSX.Element {
  const { isAuthenticated, loading, tokenValidating } = useAuth();

  // Initialize foreground notification service
  React.useEffect(() => {
    const initializeForegroundService = async () => {
      try {
        await ForegroundNotificationService.initialize();
        // Set up notification listeners
        const unsubscribe = ForegroundNotificationService.setupNotificationListeners();
        
        return () => {
          unsubscribe();
          ForegroundNotificationService.cleanup();
        };
      } catch (error) {
        console.error('Failed to initialize foreground notification service:', error);
      }
    };

    initializeForegroundService();
  }, []);

  // Start background sync service when authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      backgroundSyncService.startPeriodicSync();
    } else {
      backgroundSyncService.stopPeriodicSync();
    }

    // Cleanup on unmount
    return () => {
      backgroundSyncService.cleanup();
    };
  }, [isAuthenticated]);

  // Show token validation screen when validating tokens
  if (tokenValidating) {
    return <TokenValidationScreen message="Validating your session..." />;
  }

  // Show loading screen when checking auth status
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066CC" />
      </View>
    );
  }

  return isAuthenticated ? <MainStack /> : <AuthStack />;
}

export default function App(): JSX.Element {
  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <AuthProvider>
          <NotificationProvider>
            <OfflineProvider>
              <DevModeProvider>
                <Toaster />
                <NavigationContainer>
                  <RootNavigator />
                </NavigationContainer>
                <OfflineIndicator />
                <DevModeIndicator />
              </DevModeProvider>
            </OfflineProvider>
          </NotificationProvider>
        </AuthProvider>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    userSelect: "none"
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  }
});