import React, { useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    Modal,
    Image,
    FlatList,
    Dimensions,
    TouchableOpacity,
    StyleSheet,
    NativeSyntheticEvent,
    NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, ResizeMode } from 'expo-av';
import { AppIcon } from './AppIcon';
import { ScreenBackground } from './ScreenBackground';
import { MediaItemWithThumbnail } from '../types/vault';
import { colors, spacing, radius, typography } from '../theme';

const { width, height } = Dimensions.get('window');

interface MediaPreviewModalProps {
    visible: boolean;
    media: MediaItemWithThumbnail[];
    initialIndex: number;
    onClose: () => void;
    onIndexChange: (index: number) => void;
    onExport: (item: MediaItemWithThumbnail) => void;
    onAssignCategories: (item: MediaItemWithThumbnail) => void;
    getCategoryLabel?: (item: MediaItemWithThumbnail) => string;
}

export function MediaPreviewModal({
    visible,
    media,
    initialIndex,
    onClose,
    onIndexChange,
    onExport,
    onAssignCategories,
    getCategoryLabel,
}: MediaPreviewModalProps) {
    const listRef = useRef<FlatList>(null);

    useEffect(() => {
        if (visible && listRef.current && media.length > 0) {
            const index = Math.min(initialIndex, media.length - 1);
            requestAnimationFrame(() => {
                listRef.current?.scrollToIndex({ index, animated: false });
            });
        }
    }, [visible, initialIndex, media.length]);

    const onMomentumScrollEnd = useCallback(
        (e: NativeSyntheticEvent<NativeScrollEvent>) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            if (index >= 0 && index < media.length) {
                onIndexChange(index);
            }
        },
        [media.length, onIndexChange]
    );

    if (!visible || media.length === 0) return null;

    const currentItem = media[Math.min(initialIndex, media.length - 1)];
    const categoryLabel = getCategoryLabel?.(currentItem);

    const renderPage = ({ item }: { item: MediaItemWithThumbnail }) => (
        <View style={styles.page}>
            {item.type === 'image' ? (
                <Image
                    source={{ uri: item.uri }}
                    style={styles.fullMedia}
                    resizeMode="contain"
                />
            ) : (
                <Video
                    source={{ uri: item.uri }}
                    rate={1.0}
                    volume={1.0}
                    isMuted={false}
                    resizeMode={ResizeMode.CONTAIN}
                    shouldPlay={false}
                    isLooping={false}
                    useNativeControls
                    style={styles.fullMedia}
                />
            )}
        </View>
    );

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <ScreenBackground>
                <SafeAreaView style={styles.container}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
                            <AppIcon name="chevron-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <View style={styles.headerCenter}>
                            <Text style={styles.counter}>
                                {initialIndex + 1} / {media.length}
                            </Text>
                            {categoryLabel ? (
                                <Text style={styles.categoryLabel} numberOfLines={1}>
                                    {categoryLabel}
                                </Text>
                            ) : null}
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                style={styles.headerBtn}
                                onPress={() => onAssignCategories(currentItem)}
                            >
                                <AppIcon name="pricetag-outline" size={22} color={colors.primaryLight} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.headerBtn}
                                onPress={() => onExport(currentItem)}
                            >
                                <AppIcon name="share-outline" size={22} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <FlatList
                        ref={listRef}
                        style={styles.pager}
                        data={media}
                        keyExtractor={(item) => item.id}
                        renderItem={renderPage}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={onMomentumScrollEnd}
                        getItemLayout={(_, index) => ({
                            length: width,
                            offset: width * index,
                            index,
                        })}
                        initialScrollIndex={Math.min(initialIndex, media.length - 1)}
                        onScrollToIndexFailed={(info) => {
                            setTimeout(() => {
                                listRef.current?.scrollToIndex({
                                    index: info.index,
                                    animated: false,
                                });
                            }, 100);
                        }}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.filename} numberOfLines={1}>
                            {currentItem.filename}
                        </Text>
                        <Text style={styles.date}>
                            {new Date(currentItem.created_at).toLocaleDateString(undefined, {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                            })}
                        </Text>
                        <Text style={styles.swipeHint}>Swipe left or right to browse</Text>
                    </View>
                </SafeAreaView>
            </ScreenBackground>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    headerBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerActions: {
        flexDirection: 'row',
    },
    pager: {
        flex: 1,
    },
    counter: {
        ...typography.bodyMedium,
        color: colors.text,
        fontWeight: '600',
    },
    categoryLabel: {
        ...typography.small,
        color: colors.primaryLight,
        marginTop: 2,
        maxWidth: width * 0.5,
    },
    page: {
        width,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullMedia: {
        width,
        height: height * 0.62,
    },
    footer: {
        padding: spacing.lg,
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    filename: {
        ...typography.bodyMedium,
        color: colors.text,
        marginBottom: 4,
        maxWidth: width - 48,
    },
    date: {
        ...typography.caption,
        color: colors.textMuted,
    },
    swipeHint: {
        ...typography.small,
        color: colors.textMuted,
        marginTop: spacing.sm,
        opacity: 0.7,
    },
});
