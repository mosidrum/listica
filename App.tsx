/**
 * App entry point.
 * - Wraps the component tree with ProductProvider (Requirement 8.2).
 * - Requests notification permissions on mount (Requirement 5.1).
 * - Renders the RootNavigator inside a NavigationContainer.
 */

import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { ProductProvider } from './src/context/ProductContext';
import { requestPermissions } from './src/services/notificationService';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    // Request notification permissions as soon as the app loads (Requirement 5.1)
    requestPermissions();
  }, []);

  const handleNavigationReady = async () => {
    try {
      await SplashScreen.hideAsync();
    } catch (error) {
      // Handle error gracefully - splash screen may already be hidden or unavailable
      console.warn('Failed to hide splash screen:', error);
    }
  };

  return (
    <ProductProvider>
      <NavigationContainer onReady={handleNavigationReady}>
        <RootNavigator />
      </NavigationContainer>
    </ProductProvider>
  );
}
