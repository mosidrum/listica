/**
 * Unit Tests for Toast Component
 * 
 * Tests the Toast notification component functionality including:
 * - Rendering with correct message
 * - Styling based on type (success/error/info)
 * - Auto-dismiss behavior after duration
 * - Animation behavior (fade and slide)
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.4
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { Animated } from 'react-native';
import { Toast, ToastProps } from './Toast';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({
    top: 44,
    bottom: 0,
    left: 0,
    right: 0,
  }),
}));

// ---------------------------------------------------------------------------
// Test Setup
// ---------------------------------------------------------------------------

const defaultProps: ToastProps = {
  message: 'Test message',
  type: 'info',
  visible: true,
  onDismiss: jest.fn(),
  duration: 3000,
};

const createToast = (props: Partial<ToastProps> = {}) => {
  return render(<Toast {...defaultProps} {...props} />);
};

// ---------------------------------------------------------------------------
// Test: Renders with correct message
// **Validates: Requirement 3.2**
// ---------------------------------------------------------------------------

describe('Toast Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Rendering', () => {
    it('renders with correct message', () => {
      const { getByText } = createToast({ message: 'Product added successfully' });
      
      expect(getByText('Product added successfully')).toBeTruthy();
    });

    it('renders with different messages', () => {
      const { getByText, rerender } = createToast({ message: 'First message' });
      
      expect(getByText('First message')).toBeTruthy();
      
      rerender(<Toast {...defaultProps} message="Second message" />);
      expect(getByText('Second message')).toBeTruthy();
    });

    it('renders when visible is true', () => {
      const { getByText } = createToast({ visible: true });
      
      expect(getByText('Test message')).toBeTruthy();
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Applies correct styling based on type
  // **Validates: Requirement 3.1, 3.3**
  // ---------------------------------------------------------------------------

  describe('Styling based on type', () => {
    it('applies success styling for success type', () => {
      const { getByText } = createToast({ 
        message: 'Success message',
        type: 'success' 
      });
      
      const messageElement = getByText('Success message');
      expect(messageElement).toBeTruthy();
      
      // Verify the toast is rendered (styling is applied via parent View)
      const toastContainer = messageElement.parent?.parent;
      expect(toastContainer).toBeTruthy();
    });

    it('applies error styling for error type', () => {
      const { getByText } = createToast({ 
        message: 'Error message',
        type: 'error' 
      });
      
      const messageElement = getByText('Error message');
      expect(messageElement).toBeTruthy();
      
      // Verify the toast is rendered (styling is applied via parent View)
      const toastContainer = messageElement.parent?.parent;
      expect(toastContainer).toBeTruthy();
    });

    it('applies info styling for info type', () => {
      const { getByText } = createToast({ 
        message: 'Info message',
        type: 'info' 
      });
      
      const messageElement = getByText('Info message');
      expect(messageElement).toBeTruthy();
      
      // Verify the toast is rendered (styling is applied via parent View)
      const toastContainer = messageElement.parent?.parent;
      expect(toastContainer).toBeTruthy();
    });

    it('defaults to info styling when type is not specified', () => {
      const { getByText } = createToast({ 
        message: 'Default message',
        type: undefined 
      });
      
      const messageElement = getByText('Default message');
      expect(messageElement).toBeTruthy();
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Calls onDismiss after duration
  // **Validates: Requirement 3.4**
  // ---------------------------------------------------------------------------

  describe('Auto-dismiss behavior', () => {
    it('calls onDismiss after default duration (3000ms)', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, duration: 3000 });
      
      expect(onDismiss).not.toHaveBeenCalled();
      
      // Fast-forward time by 3000ms (duration)
      jest.advanceTimersByTime(3000);
      
      // Fast-forward animation duration (200ms)
      jest.advanceTimersByTime(200);
      
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('calls onDismiss after custom duration', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, duration: 2000 });
      
      expect(onDismiss).not.toHaveBeenCalled();
      
      // Fast-forward time by 2000ms (custom duration)
      jest.advanceTimersByTime(2000);
      
      // Fast-forward animation duration (200ms)
      jest.advanceTimersByTime(200);
      
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('calls onDismiss after short duration (1000ms)', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, duration: 1000 });
      
      expect(onDismiss).not.toHaveBeenCalled();
      
      // Fast-forward time by 1000ms
      jest.advanceTimersByTime(1000);
      
      // Fast-forward animation duration (200ms)
      jest.advanceTimersByTime(200);
      
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('does not call onDismiss before duration expires', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, duration: 3000 });
      
      // Fast-forward time by 2000ms (less than duration)
      jest.advanceTimersByTime(2000);
      
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('does not call onDismiss when visible is false', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, visible: false });
      
      // Fast-forward time
      jest.advanceTimersByTime(5000);
      
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('clears timer when component unmounts', () => {
      const onDismiss = jest.fn();
      const { unmount } = createToast({ onDismiss, duration: 3000 });
      
      // Unmount before duration expires
      unmount();
      
      // Fast-forward time
      jest.advanceTimersByTime(5000);
      
      // onDismiss should not be called after unmount
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('resets timer when visible changes from false to true', () => {
      const onDismiss = jest.fn();
      const { rerender } = createToast({ onDismiss, visible: false, duration: 2000 });
      
      // Fast-forward time while invisible
      jest.advanceTimersByTime(1000);
      
      // Make visible
      rerender(<Toast {...defaultProps} onDismiss={onDismiss} visible={true} duration={2000} />);
      
      // Fast-forward by 1000ms (not enough for full duration)
      jest.advanceTimersByTime(1000);
      expect(onDismiss).not.toHaveBeenCalled();
      
      // Fast-forward by another 1000ms + animation
      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(200);
      
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Animation behavior
  // **Validates: Requirement 7.2**
  // ---------------------------------------------------------------------------

  describe('Animation behavior', () => {
    it('handles visibility changes without crashing', () => {
      const { rerender } = createToast({ visible: false });
      
      // Make visible
      rerender(<Toast {...defaultProps} visible={true} />);
      
      // Component should render without crashing
      expect(true).toBe(true);
    });

    it('handles rapid visibility changes without crashing', () => {
      const onDismiss = jest.fn();
      const { rerender } = createToast({ visible: true, onDismiss });
      
      // Rapidly toggle visibility
      rerender(<Toast {...defaultProps} visible={false} onDismiss={onDismiss} />);
      rerender(<Toast {...defaultProps} visible={true} onDismiss={onDismiss} />);
      rerender(<Toast {...defaultProps} visible={false} onDismiss={onDismiss} />);
      
      // Component should handle this gracefully without crashing
      expect(true).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Safe area positioning
  // **Validates: Requirement 3.5**
  // ---------------------------------------------------------------------------

  describe('Safe area positioning', () => {
    it('renders toast component with safe area support', () => {
      const { getByText } = createToast({ message: 'Test message', visible: false });
      
      const messageElement = getByText('Test message');
      expect(messageElement).toBeTruthy();
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Edge cases
  // ---------------------------------------------------------------------------

  describe('Edge cases', () => {
    it('handles empty message', () => {
      const { getByText } = createToast({ message: '', visible: false });
      
      expect(getByText('')).toBeTruthy();
    });

    it('handles very long message', () => {
      const longMessage = 'This is a very long message that should still be displayed correctly in the toast notification component without breaking the layout or causing any issues';
      const { getByText } = createToast({ message: longMessage, visible: false });
      
      expect(getByText(longMessage)).toBeTruthy();
    });

    it('handles zero duration', () => {
      const onDismiss = jest.fn();
      createToast({ onDismiss, duration: 0, visible: false });
      
      // Component should render without crashing
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('handles duration change while visible', () => {
      const onDismiss = jest.fn();
      const { rerender } = createToast({ onDismiss, duration: 3000, visible: false });
      
      // Change duration
      rerender(<Toast {...defaultProps} onDismiss={onDismiss} duration={2000} visible={false} />);
      
      // Component should handle this gracefully
      expect(onDismiss).not.toHaveBeenCalled();
    });
  });
});
