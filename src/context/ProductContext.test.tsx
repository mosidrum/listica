/**
 * ProductContext Tests
 * 
 * Tests for ProductContext toast integration when product limit is reached.
 * Requirements: 5.2, 5.3, 5.4, 5.5
 */

import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { ProductProvider, useProductContext } from './ProductContext';
import { toastService } from '../services/toastService';

// Mock the notification service
jest.mock('../services/notificationService', () => ({
  scheduleLimitNotification: jest.fn(),
}));

describe('ProductContext - Toast Integration', () => {
  beforeEach(() => {
    // Clear toast service before each test
    toastService.clear();
    toastService.clearListeners();
  });

  afterEach(() => {
    // Clean up after each test
    toastService.clear();
    toastService.clearListeners();
  });

  it('should show error toast when attempting to add product at limit', () => {
    // Spy on toastService.show
    const showSpy = jest.spyOn(toastService, 'show');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProductProvider>{children}</ProductProvider>
    );

    const { result } = renderHook(() => useProductContext(), { wrapper });

    // Add 5 products to reach the limit
    act(() => {
      for (let i = 0; i < 5; i++) {
        result.current.addProduct({
          name: `Product ${i + 1}`,
          price: 10 + i,
          image: `https://via.placeholder.com/150?text=Product${i + 1}`,
        });
      }
    });

    // Verify we have 5 products
    expect(result.current.state.products).toHaveLength(5);

    // Clear the spy calls from previous additions
    showSpy.mockClear();

    // Attempt to add a 6th product
    act(() => {
      result.current.addProduct({
        name: 'Product 6',
        price: 15,
        image: 'https://via.placeholder.com/150?text=Product6',
      });
    });

    // Verify toast was shown with correct message
    expect(showSpy).toHaveBeenCalledWith('Product limit reached (5 max)', 'error', 3000);

    // Verify product was not added
    expect(result.current.state.products).toHaveLength(5);

    showSpy.mockRestore();
  });

  it('should show error toast with correct type and duration', () => {
    const showSpy = jest.spyOn(toastService, 'show');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProductProvider>{children}</ProductProvider>
    );

    const { result } = renderHook(() => useProductContext(), { wrapper });

    // Add 5 products to reach the limit
    act(() => {
      for (let i = 0; i < 5; i++) {
        result.current.addProduct({
          name: `Product ${i + 1}`,
          price: 10 + i,
          image: `https://via.placeholder.com/150?text=Product${i + 1}`,
        });
      }
    });

    showSpy.mockClear();

    // Attempt to add another product
    act(() => {
      result.current.addProduct({
        name: 'Extra Product',
        price: 20,
        image: 'https://via.placeholder.com/150?text=Extra',
      });
    });

    // Verify toast parameters
    expect(showSpy).toHaveBeenCalledTimes(1);
    const [message, type, duration] = showSpy.mock.calls[0];
    expect(message).toBe('Product limit reached (5 max)');
    expect(type).toBe('error');
    expect(duration).toBe(3000);

    showSpy.mockRestore();
  });

  it('should not show toast when adding products below the limit', () => {
    const showSpy = jest.spyOn(toastService, 'show');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProductProvider>{children}</ProductProvider>
    );

    const { result } = renderHook(() => useProductContext(), { wrapper });

    // Add 3 products (below limit)
    act(() => {
      for (let i = 0; i < 3; i++) {
        result.current.addProduct({
          name: `Product ${i + 1}`,
          price: 10 + i,
          image: `https://via.placeholder.com/150?text=Product${i + 1}`,
        });
      }
    });

    // Verify no toast was shown
    expect(showSpy).not.toHaveBeenCalled();

    // Verify products were added
    expect(result.current.state.products).toHaveLength(3);

    showSpy.mockRestore();
  });

  it('should show toast message that clearly communicates the limit', () => {
    const showSpy = jest.spyOn(toastService, 'show');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProductProvider>{children}</ProductProvider>
    );

    const { result } = renderHook(() => useProductContext(), { wrapper });

    // Add 5 products
    act(() => {
      for (let i = 0; i < 5; i++) {
        result.current.addProduct({
          name: `Product ${i + 1}`,
          price: 10 + i,
          image: `https://via.placeholder.com/150?text=Product${i + 1}`,
        });
      }
    });

    showSpy.mockClear();

    // Attempt to add another product
    act(() => {
      result.current.addProduct({
        name: 'Extra Product',
        price: 20,
        image: 'https://via.placeholder.com/150?text=Extra',
      });
    });

    // Verify the message clearly communicates the limit (5 max)
    const [message] = showSpy.mock.calls[0];
    expect(message).toContain('5');
    expect(message).toContain('limit');
    expect(message.toLowerCase()).toContain('max');

    showSpy.mockRestore();
  });
});
