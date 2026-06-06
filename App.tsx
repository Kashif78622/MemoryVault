import 'react-native-get-random-values';
import 'fast-text-encoding';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';

import WelcomeScreen from './screens/WelcomeScreen';
import SignupScreen from './screens/SignupScreen';
import LoginScreen from './screens/LoginScreen';
import GalleryScreen from './screens/GalleryScreen';
import RestoreScreen from './screens/RestoreScreen';

const Stack = createStackNavigator();

export default function App() {
  const [hasAccount, setHasAccount] = useState<boolean | null>(null);

  useEffect(() => {
    checkUserExists();
  }, []);

  const checkUserExists = async () => {
    const user = await AsyncStorage.getItem('user_exists');
    setHasAccount(user === 'true');
  };

  if (hasAccount === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0a0a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          cardStyle: { backgroundColor: '#000' }
        }}
      >
        <Stack.Screen
          name="Welcome"
          options={{ headerShown: false }}
        >
          {(props) => <WelcomeScreen {...props} hasAccount={hasAccount} />}
        </Stack.Screen>
        <Stack.Screen
          name="Signup"
          component={SignupScreen}
          options={{ title: 'Create Account' }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: 'Unlock Vault' }}
        />
        <Stack.Screen
          name="Restore"
          component={RestoreScreen}
          options={{ title: 'Restore Backup' }}
        />
        <Stack.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{ title: 'My Memories' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}