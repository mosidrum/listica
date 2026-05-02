/**
 * Core type definitions for the product-upload-app.
 * Requirements: 1.1, 1.2, 1.3, 8.4
 */

/**
 * Represents a product in the catalog.
 * Requirement 1.1: { id: string; name: string; price: number; image: string }
 */
export interface Product {
  /** Unique identifier, generated at creation time (Requirement 1.2) */
  id: string;
  /** Non-empty product name */
  name: string;
  /** Positive numeric price */
  price: number;
  /** Local URI string from expo-image-picker */
  image: string;
}

/**
 * Global application state managed by the Context API.
 * Requirement 1.3: { products: Product[] }
 */
export interface AppState {
  /** In-memory product list; max length is 5 (Product_Limit) */
  products: Product[];
}

/**
 * Discriminated union of all reducer actions.
 * Currently only ADD_PRODUCT is supported.
 */
export type Action = { type: 'ADD_PRODUCT'; payload: Product };

/**
 * Value exposed by ProductContext to all descendant components.
 * Requirement 8.4: state management via Context API.
 */
export interface ProductContextValue {
  /** Current application state */
  state: AppState;
  /**
   * Adds a new product to the catalog.
   * Generates a unique id internally; enforces the Product_Limit of 5.
   */
  addProduct: (product: Omit<Product, 'id'>) => void;
}

/**
 * Result returned by each Validator function.
 */
export interface ValidationResult {
  /** Whether the field value passes validation */
  valid: boolean;
  /** Human-readable error message when valid is false */
  error?: string;
}

/**
 * Local form state used by AddProduct_Screen.
 * Keeps price as a string for input binding; parsed to number on submit.
 */
export interface FormState {
  name: string;
  /** Stored as string so it can be bound directly to a TextInput */
  price: string;
  /** null until the user selects or captures an image */
  image: string | null;
  /** Tracks which fields have been blurred (touched) to control error visibility */
  touched: {
    name: boolean;
    price: boolean;
    image: boolean;
  };
}
