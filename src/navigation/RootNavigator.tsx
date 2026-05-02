/**
 * RootNavigator — stack navigator wiring Home_Screen and AddProduct_Screen.
 * Requirements: 2.5, 8.2
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import AddProductScreen from '../screens/AddProductScreen';

/** Type map for the root navigation stack. */
export type RootStackParamList = {
  Home: undefined;
  AddProduct: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

/**
 * RootNavigator renders the full navigation stack.
 * Home is the initial route; AddProduct is pushed on top when the user
 * taps "Add Product".
 */
export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'My Products' }}
      />
      <Stack.Screen
        name="AddProduct"
        component={AddProductScreen}
        options={{ title: 'Add Product' }}
      />
    </Stack.Navigator>
  );
}
