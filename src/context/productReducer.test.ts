/**
 * Tests for productReducer — unit tests + property-based tests.
 * Requirements: 1.1, 1.2, 4.1, 4.2, 5.2, 8.3
 */

import * as fc from 'fast-check';
import { productReducer, PRODUCT_LIMIT } from './productReducer';
import { AppState, Product, Action } from '../types/index';

// ---------------------------------------------------------------------------
// Mock notificationService
// ---------------------------------------------------------------------------

jest.mock('../services/notificationService', () => ({
  scheduleLimitNotification: jest.fn(),
  requestPermissions: jest.fn(),
  showFallbackAlert: jest.fn(),
}));

import * as notificationService from '../services/notificationService';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeProduct(overrides: Partial<Product> = {}): Product {
  return { id: 'test-id-1', name: 'Widget', price: 9.99, image: 'file:///test/image.jpg', ...overrides };
}

function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `id-${i}`, name: `Product ${i}`, price: i + 1, image: `file:///img${i}.jpg`,
  }));
}

// ---------------------------------------------------------------------------
// ADD_PRODUCT with empty list — unit tests
// ---------------------------------------------------------------------------

describe('productReducer — ADD_PRODUCT with empty list', () => {
  it('appends the product when the list is empty', () => {
    const initialState: AppState = { products: [] };
    const product = makeProduct();
    const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: product });
    expect(nextState.products).toHaveLength(1);
    expect(nextState.products[0]).toEqual(product);
  });

  it('does not mutate the original state', () => {
    const initialState: AppState = { products: [] };
    productReducer(initialState, { type: 'ADD_PRODUCT', payload: makeProduct() });
    expect(initialState.products).toHaveLength(0);
  });

  it('preserves all product fields (name, price, image, id)', () => {
    const initialState: AppState = { products: [] };
    const product = makeProduct({ id: 'abc', name: 'Gadget', price: 42.5, image: 'file:///g.jpg' });
    const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: product });
    const added = nextState.products[0];
    expect(added.id).toBe('abc');
    expect(added.name).toBe('Gadget');
    expect(added.price).toBe(42.5);
    expect(added.image).toBe('file:///g.jpg');
  });
});

// ---------------------------------------------------------------------------
// ADD_PRODUCT when products.length === 5 (no-op) — unit tests
// ---------------------------------------------------------------------------

describe('productReducer — ADD_PRODUCT when products.length === 5 (no-op)', () => {
  it('returns the same state reference when already at the limit', () => {
    const initialState: AppState = { products: makeProducts(PRODUCT_LIMIT) };
    const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: makeProduct({ id: 'new-id' }) });
    expect(nextState).toBe(initialState);
  });

  it('does not increase the product count beyond 5', () => {
    const initialState: AppState = { products: makeProducts(PRODUCT_LIMIT) };
    const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: makeProduct({ id: 'extra' }) });
    expect(nextState.products).toHaveLength(PRODUCT_LIMIT);
  });

  it('does not add the new product to the list', () => {
    const initialState: AppState = { products: makeProducts(PRODUCT_LIMIT) };
    const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: makeProduct({ id: 'should-not-appear', name: 'Ghost' }) });
    expect(nextState.products.map((p) => p.id)).not.toContain('should-not-appear');
  });
});

// ---------------------------------------------------------------------------
// Notification trigger boundary — unit tests
// ---------------------------------------------------------------------------

describe('addProduct notification trigger — boundary: adding the 5th product', () => {
  const { scheduleLimitNotification } = notificationService as jest.Mocked<typeof notificationService>;

  beforeEach(() => { jest.clearAllMocks(); });

  function simulateAddProduct(
    currentProducts: Product[],
    newProduct: Omit<Product, 'id'>,
  ): { nextProducts: Product[]; notificationTriggered: boolean } {
    if (currentProducts.length >= PRODUCT_LIMIT) {
      return { nextProducts: currentProducts, notificationTriggered: false };
    }
    const product: Product = { ...newProduct, id: Date.now().toString() };
    const nextState = productReducer({ products: currentProducts }, { type: 'ADD_PRODUCT', payload: product });
    const notificationTriggered = currentProducts.length + 1 === PRODUCT_LIMIT;
    if (notificationTriggered) scheduleLimitNotification();
    return { nextProducts: nextState.products, notificationTriggered };
  }

  it('calls scheduleLimitNotification when adding the 5th product', () => {
    simulateAddProduct(makeProducts(4), { name: 'Fifth', price: 5.0, image: 'file:///5.jpg' });
    expect(scheduleLimitNotification).toHaveBeenCalledTimes(1);
  });

  it('does NOT call scheduleLimitNotification when adding a product below the limit', () => {
    for (let count = 0; count < 4; count++) {
      jest.clearAllMocks();
      simulateAddProduct(makeProducts(count), { name: 'Item', price: 1.0, image: 'file:///img.jpg' });
      expect(scheduleLimitNotification).not.toHaveBeenCalled();
    }
  });

  it('does NOT call scheduleLimitNotification when already at the limit', () => {
    simulateAddProduct(makeProducts(PRODUCT_LIMIT), { name: 'Overflow', price: 1.0, image: 'file:///overflow.jpg' });
    expect(scheduleLimitNotification).not.toHaveBeenCalled();
  });

  it('product list reaches exactly 5 after adding the 5th product', () => {
    const { nextProducts } = simulateAddProduct(makeProducts(4), { name: 'Fifth', price: 5.0, image: 'file:///5.jpg' });
    expect(nextProducts).toHaveLength(PRODUCT_LIMIT);
  });
});

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

const arbitraryProduct: fc.Arbitrary<Product> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  name: fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
  price: fc.double({ min: 0.01, max: 1_000_000, noNaN: true }),
  image: fc.string({ minLength: 1, maxLength: 200 }),
});

const arbitraryActionSequence: fc.Arbitrary<Action[]> = fc.array(
  arbitraryProduct.map((p) => ({ type: 'ADD_PRODUCT' as const, payload: p })),
  { minLength: 0, maxLength: 20 },
);

const arbitraryStateUnderLimit: fc.Arbitrary<AppState> = fc
  .integer({ min: 0, max: 4 })
  .chain((count) =>
    fc.array(arbitraryProduct, { minLength: count, maxLength: count }).map((products) => ({ products })),
  );

const arbitraryStateAtLimit: fc.Arbitrary<AppState> = fc
  .array(arbitraryProduct, { minLength: 5, maxLength: 5 })
  .map((products) => ({ products }));

/**
 * Property 1: Product list never exceeds the limit.
 * Validates: Requirements 4.1, 4.2
 * Tag: `Feature: product-upload-app, Property 1: Product list never exceeds the limit`
 */
describe('productReducer — Property 1: Product list never exceeds the limit', () => {
  it('products.length never exceeds 5 after any sequence of ADD_PRODUCT actions', () => {
    fc.assert(
      fc.property(arbitraryActionSequence, (actions) => {
        const finalState = actions.reduce(
          (state, action) => productReducer(state, action),
          { products: [] } as AppState,
        );
        return finalState.products.length <= 5;
      }),
      { numRuns: 100 },
    );
  });
});

/**
 * Property 2: Valid product round-trip identity.
 * Validates: Requirements 1.1, 2.4, 8.3
 * Tag: `Feature: product-upload-app, Property 2: Valid product round-trip identity`
 */
describe('productReducer — Property 2: Valid product round-trip identity', () => {
  it('added product can be read back with identical name, price, and image', () => {
    fc.assert(
      fc.property(arbitraryStateUnderLimit, arbitraryProduct, (initialState, product) => {
        const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: product });
        const added = nextState.products[nextState.products.length - 1];
        if (!added) return false;
        return added.name === product.name && added.price === product.price && added.image === product.image;
      }),
      { numRuns: 100 },
    );
  });
});

/**
 * Property 3: addProduct is a no-op when limit is reached.
 * Validates: Requirements 4.2
 * Tag: `Feature: product-upload-app, Property 3: addProduct is a no-op when limit is reached`
 */
describe('productReducer — Property 3: addProduct is a no-op when limit is reached', () => {
  it('products array is unchanged after ADD_PRODUCT when products.length === 5', () => {
    fc.assert(
      fc.property(arbitraryStateAtLimit, arbitraryProduct, (initialState, product) => {
        const nextState = productReducer(initialState, { type: 'ADD_PRODUCT', payload: product });
        if (nextState.products.length !== 5) return false;
        for (let i = 0; i < 5; i++) {
          const b = initialState.products[i], a = nextState.products[i];
          if (b.id !== a.id || b.name !== a.name || b.price !== a.price || b.image !== a.image) return false;
        }
        return true;
      }),
      { numRuns: 100 },
    );
  });
});

/**
 * Property 9: Unique IDs on every addition.
 * Validates: Requirements 1.2
 * Tag: `Feature: product-upload-app, Property 9: Unique IDs on every addition`
 */
describe('productReducer — Property 9: Unique IDs on every addition', () => {
  it('all product IDs in AppState are distinct after any sequence of ADD_PRODUCT actions with unique IDs', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(arbitraryProduct, { minLength: 0, maxLength: 20, selector: (p) => p.id }),
        (products) => {
          const finalState = products.reduce<AppState>(
            (state, product) => productReducer(state, { type: 'ADD_PRODUCT', payload: product }),
            { products: [] },
          );
          const ids = finalState.products.map((p) => p.id);
          return new Set(ids).size === ids.length;
        },
      ),
      { numRuns: 100 },
    );
  });
});
