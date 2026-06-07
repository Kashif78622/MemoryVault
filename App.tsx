import 'react-native-get-random-values';
import 'fast-text-encoding';
import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SplashScreen from 'expo-splash-screen';
import LoginScreen from './screens/LoginScreen';
import GalleryScreen from './screens/GalleryScreen';
import RestoreScreen from './screens/RestoreScreen';
import { colors } from './theme';

const Stack = createStackNavigator();

SplashScreen.setOptions({
    duration: 500,
    fade: true,
});

const navTheme = {
    ...DefaultTheme,
    dark: true,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.bg,
        card: colors.bgElevated,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
    },
};

export default function App() {
    useEffect(() => {
        SplashScreen.hideAsync();
    }, []);

    return (
        <NavigationContainer theme={navTheme}>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.bgElevated,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                        elevation: 0,
                        shadowOpacity: 0,
                    },
                    headerTintColor: colors.primaryLight,
                    headerTitleStyle: {
                        fontWeight: '600',
                        color: colors.text,
                    },
                    headerBackTitle: 'Back',
                    cardStyle: { backgroundColor: colors.bg },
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
                        headerShown: true,
                    }}
                />
                <Stack.Screen
                    name="Gallery"
                    component={GalleryScreen}
                    options={{
                        title: 'My Memories',
                        headerShown: false,
                    }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
