import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
} from 'react-native';
import { AppIcon } from './AppIcon';
import { CategoryType, CategoryItem } from '../types/vault';
import { colors, spacing, radius, typography } from '../theme';

const EMPTY_SELECTED_IDS: string[] = [];

interface CategoryPickerModalProps {
    visible: boolean;
    categoryTypes: CategoryType[];
    categoryItems: CategoryItem[];
    initialSelectedIds?: string[];
    title?: string;
    subtitle?: string;
    allowSkip?: boolean;
    onConfirm: (categoryItemIds: string[]) => void;
    onSkip?: () => void;
    onCancel: () => void;
}

export function CategoryPickerModal({
    visible,
    categoryTypes,
    categoryItems,
    initialSelectedIds = EMPTY_SELECTED_IDS,
    title = 'Assign Categories',
    subtitle = 'Select one or more categories for these memories',
    allowSkip = true,
    onConfirm,
    onSkip,
    onCancel,
}: CategoryPickerModalProps) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(initialSelectedIds));
    const [expandedTypeId, setExpandedTypeId] = useState<string | null>(
        categoryTypes[0]?.id ?? null
    );
    const wasVisibleRef = useRef(false);
    const initialSelectedIdsRef = useRef(initialSelectedIds);
    const categoryTypesRef = useRef(categoryTypes);
    initialSelectedIdsRef.current = initialSelectedIds;
    categoryTypesRef.current = categoryTypes;

    useEffect(() => {
        const justOpened = visible && !wasVisibleRef.current;
        wasVisibleRef.current = visible;

        if (justOpened) {
            setSelectedIds(new Set(initialSelectedIdsRef.current));
            setExpandedTypeId(categoryTypesRef.current[0]?.id ?? null);
        }
    }, [visible]);

    const toggleItem = (itemId: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(itemId)) {
                next.delete(itemId);
            } else {
                next.add(itemId);
            }
            return next;
        });
    };

    const handleConfirm = () => {
        onConfirm(Array.from(selectedIds));
    };

    const hasCategories = categoryTypes.length > 0 && categoryItems.length > 0;

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        <TouchableOpacity onPress={onCancel} hitSlop={12}>
                            <AppIcon name="close" size={24} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.subtitle}>{subtitle}</Text>

                    {!hasCategories ? (
                        <View style={styles.empty}>
                            <AppIcon name="pricetags-outline" size={36} color={colors.textMuted} />
                            <Text style={styles.emptyText}>
                                Create category types and items first using Manage Categories.
                            </Text>
                        </View>
                    ) : (
                        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                            {categoryTypes.map((type) => {
                                const items = categoryItems.filter((i) => i.typeId === type.id);
                                if (items.length === 0) return null;
                                const isExpanded = expandedTypeId === type.id;

                                return (
                                    <View key={type.id} style={styles.typeBlock}>
                                        <TouchableOpacity
                                            style={styles.typeHeader}
                                            onPress={() =>
                                                setExpandedTypeId(isExpanded ? null : type.id)
                                            }
                                        >
                                            <AppIcon
                                                name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                                                size={18}
                                                color={colors.textMuted}
                                            />
                                            <Text style={styles.typeName}>{type.name}</Text>
                                        </TouchableOpacity>

                                        {isExpanded &&
                                            items.map((item) => {
                                                const isSelected = selectedIds.has(item.id);
                                                return (
                                                    <TouchableOpacity
                                                        key={item.id}
                                                        style={[
                                                            styles.itemRow,
                                                            isSelected && styles.itemRowSelected,
                                                        ]}
                                                        onPress={() => toggleItem(item.id)}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.itemName,
                                                                isSelected && styles.itemNameSelected,
                                                            ]}
                                                        >
                                                            {item.name}
                                                        </Text>
                                                        {isSelected && (
                                                            <AppIcon
                                                                name="checkmark-circle"
                                                                size={20}
                                                                color={colors.primaryLight}
                                                            />
                                                        )}
                                                    </TouchableOpacity>
                                                );
                                            })}
                                    </View>
                                );
                            })}
                        </ScrollView>
                    )}

                    <View style={styles.footer}>
                        {allowSkip && (
                            <TouchableOpacity style={styles.skipBtn} onPress={onSkip ?? onCancel}>
                                <Text style={styles.skipBtnText}>Skip</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={[styles.confirmBtn, !hasCategories && styles.confirmBtnFull]}
                            onPress={handleConfirm}
                        >
                            <Text style={styles.confirmBtnText}>
                                {selectedIds.size > 0
                                    ? `Assign (${selectedIds.size})`
                                    : 'Confirm'}
                            </Text>
                        </TouchableOpacity>
                    </View>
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
        padding: spacing.lg,
    },
    container: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    title: {
        ...typography.heading,
        color: colors.text,
    },
    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        lineHeight: 18,
    },
    empty: {
        alignItems: 'center',
        padding: spacing.xl,
        gap: 12,
    },
    emptyText: {
        color: colors.textMuted,
        textAlign: 'center',
        fontSize: 14,
        lineHeight: 20,
    },
    list: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        maxHeight: 320,
    },
    typeBlock: {
        marginBottom: 8,
    },
    typeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
    },
    typeName: {
        ...typography.label,
        color: colors.text,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginLeft: 26,
        marginBottom: 4,
        backgroundColor: colors.bgElevated,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.border,
    },
    itemRowSelected: {
        borderColor: colors.borderFocus,
        backgroundColor: colors.glowPrimary,
    },
    itemName: {
        color: colors.textSecondary,
        fontSize: 15,
    },
    itemNameSelected: {
        color: colors.text,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        gap: 10,
        padding: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    skipBtn: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    skipBtnText: {
        color: colors.textMuted,
        fontWeight: '600',
    },
    confirmBtn: {
        flex: 2,
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },
    confirmBtnFull: {
        flex: 1,
    },
    confirmBtnText: {
        color: colors.textInverse,
        fontWeight: '600',
        fontSize: 16,
    },
});
