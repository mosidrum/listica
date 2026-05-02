/**
 * Notification_Service module.
 * Handles product limit alerts using React Native Alert.
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import { Alert } from 'react-native';

const LIMIT_MESSAGE = "You've reached the maximum of 5 products.";

/**
 * Requests notification permissions from the OS.
 * @returns true (always granted since we use Alert instead of push notifications)
 * Requirement 5.1
 */
export async function requestPermissions(): Promise<boolean> {
  // Alert doesn't require permissions, always return true
  return true;
}

/**
 * Shows an alert informing the user that the product limit has been reached.
 * Requirements: 5.2, 5.3, 5.4
 */
export async function scheduleLimitNotification(): Promise<void> {
  showFallbackAlert();
}

/**
 * Displays an Alert dialog when the product limit is reached.
 * Requirement 5.3
 */
export function showFallbackAlert(): void {
  Alert.alert('Product Limit Reached', LIMIT_MESSAGE);
}
