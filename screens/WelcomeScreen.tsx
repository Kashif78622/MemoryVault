import React from 'react';
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { WarningBanner } from '../components/WarningBanner';
import { ScreenBackground } from '../components/ScreenBackground';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, spacing, radius, typography } from '../theme';

interface WelcomeScreenProps {
    navigation: any;
    hasAccount: boolean;
}

const FEATURES = [
    { icon: 'shield-checkmark-outline' as const, text: 'End-to-end encrypted' },
    { icon: 'cloud-upload-outline' as const, text: 'Local & cloud backup' },
    { icon: 'pricetags-outline' as const, text: 'Smart categories' },
];

export default function WelcomeScreen({ navigation, hasAccount }: WelcomeScreenProps) {
    return (
        <ScreenBackground>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.content}>
                    <View style={styles.heroSection}>
                        <View style={styles.logoRing}>
                            <AppIcon name="lock-closed" size={40} color={colors.primaryLight} />
                        </View>
                        <Text style={styles.title}>Memory Vault</Text>
                        <Text style={styles.subtitle}>
                            Your private, encrypted memory storage
                        </Text>
                    </View>

                    <GlassCard style={styles.featuresCard} padded={false}>
                        {FEATURES.map((feature, index) => (
                            <View
                                key={feature.text}
                                style={[
                                    styles.feature,
                                    index < FEATURES.length - 1 && styles.featureBorder,
                                ]}
                            >
                                <View style={styles.featureIconWrap}>
                                    <AppIcon name={feature.icon} size={22} color={colors.primaryLight} />
                                </View>
                                <Text style={styles.featureText}>{feature.text}</Text>
                            </View>
                        ))}
                    </GlassCard>

                    <View style={styles.actions}>
                        {!hasAccount ? (
                            <>
                                <PrimaryButton
                                    label="Create New Vault"
                                    icon="sparkles-outline"
                                    onPress={() => navigation.navigate('Signup')}
                                />
                                <PrimaryButton
                                    label="Restore from Backup"
                                    icon="refresh-outline"
                                    variant="secondary"
                                    onPress={() => navigation.navigate('Restore')}
                                />
                            </>
                        ) : (
                            <>
                                <PrimaryButton
                                    label="Unlock My Vault"
                                    icon="lock-open-outline"
                                    onPress={() => navigation.navigate('Login')}
                                />
                                <PrimaryButton
                                    label="Restore from Backup"
                                    icon="refresh-outline"
                                    variant="secondary"
                                    onPress={() => navigation.navigate('Restore')}
                                />
                            </>
                        )}
                    </View>

                    <WarningBanner
                        variant="info"
                        message="Your passphrase never leaves your device."
                        style={styles.securityNote}
                    />
                </View>
            </SafeAreaView>
        </ScreenBackground>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
        justifyContent: 'center',
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    logoRing: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: colors.glowPrimary,
        borderWidth: 1,
        borderColor: colors.borderFocus,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        ...typography.hero,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        maxWidth: 280,
    },
    featuresCard: {
        marginBottom: spacing.xl,
        overflow: 'hidden',
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 16,
        paddingHorizontal: spacing.lg,
    },
    featureBorder: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    featureIconWrap: {
        width: 40,
        height: 40,
        borderRadius: radius.sm,
        backgroundColor: colors.glowPrimary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    featureText: {
        ...typography.bodyMedium,
        color: colors.text,
        flex: 1,
    },
    actions: {
        gap: 12,
    },
    securityNote: {
        marginTop: spacing.lg,
    },
});
