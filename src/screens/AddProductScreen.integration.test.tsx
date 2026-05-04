/**
 * Integration Tests for AddProductScreen with Toast Notifications
 * 
 * Tests the complete integration between AddProductScreen and the toast notification system,
 * verifying that users receive appropriate feedback when adding products and when limits are reached.
 * 
 * Requirements: 3.1, 3.2, 3.4, 5.2, 5.3
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import AddProductScreen from './AddProductScreen';
import { toastService } from '../services/toastService';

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

// Mock ProductContext
const mockAddProduct = jest.fn();
const mockState: { products: any[] } = { products: [] };
jest.mock('../context/ProductContext', () => ({
  useProductContext: () => ({
    state: mockState,
    addProduct: mockAddProduct,
  }),
}));

// Mock image picker
jest.mock('../services/imagePicker', () => ({
  pickFromGallery: jest.fn(),
  captureFromCamera: jest.fn(),
}));

// Mock Alert for image picker
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// ---------------------------------------------------------------------------
// Test Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks();
  mockState.products = [];
  
  // Get the mocked functions
  const imagePicker = require('../services/imagePicker');
  imagePicker.pickFromGallery.mockResolvedValue(null);
  imagePicker.captureFromCamera.mockResolvedValue(null);
  
  // Clear any existing toasts
  toastService.clear();
  toastService.clearListeners();
});

afterEach(() => {
  // Clean up any remaining toasts
  toastService.clear();
  toastService.clearListeners();
});

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

/**
 * Helper to fill out the form with valid data
 */
async function fillValidForm(getByTestId: any) {
  // Fill name
  fireEvent.changeText(getByTestId('name-input'), 'Test Product');
  
  // Fill price
  fireEvent.changeText(getByTestId('price-input'), '19.99');
  
  // Get the mocked image picker and set return value
  const imagePicker = require('../services/imagePicker');
  imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');
  
  // Intercept Alert to immediately invoke the Gallery handler
  const { Alert } = require('react-native');
  jest.spyOn(Alert, 'alert').mockImplementationOnce(
    (...args: any[]) => {
      const buttons = args[2] as Array<{ text: string; onPress?: () => void }>;
      buttons?.find((b) => b.text === 'Gallery')?.onPress?.();
    },
  );
  
  // Trigger image picker
  fireEvent.press(getByTestId('image-picker-button'));
  
  // Wait for async image picker to resolve
  await act(async () => {
    await Promise.resolve();
  });
}

// ---------------------------------------------------------------------------
// Integration Test Suite: AddProductScreen with Toast
// ---------------------------------------------------------------------------

describe('AddProductScreen with Toast Integration Tests', () => {
  /**
   * Test: Successful submission shows success toast
   * Requirement 3.1: WHEN a product is successfully added, 
   * THE Listica_App SHALL display a Toast_Notification
   * Requirement 3.2: THE Toast_Notification SHALL contain the message "Product added successfully"
   */
  it('shows success toast when product is added successfully', async () => {
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Subscribe to toast service to capture the toast message
    let capturedToast: any = null;
    const unsubscribe = toastService.subscribe((toast) => {
      capturedToast = toast;
    });
    
    // Submit the form
    fireEvent.press(getByTestId('submit-button'));
    
    // Verify toast was shown with correct message and type
    await waitFor(() => {
      expect(capturedToast).not.toBeNull();
      expect(capturedToast.message).toBe('Product added successfully');
      expect(capturedToast.type).toBe('success');
    });
    
    // Verify product was added
    expect(mockAddProduct).toHaveBeenCalledWith({
      name: 'Test Product',
      price: 19.99,
      image: 'file://test-image.jpg',
    });
    
    // Verify navigation occurred
    expect(mockNavigate).toHaveBeenCalledWith('Home');
    
    unsubscribe();
  });

  /**
   * Test: Toast appears and auto-dismisses
   * Requirement 3.4: THE Toast_Notification SHALL automatically dismiss after 2 to 4 seconds
   * 
   * This test verifies that the toast appears and then automatically dismisses
   * after the specified duration (3000ms in this case).
   */
  it('toast appears and auto-dismisses after duration', async () => {
    jest.useFakeTimers();
    
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Track toast state changes
    const toastStates: any[] = [];
    const unsubscribe = toastService.subscribe((toast) => {
      toastStates.push(toast);
    });
    
    // Submit the form
    fireEvent.press(getByTestId('submit-button'));
    
    // Wait for toast to appear
    await waitFor(() => {
      expect(toastStates.length).toBeGreaterThan(0);
      expect(toastStates[toastStates.length - 1]).not.toBeNull();
    });
    
    // Verify toast is currently displayed
    const currentToast = toastService.getCurrentToast();
    expect(currentToast).not.toBeNull();
    expect(currentToast?.message).toBe('Product added successfully');
    expect(currentToast?.duration).toBe(3000);
    
    // Fast-forward time to trigger auto-dismiss
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    
    // Wait for toast to be dismissed
    await waitFor(() => {
      expect(toastService.getCurrentToast()).toBeNull();
    });
    
    unsubscribe();
    jest.useRealTimers();
  });

  /**
   * Test: Navigation occurs after toast is shown
   * Requirement 3.1: Toast should be shown before navigation
   * 
   * This test verifies the order of operations: toast is shown first,
   * then navigation occurs.
   */
  it('navigation occurs after toast is shown', async () => {
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Track the order of operations
    const operationOrder: string[] = [];
    
    // Subscribe to toast service
    const unsubscribe = toastService.subscribe((toast) => {
      if (toast !== null) {
        operationOrder.push('toast-shown');
      }
    });
    
    // Mock navigate to track when it's called
    mockNavigate.mockImplementation(() => {
      operationOrder.push('navigation');
    });
    
    // Submit the form
    fireEvent.press(getByTestId('submit-button'));
    
    // Wait for both operations to complete
    await waitFor(() => {
      expect(operationOrder.length).toBe(2);
    });
    
    // Verify toast was shown before navigation
    expect(operationOrder).toEqual(['toast-shown', 'navigation']);
    
    unsubscribe();
  });

  /**
   * Test: Attempting to add at limit shows error toast
   * Requirement 5.2: WHEN a user attempts to add a product and the Product_Limit is reached,
   * THE Listica_App SHALL display a Toast_Notification
   * Requirement 5.3: THE Toast_Notification SHALL communicate the product limit clearly
   */
  it('shows error toast when attempting to add product at limit', async () => {
    // Set mock state to have 5 products (at limit)
    mockState.products = [
      { id: '1', name: 'Product 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', price: 20, image: 'img2' },
      { id: '3', name: 'Product 3', price: 30, image: 'img3' },
      { id: '4', name: 'Product 4', price: 40, image: 'img4' },
      { id: '5', name: 'Product 5', price: 50, image: 'img5' },
    ];
    
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Subscribe to toast service to capture the toast message
    let capturedToast: any = null;
    const unsubscribe = toastService.subscribe((toast) => {
      capturedToast = toast;
    });
    
    // Submit the form
    fireEvent.press(getByTestId('submit-button'));
    
    // Verify error toast was shown with correct message and type
    await waitFor(() => {
      expect(capturedToast).not.toBeNull();
      expect(capturedToast.message).toBe('Product limit reached (5 max)');
      expect(capturedToast.type).toBe('error');
    });
    
    // Verify product was NOT added
    expect(mockAddProduct).not.toHaveBeenCalled();
    
    // Verify navigation did NOT occur
    expect(mockNavigate).not.toHaveBeenCalled();
    
    unsubscribe();
  });

  /**
   * Test: Error toast duration is appropriate
   * Verifies that error toasts also have an appropriate duration (3000ms)
   */
  it('error toast has appropriate duration', async () => {
    jest.useFakeTimers();
    
    // Set mock state to have 5 products (at limit)
    mockState.products = [
      { id: '1', name: 'Product 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', price: 20, image: 'img2' },
      { id: '3', name: 'Product 3', price: 30, image: 'img3' },
      { id: '4', name: 'Product 4', price: 40, image: 'img4' },
      { id: '5', name: 'Product 5', price: 50, image: 'img5' },
    ];
    
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Submit the form
    fireEvent.press(getByTestId('submit-button'));
    
    // Wait for toast to appear
    await waitFor(() => {
      expect(toastService.getCurrentToast()).not.toBeNull();
    });
    
    // Verify toast properties
    const currentToast = toastService.getCurrentToast();
    expect(currentToast?.message).toBe('Product limit reached (5 max)');
    expect(currentToast?.type).toBe('error');
    expect(currentToast?.duration).toBe(3000);
    
    // Fast-forward time to trigger auto-dismiss
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    
    // Wait for toast to be dismissed
    await waitFor(() => {
      expect(toastService.getCurrentToast()).toBeNull();
    });
    
    jest.useRealTimers();
  });

  /**
   * Test: Toast is non-blocking
   * Requirement 3.3: THE Toast_Notification SHALL be lightweight and non-blocking
   * 
   * This test verifies that showing a toast doesn't prevent the user from
   * continuing to interact with the form (e.g., after an error toast).
   */
  it('toast is non-blocking and form remains interactive', async () => {
    // Set mock state to have 5 products (at limit)
    mockState.products = [
      { id: '1', name: 'Product 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', price: 20, image: 'img2' },
      { id: '3', name: 'Product 3', price: 30, image: 'img3' },
      { id: '4', name: 'Product 4', price: 40, image: 'img4' },
      { id: '5', name: 'Product 5', price: 50, image: 'img5' },
    ];
    
    const { getByTestId } = render(<AddProductScreen />);
    
    // Fill the form with valid data
    await fillValidForm(getByTestId);
    
    // Submit the form (will show error toast)
    fireEvent.press(getByTestId('submit-button'));
    
    // Wait for toast to appear
    await waitFor(() => {
      expect(toastService.getCurrentToast()).not.toBeNull();
    });
    
    // Verify form is still interactive - user can modify fields
    fireEvent.changeText(getByTestId('name-input'), 'Modified Product Name');
    fireEvent.changeText(getByTestId('price-input'), '29.99');
    
    // Verify the changes were applied
    expect(getByTestId('name-input').props.value).toBe('Modified Product Name');
    expect(getByTestId('price-input').props.value).toBe('29.99');
    
    // Verify toast is still present (hasn't been dismissed by form interaction)
    expect(toastService.getCurrentToast()).not.toBeNull();
  });

  /**
   * Test: Multiple submissions show appropriate toasts
   * Verifies that the toast system correctly handles multiple submissions
   * (e.g., user tries to add multiple products in sequence)
   */
  it('handles multiple submissions with appropriate toasts', async () => {
    jest.useFakeTimers();
    
    const { getByTestId } = render(<AddProductScreen />);
    
    // Track all toast messages
    const toastMessages: string[] = [];
    const unsubscribe = toastService.subscribe((toast) => {
      if (toast !== null) {
        toastMessages.push(toast.message);
      }
    });
    
    // First submission - should succeed
    await fillValidForm(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    
    await waitFor(() => {
      expect(toastMessages.length).toBe(1);
      expect(toastMessages[0]).toBe('Product added successfully');
    });
    
    // Clear the toast
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    
    // Wait for toast to clear
    await waitFor(() => {
      expect(toastService.getCurrentToast()).toBeNull();
    });
    
    // Advance time for queue processing delay
    act(() => {
      jest.advanceTimersByTime(300);
    });
    
    // Reset mocks for second submission
    mockNavigate.mockClear();
    mockAddProduct.mockClear();
    
    // Set state to limit for second submission
    mockState.products = [
      { id: '1', name: 'Product 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', price: 20, image: 'img2' },
      { id: '3', name: 'Product 3', price: 30, image: 'img3' },
      { id: '4', name: 'Product 4', price: 40, image: 'img4' },
      { id: '5', name: 'Product 5', price: 50, image: 'img5' },
    ];
    
    // Second submission - should show error
    await fillValidForm(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    
    await waitFor(() => {
      expect(toastMessages.length).toBe(2);
      expect(toastMessages[1]).toBe('Product limit reached (5 max)');
    });
    
    // Verify second submission didn't add product or navigate
    expect(mockAddProduct).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
    
    unsubscribe();
    jest.useRealTimers();
  });

  /**
   * Test: Toast service integration is properly initialized
   * Verifies that the toast service is correctly integrated and can be subscribed to
   */
  it('toast service is properly integrated and functional', () => {
    // Verify toast service is available
    expect(toastService).toBeDefined();
    expect(typeof toastService.show).toBe('function');
    expect(typeof toastService.subscribe).toBe('function');
    
    // Verify we can subscribe to toast service
    let receivedToast: any = null;
    const unsubscribe = toastService.subscribe((toast) => {
      receivedToast = toast;
    });
    
    // Verify subscription works
    expect(typeof unsubscribe).toBe('function');
    
    // Show a test toast
    toastService.show('Test message', 'info', 1000);
    
    // Verify toast was received
    expect(receivedToast).not.toBeNull();
    expect(receivedToast.message).toBe('Test message');
    expect(receivedToast.type).toBe('info');
    
    unsubscribe();
  });
});
