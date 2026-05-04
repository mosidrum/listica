/**
 * Toast Container Component
 * 
 * Container component that integrates Toast component with ToastService.
 * Listens to toast state changes and renders the Toast component accordingly.
 * 
 * Requirements addressed:
 * - 3.1: Display toast notification when product is successfully added
 * - 3.5: Position near top without obscuring critical content
 */

import React, { useEffect, useState } from 'react';
import { Toast } from './Toast';
import { toastService, ToastMessage } from '../services/toastService';

export const ToastContainer: React.FC = () => {
  const [currentToast, setCurrentToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    // Subscribe to toast service updates
    const unsubscribe = toastService.subscribe((toast) => {
      setCurrentToast(toast);
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  const handleDismiss = () => {
    toastService.dismiss();
  };

  // Don't render anything if there's no toast
  if (!currentToast) {
    return null;
  }

  return (
    <Toast
      message={currentToast.message}
      type={currentToast.type}
      visible={true}
      onDismiss={handleDismiss}
      duration={currentToast.duration}
    />
  );
};
