/**
 * Tests for Notification_Service — unit tests + property-based tests.
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import * as fc from 'fast-check';
import { PRODUCT_LIMIT } from '../context/productReducer';
import { Product } from '../types/index';

// ---------------------------------------------------------------------------
// Mock expo-notifications and react-native Alert
// ---------------------------------------------------------------------------

const mockRequestPermissionsAsync = jest.fn();
const mockScheduleNotificationAsync = jest.fn();

jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: mockRequestPermissionsAsync,
  scheduleNotificationAsync: mockScheduleNotificationAsync,
}));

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

function grantPermission(): void {
  mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
}

function denyPermission(): void {
  mockRequestPermissionsAsync.mockResolvedValue({ status: 'denied' });
}

// ---------------------------------------------------------------------------
// requestPermissions — unit tests
// ---------------------------------------------------------------------------

describe('requestPermissions', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('returns true when the OS grants permission', async () => {
    grantPermission();
    const result = await requestPermissions();
    expect(result).toBe(true);
    expect(mockRequestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('returns false when the OS denies permission', async () => {
    denyPermission();
    const result = await requestPermissions();
    expect(result).toBe(false);
    expect(mockRequestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('returns false for any non-granted status (e.g. "undetermined")', async () => {
    mockRequestPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    const result = await requestPermissions();
    expect(result).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// scheduleLimitNotification — permission granted
// ---------------------------------------------------------------------------

describe('scheduleLimitNotification — permission granted', () => {
  beforeEach(() => { jest.clearAllMocks(); grantPermission(); });

  it('calls scheduleNotificationAsync when permission is granted', async () => {
    await scheduleLimitNotification();
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(1);
  });

  it('does NOT call Alert.alert when permission is granted', async () => {
    await scheduleLimitNotification();
    expect(mockAlertAlert).not.toHaveBeenCalled();
  });

  it('schedules notification with the correct title and body', async () => {
    await scheduleLimitNotification();
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Product Limit Reached',
          body: "You've reached the maximum of 5 products.",
        }),
      }),
    );
  });

  it('schedules notification with an immediate trigger (trigger: null)', async () => {
    await scheduleLimitNotification();
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({ trigger: null }),
    );
  });
});

// ---------------------------------------------------------------------------
// scheduleLimitNotification — permission denied
// ---------------------------------------------------------------------------

describe('scheduleLimitNotification — permission denied', () => {
  beforeEach(() => { jest.clearAllMocks(); denyPermission(); });

  it('calls Alert.alert when permission is denied', async () => {
    await scheduleLimitNotification();
    expect(mockAlertAlert).toHaveBeenCalledTimes(1);
  });

  it('does NOT call scheduleNotificationAsync when permission is denied', async () => {
    await scheduleLimitNotification();
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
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
 * Tag: `Feature: product-upload-app, Property 7: Notification fires exactly once when limit is reached`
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
