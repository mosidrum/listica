/**
 * Toast Service
 * 
 * Singleton service that manages toast notification display and queueing.
 * Ensures only one toast is displayed at a time and processes queued messages sequentially.
 * 
 * Requirements addressed:
 * - 3.1: Display toast notification when product is successfully added
 * - 3.4: Auto-dismiss after configurable duration
 */

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  duration: number;
}

type ToastListener = (message: ToastMessage | null) => void;

class ToastService {
  private listeners: Set<ToastListener> = new Set();
  private currentToast: ToastMessage | null = null;
  private queue: ToastMessage[] = [];
  private dismissTimer: NodeJS.Timeout | null = null;

  /**
   * Subscribe to toast state changes
   * @param listener Callback function that receives the current toast message or null
   * @returns Unsubscribe function
   */
  subscribe(listener: ToastListener): () => void {
    this.listeners.add(listener);
    // Immediately notify the new listener of current state
    listener(this.currentToast);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Display a toast notification
   * If a toast is currently displayed, the new message is queued
   * @param message The message to display
   * @param type The type of toast (success, error, info)
   * @param duration Duration in milliseconds before auto-dismiss (default: 3000)
   */
  show(message: string, type: 'success' | 'error' | 'info' = 'info', duration: number = 3000): void {
    const toast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random()}`,
      message,
      type,
      duration,
    };

    if (this.currentToast === null) {
      // No toast currently displayed, show immediately
      this.displayToast(toast);
    } else {
      // Queue the toast for later display
      this.queue.push(toast);
    }
  }

  /**
   * Dismiss the current toast
   * Processes the next queued toast if available
   */
  dismiss(): void {
    if (this.dismissTimer) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }

    this.currentToast = null;
    this.notifyListeners();

    // Process next toast in queue after a brief delay to allow animation to complete
    setTimeout(() => {
      this.processQueue();
    }, 300); // Match the toast animation duration
  }

  /**
   * Display a toast and set up auto-dismiss timer
   * @param toast The toast message to display
   */
  private displayToast(toast: ToastMessage): void {
    this.currentToast = toast;
    this.notifyListeners();

    // Set up auto-dismiss timer
    this.dismissTimer = setTimeout(() => {
      this.dismiss();
    }, toast.duration);
  }

  /**
   * Process the next toast in the queue
   */
  private processQueue(): void {
    if (this.queue.length > 0 && this.currentToast === null) {
      const nextToast = this.queue.shift();
      if (nextToast) {
        this.displayToast(nextToast);
      }
    }
  }

  /**
   * Notify all listeners of the current toast state
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      listener(this.currentToast);
    });
  }

  /**
   * Get the current toast message (for testing purposes)
   */
  getCurrentToast(): ToastMessage | null {
    return this.currentToast;
  }

  /**
   * Get the queue length (for testing purposes)
   */
  getQueueLength(): number {
    return this.queue.length;
  }

  /**
   * Clear all toasts and queue (for testing purposes)
   */
  clear(): void {
    if (this.dismissTimer) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
    this.currentToast = null;
    this.queue = [];
    this.notifyListeners();
  }

  /**
   * Clear all listeners (for testing purposes)
   */
  clearListeners(): void {
    this.listeners.clear();
  }
}

// Export singleton instance
export const toastService = new ToastService();
