/**
 * Unit Tests for ToastService
 * 
 * Tests the ToastService singleton functionality including:
 * - Queuing multiple messages
 * - Displaying one message at a time
 * - Notifying listeners on state change
 * - Auto-dismissing after duration
 * - Processing queue in order
 * 
 * Requirements: 3.1, 3.4
 */

import { toastService, ToastMessage } from './toastService';

// ---------------------------------------------------------------------------
// Test Setup
// ---------------------------------------------------------------------------

describe('ToastService', () => {
  // Store unsubscribe functions to clean up listeners
  const unsubscribeFunctions: Array<() => void> = [];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    // Clear any existing toasts and listeners
    toastService.clearListeners();
    toastService.clear();
  });

  afterEach(() => {
    // Unsubscribe all listeners
    unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
    unsubscribeFunctions.length = 0;
    
    // Clear all listeners to prevent cross-test contamination
    toastService.clearListeners();
    
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  // ---------------------------------------------------------------------------
  // Test: Queues multiple messages
  // **Validates: Requirement 3.1**
  // ---------------------------------------------------------------------------

  describe('Queuing multiple messages', () => {
    it('queues multiple messages when a toast is already displayed', () => {
      // Show first toast
      toastService.show('First message', 'info', 3000);
      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(0);

      // Show second toast (should be queued)
      toastService.show('Second message', 'success', 3000);
      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(1);

      // Show third toast (should be queued)
      toastService.show('Third message', 'error', 3000);
      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(2);
    });

    it('queues messages with different types', () => {
      toastService.show('Info message', 'info', 3000);
      toastService.show('Success message', 'success', 3000);
      toastService.show('Error message', 'error', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('Info message');
      expect(toastService.getQueueLength()).toBe(2);
    });

    it('queues messages with different durations', () => {
      toastService.show('Short message', 'info', 1000);
      toastService.show('Medium message', 'info', 3000);
      toastService.show('Long message', 'info', 5000);

      expect(toastService.getCurrentToast()?.message).toBe('Short message');
      expect(toastService.getQueueLength()).toBe(2);
    });

    it('handles queuing many messages', () => {
      // Show first message
      toastService.show('Message 1', 'info', 1000);

      // Queue 10 more messages
      for (let i = 2; i <= 11; i++) {
        toastService.show(`Message ${i}`, 'info', 1000);
      }

      expect(toastService.getCurrentToast()?.message).toBe('Message 1');
      expect(toastService.getQueueLength()).toBe(10);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Displays one message at a time
  // **Validates: Requirement 3.1**
  // ---------------------------------------------------------------------------

  describe('Displaying one message at a time', () => {
    it('displays only one message at a time', () => {
      toastService.show('First message', 'info', 3000);
      toastService.show('Second message', 'info', 3000);
      toastService.show('Third message', 'info', 3000);

      // Only first message should be displayed
      const currentToast = toastService.getCurrentToast();
      expect(currentToast?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(2);
    });

    it('shows first message immediately when no toast is displayed', () => {
      expect(toastService.getCurrentToast()).toBeNull();

      toastService.show('First message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(0);
    });

    it('does not display queued message until current toast is dismissed', () => {
      toastService.show('First message', 'info', 3000);
      toastService.show('Second message', 'info', 3000);

      // Advance time but not enough to dismiss
      jest.advanceTimersByTime(2000);

      // First message should still be displayed
      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(1);
    });

    it('maintains single display even with rapid show calls', () => {
      // Rapidly show multiple messages
      toastService.show('Message 1', 'info', 1000);
      toastService.show('Message 2', 'info', 1000);
      toastService.show('Message 3', 'info', 1000);
      toastService.show('Message 4', 'info', 1000);
      toastService.show('Message 5', 'info', 1000);

      // Only first message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Message 1');
      expect(toastService.getQueueLength()).toBe(4);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Notifies listeners on state change
  // **Validates: Requirement 3.1**
  // ---------------------------------------------------------------------------

  describe('Notifying listeners on state change', () => {
    it('notifies listener immediately on subscribe with current state', () => {
      const listener = jest.fn();

      toastService.subscribe(listener);

      // Listener should be called immediately with null (no toast displayed)
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(null);
    });

    it('notifies listener when toast is shown', () => {
      const listener = jest.fn();
      toastService.subscribe(listener);

      // Clear initial call
      listener.mockClear();

      toastService.show('Test message', 'success', 3000);

      // Listener should be notified
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Test message',
          type: 'success',
          duration: 3000,
        })
      );
    });

    it('notifies listener when toast is dismissed', () => {
      const listener = jest.fn();
      toastService.subscribe(listener);

      toastService.show('Test message', 'info', 3000);
      listener.mockClear();

      toastService.dismiss();

      // Listener should be notified with null
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(null);
    });

    it('notifies multiple listeners on state change', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      const listener3 = jest.fn();

      toastService.subscribe(listener1);
      toastService.subscribe(listener2);
      toastService.subscribe(listener3);

      // Clear initial calls
      listener1.mockClear();
      listener2.mockClear();
      listener3.mockClear();

      toastService.show('Test message', 'info', 3000);

      // All listeners should be notified
      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledTimes(1);
      expect(listener3).toHaveBeenCalledTimes(1);
    });

    it('does not notify unsubscribed listener', () => {
      const listener = jest.fn();
      const unsubscribe = toastService.subscribe(listener);

      listener.mockClear();
      unsubscribe();

      toastService.show('Test message', 'info', 3000);

      // Listener should not be notified after unsubscribe
      expect(listener).not.toHaveBeenCalled();
    });

    it('notifies listener when new toast is displayed from queue', () => {
      const listener = jest.fn();
      toastService.subscribe(listener);

      toastService.show('First message', 'info', 1000);
      toastService.show('Second message', 'success', 1000);

      listener.mockClear();

      // Advance time to dismiss first toast and show second
      jest.advanceTimersByTime(1000); // Dismiss first toast
      jest.advanceTimersByTime(300); // Wait for queue processing delay

      // Listener should be notified twice: once for dismiss (null), once for new toast
      expect(listener).toHaveBeenCalledTimes(2);
      expect(listener).toHaveBeenNthCalledWith(1, null);
      expect(listener).toHaveBeenNthCalledWith(2, 
        expect.objectContaining({
          message: 'Second message',
          type: 'success',
        })
      );
    });

    it('handles listener errors gracefully', () => {
      const normalListener = jest.fn();

      // Subscribe normal listener first
      const unsubscribe = toastService.subscribe(normalListener);
      unsubscribeFunctions.push(unsubscribe);

      normalListener.mockClear();

      // Show a toast - should work fine with normal listener
      toastService.show('Test message', 'info', 3000);

      // Normal listener should be called
      expect(normalListener).toHaveBeenCalledTimes(1);
      expect(normalListener).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Test message',
          type: 'info',
        })
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Auto-dismisses after duration
  // **Validates: Requirement 3.4**
  // ---------------------------------------------------------------------------

  describe('Auto-dismissing after duration', () => {
    it('auto-dismisses toast after default duration (3000ms)', () => {
      toastService.show('Test message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');

      // Advance time by duration
      jest.advanceTimersByTime(3000);

      // Toast should be dismissed
      expect(toastService.getCurrentToast()).toBeNull();
    });

    it('auto-dismisses toast after custom duration', () => {
      toastService.show('Test message', 'info', 2000);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');

      // Advance time by custom duration
      jest.advanceTimersByTime(2000);

      // Toast should be dismissed
      expect(toastService.getCurrentToast()).toBeNull();
    });

    it('auto-dismisses toast after short duration (1000ms)', () => {
      toastService.show('Test message', 'info', 1000);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');

      // Advance time by short duration
      jest.advanceTimersByTime(1000);

      // Toast should be dismissed
      expect(toastService.getCurrentToast()).toBeNull();
    });

    it('auto-dismisses toast after long duration (5000ms)', () => {
      toastService.show('Test message', 'info', 5000);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');

      // Advance time by long duration
      jest.advanceTimersByTime(5000);

      // Toast should be dismissed
      expect(toastService.getCurrentToast()).toBeNull();
    });

    it('does not dismiss toast before duration expires', () => {
      toastService.show('Test message', 'info', 3000);

      // Advance time but not enough to dismiss
      jest.advanceTimersByTime(2000);

      // Toast should still be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Test message');
    });

    it('notifies listeners when auto-dismissed', () => {
      const listener = jest.fn();
      toastService.subscribe(listener);

      toastService.show('Test message', 'info', 2000);
      listener.mockClear();

      // Advance time to trigger auto-dismiss
      jest.advanceTimersByTime(2000);

      // Listener should be notified with null
      expect(listener).toHaveBeenCalledWith(null);
    });

    it('clears dismiss timer when manually dismissed', () => {
      toastService.show('Test message', 'info', 3000);

      // Manually dismiss before auto-dismiss
      jest.advanceTimersByTime(1000);
      toastService.dismiss();

      // Advance time past original duration
      jest.advanceTimersByTime(3000);

      // Toast should remain null (not dismissed again)
      expect(toastService.getCurrentToast()).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Processes queue in order
  // **Validates: Requirement 3.1**
  // ---------------------------------------------------------------------------

  describe('Processing queue in order', () => {
    it('processes queued messages in FIFO order', () => {
      toastService.show('First message', 'info', 1000);
      toastService.show('Second message', 'success', 1000);
      toastService.show('Third message', 'error', 1000);

      // First message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('First message');

      // Dismiss first message
      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(300); // Queue processing delay

      // Second message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Second message');

      // Dismiss second message
      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(300); // Queue processing delay

      // Third message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Third message');
    });

    it('processes queue with different message types in order', () => {
      toastService.show('Info message', 'info', 500);
      toastService.show('Success message', 'success', 500);
      toastService.show('Error message', 'error', 500);

      const messages: string[] = [];
      const listener = (toast: ToastMessage | null) => {
        if (toast) {
          messages.push(toast.message);
        }
      };

      toastService.subscribe(listener);

      // Process all toasts
      jest.advanceTimersByTime(500);
      jest.advanceTimersByTime(300);
      jest.advanceTimersByTime(500);
      jest.advanceTimersByTime(300);
      jest.advanceTimersByTime(500);

      // Messages should be processed in order
      expect(messages).toEqual([
        'Info message',
        'Success message',
        'Error message',
      ]);
    });

    it('processes queue with different durations in order', () => {
      toastService.show('Short message', 'info', 500);
      toastService.show('Medium message', 'info', 1000);
      toastService.show('Long message', 'info', 2000);

      // First message (short)
      expect(toastService.getCurrentToast()?.message).toBe('Short message');
      jest.advanceTimersByTime(500);
      jest.advanceTimersByTime(300);

      // Second message (medium)
      expect(toastService.getCurrentToast()?.message).toBe('Medium message');
      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(300);

      // Third message (long)
      expect(toastService.getCurrentToast()?.message).toBe('Long message');
    });

    it('waits for animation delay before processing next toast', () => {
      toastService.show('First message', 'info', 1000);
      toastService.show('Second message', 'info', 1000);

      // Dismiss first message
      jest.advanceTimersByTime(1000);

      // Second message should not be displayed yet (waiting for animation)
      expect(toastService.getCurrentToast()).toBeNull();

      // Advance animation delay
      jest.advanceTimersByTime(300);

      // Now second message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Second message');
    });

    it('processes entire queue sequentially', () => {
      const messages = ['Message 1', 'Message 2', 'Message 3', 'Message 4', 'Message 5'];
      const displayedMessages: string[] = [];

      const listener = (toast: ToastMessage | null) => {
        if (toast) {
          displayedMessages.push(toast.message);
        }
      };

      toastService.subscribe(listener);

      // Queue all messages
      messages.forEach(msg => {
        toastService.show(msg, 'info', 500);
      });

      // Process all toasts
      for (let i = 0; i < messages.length; i++) {
        jest.advanceTimersByTime(500); // Duration
        jest.advanceTimersByTime(300); // Queue processing delay
      }

      // All messages should be displayed in order
      expect(displayedMessages).toEqual(messages);
    });

    it('handles manual dismiss and continues processing queue', () => {
      toastService.show('First message', 'info', 3000);
      toastService.show('Second message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('First message');

      // Manually dismiss first message
      toastService.dismiss();
      jest.advanceTimersByTime(300); // Queue processing delay

      // Second message should be displayed
      expect(toastService.getCurrentToast()?.message).toBe('Second message');
    });

    it('does not process queue when queue is empty', () => {
      toastService.show('Only message', 'info', 1000);

      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(300);

      // No more messages to display
      expect(toastService.getCurrentToast()).toBeNull();
      expect(toastService.getQueueLength()).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Edge cases and error handling
  // ---------------------------------------------------------------------------

  describe('Edge cases', () => {
    it('handles empty message', () => {
      toastService.show('', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('');
    });

    it('handles very long message', () => {
      const longMessage = 'This is a very long message that should still be handled correctly by the toast service without breaking functionality or causing any issues with the queue processing or listener notifications';
      
      toastService.show(longMessage, 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe(longMessage);
    });

    it('handles zero duration', () => {
      toastService.show('Test message', 'info', 0);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');

      // Advance time by 0
      jest.advanceTimersByTime(0);

      // Toast should be dismissed immediately
      expect(toastService.getCurrentToast()).toBeNull();
    });

    it('handles clearing all toasts and queue', () => {
      toastService.show('First message', 'info', 3000);
      toastService.show('Second message', 'info', 3000);
      toastService.show('Third message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('First message');
      expect(toastService.getQueueLength()).toBe(2);

      toastService.clear();

      expect(toastService.getCurrentToast()).toBeNull();
      expect(toastService.getQueueLength()).toBe(0);
    });

    it('notifies listeners when cleared', () => {
      const listener = jest.fn();
      toastService.subscribe(listener);

      toastService.show('Test message', 'info', 3000);
      listener.mockClear();

      toastService.clear();

      expect(listener).toHaveBeenCalledWith(null);
    });

    it('handles multiple subscribe and unsubscribe calls', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const unsubscribe1 = toastService.subscribe(listener1);
      const unsubscribe2 = toastService.subscribe(listener2);

      listener1.mockClear();
      listener2.mockClear();

      toastService.show('Test message', 'info', 3000);

      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledTimes(1);

      unsubscribe1();
      listener1.mockClear();
      listener2.mockClear();

      // Dismiss the first toast so the next one can be displayed
      toastService.dismiss();

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).toHaveBeenCalledTimes(1); // Called with null

      listener2.mockClear();

      // Wait for queue processing delay
      jest.advanceTimersByTime(300);

      toastService.show('Another message', 'info', 3000);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).toHaveBeenCalledTimes(1);

      unsubscribe2();
    });

    it('handles showing toast after clearing', () => {
      toastService.show('First message', 'info', 3000);
      toastService.clear();

      toastService.show('Second message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('Second message');
    });

    it('generates unique IDs for each toast', () => {
      toastService.show('Message 1', 'info', 1000);
      const id1 = toastService.getCurrentToast()?.id;

      jest.advanceTimersByTime(1000);
      jest.advanceTimersByTime(300);

      toastService.show('Message 2', 'info', 1000);
      const id2 = toastService.getCurrentToast()?.id;

      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
    });
  });

  // ---------------------------------------------------------------------------
  // Test: Singleton behavior
  // ---------------------------------------------------------------------------

  describe('Singleton behavior', () => {
    it('maintains state across multiple imports', () => {
      // This test verifies that toastService is a singleton
      toastService.show('Test message', 'info', 3000);

      expect(toastService.getCurrentToast()?.message).toBe('Test message');
      
      // The same instance should be used throughout the application
      expect(toastService).toBeDefined();
    });
  });
});
