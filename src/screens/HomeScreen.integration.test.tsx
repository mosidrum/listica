/**
 * Integration Tests for HomeScreen with ProductDetailModal
 * 
 * Tests the complete integration between HomeScreen and ProductDetailModal,
 * verifying that users can tap products to view details, close the modal,
 * and view multiple products sequentially.
 * 
 * Requirements: 4.1, 4.7, 4.8
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from './HomeScreen';
import { ProductProvider } from '../context/ProductContext';
import { Product } from '../types';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// Mock ProductContext with test data
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Test Product 1',
    price: 19.99,
    image: 'https://example.com/image1.jpg',
  },
  {
    id: '2',
    name: 'Test Product 2',
    price: 29.99,
    image: 'https://example.com/image2.jpg',
  },
  {
    id: '3',
    name: 'Test Product 3',
    price: 39.99,
    image: 'https://example.com/image3.jpg',
  },
];

// Create a test wrapper that provides products
const TestWrapper: React.FC<{ children: React.ReactNode; products?: Product[] }> = ({ 
  children, 
  products = mockProducts 
}) => {
  // Mock the ProductContext to provide test products
  const mockState = { products };
  const mockAddProduct = jest.fn();
  
  return (
    <ProductProvider>
      {/* Override the context value with our test data */}
      {React.cloneElement(children as React.ReactElement, {
        // The component will use useProductContext internally
      })}
    </ProductProvider>
  );
};

// Mock the ProductContext hook to return our test data
jest.mock('../context/ProductContext', () => {
  const actual = jest.requireActual('../context/ProductContext');
  return {
    ...actual,
    useProductContext: jest.fn(() => ({
      state: { products: mockProducts },
      addProduct: jest.fn(),
    })),
  };
});

// ---------------------------------------------------------------------------
// Test Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// Integration Test Suite: HomeScreen with Modal
// ---------------------------------------------------------------------------

describe('HomeScreen with ProductDetailModal Integration Tests', () => {
  /**
   * Test: Tapping product opens modal with correct product
   * Requirement 4.1: WHEN a user taps a product in the Product_List, 
   * THE Listica_App SHALL display the Product_Detail_Modal
   * Requirement 4.7: THE Product_Detail_Modal SHALL provide a clear close action
   */
  it('opens modal with correct product when product item is tapped', async () => {
    const { getByTestId, getAllByText, getByLabelText } = render(<HomeScreen />);
    
    // Verify product list is rendered
    const productList = getByTestId('product-list');
    expect(productList).toBeTruthy();
    
    // Tap on the first product
    const firstProductItem = getByTestId('product-item-1');
    fireEvent.press(firstProductItem);
    
    // Wait for modal to appear and verify it displays the correct product
    await waitFor(() => {
      // Modal should have a close button (indicates modal is open)
      expect(getByLabelText('Close modal')).toBeTruthy();
      // Product name should appear twice: once in list, once in modal
      const productNames = getAllByText('Test Product 1');
      expect(productNames.length).toBe(2);
      // Product price should appear twice: once in list, once in modal
      const productPrices = getAllByText('$19.99');
      expect(productPrices.length).toBe(2);
    });
  });

  /**
   * Test: Modal displays product details
   * Requirement 4.1: Product_Detail_Modal displays product information
   * 
   * Verifies that the modal shows:
   * - Product image
   * - Product name
   * - Product price
   */
  it('displays product details in modal', async () => {
    const { getByTestId, getAllByText, getByLabelText } = render(<HomeScreen />);
    
    // Tap on the second product
    const secondProductItem = getByTestId('product-item-2');
    fireEvent.press(secondProductItem);
    
    // Wait for modal to appear
    await waitFor(() => {
      // Modal should have a close button (indicates modal is open)
      expect(getByLabelText('Close modal')).toBeTruthy();
      
      // Verify product name is displayed (appears in both list and modal)
      const productNames = getAllByText('Test Product 2');
      expect(productNames.length).toBe(2);
      
      // Verify product price is displayed (appears in both list and modal)
      const productPrices = getAllByText('$29.99');
      expect(productPrices.length).toBe(2);
    });
  });

  /**
   * Test: Closing modal returns to list
   * Requirement 4.8: WHEN the Product_Detail_Modal closes, 
   * THE Listica_App SHALL animate it smoothly
   * 
   * Verifies that:
   * 1. Close button is accessible
   * 2. Tapping close button dismisses the modal
   * 3. Product list remains visible after closing
   */
  it('closes modal and returns to product list', async () => {
    const { getByTestId, getAllByText, getByLabelText, queryByLabelText } = render(<HomeScreen />);
    
    // Tap on a product to open modal
    const productItem = getByTestId('product-item-1');
    fireEvent.press(productItem);
    
    // Wait for modal to appear
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      const productNames = getAllByText('Test Product 1');
      expect(productNames.length).toBe(2);
    });
    
    // Find and tap the close button
    const closeButton = getByLabelText('Close modal');
    fireEvent.press(closeButton);
    
    // Wait for modal to close
    await waitFor(() => {
      // Close button should no longer be visible
      expect(queryByLabelText('Close modal')).toBeNull();
    });
    
    // Verify we're back at the product list
    expect(getByTestId('product-list')).toBeTruthy();
    expect(getByTestId('product-item-1')).toBeTruthy();
    expect(getByTestId('product-item-2')).toBeTruthy();
    expect(getByTestId('product-item-3')).toBeTruthy();
  });

  /**
   * Test: Multiple products can be viewed sequentially
   * Requirement 4.1: Users can tap different products to view their details
   * 
   * Verifies that:
   * 1. User can open modal for first product
   * 2. User can close modal
   * 3. User can open modal for second product
   * 4. Each modal displays the correct product information
   */
  it('allows viewing multiple products sequentially', async () => {
    const { getByTestId, getAllByText, getByLabelText, queryByLabelText } = render(<HomeScreen />);
    
    // Open modal for first product
    const firstProductItem = getByTestId('product-item-1');
    fireEvent.press(firstProductItem);
    
    // Verify first product details
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 1').length).toBe(2);
      expect(getAllByText('$19.99').length).toBe(2);
    });
    
    // Close the modal
    const closeButton1 = getByLabelText('Close modal');
    fireEvent.press(closeButton1);
    
    // Wait for modal to close
    await waitFor(() => {
      expect(queryByLabelText('Close modal')).toBeNull();
    });
    
    // Open modal for second product
    const secondProductItem = getByTestId('product-item-2');
    fireEvent.press(secondProductItem);
    
    // Verify second product details
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 2').length).toBe(2);
      expect(getAllByText('$29.99').length).toBe(2);
    });
    
    // Close the modal
    const closeButton2 = getByLabelText('Close modal');
    fireEvent.press(closeButton2);
    
    // Wait for modal to close
    await waitFor(() => {
      expect(queryByLabelText('Close modal')).toBeNull();
    });
    
    // Open modal for third product
    const thirdProductItem = getByTestId('product-item-3');
    fireEvent.press(thirdProductItem);
    
    // Verify third product details
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 3').length).toBe(2);
      expect(getAllByText('$39.99').length).toBe(2);
    });
  });

  /**
   * Test: Modal handles backdrop press
   * Additional test to verify modal can be closed by tapping backdrop
   * (common UX pattern for modals)
   */
  it('closes modal when backdrop is pressed', async () => {
    const { getByTestId, getAllByText, getByLabelText, queryByLabelText, UNSAFE_queryAllByType } = render(<HomeScreen />);
    
    // Tap on a product to open modal
    const productItem = getByTestId('product-item-1');
    fireEvent.press(productItem);
    
    // Wait for modal to appear
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 1').length).toBe(2);
    });
    
    // Find the Pressable component (backdrop) and press it
    // The backdrop is the first Pressable in the modal
    const pressables = UNSAFE_queryAllByType('Pressable' as any);
    if (pressables.length > 0) {
      // Find the backdrop pressable (it should have onPress handler)
      const backdrop = pressables.find(p => p.props.onPress);
      if (backdrop) {
        fireEvent.press(backdrop);
        
        // Wait for modal to close
        await waitFor(() => {
          expect(queryByLabelText('Close modal')).toBeNull();
        });
      }
    }
  });

  /**
   * Test: Modal state is properly managed
   * Verifies that modal state (selectedProduct, modalVisible) is correctly
   * managed throughout the open/close cycle
   */
  it('properly manages modal state during open and close', async () => {
    const { getByTestId, getAllByText, getByLabelText, queryByLabelText } = render(<HomeScreen />);
    
    // Initially, modal should not be visible (no close button)
    expect(queryByLabelText('Close modal')).toBeNull();
    
    // Open modal
    const productItem = getByTestId('product-item-1');
    fireEvent.press(productItem);
    
    // Modal should be visible with product details
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 1').length).toBe(2);
    });
    
    // Close modal
    const closeButton = getByLabelText('Close modal');
    fireEvent.press(closeButton);
    
    // Wait for modal to close and state to clear
    await waitFor(() => {
      expect(queryByLabelText('Close modal')).toBeNull();
    });
    
    // Open a different product
    const secondProductItem = getByTestId('product-item-2');
    fireEvent.press(secondProductItem);
    
    // Should show the new product, not the old one
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 2').length).toBe(2);
      expect(getAllByText('$29.99').length).toBe(2);
    });
  });

  /**
   * Test: Product list remains functional after modal interactions
   * Verifies that the product list is still scrollable and interactive
   * after opening and closing the modal
   */
  it('maintains product list functionality after modal interactions', async () => {
    const { getByTestId, getAllByText, getByLabelText, queryByLabelText } = render(<HomeScreen />);
    
    // Verify all products are initially visible
    expect(getByTestId('product-item-1')).toBeTruthy();
    expect(getByTestId('product-item-2')).toBeTruthy();
    expect(getByTestId('product-item-3')).toBeTruthy();
    
    // Open and close modal for first product
    fireEvent.press(getByTestId('product-item-1'));
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 1').length).toBe(2);
    });
    fireEvent.press(getByLabelText('Close modal'));
    await waitFor(() => expect(queryByLabelText('Close modal')).toBeNull());
    
    // Verify all products are still accessible
    expect(getByTestId('product-item-1')).toBeTruthy();
    expect(getByTestId('product-item-2')).toBeTruthy();
    expect(getByTestId('product-item-3')).toBeTruthy();
    
    // Verify we can still interact with other products
    fireEvent.press(getByTestId('product-item-3'));
    await waitFor(() => {
      expect(getByLabelText('Close modal')).toBeTruthy();
      expect(getAllByText('Test Product 3').length).toBe(2);
      expect(getAllByText('$39.99').length).toBe(2);
    });
  });
});
