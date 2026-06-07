import React, { useState } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Text,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius, typography } from '../theme';

const LEGACY_ICON_MAP: Record<string, AppIconName> = {
    person: 'person-outline',
    lock: 'lock-closed-outline',
    check: 'checkmark-circle-outline',
};

interface CustomInputProps {
    label?: string;
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    secureTextEntry?: boolean;
    icon?: AppIconName | 'person' | 'lock' | 'check';
    error?: string;
    multiline?: boolean;
    numberOfLines?: number;
}

export const CustomInput = ({
    label,
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    icon,
    error,
    multiline = false,
    numberOfLines = 1,
}: CustomInputProps) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const resolvedIcon = icon
        ? LEGACY_ICON_MAP[icon] || (icon as AppIconName)
        : undefined;

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[
                styles.inputContainer,
                isFocused && styles.focused,
                error && styles.errorBorder,
            ]}>
                {resolvedIcon && (
                    <View style={styles.iconWrap}>
                        <AppIcon name={resolvedIcon} size={18} color={isFocused ? colors.primaryLight : colors.textMuted} />
                    </View>
                )}
                <TextInput
                    style={[styles.input, multiline && styles.multiline]}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textMuted}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={secureTextEntry && !isPasswordVisible}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    textAlignVertical={multiline ? 'top' : 'center'}
                />
                {secureTextEntry && (
                    <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)} hitSlop={8}>
                        <AppIcon
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={20}
                            color={colors.textMuted}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 18,
    },
    label: {
        ...typography.label,
        color: colors.textSecondary,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bgElevated,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: colors.border,
        paddingHorizontal: 14,
    },
    focused: {
        borderColor: colors.borderFocus,
        backgroundColor: colors.surface,
    },
    errorBorder: {
        borderColor: colors.error,
    },
    iconWrap: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: colors.text,
        fontSize: 16,
        paddingVertical: 15,
    },
    multiline: {
        minHeight: 88,
        textAlignVertical: 'top',
        paddingTop: 14,
    },
    errorText: {
        color: colors.error,
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
    },
});
