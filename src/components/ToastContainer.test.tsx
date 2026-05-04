/**
 * ToastContainer Component Tests
 * 
 * Tests the integration between ToastContainer, Toast component, and ToastService.
 */

import React from 'react';
import { render, waitFor, act } from '@testing-library/react-native';
import { ToastContainer } from './ToastContainer';
import { toastService } from '../services/toastService';

// Mock the Toast component
jest.mock('./Toast', () => ({
  Toast: ({ message, type, visible, onDismiss, duration }: any) => {
    const { Text, View } = require('react-native');
    return (
      <View testID="toast">
        <Text testID="toast-message">{message}</Text>
        <Text testID="toast-type">{type}</Text>
        <Text testID="toast-visible">{visible.toString()}</Text>
        <Text testID="toast-duration">{duration}</Text>
      </View>
    );
  },
}));

describe('ToastContainer', () => {
  beforeEach(() => {
    // Clear any existing toasts and listeners before each test
    toastService.clear();
    toastService.clearListeners();
  });

  afterEach(() => {
    // Clean up after each test
    toastService.clear();
    toastService.clearListeners();
  });

  it('renders nothing when no toast is active', () => {
    const { queryByTestId } = render(<ToastContainer />);
    
    expect(queryByTestId('toast')).toBeNull();
  });

  it('renders Toast component when toast is shown', async () => {
    const { getByTestId } = render(<ToastContainer />);
    
    // Show a toast
    act(() => {
      toastService.show('Test message', 'success', 3000);
    });
    
    // Wait for the toast to appear
    await waitFor(() => {
      expect(getByTestId('toast')).toBeTruthy();
    });
    
    expect(getByTestId('toast-message').props.children).toBe('Test message');
    expect(getByTestId('toast-type').props.children).toBe('success');
    expect(getByTestId('toast-visible').props.children).toBe('true');
    expect(getByTestId('toast-duration').props.children).toBe(3000);
  });

  it('passes correct props to Toast component', async () => {
    const { getByTestId } = render(<ToastContainer />);
    
    // Show an error toast with custom duration
    act(() => {
      toastService.show('Error occurred', 'error', 5000);
    });
    
    await waitFor(() => {
      expect(getByTestId('toast')).toBeTruthy();
    });
    
    expect(getByTestId('toast-message').props.children).toBe('Error occurred');
    expect(getByTestId('toast-type').props.children).toBe('error');
    expect(getByTestId('toast-duration').props.children).toBe(5000);
  });

  it('updates when a new toast is shown', async () => {
    const { getByTestId } = render(<ToastContainer />);
    
    // Show first toast
    act(() => {
      toastService.show('First message', 'info', 2000);
    });
    
    await waitFor(() => {
      expect(getByTestId('toast-message').props.children).toBe('First message');
    });
    
    // Dismiss and show second toast
    act(() => {
      toastService.dismiss();
    });
    
    // Wait for dismissal to process
    await waitFor(() => {
      expect(toastService.getCurrentToast()).toBeNull();
    });
    
    act(() => {
      toastService.show('Second message', 'success', 3000);
    });
    
    await waitFor(() => {
      expect(getByTestId('toast-message').props.children).toBe('Second message');
    });
  });

  it('hides toast when dismissed', async () => {
    const { getByTestId, queryByTestId } = render(<ToastContainer />);
    
    // Show a toast
    act(() => {
      toastService.show('Test message', 'info', 3000);
    });
    
    await waitFor(() => {
      expect(getByTestId('toast')).toBeTruthy();
    });
    
    // Dismiss the toast
    act(() => {
      toastService.dismiss();
    });
    
    // Wait for the toast to be removed
    await waitFor(() => {
      expect(queryByTestId('toast')).toBeNull();
    });
  });

  it('handles multiple toasts in queue', async () => {
    const { getByTestId } = render(<ToastContainer />);
    
    // Show multiple toasts
    act(() => {
      toastService.show('First', 'info', 100);
      toastService.show('Second', 'success', 100);
      toastService.show('Third', 'error', 100);
    });
    
    // First toast should be displayed
    await waitFor(() => {
      expect(getByTestId('toast-message').props.children).toBe('First');
    });
    
    // Wait for first toast to auto-dismiss and second to appear
    await waitFor(() => {
      expect(getByTestId('toast-message').props.children).toBe('Second');
    }, { timeout: 500 });
    
    // Wait for second toast to auto-dismiss and third to appear
    await waitFor(() => {
      expect(getByTestId('toast-message').props.children).toBe('Third');
    }, { timeout: 500 });
  });

  it('cleans up subscription on unmount', () => {
    const { unmount } = render(<ToastContainer />);
    
    // Show a toast
    act(() => {
      toastService.show('Test', 'info', 3000);
    });
    
    // Unmount the component
    unmount();
    
    // Verify that showing a new toast doesn't cause issues
    expect(() => {
      act(() => {
        toastService.show('Another test', 'success', 3000);
      });
    }).not.toThrow();
    
    // Clean up
    act(() => {
      toastService.clear();
    });
  });
});
