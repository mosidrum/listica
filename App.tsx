/**
 * App entry point.
 * - Wraps the component tree with ProductProvider (Requirement 8.2).
 * - Requests notification permissions on mount (Requirement 5.1).
 * - Renders the RootNavigator inside a NavigationContainer.
 * - Includes ToastContainer for app-wide toast notifications (Requirement 3.1).
 * - Implements splash screen with fade transition (Requirements 1.1-1.6).
 */

import 'react-native-gesture-handler';
import React, { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { ProductProvider } from './src/context/ProductContext';
import { requestPermissions } from './src/services/notificationService';
import RootNavigator from './src/navigation/RootNavigator';
import { ToastContainer } from './src/components';

// Prevent auto-hide of splash screen
SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash screen may already be hidden or unavailable
  console.warn('Failed to prevent splash screen auto-hide');
});

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function prepare() {
      try {
        // Request notification permissions as soon as the app loads (Requirement 5.1)
        requestPermissions();
        
        // Minimum splash duration of 1.5 seconds (Requirement 1.4)
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        setAppReady(true);
      } catch (error) {
        console.warn('Error during app preparation:', error);
        setAppReady(true);
      }
    }
    
    prepare();
  }, []);

  useEffect(() => {
    if (appReady) {
      // Fade in animation (300ms) when hiding splash screen (Requirement 1.5)
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start(async () => {
        try {
          await SplashScreen.hideAsync();
        } catch (error) {
          // Handle error gracefully - splash screen may already be hidden or unavailable
          console.warn('Failed to hide splash screen:', error);
        }
      });
    }
  }, [appReady, fadeAnim]);

  return (
    <SafeAreaProvider>
      <ProductProvider>
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <NavigationContainer>
            <RootNavigator />
            <ToastContainer />
          </NavigationContainer>
        </Animated.View>
      </ProductProvider>
    </SafeAreaProvider>
  );
}
