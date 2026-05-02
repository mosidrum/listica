/**
 * App entry point.
 * - Wraps the component tree with ProductProvider (Requirement 8.2).
 * - Requests notification permissions on mount (Requirement 5.1).
 * - Renders the RootNavigator inside a NavigationContainer.
 */

import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ProductProvider } from './src/context/ProductContext';
import { requestPermissions } from './src/services/notificationService';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    // Request notification permissions as soon as the app loads (Requirement 5.1)
    requestPermissions();
  }, []);

  return (
    <ProductProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </ProductProvider>
  );
}
