/**
 * ProductContext — global state management via React Context API + useReducer.
 * Requirements: 1.2, 4.1, 4.2, 8.1, 8.2, 8.3, 8.4
 */

import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
} from 'react';
import { Product, AppState, Action, ProductContextValue } from '../types/index';
import { scheduleLimitNotification } from '../services/notificationService';
import { productReducer, PRODUCT_LIMIT } from './productReducer';
import { toastService } from '../services/toastService';

// Re-export so existing imports from ProductContext still work
export { productReducer } from './productReducer';

/** Initial application state. */
const initialState: AppState = {
  products: [],
};

/**
 * The React Context object.
 * Initialised with `undefined` so that `useProductContext` can detect
 * when it is used outside of a provider.
 */
const ProductContext = createContext<ProductContextValue | undefined>(undefined);

/**
 * ProductProvider wraps the component tree and exposes the current AppState
 * together with the `addProduct` action to all descendant components.
 * Requirements: 8.1, 8.2
 */
export function ProductProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(productReducer, initialState);

  /**
   * Adds a new product to the catalog.
   *
   * - Generates a unique `id` via `Date.now().toString()` (Requirement 1.2).
   * - Silently rejects the call when products.length >= PRODUCT_LIMIT (Req 4.2).
   * - Shows error toast when limit is reached (Requirements 5.2, 5.3, 5.4, 5.5).
   * - Triggers `scheduleLimitNotification` when the resulting list length
   *   equals PRODUCT_LIMIT (Requirement 5.2).
   */
  const addProduct = (product: Omit<Product, 'id'>): void => {
    // Guard: do nothing if already at the limit, show toast
    if (state.products.length >= PRODUCT_LIMIT) {
      toastService.show('Product limit reached (5 max)', 'error', 3000);
      return;
    }

    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    };

    dispatch({ type: 'ADD_PRODUCT', payload: newProduct });

    // Trigger notification when this addition brings the list to the limit
    if (state.products.length + 1 === PRODUCT_LIMIT) {
      scheduleLimitNotification();
    }
  };

  return (
    <ProductContext.Provider value={{ state, addProduct }}>
      {children}
    </ProductContext.Provider>
  );
}

/**
 * Custom hook for consuming ProductContext.
 * Throws a descriptive error when used outside of a ProductProvider.
 * Requirement 8.1
 */
export function useProductContext(): ProductContextValue {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProductContext must be used within a ProductProvider');
  }
  return context;
}
