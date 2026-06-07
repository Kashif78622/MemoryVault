import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, radius, typography, shadows } from '../theme';

const { width } = Dimensions.get('window');

interface ProgressOverlayProps {
    visible: boolean;
    title: string;
    current: number;
    total: number;
    subtitle?: string;
    minimized?: boolean;
    icon?: AppIconName;
    onToggleMinimize?: () => void;
}

export function ProgressOverlay({
    visible,
    title,
    current,
    total,
    subtitle,
    minimized = false,
    icon = 'cloud-upload-outline',
    onToggleMinimize,
}: ProgressOverlayProps) {
    if (!visible) return null;

    const safeTotal = Math.max(total, 1);
    const percentage = Math.min(100, Math.round((current / safeTotal) * 100));

    if (minimized) {
        return (
            <View style={styles.minimizedLayer} pointerEvents="box-none">
                <View style={styles.minimizedContainer} pointerEvents="auto">
                    <View style={styles.minimizedContent}>
                        <View style={styles.minimizedHeader}>
                            <View style={styles.iconBadge}>
                                <AppIcon name={icon} size={16} color={colors.primaryLight} />
                            </View>
                            <Text style={styles.minimizedTitle} numberOfLines={1}>{title}</Text>
                            {onToggleMinimize ? (
                                <TouchableOpacity onPress={onToggleMinimize} hitSlop={8}>
                                    <AppIcon name="expand-outline" size={18} color={colors.textMuted} />
                                </TouchableOpacity>
                            ) : null}
                        </View>
                        <View style={styles.progressBarContainer}>
                            <View style={[styles.progressBar, { width: `${percentage}%` }]} />
                        </View>
                        <Text style={styles.minimizedSubtitle} numberOfLines={1}>
                            {subtitle || `${current} of ${safeTotal} · ${percentage}%`}
                        </Text>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <Modal transparent visible animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.headerRow}>
                        <View style={styles.iconBadgeLarge}>
                            <AppIcon name={icon} size={22} color={colors.primaryLight} />
                        </View>
                        <Text style={styles.title}>{title}</Text>
                        {onToggleMinimize ? (
                            <TouchableOpacity onPress={onToggleMinimize} hitSlop={8}>
                                <AppIcon name="remove-outline" size={22} color={colors.textMuted} />
                            </TouchableOpacity>
                        ) : null}
                    </View>
                    <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBar, { width: `${percentage}%` }]} />
                    </View>
                    <Text style={styles.progressText}>
                        {subtitle || `${current} of ${safeTotal}`}
                    </Text>
                    <Text style={styles.percentText}>{percentage}%</Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.overlayHeavy,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        width: width * 0.85,
        maxWidth: 340,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 18,
    },
    iconBadge: {
        width: 32,
        height: 32,
        borderRadius: radius.sm,
        backgroundColor: colors.glowPrimary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconBadgeLarge: {
        width: 40,
        height: 40,
        borderRadius: radius.sm,
        backgroundColor: colors.glowPrimary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        ...typography.heading,
        color: colors.text,
        flex: 1,
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: colors.bgElevated,
        borderRadius: radius.full,
        overflow: 'hidden',
        marginBottom: 12,
    },
    progressBar: {
        height: '100%',
        backgroundColor: colors.primary,
        borderRadius: radius.full,
    },
    progressText: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    percentText: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.primaryLight,
        textAlign: 'center',
        marginTop: 8,
    },
    minimizedLayer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 999,
        justifyContent: 'flex-end',
    },
    minimizedContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    minimizedContent: {
        backgroundColor: colors.surfaceGlass,
        borderRadius: radius.lg,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    minimizedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    minimizedTitle: {
        flex: 1,
        ...typography.label,
        color: colors.text,
    },
    minimizedSubtitle: {
        ...typography.small,
        color: colors.textMuted,
        marginTop: 8,
    },
});
