import React, { useState } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    TextInput,
} from 'react-native';
import { AppIcon } from './AppIcon';
import { ConfirmDialog } from './ConfirmDialog';
import { CategoryType, CategoryItem } from '../types/vault';
import { colors, spacing, radius, typography } from '../theme';

type PendingDelete = {
    title: string;
    message: string;
    onConfirm: () => void;
};

interface CategoryManageModalProps {
    visible: boolean;
    categoryTypes: CategoryType[];
    categoryItems: CategoryItem[];
    onClose: () => void;
    onAddType: (name: string) => Promise<boolean>;
    onDeleteType: (typeId: string) => Promise<void>;
    onAddItem: (typeId: string, name: string) => Promise<boolean>;
    onDeleteItem: (itemId: string) => Promise<void>;
}

export function CategoryManageModal({
    visible,
    categoryTypes,
    categoryItems,
    onClose,
    onAddType,
    onDeleteType,
    onAddItem,
    onDeleteItem,
}: CategoryManageModalProps) {
    const [newTypeName, setNewTypeName] = useState('');
    const [expandedTypeId, setExpandedTypeId] = useState<string | null>(null);
    const [newItemName, setNewItemName] = useState('');
    const [error, setError] = useState('');
    const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

    const handleAddType = async () => {
        if (!newTypeName.trim()) return;
        setError('');
        const ok = await onAddType(newTypeName.trim());
        if (ok) {
            setNewTypeName('');
        } else {
            setError('Category type already exists or could not be saved');
        }
    };

    const handleAddItem = async (typeId: string) => {
        if (!newItemName.trim()) return;
        setError('');
        const ok = await onAddItem(typeId, newItemName.trim());
        if (ok) {
            setNewItemName('');
        } else {
            setError('Item already exists in this type or could not be saved');
        }
    };

    const confirmDeleteType = (type: CategoryType) => {
        const itemCount = categoryItems.filter((i) => i.typeId === type.id).length;
        setPendingDelete({
            title: 'Delete Category Type',
            message: `Delete "${type.name}"${itemCount > 0 ? ` and its ${itemCount} item(s)` : ''}? Memories will be unlinked from these categories.`,
            onConfirm: () => onDeleteType(type.id),
        });
    };

    const confirmDeleteItem = (item: CategoryItem) => {
        setPendingDelete({
            title: 'Delete Category Item',
            message: `Delete "${item.name}"? Memories will be unlinked from this category.`,
            onConfirm: () => onDeleteItem(item.id),
        });
    };

    return (
        <>
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Manage Categories</Text>
                        <TouchableOpacity onPress={onClose} hitSlop={12}>
                            <AppIcon name="close" size={24} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.hint}>
                        Create a category type (e.g. Dress), then add items under it (e.g. Green Shirt).
                    </Text>

                    <View style={styles.addTypeRow}>
                        <TextInput
                            style={styles.input}
                            placeholder="New category type..."
                            placeholderTextColor={colors.textMuted}
                            value={newTypeName}
                            onChangeText={setNewTypeName}
                            onSubmitEditing={handleAddType}
                        />
                        <TouchableOpacity style={styles.addBtn} onPress={handleAddType}>
                            <AppIcon name="add" size={22} color={colors.textInverse} />
                        </TouchableOpacity>
                    </View>

                    {error ? <Text style={styles.errorText}>{error}</Text> : null}

                    <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                        {categoryTypes.length === 0 ? (
                            <View style={styles.empty}>
                                <AppIcon name="pricetags-outline" size={40} color={colors.textMuted} />
                                <Text style={styles.emptyText}>No categories yet</Text>
                            </View>
                        ) : (
                            categoryTypes.map((type) => {
                                const items = categoryItems.filter((i) => i.typeId === type.id);
                                const isExpanded = expandedTypeId === type.id;

                                return (
                                    <View key={type.id} style={styles.typeBlock}>
                                        <TouchableOpacity
                                            style={styles.typeHeader}
                                            onPress={() =>
                                                setExpandedTypeId(isExpanded ? null : type.id)
                                            }
                                        >
                                            <View style={styles.typeHeaderLeft}>
                                                <AppIcon
                                                    name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                                                    size={18}
                                                    color={colors.textMuted}
                                                />
                                                <Text style={styles.typeName}>{type.name}</Text>
                                                <Text style={styles.itemCount}>{items.length} items</Text>
                                            </View>
                                            <TouchableOpacity
                                                onPress={() => confirmDeleteType(type)}
                                                hitSlop={8}
                                            >
                                                <AppIcon name="trash-outline" size={18} color={colors.error} />
                                            </TouchableOpacity>
                                        </TouchableOpacity>

                                        {isExpanded && (
                                            <View style={styles.itemsSection}>
                                                {items.map((item) => (
                                                    <View key={item.id} style={styles.itemRow}>
                                                        <Text style={styles.itemName}>{item.name}</Text>
                                                        <TouchableOpacity
                                                            onPress={() => confirmDeleteItem(item)}
                                                            hitSlop={8}
                                                        >
                                                            <AppIcon name="close-circle-outline" size={18} color={colors.textMuted} />
                                                        </TouchableOpacity>
                                                    </View>
                                                ))}

                                                <View style={styles.addItemRow}>
                                                    <TextInput
                                                        style={styles.itemInput}
                                                        placeholder={`Add item to ${type.name}...`}
                                                        placeholderTextColor={colors.textMuted}
                                                        value={expandedTypeId === type.id ? newItemName : ''}
                                                        onChangeText={setNewItemName}
                                                        onSubmitEditing={() => handleAddItem(type.id)}
                                                    />
                                                    <TouchableOpacity
                                                        style={styles.addItemBtn}
                                                        onPress={() => handleAddItem(type.id)}
                                                    >
                                                        <Text style={styles.addItemBtnText}>Add</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        )}
                                    </View>
                                );
                            })
                        )}
                    </ScrollView>

                    <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                        <Text style={styles.doneBtnText}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
            <ConfirmDialog
                visible={pendingDelete !== null}
                title={pendingDelete?.title ?? ''}
                message={pendingDelete?.message ?? ''}
                variant="destructive"
                confirmLabel="Delete"
                icon="trash-outline"
                onConfirm={() => {
                    const action = pendingDelete?.onConfirm;
                    setPendingDelete(null);
                    action?.();
                }}
                onCancel={() => setPendingDelete(null)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: colors.overlayHeavy,
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: radius.xl,
        borderTopRightRadius: radius.xl,
        maxHeight: '88%',
        borderWidth: 1,
        borderColor: colors.border,
        borderBottomWidth: 0,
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
    hint: {
        ...typography.caption,
        color: colors.textSecondary,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        lineHeight: 18,
    },
    addTypeRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: colors.bgElevated,
        borderRadius: radius.md,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: colors.text,
        fontSize: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    addBtn: {
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: colors.error,
        fontSize: 12,
        paddingHorizontal: spacing.lg,
        paddingTop: 6,
    },
    list: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        maxHeight: 360,
    },
    empty: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        gap: 12,
    },
    emptyText: {
        color: colors.textMuted,
        fontSize: 15,
    },
    typeBlock: {
        marginBottom: 10,
        backgroundColor: colors.bgElevated,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    typeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 14,
    },
    typeHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    typeName: {
        ...typography.bodyMedium,
        color: colors.text,
        fontWeight: '600',
    },
    itemCount: {
        ...typography.small,
        color: colors.textMuted,
    },
    itemsSection: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        padding: 12,
        gap: 6,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
        paddingHorizontal: 10,
        backgroundColor: colors.surface,
        borderRadius: radius.sm,
    },
    itemName: {
        color: colors.textSecondary,
        fontSize: 14,
    },
    addItemRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 6,
    },
    itemInput: {
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.sm,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: colors.text,
        fontSize: 14,
        borderWidth: 1,
        borderColor: colors.border,
    },
    addItemBtn: {
        paddingHorizontal: 16,
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderRadius: radius.sm,
    },
    addItemBtnText: {
        color: colors.textInverse,
        fontWeight: '600',
        fontSize: 14,
    },
    doneBtn: {
        margin: spacing.lg,
        paddingVertical: 16,
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        alignItems: 'center',
    },
    doneBtnText: {
        color: colors.textInverse,
        fontSize: 16,
        fontWeight: '600',
    },
});
