import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { AppIcon } from './AppIcon';
import { CategoryType, CategoryItem } from '../types/vault';
import { colors, spacing, radius, typography } from '../theme';

interface CategoryFilterBarProps {
    categoryTypes: CategoryType[];
    categoryItems: CategoryItem[];
    selectedTypeId: string | null;
    selectedItemId: string | null;
    onSelectType: (typeId: string | null) => void;
    onSelectItem: (itemId: string | null) => void;
    onManagePress: () => void;
}

export function CategoryFilterBar({
    categoryTypes,
    categoryItems,
    selectedTypeId,
    selectedItemId,
    onSelectType,
    onSelectItem,
    onManagePress,
}: CategoryFilterBarProps) {
    const itemsForType = selectedTypeId
        ? categoryItems.filter((i) => i.typeId === selectedTypeId)
        : [];

    return (
        <View style={styles.container}>
            <View style={styles.typeRow}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.typeScroll}
                >
                    <TouchableOpacity
                        style={[styles.typeChip, !selectedTypeId && styles.typeChipActive]}
                        onPress={() => {
                            onSelectType(null);
                            onSelectItem(null);
                        }}
                    >
                        <Text style={[styles.typeChipText, !selectedTypeId && styles.typeChipTextActive]}>
                            All
                        </Text>
                    </TouchableOpacity>

                    {categoryTypes.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            style={[styles.typeChip, selectedTypeId === type.id && styles.typeChipActive]}
                            onPress={() => {
                                onSelectType(type.id);
                                onSelectItem(null);
                            }}
                        >
                            <Text
                                style={[
                                    styles.typeChipText,
                                    selectedTypeId === type.id && styles.typeChipTextActive,
                                ]}
                            >
                                {type.name}
                            </Text>
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity style={styles.manageChip} onPress={onManagePress}>
                        <AppIcon name="add" size={16} color={colors.primaryLight} />
                        <Text style={styles.manageChipText}>Manage</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {selectedTypeId && itemsForType.length > 0 && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.itemScroll}
                >
                    <TouchableOpacity
                        style={[styles.itemChip, !selectedItemId && styles.itemChipActive]}
                        onPress={() => onSelectItem(null)}
                    >
                        <Text style={[styles.itemChipText, !selectedItemId && styles.itemChipTextActive]}>
                            All in type
                        </Text>
                    </TouchableOpacity>

                    {itemsForType.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.itemChip, selectedItemId === item.id && styles.itemChipActive]}
                            onPress={() => onSelectItem(item.id)}
                        >
                            <Text
                                style={[
                                    styles.itemChipText,
                                    selectedItemId === item.id && styles.itemChipTextActive,
                                ]}
                            >
                                {item.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.bgElevated,
    },
    typeRow: {
        paddingVertical: spacing.sm,
    },
    typeScroll: {
        paddingHorizontal: spacing.md,
        gap: 8,
        alignItems: 'center',
    },
    typeChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: radius.full,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    typeChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    typeChipText: {
        ...typography.small,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    typeChipTextActive: {
        color: colors.textInverse,
    },
    manageChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.borderFocus,
        borderStyle: 'dashed',
    },
    manageChipText: {
        ...typography.small,
        color: colors.primaryLight,
        fontWeight: '600',
    },
    itemScroll: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
        gap: 8,
    },
    itemChip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: radius.full,
        backgroundColor: colors.bgElevated,
        borderWidth: 1,
        borderColor: colors.border,
    },
    itemChipActive: {
        backgroundColor: colors.glowPrimary,
        borderColor: colors.borderFocus,
    },
    itemChipText: {
        fontSize: 13,
        color: colors.textMuted,
        fontWeight: '500',
    },
    itemChipTextActive: {
        color: colors.primaryLight,
        fontWeight: '600',
    },
});
