import React, { useState } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Text,
} from 'react-native';

interface CustomInputProps {
    label?: string;
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    secureTextEntry?: boolean;
    icon?: string;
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

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    const getIconEmoji = () => {
        switch (icon) {
            case 'person': return '👤';
            case 'lock': return '🔒';
            case 'check': return '✅';
            default: return '📝';
        }
    };

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[styles.inputContainer, isFocused && styles.focused, error && styles.errorBorder]}>
                {icon && (
                    <Text style={styles.icon}>{getIconEmoji()}</Text>
                )}
                <TextInput
                    style={[styles.input, multiline && styles.multiline]}
                    placeholder={placeholder}
                    placeholderTextColor="#666"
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
                    <TouchableOpacity onPress={togglePasswordVisibility}>
                        <Text style={styles.eyeIcon}>
                            {isPasswordVisible ? '👁️' : '👁️‍🗨️'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
    },
    label: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#1a1a1a',
        paddingHorizontal: 16,
    },
    focused: {
        borderColor: '#007AFF',
    },
    errorBorder: {
        borderColor: '#f44336',
    },
    icon: {
        fontSize: 20,
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        paddingVertical: 16,
    },
    multiline: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    eyeIcon: {
        fontSize: 20,
        marginLeft: 12,
    },
    errorText: {
        color: '#f44336',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
});