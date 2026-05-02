/**
 * Notification_Service module.
 * Handles local notification permissions, scheduling, and fallback alerts.
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';

const LIMIT_MESSAGE = "You've reached the maximum of 5 products.";

/**
 * Requests notification permissions from the OS.
 * @returns true if permission is granted, false otherwise.
 * Requirement 5.1
 */
export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedules an immediate local notification informing the user that the
 * product limit has been reached. Falls back to showFallbackAlert if
 * permission has been denied.
 * Requirements: 5.2, 5.3, 5.4
 */
export async function scheduleLimitNotification(): Promise<void> {
  const granted = await requestPermissions();

  if (!granted) {
    showFallbackAlert();
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Product Limit Reached',
      body: LIMIT_MESSAGE,
    },
    trigger: null,
  });
}

/**
 * Displays an Alert dialog as a fallback when notification permission is denied.
 * Requirement 5.3
 */
export function showFallbackAlert(): void {
  Alert.alert('Product Limit Reached', LIMIT_MESSAGE);
}
