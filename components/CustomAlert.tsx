import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

interface CustomAlertProps {
    visible: boolean;
    type: 'success' | 'error' | 'info' | 'loading';
    title: string;
    message: string;
    onClose?: () => void;
}

export const CustomAlert = ({ visible, type, title, message, onClose }: CustomAlertProps) => {
    const getIcon = () => {
        switch (type) {
            case 'success':
                return '✅';
            case 'error':
                return '❌';
            case 'info':
                return 'ℹ️';
            case 'loading':
                return null;
            default:
                return '📱';
        }
    };

    const getColors = () => {
        switch (type) {
            case 'success':
                return { bg: '#4CAF50', iconBg: '#45a049' };
            case 'error':
                return { bg: '#f44336', iconBg: '#da190b' };
            case 'info':
                return { bg: '#2196F3', iconBg: '#0b7dda' };
            case 'loading':
                return { bg: '#333', iconBg: '#444' };
            default:
                return { bg: '#333', iconBg: '#444' };
        }
    };

    const colors = getColors();

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={[styles.alertContainer, { backgroundColor: colors.bg }]}>
                    <View style={[styles.iconCircle, { backgroundColor: colors.iconBg }]}>
                        {type === 'loading' ? (
                            <ActivityIndicator size="large" color="#fff" />
                        ) : (
                            <Text style={styles.iconText}>{getIcon()}</Text>
                        )}
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    {onClose && type !== 'loading' && (
                        <TouchableOpacity style={styles.button} onPress={onClose}>
                            <Text style={styles.buttonText}>Got it</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    alertContainer: {
        width: width * 0.75,
        maxWidth: 280,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    iconText: {
        fontSize: 32,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        fontSize: 14,
        color: '#fff',
        textAlign: 'center',
        marginBottom: 20,
        opacity: 0.95,
        lineHeight: 20,
    },
    button: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 28,
        paddingVertical: 10,
        borderRadius: 25,
        marginTop: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
});