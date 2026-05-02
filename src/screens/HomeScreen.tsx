/**
 * HomeScreen — displays the product catalog and navigation to AddProduct_Screen.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 4.3
 */

import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ListRenderItemInfo,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useProductContext } from '../context/ProductContext';
import type { Product } from '../types/index';
import type { RootStackParamList } from '../navigation/RootNavigator';

/** Maximum number of products allowed in the catalog. */
const PRODUCT_LIMIT = 5;

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

/**
 * Renders a single product row with thumbnail, name, and price.
 * Requirement 6.1
 */
function ProductItem({ item }: { item: Product }) {
  return (
    <View style={styles.productItem} testID={`product-item-${item.id}`}>
      <Image
        source={{ uri: item.image }}
        style={styles.thumbnail}
        resizeMode="cover"
        testID={`product-image-${item.id}`}
        accessibilityLabel={`Image of ${item.name}`}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName} testID={`product-name-${item.id}`}>
          {item.name}
        </Text>
        <Text style={styles.productPrice} testID={`product-price-${item.id}`}>
          ${item.price.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

/**
 * HomeScreen renders the full product list or an empty-state message,
 * plus an "Add Product" button that is disabled when the limit is reached.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 4.3
 */
export default function HomeScreen() {
  const { state } = useProductContext();
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const products = state.products;
  const isAtLimit = products.length >= PRODUCT_LIMIT;

  /** Navigate to the AddProduct screen. Requirement 6.3 */
  const handleAddProduct = () => {
    navigation.navigate('AddProduct');
  };

  /** Render the empty-state message. Requirement 6.2 */
  const renderEmptyState = () => (
    <View style={styles.emptyContainer} testID="empty-state">
      <Text style={styles.emptyText}>
        No products yet. Tap "Add Product" to get started.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList<Product>
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: ListRenderItemInfo<Product>) => (
          <ProductItem item={item} />
        )}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          products.length === 0 ? styles.flatListEmpty : styles.flatListContent
        }
        testID="product-list"
      />

      {/* Add Product button — disabled when at limit. Requirements 6.3, 6.4, 4.3 */}
      <TouchableOpacity
        style={[styles.addButton, isAtLimit && styles.addButtonDisabled]}
        onPress={handleAddProduct}
        disabled={isAtLimit}
        testID="add-product-button"
        accessibilityLabel="Add Product"
        accessibilityState={{ disabled: isAtLimit }}
        accessibilityRole="button"
      >
        <Text
          style={[styles.addButtonText, isAtLimit && styles.addButtonTextDisabled]}
        >
          Add Product
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  flatListContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100, // leave room for the button
  },
  flatListEmpty: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: '#555',
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  addButtonDisabled: {
    backgroundColor: '#b0c4de',
    shadowOpacity: 0,
    elevation: 0,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  addButtonTextDisabled: {
    color: '#e8e8e8',
  },
});
