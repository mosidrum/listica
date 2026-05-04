import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ListRenderItemInfo,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useProductContext } from '../context/ProductContext';
import type { Product } from '../types/index';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, typography, shadows, borderRadius } from '../theme';
import { ProductDetailModal } from '../components/ProductDetailModal';

const PRODUCT_LIMIT = 5;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_GAP = spacing.sm;
const HORIZONTAL_PADDING = spacing.md;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP) / 2;

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

function ProductCard({ item, onPress }: { item: Product; onPress: (p: Product) => void }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      friction: 8,
      tension: 300,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 300,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => onPress(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        testID={`product-item-${item.id}`}
        accessibilityLabel={`View details for ${item.name}`}
        accessibilityRole="button"
        activeOpacity={1}
      >
        <View style={styles.cardImageContainer}>
          <Image
            source={{ uri: item.image }}
            style={styles.cardImage}
            resizeMode="cover"
            testID={`product-image-${item.id}`}
            accessibilityLabel={`Image of ${item.name}`}
          />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={2} testID={`product-name-${item.id}`}>
            {item.name}
          </Text>
          <Text style={styles.cardPrice} testID={`product-price-${item.id}`}>
            ${item.price.toFixed(2)}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.emptyContainer} testID="empty-state">
      <View style={styles.emptyIconWrap}>
        <Text style={styles.emptyIcon}>🛍️</Text>
      </View>
      <Text style={styles.emptyTitle}>No products yet</Text>
      <Text style={styles.emptyBody}>
        Start building your catalog by adding your first product.
      </Text>
      <TouchableOpacity style={styles.emptyAction} onPress={onAdd} accessibilityRole="button">
        <Text style={styles.emptyActionText}>+ Add your first product</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function HomeScreen() {
  const { state } = useProductContext();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const products = state.products;
  const isAtLimit = products.length >= PRODUCT_LIMIT;

  const handleAddProduct = () => {
    navigation.navigate('AddProduct');
  };

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setSelectedProduct(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Products</Text>
          <Text style={styles.headerSubtitle}>Your personal catalog</Text>
        </View>
        <View style={styles.countChip}>
          <Text style={styles.countChipText}>
            {products.length}/{PRODUCT_LIMIT}
          </Text>
        </View>
      </View>

      {/* ── Limit banner ── */}
      {isAtLimit && (
        <View style={styles.limitBanner}>
          <Text style={styles.limitBannerText}>
            ✦ Catalog full — remove a product to add more
          </Text>
        </View>
      )}

      {/* ── Product grid or empty state ── */}
      {products.length === 0 ? (
        <EmptyState onAdd={handleAddProduct} />
      ) : (
        <FlatList<Product>
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          renderItem={({ item }: ListRenderItemInfo<Product>) => (
            <ProductCard item={item} onPress={handleProductPress} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          testID="product-list"
        />
      )}

      {/* ── FAB — always rendered; disabled when at limit ── */}
      <TouchableOpacity
        style={[styles.fab, isAtLimit && styles.fabDisabled]}
        onPress={isAtLimit ? undefined : handleAddProduct}
        disabled={isAtLimit}
        testID="add-product-button"
        accessibilityLabel="Add Product"
        accessibilityRole="button"
        accessibilityState={{ disabled: isAtLimit }}
      >
        <Text style={[styles.fabText, isAtLimit && styles.fabTextDisabled]}>
          {isAtLimit ? 'Catalog Full' : '+ Add Product'}
        </Text>
      </TouchableOpacity>

      <ProductDetailModal
        product={selectedProduct}
        visible={modalVisible}
        onClose={handleModalClose}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    ...typography.title,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  countChip: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.pill,
  },
  countChipText: {
    ...typography.label,
    color: colors.primary,
    fontSize: 13,
  },

  // ── Limit banner ──
  limitBanner: {
    marginHorizontal: HORIZONTAL_PADDING,
    marginBottom: spacing.sm,
    backgroundColor: colors.primaryContainer,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  limitBannerText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },

  // ── Grid ──
  listContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: spacing.xs,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: COLUMN_GAP,
  },

  // ── Product card ──
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  cardImageContainer: {
    width: '100%',
    height: CARD_WIDTH * 0.85,
    backgroundColor: colors.surfaceVariant,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    padding: spacing.sm + 2,
  },
  cardName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 4,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 18,
  },

  // ── Empty state ──
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    ...typography.subtitle,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  emptyAction: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.xl,
    ...shadows.md,
  },
  emptyActionText: {
    ...typography.label,
    color: colors.onPrimary,
    fontSize: 15,
  },

  // ── FAB ──
  fab: {
    position: 'absolute',
    bottom: spacing.lg,
    left: HORIZONTAL_PADDING,
    right: HORIZONTAL_PADDING,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
    ...shadows.lg,
  },
  fabText: {
    ...typography.label,
    color: colors.onPrimary,
    fontSize: 16,
  },
});
