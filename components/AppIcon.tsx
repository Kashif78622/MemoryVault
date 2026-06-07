import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export type AppIconName = keyof typeof Ionicons.glyphMap;

interface AppIconProps {
    name: AppIconName;
    size?: number;
    color?: string;
    style?: StyleProp<TextStyle>;
}

export function AppIcon({ name, size = 24, color = colors.text, style }: AppIconProps) {
    return <Ionicons name={name} size={size} color={color} style={style} />;
}
