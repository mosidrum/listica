/**
 * Pure reducer for ProductContext state transitions.
 * Extracted into its own module so it can be imported and tested
 * without pulling in JSX dependencies.
 *
 * Requirements: 4.1, 4.2, 8.3
 */

import { AppState, Action } from '../types/index';

/** Maximum number of products allowed in the catalog (Requirement 4.1). */
export const PRODUCT_LIMIT = 5;

/**
 * Pure reducer that handles all AppState transitions.
 *
 * ADD_PRODUCT:
 *   - Silently rejects the action when products.length >= PRODUCT_LIMIT (Req 4.2).
 *   - Otherwise appends the payload product to the list (Req 8.3).
 */
export function productReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_PRODUCT': {
      // Enforce Product_Limit — silently reject if already at or over the limit
      if (state.products.length >= PRODUCT_LIMIT) {
        return state;
      }
      return {
        ...state,
        products: [...state.products, action.payload],
      };
    }
    default:
      return state;
  }
}
