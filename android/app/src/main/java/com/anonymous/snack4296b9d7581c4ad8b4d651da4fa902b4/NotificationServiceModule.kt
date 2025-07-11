package com.anonymous.snack4296b9d7581c4ad8b4d651da4fa902b4

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import android.util.Log

class NotificationServiceModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    companion object {
        private const val TAG = "NotificationServiceModule"
    }

    override fun getName(): String {
        return "NotificationServiceModule"
    }

    @ReactMethod
    fun startForegroundService(promise: Promise) {
        try {
            Log.d(TAG, "Starting foreground service")
            NotificationForegroundService.startService(reactApplicationContext)
            promise.resolve(true)
        } catch (e: Exception) {
            Log.e(TAG, "Error starting foreground service", e)
            promise.reject("ERROR", "Failed to start foreground service", e)
        }
    }

    @ReactMethod
    fun stopForegroundService(promise: Promise) {
        try {
            Log.d(TAG, "Stopping foreground service")
            NotificationForegroundService.stopService(reactApplicationContext)
            promise.resolve(true)
        } catch (e: Exception) {
            Log.e(TAG, "Error stopping foreground service", e)
            promise.reject("ERROR", "Failed to stop foreground service", e)
        }
    }

    @ReactMethod
    fun isForegroundServiceRunning(promise: Promise) {
        try {
            // Check if service is running by checking if the notification exists
            val notificationManager = reactApplicationContext.getSystemService(android.content.Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
            val activeNotifications = notificationManager.activeNotifications
            val isRunning = activeNotifications.any { it.id == NotificationForegroundService.NOTIFICATION_ID }
            promise.resolve(isRunning)
        } catch (e: Exception) {
            Log.e(TAG, "Error checking foreground service status", e)
            promise.reject("ERROR", "Failed to check foreground service status", e)
        }
    }
} 