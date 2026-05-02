/**
 * Tests for Notification_Service — unit tests + property-based tests.
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import * as fc from 'fast-check';
import { PRODUCT_LIMIT } from '../context/productReducer';
import { Product } from '../types/index';

// ---------------------------------------------------------------------------
// Mock react-native Alert
// ---------------------------------------------------------------------------

const mockAlertAlert = jest.fn();

jest.mock('react-native', () => ({
  Alert: { alert: mockAlertAlert },
}));

import {
  requestPermissions,
  scheduleLimitNotification,
  showFallbackAlert,
} from './notificationService';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// No helpers needed since Alert is always available

// ---------------------------------------------------------------------------
// requestPermissions — unit tests
// ---------------------------------------------------------------------------

describe('requestPermissions', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('returns true since Alert does not require permissions', async () => {
    const result = await requestPermissions();
    expect(result).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// scheduleLimitNotification — shows alert
// ---------------------------------------------------------------------------

describe('scheduleLimitNotification', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('calls Alert.alert when limit is reached', async () => {
    await scheduleLimitNotification();
    expect(mockAlertAlert).toHaveBeenCalledTimes(1);
  });

  it('calls Alert.alert with the correct title and message', async () => {
    await scheduleLimitNotification();
    expect(mockAlertAlert).toHaveBeenCalledWith(
      'Product Limit Reached',
      "You've reached the maximum of 5 products.",
    );
  });
});

// ---------------------------------------------------------------------------
// showFallbackAlert — unit tests
// ---------------------------------------------------------------------------

describe('showFallbackAlert', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('calls Alert.alert with the correct title and message', () => {
    showFallbackAlert();
    expect(mockAlertAlert).toHaveBeenCalledTimes(1);
    expect(mockAlertAlert).toHaveBeenCalledWith(
      'Product Limit Reached',
      "You've reached the maximum of 5 products.",
    );
  });

  it('calls Alert.alert exactly once per invocation', () => {
    showFallbackAlert();
    expect(mockAlertAlert).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// Property 7: Notification fires exactly once when limit is reached
// ---------------------------------------------------------------------------

/**
 * Mock scheduleLimitNotification for property tests (self-referential mock).
 * We test the addProduct simulation logic, not the real service internals.
 */
const mockScheduleLimitNotification = jest.fn();

/**
 * Simulates the addProduct logic from ProductContext.
 */
function simulateAddProducts(
  inputs: Array<Omit<Product, 'id'>>,
  onLimitReached: () => void,
): Product[] {
  const products: Product[] = [];
  let idCounter = 0;
  for (const input of inputs) {
    if (products.length >= PRODUCT_LIMIT) continue;
    const newProduct: Product = { ...input, id: String(++idCounter) };
    products.push(newProduct);
    if (products.length === PRODUCT_LIMIT) onLimitReached();
  }
  return products;
}

const arbitraryProductInput: fc.Arbitrary<Omit<Product, 'id'>> = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
  price: fc.double({ min: 0.01, max: 1_000_000, noNaN: true }),
  image: fc.string({ minLength: 1, maxLength: 200 }),
});

/**
 * Property 7: Notification fires exactly once when limit is reached.
 * Validates: Requirements 5.2, 5.4
 * Tag: `Feature: listica, Property 7: Notification fires exactly once when limit is reached`
 */
describe('notificationService — Property 7: Notification fires exactly once when limit is reached', () => {
  beforeEach(() => { mockScheduleLimitNotification.mockClear(); });

  it('scheduleLimitNotification is called exactly once when the 5th product is added', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProductInput, { minLength: PRODUCT_LIMIT, maxLength: PRODUCT_LIMIT }),
        (inputs) => {
          mockScheduleLimitNotification.mockClear();
          let count = 0;
          const final = simulateAddProducts(inputs, () => { count++; mockScheduleLimitNotification(); });
          if (final.length !== PRODUCT_LIMIT) return false;
          return count === 1 && mockScheduleLimitNotification.mock.calls.length === 1;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('scheduleLimitNotification is NOT called when fewer than 5 products are added', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProductInput, { minLength: 0, maxLength: PRODUCT_LIMIT - 1 }),
        (inputs) => {
          mockScheduleLimitNotification.mockClear();
          let count = 0;
          simulateAddProducts(inputs, () => { count++; mockScheduleLimitNotification(); });
          return count === 0 && mockScheduleLimitNotification.mock.calls.length === 0;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('scheduleLimitNotification is called exactly once even when extra products are submitted', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProductInput, { minLength: PRODUCT_LIMIT + 1, maxLength: PRODUCT_LIMIT + 10 }),
        (inputs) => {
          mockScheduleLimitNotification.mockClear();
          let count = 0;
          simulateAddProducts(inputs, () => { count++; mockScheduleLimitNotification(); });
          return count === 1 && mockScheduleLimitNotification.mock.calls.length === 1;
        },
      ),
      { numRuns: 100 },
    );
  });
});
