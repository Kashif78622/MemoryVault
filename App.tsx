import 'react-native-get-random-values';
import 'fast-text-encoding';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import GalleryScreen from './screens/GalleryScreen';
import RestoreScreen from './screens/RestoreScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0a0a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          cardStyle: { backgroundColor: '#000' },
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Restore"
          component={RestoreScreen}
          options={{
            title: 'Restore Account',
            headerBackTitle: 'Back',
            headerShown: true
          }}
        />
        <Stack.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{
            title: 'My Memories',
            headerShown: false
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}